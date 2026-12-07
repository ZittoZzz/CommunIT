"""Philippine scope uses saved facts and leaves international history intact."""
from copy import deepcopy
from datetime import datetime, timedelta, timezone
import json

import pytest

from backend import app as api, db
from backend.adapters import Result
from backend.collect import collect, pending_discovery
from backend.domain import parse_moment
from backend.opportunity_pages import verify_page
from backend.public_sources import public_source_catalogue
from backend.source_index import load_sources, load_listing_scope, SourceConfigurationError
from test_event_retention import announcement, SOURCE
from test_event_sharing import TEMPLATE
from test_opportunity_pages import schema, page, MEETUP, NOW, LUMA, luma_data, luma_page, CalendarPages


def test_community_profile_removes_global_routes_and_queries_without_changing_defaults():
    sources = load_sources('sources.community.json')
    active = {s['id']: s for s in sources if s.get('enabled', True)}
    assert not {'devpost-public-hackathons', 'online-tech-conferences', 'mlh-global-hack-week', 'agora-events'} & active.keys()
    assert {'tutorialsdojo-luma-calendar', 'gdg-ustp', 'meetup-tech-ph', 'luma-public-search'} <= active.keys()
    assert all(s['listing_scope'] == 'philippines' for s in sources)
    assert 'cerebras' not in json.dumps(active)
    assert all(g['id'] != 'worldwide-online' for s in sources for g in s.get('query_groups', []))
    catalogue = json.dumps(public_source_catalogue(sources))
    assert all(name not in catalogue for name in ['Devpost', 'Conf42', 'Major League Hacking', 'Agora'])
    assert load_listing_scope('sources.community.json') == 'philippines'
    assert load_listing_scope('sources.json') == 'all'
    assert all('listing_scope' not in s for s in load_sources('sources.json'))


def test_scope_inherits_through_empty_local_profile_and_rejects_bad_values(tmp_path):
    parent = tmp_path / 'parent.json'
    parent.write_text(json.dumps({'sources': [SOURCE], 'listing_scope': 'philippines'}))
    child = tmp_path / 'local.json'
    child.write_text(json.dumps({'sources': [], 'extends': 'parent.json'}))
    assert load_listing_scope(child) == 'philippines'
    assert load_sources(child)[0]['listing_scope'] == 'philippines'
    parent.write_text(json.dumps({'sources': [SOURCE], 'listing_scope': 'typo'}))
    for loader in (load_listing_scope, load_sources):
        with pytest.raises(SourceConfigurationError):
            loader(child)


def test_explicit_source_hide_is_reversible_and_preserves_saved_history(tmp_path, monkeypatch):
    now = datetime.now(timezone.utc)
    config = tmp_path / 'sources.json'
    source = {**SOURCE, 'enabled': False, 'hide_saved_events': True}
    config.write_text(json.dumps({'sources': [source]}))
    monkeypatch.setenv('CTF_SOURCES', str(config))
    monkeypatch.setenv('CTF_ENABLE_MANUAL_FETCH', '0')
    monkeypatch.setattr(api, 'ROOT', tmp_path)
    dist = tmp_path / 'frontend/dist'; dist.mkdir(parents=True)
    (dist / 'index.html').write_text(TEMPLATE)
    path = tmp_path / 'events.sqlite3'; connection = db.connect(path)
    db.register_sources(connection, [source])
    ann = announcement(start=parse_moment((now + timedelta(days=1)).isoformat()),
                       end=parse_moment((now + timedelta(days=1, hours=1)).isoformat()))
    eid, _ = db.ingest(connection, source['id'], ann, now.isoformat()); connection.commit()
    before = {table: [tuple(r) for r in connection.execute('SELECT * FROM ' + table)]
              for table in ['events', 'announcements', 'revisions']}
    client = api.create_app(path).test_client()
    assert client.get('/api/events').json['events'] == []
    assert client.get('/?event=' + eid).status_code == 404
    assert before == {table: [tuple(r) for r in connection.execute('SELECT * FROM ' + table)] for table in before}
    source['hide_saved_events'] = False
    config.write_text(json.dumps({'sources': [source]}))
    rows = api.create_app(path).test_client().get('/api/events').json['events']
    assert [row['id'] for row in rows] == [eid]
    assert '_source_ids' not in rows[0]
    source['hide_saved_events'] = 'yes'
    config.write_text(json.dumps({'sources': [source]}))
    with pytest.raises(SourceConfigurationError): load_sources(config)
    connection.close()


def test_api_and_metadata_hide_international_but_preserve_saved_history(tmp_path, monkeypatch):
    now = datetime.now(timezone.utc)
    config = tmp_path / 'sources.json'
    config.write_text(json.dumps({'sources': [SOURCE], 'listing_scope': 'philippines'}))
    monkeypatch.setenv('CTF_SOURCES', str(config))
    monkeypatch.setenv('CTF_ENABLE_MANUAL_FETCH', '0')
    monkeypatch.setattr(api, 'ROOT', tmp_path)
    dist = tmp_path / 'frontend/dist'; dist.mkdir(parents=True)
    (dist / 'index.html').write_text(TEMPLATE)
    path = tmp_path / 'events.sqlite3'; connection = db.connect(path)
    db.register_sources(connection, [SOURCE])
    ids = {}
    for name, geography, offset in [('local', 'PH', 1), ('online', 'PH', 2), ('past', 'PH', -2),
                                     ('global', 'international_online', 1), ('global-past', 'international_online', -2),
                                     ('legacy-ctf', None, 1)]:
        ann = announcement(name=name, geography=geography, format='online' if 'online' in name or 'global' in name else 'in_person',
                           start=parse_moment((now + timedelta(days=offset)).isoformat()),
                           end=parse_moment((now + timedelta(days=offset, hours=1)).isoformat()))
        ann['url'] += '/' + name
        ann['identity']['series'] = name
        ids[name], _ = db.ingest(connection, SOURCE['id'], ann, now.isoformat())
    connection.commit()
    before = {t: [tuple(r) for r in connection.execute('SELECT * FROM ' + t)] for t in ['events', 'announcements', 'revisions']}
    client = api.create_app(path).test_client()
    records = client.get('/api/events').json['events']
    assert {e['id'] for e in records} == {ids[n] for n in ['local', 'online', 'past', 'legacy-ctf']}
    for name, eid in ids.items():
        response = client.get('/?event=' + eid)
        assert response.status_code == (404 if name.startswith('global') else 200)
        if name.startswith('global'):
            assert 'Event unavailable' in response.text and 'noindex' in response.text
    assert before == {t: [tuple(r) for r in connection.execute('SELECT * FROM ' + t)] for t in before}
    connection.close()


def test_primary_page_scope_rejects_global_and_keeps_physical_and_ph_online():
    source = {'url': MEETUP, 'online_scope': 'public', 'listing_scope': 'philippines'}
    assert verify_page(page(), MEETUP, source, None, NOW)[0]
    node = schema(); node.update(location={'@type': 'VirtualLocation', 'url': 'https://example.org/join'},
                                eventAttendanceMode='https://schema.org/OnlineEventAttendanceMode')
    assert verify_page(page(node), MEETUP, {**source, 'listing_scope': 'all'}, None, NOW)[0]
    ann, reason = verify_page(page(node), MEETUP, source, None, NOW)
    assert ann is None and 'International event' in reason
    data = luma_data(); data['event'].update(location_type='zoom', geo_address_info=None)
    assert verify_page(luma_page(data), LUMA, source, CalendarPages(), NOW)[0]['facts']['geography'] == 'PH'
    data['event']['timezone'] = 'UTC'
    assert verify_page(luma_page(data), LUMA, source, CalendarPages(), NOW)[0] is None


def test_collector_guard_blocks_global_ingestion_and_retains_old_history():
    connection = db.connect(':memory:'); db.register_sources(connection, [SOURCE])
    global_ann = announcement(geography='international_online')
    db.ingest(connection, SOURCE['id'], global_ann, NOW.isoformat()); connection.commit()
    before = connection.execute('SELECT payload FROM announcements').fetchone()[0]
    local = deepcopy(global_ann); local['facts']['geography'] = 'PH'
    local['identity']['series'] = 'Local'; local['url'] += '/local'
    result = Result(); result.announcements = [global_ann, local]
    source = {**SOURCE, 'listing_scope': 'philippines'}
    report = collect(connection, [source], adapters={SOURCE['kind']: lambda *args: result}, now=NOW)
    assert report['sources'][0]['accepted'] == 1
    assert connection.execute('SELECT count(*) FROM events').fetchone()[0] == 2
    assert connection.execute('SELECT payload FROM announcements ORDER BY id').fetchone()[0] == before
    assert report['sources'][0]['listing_scope'] == 'philippines'
    connection.close()


def test_deferred_links_from_worldwide_scope_are_not_resumed():
    connection = db.connect(':memory:')
    previous = {'id': SOURCE['id'], 'decisions': [{'url': 'https://luma.com/deferred', 'decision': 'deferred', 'queries': ['online']}]}
    def record(item):
        connection.execute('INSERT INTO runs(started_at,finished_at,report) VALUES(?,?,?)',
                           (NOW.isoformat(), NOW.isoformat(), json.dumps({'sources': [item]})))
    record(previous)
    source = {**SOURCE, 'listing_scope': 'philippines'}
    assert pending_discovery(connection, source, NOW) == []
    record({**previous, 'listing_scope': 'philippines'})
    assert len(pending_discovery(connection, source, NOW)) == 1
    connection.close()
