"""Owner elevation uses an explicit subject grant and remains independently revocable."""
import json
import os
from pathlib import Path
import sqlite3
import time
from urllib.parse import parse_qs, urlsplit

from flask import Flask
import pytest

from backend import account_routes
from backend.account_routes import COOKIE as ACCOUNT_COOKIE, register_accounts
from backend.owner_access import COOKIE as OWNER_COOKIE, register_owner
from backend.owner_google import grant_owner, read_grant, revoke_owner
from backend.owner_setup import write_owner

ORIGIN = 'https://communit.example'
PASSWORD = 'disposable-owner-password'
EMAIL = 'manual-owner@example.com'


@pytest.fixture
def app(tmp_path):
    app = Flask(__name__)
    app.config.update(TESTING=True, ACCOUNTS_ENABLED=True,
                      ACCOUNTS_DATABASE=str(tmp_path / 'accounts/accounts.sqlite3'),
                      ACCOUNT_SECRET='disposable-account-secret-' * 3,
                      GOOGLE_CLIENT_ID='test.apps.googleusercontent.com', GOOGLE_CLIENT_SECRET='fixture-secret',
                      ACCOUNT_ORIGIN=ORIGIN, ACCOUNT_EMAIL_TRANSPORT='disabled',
                      ACCOUNT_EMAIL_CONNECTION='', ACCOUNT_EMAIL_SENDER='',
                      OWNER_CONFIG=str(tmp_path / 'owner/config.json'),
                      OWNER_GOOGLE_CONFIG=str(tmp_path / 'owner/google-owner.json'),
                      OWNER_ORIGIN=ORIGIN, ANALYTICS_DATABASE=str(tmp_path / 'owner/analytics.sqlite3'),
                      SUBMISSIONS_DATABASE=str(tmp_path / 'owner/submissions.sqlite3'),
                      DATABASE=str(tmp_path / 'events.sqlite3'), LEARNING_REVIEW_DATABASE='',
                      ANALYTICS_ENABLED=False, ANALYTICS_ALLOW_LOCAL=False)
    write_owner(app.config['OWNER_CONFIG'], 'existing-owner', PASSWORD)
    app.extensions['account_public_events'] = lambda: []
    app.extensions['account_public_programs'] = lambda: []
    # This matches the real application's registration order.
    register_owner(app)
    register_accounts(app)
    return app


def post(client, path, body=None, csrf=None, method='POST', **kwargs):
    return client.open(path, base_url=ORIGIN, method=method, json={} if body is None else body,
                       headers={'Origin': ORIGIN, **({'X-CSRF-Token': csrf} if csrf else {})}, **kwargs)


def login(app, monkeypatch, client=None, *, sub='existing-owner-sub', email=EMAIL):
    client = client or app.test_client()
    start = post(client, '/api/account/google/start')
    assert start.status_code == 200
    state = parse_qs(urlsplit(start.json['authorization_url']).query)['state'][0]
    monkeypatch.setattr(account_routes, 'google_identity', lambda *args: {
        'sub': sub, 'email': email, 'email_verified': True, 'name': 'Fixture member'})
    result = client.get('/api/account/google/callback', base_url=ORIGIN, query_string={'state': state, 'code': 'fixture-code'})
    assert result.status_code == 303 and 'auth_error' not in result.location
    return client, client.get('/api/account/session', base_url=ORIGIN).json


def grant(app, **kwargs):
    return grant_owner(email=kwargs.pop('email', EMAIL), accounts_database=app.config['ACCOUNTS_DATABASE'],
                       owner_config=app.config['OWNER_CONFIG'], grant_config=app.config['OWNER_GOOGLE_CONFIG'], **kwargs)


def elevate(client, session):
    result = post(client, '/api/account/owner-session', csrf=session['csrf_token'])
    assert result.status_code == 200
    assert result.json == {'redirect_url': '/?owner=analytics'}
    return result


def owner_session(client):
    return client.get('/api/owner/session', base_url=ORIGIN).json


def test_grant_is_explicit_existing_subject_and_private(app, monkeypatch):
    client, session = login(app, monkeypatch)
    assert session['owner_access'] is False and session['owner_reauth_required'] is False
    assert post(client, '/api/account/owner-session', csrf=session['csrf_token']).status_code == 403
    config = Path(app.config['OWNER_CONFIG']).read_bytes()
    accounts = Path(app.config['ACCOUNTS_DATABASE']).read_bytes()
    assert grant(app, email=EMAIL.upper())
    path = Path(app.config['OWNER_GOOGLE_CONFIG'])
    value = read_grant(path)
    assert value['account_id'] == session['user']['id'] and value['google_sub'] == 'existing-owner-sub'
    assert value['email'] == EMAIL and path.stat().st_mode & 0o777 == 0o600
    assert path.parent.stat().st_mode & 0o777 == 0o700
    assert Path(app.config['OWNER_CONFIG']).read_bytes() == config
    assert Path(app.config['ACCOUNTS_DATABASE']).read_bytes() == accounts
    before = path.read_bytes()
    assert grant(app) is False and path.read_bytes() == before
    session = client.get('/api/account/session', base_url=ORIGIN).json
    assert session['owner_access'] and not session['owner_reauth_required']
    response = elevate(client, session)
    cookie = response.headers['Set-Cookie']
    assert all(part in cookie for part in ('HttpOnly', 'Secure', 'SameSite=Strict', 'Path=/api'))
    assert owner_session(client)['authenticated']
    assert client.get('/api/owner/analytics', base_url=ORIGIN).status_code == 200
    assert client.get('/api/owner/submissions', base_url=ORIGIN).status_code == 200
    assert response.headers['Cache-Control'] == 'no-store'


def test_subject_cannot_be_substituted_by_same_email(app, monkeypatch):
    client, session = login(app, monkeypatch)
    grant(app)
    other, other_session = login(app, monkeypatch, sub='different-subject')
    assert not other_session['owner_access']
    assert post(other, '/api/account/owner-session', csrf=other_session['csrf_token']).status_code == 403
    with pytest.raises(ValueError, match='Exactly one'):
        grant(app)
    elevate(client, session)


def test_no_future_account_allowlist_or_unrelated_grant_overwrite(app, monkeypatch):
    login(app, monkeypatch)
    with pytest.raises(ValueError, match='Exactly one'):
        grant(app, email='future@example.com')
    assert not Path(app.config['OWNER_GOOGLE_CONFIG']).exists()
    grant(app)
    original = Path(app.config['OWNER_GOOGLE_CONFIG']).read_bytes()
    login(app, monkeypatch, sub='different-subject', email='other@example.com')
    with pytest.raises(ValueError, match='different'):
        grant(app, email='other@example.com')
    assert Path(app.config['OWNER_GOOGLE_CONFIG']).read_bytes() == original
    assert grant(app, email='other@example.com', replace=True)


def test_bridge_requires_session_exact_origin_csrf_and_empty_payload(app, monkeypatch):
    client, session = login(app, monkeypatch)
    grant(app)
    assert post(app.test_client(), '/api/account/owner-session').status_code == 401
    assert post(client, '/api/account/owner-session').status_code == 403
    assert post(client, '/api/account/owner-session', {'email': EMAIL}, session['csrf_token']).status_code == 400
    assert post(client, '/api/account/owner-session', {'role': 'owner'}, session['csrf_token']).status_code == 400
    for origin in ('https://evil.example', 'null', ''):
        result = client.post('/api/account/owner-session', base_url=ORIGIN, json={},
                             headers={'Origin': origin, 'X-CSRF-Token': session['csrf_token']})
        assert result.status_code == 403
    result = client.post('/api/account/owner-session', base_url=ORIGIN, json={},
                         headers={'Origin': ORIGIN, 'X-CSRF-Token': session['csrf_token'], 'Sec-Fetch-Site': 'cross-site'})
    assert result.status_code == 403
    assert not owner_session(client)['authenticated']


def test_recent_auth_required_and_refreshed_by_google(app, monkeypatch):
    client, session = login(app, monkeypatch)
    grant(app)
    with app.extensions['accounts'].connect() as db:
        db.execute('UPDATE account_sessions SET created_at=?', (int(time.time()) - 901,))
    snapshot = client.get('/api/account/session', base_url=ORIGIN).json
    assert snapshot['owner_access'] and snapshot['owner_reauth_required']
    assert post(client, '/api/account/owner-session', csrf=session['csrf_token']).status_code == 409
    client, recent = login(app, monkeypatch, client)
    assert not recent['owner_reauth_required']
    elevate(client, recent)


@pytest.mark.parametrize('change', ['grant_removed', 'grant_changed', 'grant_insecure', 'grant_invalid',
                                   'account_signout', 'account_delete', 'account_expiry', 'account_email',
                                   'account_subject', 'account_rotation', 'account_secret', 'accounts_disabled',
                                   'owner_password', 'missing_link'])
def test_every_owner_endpoint_rechecks_binding_and_revocation(app, monkeypatch, change):
    client, session = login(app, monkeypatch)
    grant(app)
    elevate(client, session)
    owner_csrf = owner_session(client)['csrf_token']
    if change == 'grant_removed':
        assert revoke_owner(grant_config=app.config['OWNER_GOOGLE_CONFIG'])
    elif change == 'grant_changed':
        path = Path(app.config['OWNER_GOOGLE_CONFIG'])
        value = json.loads(path.read_text()); value['generation'] = 'f' * 64
        path.write_text(json.dumps(value))
    elif change == 'grant_insecure':
        os.chmod(app.config['OWNER_GOOGLE_CONFIG'], 0o644)
    elif change == 'grant_invalid':
        Path(app.config['OWNER_GOOGLE_CONFIG']).write_text('{}')
    elif change == 'account_signout':
        assert post(client, '/api/account/sign-out', csrf=session['csrf_token']).status_code == 200
    elif change == 'account_delete':
        assert post(client, '/api/account', {'confirm': True}, session['csrf_token'], 'DELETE').status_code == 200
    elif change in ('account_expiry', 'account_email', 'account_subject'):
        with app.extensions['accounts'].connect() as db:
            if change == 'account_expiry': db.execute('UPDATE account_sessions SET expires=1')
            if change == 'account_email': db.execute("UPDATE account_users SET email='changed@example.com'")
            if change == 'account_subject': db.execute("UPDATE account_users SET google_sub='changed-subject'")
    elif change == 'account_rotation':
        login(app, monkeypatch, client)
    elif change == 'account_secret':
        app.config['ACCOUNT_SECRET'] = 'rotated-disposable-account-secret' * 3
    elif change == 'accounts_disabled':
        app.config['ACCOUNTS_ENABLED'] = False
    elif change == 'owner_password':
        write_owner(app.config['OWNER_CONFIG'], 'existing-owner', 'new-disposable-owner-password', replace=True)
    elif change == 'missing_link':
        with sqlite3.connect(app.config['ANALYTICS_DATABASE']) as db:
            db.execute('DELETE FROM owner_google_sessions')
    assert not owner_session(client)['authenticated']
    assert client.get('/api/owner/analytics', base_url=ORIGIN).status_code == 401
    assert client.get('/api/owner/submissions', base_url=ORIGIN).status_code == 401
    assert post(client, '/api/owner/submissions/' + 'a' * 32 + '/review',
                {'decision': 'approved'}, owner_csrf).status_code == 401
    assert post(client, '/api/owner/sign-out', csrf=owner_csrf).status_code == 401


def test_owner_logout_keeps_public_session_and_password_fallback(app, monkeypatch):
    client, session = login(app, monkeypatch)
    grant(app)
    elevate(client, session)
    csrf = owner_session(client)['csrf_token']
    assert post(client, '/api/owner/sign-out', csrf=csrf).status_code == 200
    assert client.get('/api/account/session', base_url=ORIGIN).json['authenticated']
    revoke_owner(grant_config=app.config['OWNER_GOOGLE_CONFIG'])
    result = post(client, '/api/owner/sign-in', {'username': 'existing-owner', 'password': PASSWORD})
    assert result.status_code == 200 and result.json['authenticated']
    assert post(client, '/api/account/sign-out', csrf=session['csrf_token']).status_code == 200
    assert owner_session(client)['authenticated']
    assert client.get('/api/owner/submissions', base_url=ORIGIN).status_code == 200


def test_expiry_bound_and_one_elevation_per_public_session(app, monkeypatch):
    client, session = login(app, monkeypatch)
    grant(app)
    expires = int(time.time()) + 300
    with app.extensions['accounts'].connect() as db:
        db.execute('UPDATE account_sessions SET expires=?', (expires,))
    elevate(client, session)
    old_cookie = client.get_cookie(OWNER_COOKIE, domain='communit.example', path='/api').value
    client.delete_cookie(OWNER_COOKIE, domain='communit.example', path='/api')
    elevate(client, session)
    with sqlite3.connect(app.config['ANALYTICS_DATABASE']) as db:
        assert db.execute('SELECT count(*) FROM owner_sessions').fetchone()[0] == 1
        assert db.execute('SELECT count(*) FROM owner_google_sessions').fetchone()[0] == 1
        assert db.execute('SELECT expires FROM owner_sessions').fetchone()[0] == expires
    client.set_cookie(OWNER_COOKIE, old_cookie, domain='communit.example', path='/api')
    assert not owner_session(client)['authenticated']


def test_regrant_does_not_revive_old_owner_cookie(app, monkeypatch):
    client, session = login(app, monkeypatch)
    grant(app); elevate(client, session)
    revoke_owner(grant_config=app.config['OWNER_GOOGLE_CONFIG'])
    grant(app)
    assert not owner_session(client)['authenticated']


def test_deleted_and_recreated_account_is_not_automatically_promoted(app, monkeypatch):
    client, session = login(app, monkeypatch)
    grant(app); elevate(client, session)
    post(client, '/api/account', {'confirm': True}, session['csrf_token'], 'DELETE')
    client, new = login(app, monkeypatch, client)
    assert new['user']['id'] != session['user']['id'] and not new['owner_access']
    assert post(client, '/api/account/owner-session', csrf=new['csrf_token']).status_code == 403


@pytest.mark.parametrize('mode', ['missing', 'unrelated', 'symlink'])
def test_bound_storage_failure_is_closed_and_does_not_create_accounts(app, monkeypatch, tmp_path, mode):
    client, session = login(app, monkeypatch)
    grant(app); elevate(client, session)
    original = Path(app.config['ACCOUNTS_DATABASE'])
    alternate = tmp_path / 'unavailable.sqlite3'
    if mode == 'unrelated':
        with sqlite3.connect(alternate) as db:
            db.execute('CREATE TABLE unrelated(id TEXT)')
        os.chmod(alternate, 0o600)
    elif mode == 'symlink':
        alternate.symlink_to(original)
    app.config['ACCOUNTS_DATABASE'] = str(alternate)
    response = client.get('/api/owner/analytics', base_url=ORIGIN)
    assert response.status_code == 503
    if mode == 'missing': assert not alternate.exists()
    assert client.get('/api/owner/submissions', base_url=ORIGIN).status_code == 503


@pytest.mark.parametrize('mode', ['owner', 'accounts', 'symlink', 'hardlink', 'unrelated', 'public_directory'])
def test_grant_path_is_private_separate_and_never_overwrites(app, monkeypatch, tmp_path, mode):
    login(app, monkeypatch)
    original_owner = Path(app.config['OWNER_CONFIG']).read_bytes()
    original_accounts = Path(app.config['ACCOUNTS_DATABASE']).read_bytes()
    path = tmp_path / 'owner/other.json'
    if mode == 'owner': path = Path(app.config['OWNER_CONFIG'])
    elif mode == 'accounts': path = Path(app.config['ACCOUNTS_DATABASE'])
    elif mode == 'symlink': path.symlink_to(app.config['OWNER_CONFIG'])
    elif mode == 'hardlink': os.link(app.config['OWNER_CONFIG'], path)
    elif mode == 'unrelated': path.write_text('{"other":true}'); os.chmod(path, 0o600)
    elif mode == 'public_directory':
        path = tmp_path / 'public/grant.json'; path.parent.mkdir(mode=0o755)
    app.config['OWNER_GOOGLE_CONFIG'] = str(path)
    with pytest.raises((ValueError, sqlite3.Error)):
        grant(app)
    assert Path(app.config['OWNER_CONFIG']).read_bytes() == original_owner
    assert Path(app.config['ACCOUNTS_DATABASE']).read_bytes() == original_accounts


def test_preferences_snapshot_preserves_owner_auth_age(app, monkeypatch):
    client, session = login(app, monkeypatch)
    grant(app)
    result = post(client, '/api/account/preferences', {'weekly_digest': False, 'include_learning': False}, session['csrf_token'], 'PATCH')
    assert result.status_code == 200 and result.json['owner_access'] and not result.json['owner_reauth_required']


def test_owner_cookie_alone_can_check_bound_session_without_public_cookie_path(app, monkeypatch):
    client, session = login(app, monkeypatch)
    grant(app); elevate(client, session)
    # Browsers do not send the /api/account cookie on /api/owner requests.
    client.delete_cookie(ACCOUNT_COOKIE, domain='communit.example', path='/api/account')
    assert owner_session(client)['authenticated']
    with app.extensions['accounts'].connect() as db:
        db.execute('DELETE FROM account_sessions')
    assert not owner_session(client)['authenticated']
