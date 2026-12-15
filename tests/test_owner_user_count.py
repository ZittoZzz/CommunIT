"""Owner-only account aggregate; every store and identity here is disposable."""
import hashlib
import os
from pathlib import Path
import sqlite3
import pytest

from backend import owner_access
from backend.account_routes import register_accounts
from test_owner_analytics import owner_app, login
from test_google_owner import app as google_app, login as google_login, grant, elevate, ORIGIN


@pytest.fixture
def counted_app(owner_app, tmp_path):
    owner_app.config.update(ACCOUNTS_DATABASE=str(tmp_path / 'accounts/users.sqlite3'),
        ACCOUNTS_ENABLED=False, ACCOUNT_SECRET='disposable-count-secret-' * 3,
        ACCOUNT_EMAIL_TRANSPORT='disabled', ACCOUNT_EMAIL_CONNECTION='', ACCOUNT_EMAIL_SENDER='')
    register_accounts(owner_app)
    return owner_app


def seed(app, count):
    with app.extensions['accounts'].connect() as db:
        for n in range(count):
            db.execute('INSERT INTO account_users(id,google_sub,email,name,created_at,last_login,mail_generation) VALUES (?,?,?,?,?,?,?)',
                       (str(n), f'sub-{n}', f'private-{n}@example.test', f'Private name {n}', 1, 1, 'fixture'))
        # Reads must not perform the write connector's expired-row cleanup.
        db.execute("INSERT INTO account_flows VALUES ('expired','browser','nonce','verifier',1)")
    return Path(app.config['ACCOUNTS_DATABASE'])


def get(client):
    return client.get('/api/owner/users/count')


def test_anonymous_and_expired_sessions_never_count(counted_app, monkeypatch):
    monkeypatch.setattr(owner_access, 'registered_user_count', lambda app: pytest.fail('Unauthorized count attempted'))
    client = counted_app.test_client()
    assert get(client).status_code == 401
    assert not Path(counted_app.config['ACCOUNTS_DATABASE']).exists()
    login(client)
    with sqlite3.connect(counted_app.config['ANALYTICS_DATABASE']) as db:
        db.execute('UPDATE owner_sessions SET expires=1')
    assert get(client).status_code == 401


@pytest.mark.parametrize('count', [0, 3])
def test_current_total_is_private_and_read_only(counted_app, count):
    p = seed(counted_app, count)
    before = (hashlib.sha256(p.read_bytes()).hexdigest(), p.stat().st_mtime_ns)
    client = counted_app.test_client(); login(client)
    for query in ['', '?days=7', '?days=90']:
        response = client.get('/api/owner/users/count' + query)
        assert response.status_code == 200
        assert response.json == {'registered_users': count}
        assert response.headers['Cache-Control'] == 'no-store'
        assert 'Cookie' in response.headers['Vary']
        assert 'private-' not in response.text and 'Private name' not in response.text
    assert (hashlib.sha256(p.read_bytes()).hexdigest(), p.stat().st_mtime_ns) == before
    with sqlite3.connect(p) as db:
        assert db.execute('SELECT count(*) FROM account_flows').fetchone()[0] == 1
        if count:
            db.execute("DELETE FROM account_users WHERE id='0'")
    assert get(client).json == {'registered_users': max(0, count - 1)}


def test_missing_account_store_counts_zero_without_creating_it(counted_app):
    client = counted_app.test_client(); login(client)
    p = Path(counted_app.config['ACCOUNTS_DATABASE'])
    assert get(client).json == {'registered_users': 0}
    assert not p.exists() and not p.parent.exists()


@pytest.mark.parametrize('mode', ['corrupt', 'unrelated', 'shared', 'symlink', 'hardlink', 'permissions'])
def test_unsafe_or_unavailable_store_fails_without_exposure(counted_app, tmp_path, mode):
    p = seed(counted_app, 2)
    client = counted_app.test_client(); login(client)
    if mode == 'corrupt': p.write_bytes(b'not a database')
    elif mode == 'unrelated':
        with sqlite3.connect(p) as db: db.execute('CREATE TABLE unrelated(private TEXT)')
    elif mode == 'shared': counted_app.config['ACCOUNTS_DATABASE'] = counted_app.config['ANALYTICS_DATABASE']
    elif mode == 'symlink':
        link = tmp_path / 'link.sqlite3'; link.symlink_to(p); counted_app.config['ACCOUNTS_DATABASE'] = str(link)
    elif mode == 'hardlink': os.link(p, tmp_path / 'hardlink.sqlite3')
    else: p.chmod(0o644)
    before = p.read_bytes()
    response = get(client)
    assert response.status_code == 503
    assert 'registered_users' not in response.json
    assert str(tmp_path) not in response.text
    assert p.read_bytes() == before


def test_google_owner_count_respects_grant_revocation(google_app, monkeypatch):
    app = google_app
    owner, session = google_login(app, monkeypatch)
    assert owner.get('/api/owner/users/count', base_url=ORIGIN).status_code == 401
    grant(app); elevate(owner, session)
    other, _ = google_login(app, monkeypatch, sub='second-sub', email='second@example.test')
    assert other.get('/api/owner/users/count', base_url=ORIGIN).status_code == 401
    assert owner.get('/api/owner/users/count', base_url=ORIGIN).json == {'registered_users': 2}
    Path(app.config['OWNER_GOOGLE_CONFIG']).unlink()
    assert owner.get('/api/owner/users/count', base_url=ORIGIN).status_code == 401
