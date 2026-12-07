import hashlib
import os
from pathlib import Path
import sqlite3
import time
from urllib.parse import parse_qs, urlsplit

from flask import Flask
import pytest

from backend import account_routes
from backend.account_routes import COOKIE, FLOW_COOKIE, register_accounts

ORIGIN = 'https://communit.example'


@pytest.fixture
def account_app(tmp_path):
    app = Flask(__name__)
    app.config.update(TESTING=True, ACCOUNTS_ENABLED=True,
                      ACCOUNTS_DATABASE=str(tmp_path / 'private/accounts.sqlite3'),
                      ACCOUNT_SECRET='isolated-test-secret-' * 3,
                      GOOGLE_CLIENT_ID='test.apps.googleusercontent.com', GOOGLE_CLIENT_SECRET='test-secret',
                      ACCOUNT_ORIGIN=ORIGIN, ACCOUNT_EMAIL_TRANSPORT='disabled',
                      ACCOUNT_EMAIL_CONNECTION='', ACCOUNT_EMAIL_SENDER='')
    app.extensions['account_public_events'] = lambda: [{'id': 'event-1', 'name': 'Community meetup', 'organizer': 'Community', 'section': 'upcoming', 'start': {'value': '2099-01-01'}}]
    app.extensions['account_public_programs'] = lambda: []
    register_accounts(app)
    return app


def post(client, path, value=None, csrf=None, method='POST'):
    return client.open('/api/account' + path, base_url=ORIGIN, method=method,
                       json={} if value is None else value,
                       headers={'Origin': ORIGIN, **({'X-CSRF-Token': csrf} if csrf else {})})


def login(app, monkeypatch, client=None, sub='google-sub-1', email='member@example.com'):
    client = client or app.test_client()
    response = post(client, '/google/start')
    assert response.status_code == 200
    query = parse_qs(urlsplit(response.json['authorization_url']).query)
    monkeypatch.setattr(account_routes, 'google_identity', lambda *args: {'sub': sub, 'email': email, 'email_verified': True, 'name': 'Community member'})
    callback = client.get('/api/account/google/callback', query_string={'state': query['state'][0], 'code': 'disposable-code'}, base_url=ORIGIN)
    assert callback.status_code == 303 and 'auth_error' not in callback.location
    session = client.get('/api/account/session', base_url=ORIGIN).json
    assert session['authenticated']
    return client, session


@pytest.mark.parametrize('setting,value', [('ACCOUNTS_ENABLED', False), ('ACCOUNT_SECRET', 'short'), ('GOOGLE_CLIENT_SECRET', ''), ('GOOGLE_CLIENT_ID', ''), ('ACCOUNT_ORIGIN', ''), ('ACCOUNT_ORIGIN', 'http://public.example')])
def test_disabled_or_incomplete_creates_no_database(account_app, setting, value):
    account_app.config[setting] = value
    client = account_app.test_client()
    response = client.get('/api/account/session', base_url=ORIGIN)
    assert response.status_code == 200 and not response.json['configured']
    assert post(client, '/google/start').status_code == 503
    assert not Path(account_app.config['ACCOUNTS_DATABASE']).exists()


def test_google_flow_binding_pkce_cookie_and_replay(account_app, monkeypatch):
    client = account_app.test_client()
    response = post(client, '/google/start')
    params = parse_qs(urlsplit(response.json['authorization_url']).query)
    assert params['scope'] == ['openid email profile']
    assert params['code_challenge_method'] == ['S256']
    assert params['redirect_uri'] == [ORIGIN + '/api/account/google/callback']
    assert 'HttpOnly' in response.headers['Set-Cookie'] and 'Secure' in response.headers['Set-Cookie'] and 'SameSite=Lax' in response.headers['Set-Cookie']
    store = account_app.extensions['accounts']
    with store.connect() as db:
        row = db.execute('SELECT * FROM account_flows').fetchone()
        import base64
        assert params['code_challenge'][0] == base64.urlsafe_b64encode(hashlib.sha256(row['verifier'].encode()).digest()).decode().rstrip('=')
        assert row['state'] != params['state'][0]
    calls = []
    monkeypatch.setattr(account_routes, 'google_identity', lambda *args: calls.append(args) or {'sub': 'subject', 'email': 'user@gmail.com', 'email_verified': True, 'name': 'Member'})
    query = {'state': params['state'][0], 'code': 'code'}
    attacker = account_app.test_client()
    assert 'invalid' in attacker.get('/api/account/google/callback', query_string=query, base_url=ORIGIN).location
    assert not calls
    result = client.get('/api/account/google/callback', query_string=query, base_url=ORIGIN)
    assert 'auth_error' not in result.location and len(calls) == 1
    assert 'HttpOnly' in result.headers.getlist('Set-Cookie')[-1]
    assert 'SameSite=Strict' in result.headers.getlist('Set-Cookie')[-1]
    assert 'auth_error' in client.get('/api/account/google/callback', query_string=query, base_url=ORIGIN).location
    assert len(calls) == 1
    assert not client.get_cookie(FLOW_COOKIE, domain='communit.example', path='/api/account/google')


def test_cancelled_flow_consumed_without_echo(account_app, monkeypatch):
    client = account_app.test_client()
    value = post(client, '/google/start').json
    state = parse_qs(urlsplit(value['authorization_url']).query)['state'][0]
    monkeypatch.setattr(account_routes, 'google_identity', lambda *args: pytest.fail('No exchange on cancellation'))
    result = client.get('/api/account/google/callback', query_string={'state': state, 'error': '<script>secret</script>'}, base_url=ORIGIN)
    assert result.location == ORIGIN + '/?view=account&auth_error=cancelled'
    with account_app.extensions['accounts'].connect() as db:
        assert db.execute('SELECT count(*) FROM account_flows').fetchone()[0] == 0


@pytest.mark.parametrize('claims', [
    {'sub': '', 'email': 'user@gmail.com', 'email_verified': True},
    {'sub': 'subject', 'email': 'user@gmail.com', 'email_verified': 'true'},
    {'sub': 'subject', 'email': 'bad\r\nBcc:test@example.com', 'email_verified': True},
    {'sub': 'subject', 'email': 'user@gmail.com', 'email_verified': True, 'name': '<name>\n'},
])
def test_invalid_identity_never_creates_account(account_app, monkeypatch, claims):
    client = account_app.test_client()
    state = parse_qs(urlsplit(post(client, '/google/start').json['authorization_url']).query)['state'][0]
    monkeypatch.setattr(account_routes, 'google_identity', lambda *args: claims)
    result = client.get('/api/account/google/callback', query_string={'state': state, 'code': 'code'}, base_url=ORIGIN)
    assert 'unavailable' in result.location
    assert not client.get('/api/account/session', base_url=ORIGIN).json['authenticated']


def test_same_email_different_google_subject_not_linked(account_app, monkeypatch):
    _, first = login(account_app, monkeypatch)
    _, second = login(account_app, monkeypatch, sub='another-subject')
    assert first['user']['id'] != second['user']['id']


def test_email_change_invalidates_consent_pending_mail_and_other_sessions(account_app, monkeypatch):
    client, first = login(account_app, monkeypatch)
    post(client, '/preferences', {'weekly_digest': True, 'include_learning': True}, first['csrf_token'], 'PATCH')
    other, changed = login(account_app, monkeypatch, email='changed@gmail.com')
    assert changed['user']['id'] == first['user']['id']
    assert changed['preferences']['weekly_digest'] is False and not changed['email_confirmed']
    assert not client.get('/api/account/session', base_url=ORIGIN).json['authenticated']
    with account_app.extensions['accounts'].connect() as db:
        assert db.execute('SELECT count(*) FROM account_outbox').fetchone()[0] == 0


def test_mutations_require_origin_json_and_csrf(account_app, monkeypatch):
    client, session = login(account_app, monkeypatch)
    assert post(client, '/saved/event-1', method='PUT').status_code == 403
    for origin in ('https://other.example', 'null', ''):
        response = client.put('/api/account/saved/event-1', base_url=ORIGIN, json={}, headers={'Origin': origin, 'X-CSRF-Token': session['csrf_token']})
        assert response.status_code == 403
    assert client.post('/api/account/sign-out', base_url=ORIGIN, data='{}', headers={'Origin': ORIGIN}).status_code == 403
    assert post(client, '/saved/event-1', {'padding': 'x' * 5000}, session['csrf_token'], 'PUT').status_code == 413


def test_saves_are_private_and_currently_published(account_app, monkeypatch):
    client, session = login(account_app, monkeypatch)
    assert post(client, '/saved/private-id', csrf=session['csrf_token'], method='PUT').status_code == 404
    assert post(client, '/saved/event-1', csrf=session['csrf_token'], method='PUT').json['saved_event_ids'] == ['event-1']
    assert client.get('/api/account/saved', base_url=ORIGIN).json['events'][0]['id'] == 'event-1'
    other, _ = login(account_app, monkeypatch, sub='other')
    assert other.get('/api/account/saved', base_url=ORIGIN).json['events'] == []
    account_app.extensions['account_public_events'] = lambda: []
    assert client.get('/api/account/saved', base_url=ORIGIN).json == {'events': [], 'unavailable_count': 1}
    assert post(client, '/saved/event-1', csrf=session['csrf_token'], method='DELETE').json['saved_event_ids'] == []


@pytest.mark.parametrize('payload', [{'weekly_digest': 1, 'include_learning': False}, {'weekly_digest': True}, {'weekly_digest': True, 'include_learning': False, 'role': 'owner'}])
def test_preferences_strict_and_opt_in(account_app, monkeypatch, payload):
    client, session = login(account_app, monkeypatch)
    assert session['preferences'] == {'weekly_digest': False, 'include_learning': False}
    assert post(client, '/preferences', payload, session['csrf_token'], 'PATCH').status_code == 400


def test_signout_and_account_deletion_revoke_sessions(account_app, monkeypatch):
    client, session = login(account_app, monkeypatch)
    assert post(client, '/sign-out', csrf=session['csrf_token']).status_code == 200
    assert not client.get('/api/account/session', base_url=ORIGIN).json['authenticated']
    client, session = login(account_app, monkeypatch)
    post(client, '/saved/event-1', csrf=session['csrf_token'], method='PUT')
    post(client, '/preferences', {'weekly_digest': True, 'include_learning': False}, session['csrf_token'], 'PATCH')
    assert post(client, '', {'confirm': False}, session['csrf_token'], 'DELETE').status_code == 400
    with account_app.extensions['accounts'].connect() as db:
        db.execute('UPDATE account_sessions SET created_at=?', (int(time.time()) - 901,))
    assert post(client, '', {'confirm': True}, session['csrf_token'], 'DELETE').status_code == 409
    client, session = login(account_app, monkeypatch, client)
    assert post(client, '', {'confirm': True}, session['csrf_token'], 'DELETE').json['deleted']
    with account_app.extensions['accounts'].connect() as db:
        for table in ('account_users', 'account_sessions', 'account_saved', 'account_outbox'):
            assert db.execute('SELECT count(*) FROM ' + table).fetchone()[0] == 0


@pytest.mark.parametrize('key', ['DATABASE', 'LEARNING_REVIEW_DATABASE', 'OWNER_CONFIG', 'ANALYTICS_DATABASE', 'SUBMISSIONS_DATABASE'])
def test_storage_rejects_protected_paths(account_app, tmp_path, key):
    protected = tmp_path / 'protected.sqlite3'
    protected.write_bytes(b'unchanged protected data')
    account_app.config[key] = str(protected)
    account_app.config['ACCOUNTS_DATABASE'] = str(protected)
    response = account_app.test_client().get('/api/account/session', base_url=ORIGIN)
    assert response.status_code == 503 and protected.read_bytes() == b'unchanged protected data'


def test_storage_rejects_symlinks_hardlinks_and_unrelated_schema(account_app, tmp_path):
    protected = tmp_path / 'listing.sqlite3'
    with sqlite3.connect(protected) as db:
        db.execute('CREATE TABLE events(id TEXT)')
    before = protected.read_bytes()
    account_app.config['ACCOUNTS_DATABASE'] = str(protected)
    assert account_app.test_client().get('/api/account/session', base_url=ORIGIN).status_code == 503
    alias = tmp_path / 'alias.sqlite3'; alias.symlink_to(protected)
    account_app.config['ACCOUNTS_DATABASE'] = str(alias)
    assert account_app.test_client().get('/api/account/session', base_url=ORIGIN).status_code == 503
    alias.unlink(); os.link(protected, alias)
    account_app.config['DATABASE'] = str(protected)
    assert account_app.test_client().get('/api/account/session', base_url=ORIGIN).status_code == 503
    assert protected.read_bytes() == before


def test_no_cache_and_persistent_login_limits(account_app):
    client = account_app.test_client()
    response = client.get('/api/account/session', base_url=ORIGIN)
    assert response.headers['Cache-Control'] == 'no-store'
    assert response.headers['Referrer-Policy'] == 'no-referrer'
    for _ in range(15):
        assert post(client, '/google/start').status_code == 200
    assert post(account_app.test_client(), '/google/start').status_code == 429
    assert Path(account_app.config['ACCOUNTS_DATABASE']).stat().st_mode & 0o777 == 0o600


@pytest.fixture(scope='module')
def google_signing_keys():
    from cryptography import x509
    from cryptography.hazmat.primitives import hashes, serialization
    from cryptography.hazmat.primitives.asymmetric import rsa
    from cryptography.x509.oid import NameOID
    from datetime import datetime, timedelta, timezone
    key = rsa.generate_private_key(public_exponent=65537, key_size=2048)
    name = x509.Name([x509.NameAttribute(NameOID.COMMON_NAME, 'isolated-google-fixture')])
    cert = (x509.CertificateBuilder().subject_name(name).issuer_name(name).public_key(key.public_key())
            .serial_number(1).not_valid_before(datetime.now(timezone.utc) - timedelta(days=1))
            .not_valid_after(datetime.now(timezone.utc) + timedelta(days=1)).sign(key, hashes.SHA256()))
    return key.private_bytes(serialization.Encoding.PEM, serialization.PrivateFormat.PKCS8, serialization.NoEncryption()), cert.public_bytes(serialization.Encoding.PEM).decode()


@pytest.mark.parametrize('change', [{}, {'aud': 'other-client'}, {'iss': 'https://attacker.example'}, {'nonce': 'other-browser'}, {'azp': 'other-client'}, {'email_verified': 'true'}, {'exp': 1}, {'iat': 9999999999}, {'tamper': True}])
def test_real_signed_google_tokens_verify_claims(account_app, monkeypatch, google_signing_keys, change):
    import json
    from google.auth import jwt
    from google.auth.crypt import RSASigner
    private, cert = google_signing_keys
    claims = {'iss': 'https://accounts.google.com', 'aud': account_app.config['GOOGLE_CLIENT_ID'], 'sub': 'subject', 'email': 'user@gmail.com', 'email_verified': True, 'nonce': 'expected-nonce', 'iat': int(time.time()), 'exp': int(time.time()) + 300, **change}
    token = jwt.encode(RSASigner.from_string(private), claims, key_id='fixture-key').decode()
    if change.get('tamper'):
        header, payload, signature = token.split('.')
        token = '.'.join((header, payload, ('A' if signature[0] != 'A' else 'B') + signature[1:]))
    class Response:
        def __init__(self, value):
            self.content = json.dumps(value).encode(); self.status_code = 200; self.headers = {}
        def raise_for_status(self): pass
        def close(self): pass
        def iter_content(self, size):
            yield self.content[:20]; yield self.content[20:]
    class Transport:
        def __enter__(self): return self
        def __exit__(self, *args): pass
        def close(self): pass
        def post(self, url, **kwargs):
            assert url == 'https://oauth2.googleapis.com/token' and kwargs['allow_redirects'] is False
            return Response({'id_token': token})
        def request(self, method, url, **kwargs):
            assert url.startswith('https://www.googleapis.com/') and kwargs['timeout'] == 10
            return Response({'fixture-key': cert})
    monkeypatch.setattr(account_routes.requests, 'Session', Transport)
    if change:
        with pytest.raises(Exception):
            account_routes.google_identity(account_app.config, 'code', 'verifier', 'expected-nonce')
    else:
        assert account_routes.google_identity(account_app.config, 'code', 'verifier', 'expected-nonce')['sub'] == 'subject'


def test_account_cookie_does_not_authenticate_owner(account_app, monkeypatch, tmp_path):
    from backend.owner_access import register_owner
    from backend.owner_setup import write_owner
    account_app.config.update(OWNER_CONFIG=str(tmp_path / 'owner.json'), ANALYTICS_DATABASE=str(tmp_path / 'owner.sqlite3'), OWNER_ORIGIN=ORIGIN)
    write_owner(account_app.config['OWNER_CONFIG'], 'owner', 'isolated-owner-password')
    register_owner(account_app)
    client, _ = login(account_app, monkeypatch)
    assert client.get('/api/owner/analytics', base_url=ORIGIN).status_code == 401
    other = account_app.test_client()
    response = other.post('/api/owner/sign-in', base_url=ORIGIN, json={'username': 'owner', 'password': 'isolated-owner-password'}, headers={'Origin': ORIGIN})
    assert response.json['authenticated']
    assert not other.get('/api/account/session', base_url=ORIGIN).json['authenticated']
