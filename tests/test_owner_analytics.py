import json
import os
import sqlite3
import time
from datetime import datetime, timedelta
from uuid import uuid4

from flask import Flask
import pytest

from backend.owner_access import COOKIE, MANILA, analytics_summary, register_owner, safe_storage
from backend.owner_setup import write_owner

PASSWORD = 'fixture-only-long-password'
ORIGIN = {'Origin': 'http://localhost'}


@pytest.fixture
def owner_app(tmp_path):
    app = Flask(__name__)
    app.config.update(TESTING=True, OWNER_CONFIG=str(tmp_path / 'owner.json'),
                      ANALYTICS_DATABASE=str(tmp_path / 'analytics.sqlite3'),
                      DATABASE=str(tmp_path / 'events.sqlite3'), LEARNING_REVIEW_DATABASE='',
                      ANALYTICS_ENABLED=True, ANALYTICS_ALLOW_LOCAL=True, OWNER_ORIGIN='')
    write_owner(app.config['OWNER_CONFIG'], 'zittomiguel', PASSWORD)
    register_owner(app)
    return app


def login(client, **kwargs):
    return client.post('/api/owner/sign-in', json={'username': 'zittomiguel', 'password': PASSWORD}, headers=ORIGIN, **kwargs)


def event(name='page_view', **kwargs):
    return {'event_id': str(uuid4()), 'event': name, 'visitor_id': str(uuid4()),
            'session_id': str(uuid4()), 'page': 'home', 'device': 'mobile', 'referrer': 'example.org', **kwargs}


def send(client, payload, headers=None):
    return client.post('/api/analytics/events', json=payload, headers=headers or ORIGIN)


def test_owner_only_authentication_and_private_reports(owner_app):
    client = owner_app.test_client()
    assert client.get('/api/owner/session').json == {'configured': True, 'authenticated': False}
    assert client.get('/api/owner/analytics').status_code == 401
    assert client.post('/api/owner/sign-up', json={}, headers=ORIGIN).status_code == 404
    wrong = client.post('/api/owner/sign-in', json={'username': 'someone', 'password': PASSWORD}, headers=ORIGIN)
    assert wrong.status_code == 401
    response = login(client)
    assert response.json['authenticated'] is True
    assert response.json['username'] == 'zittomiguel'
    assert 'HttpOnly' in response.headers['Set-Cookie'] and 'SameSite=Strict' in response.headers['Set-Cookie']
    assert 'password' not in response.text and 'secret' not in response.text
    assert client.get('/api/owner/session').json['authenticated'] is True
    assert client.get('/api/owner/analytics').status_code == 200
    assert client.get('/api/owner/analytics?days=999').status_code == 400
    assert client.get('/api/owner/analytics').headers['Cache-Control'] == 'no-store'


def test_logout_csrf_revocation_and_expiry(owner_app):
    client = owner_app.test_client()
    response = login(client)
    cookie = client.get_cookie(COOKIE, path='/api').value
    assert client.post('/api/owner/sign-out', json={}, headers=ORIGIN).status_code == 403
    assert client.post('/api/owner/sign-out', json={}, headers={**ORIGIN, 'X-CSRF-Token': response.json['csrf_token']}).status_code == 200
    client.set_cookie(COOKIE, cookie, path='/api')
    assert client.get('/api/owner/analytics').status_code == 401
    login(client)
    with sqlite3.connect(owner_app.config['ANALYTICS_DATABASE']) as db:
        db.execute('UPDATE owner_sessions SET expires=?', (int(time.time()) - 1,))
    assert client.get('/api/owner/session').json['authenticated'] is False


def test_password_reset_revokes_sessions_but_keeps_analytics_identity(owner_app):
    client = owner_app.test_client()
    login(client)
    path = owner_app.config['OWNER_CONFIG']
    previous = json.loads(open(path).read())
    write_owner(path, 'zittomiguel', 'replacement-password-long', replace=True)
    assert json.loads(open(path).read())['secret'] == previous['secret']
    assert client.get('/api/owner/session').json['authenticated'] is False
    assert login(client).status_code == 401


@pytest.mark.parametrize('origin', [None, 'null', 'https://evil.example', 'http://localhost.evil.example', 'http://localhost:5173'])
def test_mutations_require_exact_origin(owner_app, origin):
    headers = {} if origin is None else {'Origin': origin}
    client = owner_app.test_client()
    assert client.post('/api/owner/sign-in', json={'username': 'zittomiguel', 'password': PASSWORD}, headers=headers).status_code == 403
    assert client.post('/api/analytics/events', json=event(), headers=headers).status_code == 403


def test_explicit_proxy_origin_and_secure_cookie(owner_app):
    owner_app.config['OWNER_ORIGIN'] = 'https://communit.example'
    client = owner_app.test_client()
    result = client.post('/api/owner/sign-in', json={'username': 'zittomiguel', 'password': PASSWORD}, headers={'Origin': 'https://communit.example'})
    assert result.status_code == 200
    assert 'Secure;' in result.headers['Set-Cookie']


def test_login_limits_persist_across_clients(owner_app):
    for _ in range(10):
        result = owner_app.test_client().post('/api/owner/sign-in', json={'username': 'zittomiguel', 'password': 'incorrect'}, headers=ORIGIN)
        assert result.status_code == 401
    result = login(owner_app.test_client())
    assert result.status_code == 429
    assert result.headers['Retry-After'] == '900'


@pytest.mark.parametrize('mode', ['missing', 'malformed', 'permissions'])
def test_missing_or_invalid_configuration_fails_closed_without_database(owner_app, mode):
    path = owner_app.config['OWNER_CONFIG']
    if mode == 'missing': os.unlink(path)
    if mode == 'malformed': open(path, 'w').write('{}')
    if mode == 'permissions': os.chmod(path, 0o644)
    client = owner_app.test_client()
    assert client.get('/api/owner/session').json['configured'] is False
    assert client.get('/api/analytics/config').json['enabled'] is False
    assert client.get('/api/owner/analytics').status_code == 401
    assert login(client).status_code == 503
    assert send(client, event()).status_code == 204
    assert not os.path.exists(owner_app.config['ANALYTICS_DATABASE'])


@pytest.mark.parametrize('change', [{'event': []}, {'event': 'arbitrary'}, {'event_id': 'not-uuid'}, {'visitor_id': {}},
    {'entity_id': 'email@example.org'}, {'referrer': 'https://example.org/path?email=secret'},
    {'email': 'secret@example.org'}, {'device': 'fingerprint'}, {'page': '/?password=secret'}, {'created': 1},
    {'event': 'event_open'}, {'referrer': ['example.org']}])
def test_ingest_rejects_unknown_and_unbounded_fields(owner_app, change):
    assert send(owner_app.test_client(), event(**change)).status_code == 400


def test_oversize_request_and_form_are_rejected(owner_app):
    client = owner_app.test_client()
    assert client.post('/api/owner/sign-in', json={'password': 'x' * 5000}, headers=ORIGIN).status_code == 413
    assert client.post('/api/owner/sign-in', data={'username': 'x'}, headers=ORIGIN).status_code == 403


@pytest.mark.parametrize('mode', ['disabled', 'local', 'owner', 'dnt', 'gpc'])
def test_exclusions_do_not_record_activity(owner_app, mode):
    client = owner_app.test_client()
    headers = dict(ORIGIN)
    if mode == 'disabled': owner_app.config['ANALYTICS_ENABLED'] = False
    if mode == 'local': owner_app.config['ANALYTICS_ALLOW_LOCAL'] = False
    if mode == 'owner': login(client)
    if mode == 'dnt': headers['DNT'] = '1'
    if mode == 'gpc': headers['Sec-GPC'] = '1'
    assert send(client, event(), headers).status_code == 204
    if os.path.exists(owner_app.config['ANALYTICS_DATABASE']):
        with sqlite3.connect(owner_app.config['ANALYTICS_DATABASE']) as db:
            assert db.execute('SELECT count(*) FROM analytics_events').fetchone()[0] == 0


def test_deduplication_counts_and_hashed_identifiers(owner_app):
    client = owner_app.test_client()
    first = event()
    assert send(client, first).status_code == 204
    assert send(client, first).status_code == 204
    for name in ('event_open', 'registration_click', 'course_click'):
        assert send(client, event(name, visitor_id=first['visitor_id'], session_id=first['session_id'], entity_id='listing-123')).status_code == 204
    login(client)
    data = client.get('/api/owner/analytics?days=7').json
    assert data['totals'] == {'visitors': 1, 'visits': 1, 'pageviews': 1, 'event_opens': 1, 'registration_clicks': 1, 'course_clicks': 1}
    assert len(data['daily']) == 7
    assert data['events'] == [{'id': 'listing-123', 'opens': 1, 'clicks': 1}]
    assert data['referrers'] == [{'name': 'example.org', 'visits': 1}]
    assert data['devices'] == [{'name': 'mobile', 'visits': 1}]
    with sqlite3.connect(owner_app.config['ANALYTICS_DATABASE']) as db:
        row = db.execute('SELECT visitor, visit, day FROM analytics_events LIMIT 1').fetchone()
        assert row[0] != first['visitor_id'] and row[1] != first['session_id']
        assert row[2] == datetime.now(MANILA).date().isoformat()


def test_aggregation_uses_distinct_across_days_and_manila_date(owner_app):
    client = owner_app.test_client()
    first = event()
    send(client, first)
    second = event(visitor_id=first['visitor_id'], session_id=first['session_id'])
    send(client, second)
    with sqlite3.connect(owner_app.config['ANALYTICS_DATABASE']) as db:
        yesterday = (datetime.now(MANILA).date() - timedelta(days=1)).isoformat()
        db.execute('UPDATE analytics_events SET day=? WHERE id=?', (yesterday, first['event_id']))
    login(client)
    data = client.get('/api/owner/analytics').json
    assert data['totals']['visitors'] == 1 and data['totals']['visits'] == 1
    assert sum(row['visitors'] for row in data['daily']) == 2
    assert data['timezone'] == 'Asia/Manila'


def test_storage_refuses_same_path_links_and_unrelated_tables(owner_app, tmp_path):
    target = tmp_path / 'saved.sqlite3'
    with sqlite3.connect(target) as db: db.execute('CREATE TABLE events (id TEXT)')
    for path in (target, tmp_path / 'symlink.sqlite3', tmp_path / 'hardlink.sqlite3'):
        if path.name.startswith('symlink'): path.symlink_to(target)
        if path.name.startswith('hardlink'): os.link(target, path)
        with pytest.raises(ValueError): safe_storage(path, [target])
    with pytest.raises(ValueError): safe_storage(target, [])
    owner_app.config['ANALYTICS_DATABASE'] = str(target)
    assert login(owner_app.test_client()).status_code == 503
    with sqlite3.connect(target) as db:
        assert db.execute("SELECT name FROM sqlite_master WHERE type='table'").fetchall() == [('events',)]


def test_cli_provisions_only_a_hash_with_private_permissions(owner_app):
    path = owner_app.config['OWNER_CONFIG']
    assert os.stat(path).st_mode & 0o077 == 0
    assert PASSWORD not in open(path).read()
    with pytest.raises(ValueError): write_owner(path, 'other', PASSWORD)
    with pytest.raises(ValueError): write_owner(path, 'other', 'short', replace=True)


def test_owner_setup_cannot_overwrite_unrelated_files_or_databases(tmp_path, monkeypatch):
    for name in ('events.sqlite3', 'events.json', 'notes.json'):
        path = tmp_path / name
        if name.startswith('events'):
            with sqlite3.connect(path) as db: db.execute('CREATE TABLE events (id TEXT)')
        else:
            path.write_text('{"unrelated": "keep me"}')
        original = path.read_bytes()
        with pytest.raises(ValueError): write_owner(path, 'zittomiguel', PASSWORD, replace=True)
        assert path.read_bytes() == original
    protected = tmp_path / 'protected.json'
    monkeypatch.setenv('CTF_DATABASE', str(protected))
    with pytest.raises(ValueError): write_owner(protected, 'zittomiguel', PASSWORD)
    assert not protected.exists()


def test_existing_app_registers_routes_without_setting_up_owner(tmp_path, monkeypatch):
    from backend.app import create_app
    monkeypatch.setenv('COMMUNIT_OWNER_CONFIG', str(tmp_path / 'missing-owner.json'))
    monkeypatch.setenv('COMMUNIT_ANALYTICS_DATABASE', str(tmp_path / 'analytics.sqlite3'))
    source = tmp_path / 'sources.json'
    source.write_text('{"sources": []}')
    monkeypatch.setenv('CTF_SOURCES', str(source))
    monkeypatch.setenv('CTF_ENABLE_MANUAL_FETCH', '0')
    client = create_app(tmp_path / 'events.sqlite3').test_client()
    assert client.get('/api/owner/session').json == {'configured': False, 'authenticated': False}
    assert client.get('/api/health').status_code == 200
