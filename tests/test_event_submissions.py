import json
import os
import sqlite3
import uuid
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime, timedelta, timezone

import pytest
from flask import Flask

from backend import event_submissions as intake
from backend.owner_access import register_owner, COOKIE
from backend.owner_setup import write_owner

ORIGIN = 'http://localhost'
HEADERS = {'Origin': ORIGIN, 'Sec-Fetch-Site': 'same-origin'}
PASSWORD = 'fixture-only-long-password'


@pytest.fixture
def app(tmp_path, monkeypatch):
    result = Flask(__name__)
    private = tmp_path / 'owner'
    private.mkdir(mode=0o700)
    result.config.update(TESTING=True, OWNER_CONFIG=str(private / 'config.json'),
                         ANALYTICS_DATABASE=str(private / 'analytics.sqlite3'),
                         SUBMISSIONS_DATABASE=str(private / 'submissions.sqlite3'),
                         DATABASE=str(tmp_path / 'events.sqlite3'), LEARNING_REVIEW_DATABASE='',
                         OWNER_ORIGIN=ORIGIN, RECAPTCHA_SITE_KEY='test-site-key', RECAPTCHA_PROJECT_ID='test-project', RECAPTCHA_API_KEY='test-api-key',
                         SUBMISSION_WEBHOOK_URL='', SUBMISSION_TRUSTED_PROXIES='', SUBMISSION_BLOCKED_DOMAINS='bit.ly,tinyurl.com,t.co')
    write_owner(result.config['OWNER_CONFIG'], 'zittomiguel', PASSWORD)
    register_owner(result)
    result.extensions['submission_public_events'] = lambda: []
    monkeypatch.setattr('backend.submission_security.verify_captcha', lambda token, config: 'verified')
    return result


def payload(**kwargs):
    return {'event_name': 'Community workshop',
            'event_start': (datetime.now(timezone.utc) + timedelta(days=10)).astimezone(intake.MANILA).replace(microsecond=0).isoformat(),
            'event_link': 'https://example.org/events/workshop', **kwargs}


def send(app, data=None, **kwargs):
    data = payload() if data is None else data
    return app.test_client().post('/api/event-submissions', json={**data, 'captcha_token': uuid.uuid4().hex}, headers=HEADERS, **kwargs)


def owner(app):
    client = app.test_client()
    result = client.post('/api/owner/sign-in', json={'username': 'zittomiguel', 'password': PASSWORD}, headers=HEADERS)
    assert result.status_code == 200
    return client, {**HEADERS, 'X-CSRF-Token': result.json['csrf_token']}


def queue(client, status='pending'):
    result = client.get('/api/owner/submissions?status=' + status)
    assert result.status_code == 200
    return result.json['submissions']


def test_private_flow_confirmed_publication_audit_and_no_network(app, monkeypatch):
    import socket
    monkeypatch.setattr(socket, 'create_connection', lambda *a, **k: pytest.fail('Must not connect to submitted URLs'))
    monkeypatch.setattr(socket, 'getaddrinfo', lambda *a, **k: pytest.fail('Must not resolve submitted URLs'))
    assert app.test_client().get('/api/event-submissions/config').json['enabled'] is True
    assert send(app).status_code == 202
    assert app.test_client().get('/api/event-submissions').status_code == 405
    assert app.test_client().get('/api/owner/submissions').status_code == 401
    client, headers = owner(app)
    row = queue(client)[0]
    assert row['status'] == 'pending' and row['event_start'].endswith('+08:00')
    assert 'fingerprint' not in row
    route = '/api/owner/submissions/' + row['id'] + '/review'
    assert app.test_client().post(route, json={'decision': 'approved'}, headers=HEADERS).status_code == 401
    assert client.post(route, json={'decision': 'approved'}, headers=HEADERS).status_code == 403
    assert client.post(route, json={'decision': 'approved'}, headers={**HEADERS, 'X-CSRF-Token': 'wrong'}).status_code == 403
    assert client.post(route, json={'decision': 'approved'}, headers=headers).status_code == 400
    assert client.post(route, json={'decision': 'approved', 'publish': True}, headers=headers).status_code == 200
    assert queue(client) == []
    approved = queue(client, 'approved')[0]
    assert approved['reviewed_by'] == 'zittomiguel' and approved['reviewed_at']
    assert client.post(route, json={'decision': 'rejected'}, headers=headers).status_code == 409
    assert not os.path.exists(app.config['DATABASE'])
    assert app.test_client().get('/api/event-submissions/' + row['id']).status_code == 404
    assert client.post('/api/owner/sign-out', json={}, headers=headers).status_code == 200
    assert client.get('/api/owner/submissions').status_code == 401


@pytest.mark.parametrize('headers', [{}, {'Origin': 'null'}, {'Origin': 'https://evil.org'},
    {'Origin': ORIGIN, 'Sec-Fetch-Site': 'cross-site'}, {'Origin': ORIGIN, 'Sec-Fetch-Site': 'same-site'},
    {'Origin': ORIGIN, 'Sec-Fetch-Site': 'unknown'}, {'Origin': 'http://localhost.evil.org'}])
def test_forged_origin_blocked(app, headers):
    result = app.test_client().post('/api/event-submissions', json=payload(), headers=headers)
    assert result.status_code == 403
    assert not os.path.exists(app.config['SUBMISSIONS_DATABASE'])


def test_host_forwarded_headers_cannot_define_origin_or_bypass_limit(app):
    client = app.test_client()
    result = client.post('/api/event-submissions', json=payload(), base_url='http://evil.org',
                         headers={'Origin': 'http://evil.org', 'X-Forwarded-Host': 'localhost'})
    assert result.status_code == 403
    for index in range(6):
        result = client.post('/api/event-submissions', json={**payload(event_name='Event ' + str(index)), 'captcha_token': uuid.uuid4().hex},
                             headers={**HEADERS, 'X-Forwarded-For': f'8.8.4.{index}'})
    assert result.status_code == 429
    assert 1 <= int(result.headers['Retry-After']) <= 3600


@pytest.mark.parametrize('link', [
    'javascript:alert(1)', 'data:text/html,hi', '//example.org/path', 'file:///etc/passwd',
    'https://localhost/', 'http://127.0.0.1/', 'http://127.1/', 'http://2130706433/', 'http://0x7f000001/',
    'http://169.254.169.254/latest/meta-data/', 'http://192.168.1.1/', 'http://10.0.0.1/',
    'http://[::1]/', 'http://[::ffff:127.0.0.1]/', 'https://[fe80::1]/',
    'https://224.0.0.1/', 'https://[ff02::1]/', 'https://example.local/', 'https://router.internal/',
    'https://user:password@example.org/', 'https://example.org@127.0.0.1/', 'https://%31%32%37.0.0.1/',
    'https://example.org\\@evil.org/', 'https://example.org/%0d%0aSet-Cookie:bad',
    'https://example.org/%250a', 'https://example.org/%ZZ', 'https://example.org:22/',
    'https://example.org:\u0039\u0039\u0039\u0039\u0039/', 'https://a\n.example.org/', 'https://example.org/\ud800',
])
def test_unsafe_links_rejected(app, link):
    result = send(app, payload(event_link=link))
    assert result.status_code == 400
    assert result.json['field'] == 'event_link'


@pytest.mark.parametrize('value', [None, [], {}, 'text', {'event_name': 'x'},
    payload(event_name=['name']), payload(event_name=' '), payload(event_name='x' * 181),
    payload(event_name='Hello\u202eevil'), payload(event_name='\ud800'), payload(event_name='x\x00y'),
    payload(event_start='2026-12-05'), payload(event_start='2026-12-05T12:00:00'),
    payload(event_start='2026-02-30T12:00:00+08:00'), payload(event_start='2030-01-01T12:00:00+08:00'),
    payload(event_start='2000-01-01T12:00:00Z'), payload(event_start='2026-12-05T12:00:00+20:00'),
    payload(event_link='https://example.org/' + 'a' * 2048), payload(admin=True), payload(status='approved')])
def test_strict_schema_and_date_validation(app, value):
    result = app.test_client().post('/api/event-submissions', data=json.dumps(value), content_type='application/json', headers=HEADERS)
    assert result.status_code == 400


def test_size_malformed_json_duplicates_and_content_type(app):
    client = app.test_client()
    assert client.post('/api/event-submissions', data='x' * 9000, content_type='application/json', headers=HEADERS).status_code == 413
    assert client.post('/api/event-submissions', data='{"event_name":"a","event_name":"b"}', content_type='application/json', headers=HEADERS).status_code == 400
    assert client.post('/api/event-submissions', data='[', content_type='application/json', headers=HEADERS).status_code == 400
    assert client.post('/api/event-submissions', data='[' * 2000, content_type='application/json', headers=HEADERS).status_code == 400
    assert client.post('/api/event-submissions', data=json.dumps(payload()), content_type='text/plain', headers=HEADERS).status_code == 403
    assert client.post('/api/event-submissions', json=payload(), headers={**HEADERS, 'Content-Encoding': 'gzip'}).status_code == 403


def test_injection_is_data_and_duplicates_do_not_reopen_review(app):
    data = payload(event_name="<img src=x onerror=alert(1)> '; DROP TABLE event_submissions; --")
    first = send(app, data)
    assert first.status_code == 202 and first.json == {'status': 'pending'}
    client, headers = owner(app)
    row = queue(client)[0]
    assert row['event_name'] == data['event_name']
    assert client.post('/api/owner/submissions/' + row['id'] + '/review', json={'decision': 'rejected'}, headers=headers).status_code == 200
    assert send(app, data).status_code == 409
    assert queue(client) == [] and len(queue(client, 'rejected')) == 1


def test_limits_persist_and_global_limit_bounds_counter_storage(app):
    for index in range(5):
        assert send(app, payload(event_name='Event ' + str(index), event_link=f'https://example.org/events/{index}')).status_code == 202
    assert send(app).status_code == 429
    for index in range(99):
        result = send(app, payload(event_name='global' + str(index), event_link=f'https://example.org/global/{index}'), environ_overrides={'REMOTE_ADDR': f'11.0.0.{index + 1}'})
    assert result.status_code == 429
    with sqlite3.connect(app.config['SUBMISSIONS_DATABASE']) as db:
        assert db.execute('SELECT COUNT(*) FROM event_submission_limits').fetchone()[0] <= 102
        assert db.execute("SELECT COUNT(*) FROM event_submission_limits WHERE bucket LIKE '%127.0.0.1%'").fetchone()[0] == 0


def test_queue_capacity_is_atomic_and_review_conflicts(app, monkeypatch):
    monkeypatch.setattr(intake, 'MAX_PENDING', 2)
    def submit(index):
        return send(app, payload(event_name='Event ' + str(index), event_link=f'https://example.org/events/{index}'), environ_overrides={'REMOTE_ADDR': f'11.0.0.{index + 1}'}).status_code
    with ThreadPoolExecutor(max_workers=4) as pool:
        outcomes = list(pool.map(submit, range(4)))
    assert sorted(outcomes) == [202, 202, 503, 503]
    client, _ = owner(app)
    row = queue(client)[0]
    def review(decision):
        with intake.storage(app.config['SUBMISSIONS_DATABASE']) as db:
            return intake.review(db, row['id'], decision, 'zittomiguel')
    with ThreadPoolExecutor(max_workers=2) as pool:
        reviews = list(pool.map(review, ['approved', 'rejected']))
    assert sum(isinstance(result, dict) for result in reviews) == 1
    assert 'conflict' in reviews


def test_pagination_and_bad_filters(app):
    for index in range(3):
        assert send(app, payload(event_name='Event ' + str(index), event_link=f'https://example.org/events/{index}')).status_code == 202
    client, _ = owner(app)
    first = client.get('/api/owner/submissions?limit=2').json
    second = client.get('/api/owner/submissions', query_string={'limit': 2, 'before': first['next_cursor']}).json
    assert len(first['submissions']) == 2 and len(second['submissions']) == 1 and second['next_cursor'] is None
    assert len({row['id'] for row in first['submissions'] + second['submissions']}) == 3
    for query in ['status=all', 'limit=-1', 'limit=101', 'before=!', 'before=', 'status=pending&status=rejected', 'extra=yes']:
        assert client.get('/api/owner/submissions?' + query).status_code == 400
    assert client.get('/api/owner/submissions', query_string={'status': 'approved', 'before': first['next_cursor']}).status_code == 400


@pytest.mark.parametrize('target', ['DATABASE', 'ANALYTICS_DATABASE', 'OWNER_CONFIG', 'LEARNING_REVIEW_DATABASE'])
def test_storage_collision_fails_closed(app, target):
    if target == 'LEARNING_REVIEW_DATABASE':
        app.config[target] = app.config['DATABASE']
    app.config['SUBMISSIONS_DATABASE'] = app.config[target]
    result = send(app)
    assert result.status_code == 503
    assert app.config[target] not in result.text


@pytest.mark.parametrize('mode', ['symlink', 'hardlink', 'unrelated', 'public_file', 'public_directory'])
def test_storage_filesystem_boundaries(app, tmp_path, mode):
    path = app.config['SUBMISSIONS_DATABASE']
    unrelated = tmp_path / 'unrelated.sqlite3'
    with sqlite3.connect(unrelated) as db:
        db.execute('CREATE TABLE events(id TEXT)')
    before = unrelated.read_bytes()
    if mode == 'symlink': os.symlink(unrelated, path)
    if mode == 'hardlink': os.link(unrelated, path)
    if mode == 'unrelated':
        from pathlib import Path
        Path(path).write_bytes(before)
        os.chmod(path, 0o600)
    if mode == 'public_file':
        open(path, 'w').close()
        os.chmod(path, 0o644)
    if mode == 'public_directory': os.chmod(os.path.dirname(path), 0o755)
    result = send(app)
    assert result.status_code == 503 and unrelated.read_bytes() == before


def test_unconfigured_origin_owner_and_private_headers(app):
    client = app.test_client()
    for path in ['/api/event-submissions/config', '/api/owner/submissions']:
        response = client.get(path)
        assert response.headers['Cache-Control'] == 'no-store'
        assert response.headers['X-Content-Type-Options'] == 'nosniff'
        assert 'Access-Control-Allow-Origin' not in response.headers
    app.config['OWNER_ORIGIN'] = ''
    assert client.get('/api/event-submissions/config').json == {'enabled': False}
    assert send(app).status_code == 403
    app.config['OWNER_ORIGIN'] = ORIGIN
    os.unlink(app.config['OWNER_CONFIG'])
    assert client.get('/api/event-submissions/config').json == {'enabled': False}
    assert send(app).status_code == 503


def test_revoked_expired_session_and_review_schema(app):
    send(app)
    client, headers = owner(app)
    row = queue(client)[0]
    route = '/api/owner/submissions/' + row['id'] + '/review'
    for data in [{'decision': []}, {'decision': 'publish'}, {'decision': 'approved', 'title': 'x'}, None]:
        assert client.post(route, data=json.dumps(data), content_type='application/json', headers=headers).status_code == 400
    with sqlite3.connect(app.config['ANALYTICS_DATABASE']) as db:
        db.execute('UPDATE owner_sessions SET expires=0')
    assert client.get('/api/owner/submissions').status_code == 401
    assert client.post(route, json={'decision': 'approved'}, headers=headers).status_code == 401


def test_throttled_client_cannot_exhaust_other_clients_global_allowance(app):
    for index in range(105):
        result = send(app, payload(event_name='Event ' + str(index), event_link=f'https://example.org/events/{index}'))
        assert result.status_code == (202 if index < 5 else 429)
    assert send(app, environ_overrides={'REMOTE_ADDR': '11.2.3.4'}).status_code == 202


def test_empty_content_length_still_enforces_body_limit(app):
    from io import BytesIO
    response = app.test_client().open('/api/event-submissions', method='POST', headers=HEADERS,
        environ_overrides={'CONTENT_TYPE': 'application/json', 'wsgi.input': BytesIO(b'x' * 9000),
                           'wsgi.input_terminated': True, 'CONTENT_LENGTH': ''})
    assert response.status_code == 413


def test_total_cap_is_visible_to_owner(app, monkeypatch):
    monkeypatch.setattr(intake, 'MAX_TOTAL', 1)
    assert send(app).status_code == 202
    client, headers = owner(app)
    data = client.get('/api/owner/submissions').json
    assert data['capacity']['full'] is True
    row = data['submissions'][0]
    client.post('/api/owner/submissions/' + row['id'] + '/review', json={'decision': 'approved', 'publish': True}, headers=headers)
    assert send(app, payload(event_name='Second event', event_link='https://example.org/second')).status_code == 503
