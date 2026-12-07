"""Public source credits update from configuration, without collection or DB reads."""
import json

import pytest

from backend.app import create_app
from backend.source_index import load_sources, SourceConfigurationError


PUBLIC = {'name': 'Community Builders', 'context': 'Public community calendar.',
          'url': 'https://community.example/events/', 'destination': 'Event calendar', 'category': 'community'}
SOURCE = {'id': 'internal-monitor', 'name': 'Internal route name', 'kind': 'html',
          'url': 'https://api.internal.example/SECRET', 'public_listing': PUBLIC,
          'reason': 'PRIVATE admission note', 'queries': ['PRIVATE query'], 'token': 'SECRET'}


def write(path, value):
    path.write_text(json.dumps(value))


@pytest.fixture
def configured(tmp_path, monkeypatch):
    path = tmp_path / 'sources.json'
    write(path, {'sources': [SOURCE]})
    monkeypatch.setenv('CTF_SOURCES', str(path))
    monkeypatch.setenv('CTF_ENABLE_MANUAL_FETCH', '0')
    app = create_app(tmp_path / 'test.sqlite3')
    # App setup may initialize only its explicit isolated fixture. Requests
    # for public source credits must not open a database or reconcile sources.
    def no_database(*args, **kwargs):
        raise AssertionError('Public catalogue must not use the database')
    monkeypatch.setattr('backend.app.connect', no_database)
    return app.test_client(), path


def test_response_is_only_public_fields_and_route_inventory_stays_closed(configured):
    client, _ = configured
    response = client.get('/api/public-sources')
    assert response.status_code == 200
    assert response.json == {'communities': [{k: v for k, v in PUBLIC.items() if k != 'category'}], 'platforms': []}
    assert 'SECRET' not in response.text and 'PRIVATE' not in response.text
    assert 'internal-monitor' not in response.text and 'Internal route' not in response.text
    assert response.headers['Cache-Control'] == 'no-store'
    assert client.get('/api/sources').status_code == 404


def test_add_edit_disable_and_remove_are_visible_without_restart(configured):
    client, path = configured
    assert len(client.get('/api/public-sources').json['communities']) == 1
    new = {**SOURCE, 'id': 'new-source', 'public_listing': {**PUBLIC, 'name': 'New chapter', 'url': 'https://new.example/calendar'}}
    write(path, {'sources': [SOURCE, new]})
    assert [r['name'] for r in client.get('/api/public-sources').json['communities']] == ['Community Builders', 'New chapter']
    new['public_listing']['name'] = 'Renamed chapter'
    write(path, {'sources': [{**SOURCE, 'enabled': False}, new]})
    assert [r['name'] for r in client.get('/api/public-sources').json['communities']] == ['Renamed chapter']
    write(path, {'sources': []})
    assert client.get('/api/public-sources').json == {'communities': [], 'platforms': []}


def test_parent_profile_exclusions_overrides_and_index_are_resolved(configured):
    client, child = configured
    parent = child.parent / 'parent.json'
    index = child.parent / 'publishers.json'
    indexed = {**SOURCE, 'id': 'indexed', 'public_listing': {**PUBLIC, 'name': 'Indexed chapter', 'url': 'https://indexed.example/events'}}
    write(index, {'publishers': [{'id': 'publisher', 'name': 'PRIVATE publisher', 'role': 'organizer', 'enabled': True, 'monitor': indexed}]})
    write(parent, {'sources': [SOURCE, {**SOURCE, 'id': 'excluded'}, {**SOURCE, 'id': 'hidden'}], 'publisher_index': 'publishers.json'})
    config = {'extends': 'parent.json', 'sources': [], 'exclude_sources': ['excluded'],
              'source_overrides': {'internal-monitor': {'enabled': False}, 'hidden': {'public_listing': None}}}
    write(child, config)
    assert [r['name'] for r in client.get('/api/public-sources').json['communities']] == ['Indexed chapter']
    config['source_overrides']['indexed'] = {'public_listing': {**PUBLIC, 'category': 'platform'}}
    write(child, config)
    assert client.get('/api/public-sources').json == {'communities': [], 'platforms': [{k:v for k,v in PUBLIC.items() if k != 'category'}]}
    # A parent edit must also be picked up by the existing app.
    write(index, {'publishers': [{'id':'publisher','name':'PRIVATE publisher','role':'organizer','enabled':False,'monitor':indexed}]})
    assert client.get('/api/public-sources').json == {'communities': [], 'platforms': []}


@pytest.mark.parametrize('broken', ['{', '[]', '{"sources": [{"id": "SECRET"}]}'])
def test_bad_or_missing_config_is_unavailable_not_a_healthy_empty_list(configured, broken):
    client, path = configured
    path.write_text(broken)
    response = client.get('/api/public-sources')
    assert response.status_code == 503
    assert response.json == {'message': 'The source list is temporarily unavailable.'}
    path.unlink()
    assert client.get('/api/public-sources').status_code == 503


@pytest.mark.parametrize('override', [False, {'name':'Incomplete'}, {**PUBLIC,'url':'javascript:alert(1)'}, {**PUBLIC,'token':'SECRET'}])
def test_invalid_public_metadata_is_rejected_in_direct_and_profile_records(tmp_path, override):
    path = tmp_path / 'sources.json'
    for config in [{'sources': [{**SOURCE, 'public_listing': override}]},
                   {'sources': [SOURCE], 'source_overrides': {SOURCE['id']: {'public_listing': override}}}]:
        write(path, config)
        with pytest.raises(SourceConfigurationError, match='public_listing'):
            load_sources(path)


def test_repository_public_metadata_remains_profile_local():
    sources = load_sources('sources.community.json')
    selected = [s for s in sources if s.get('enabled', True) and s.get('public_listing')]
    assert selected
    assert {s['public_listing']['category'] for s in selected} == {'community', 'platform'}
    # Public copy remains profile-local; the deployment/CTF defaults are intact.
    assert all('public_listing' not in s for s in load_sources('sources.json'))
