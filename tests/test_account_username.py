import sqlite3
from pathlib import Path
from concurrent.futures import ThreadPoolExecutor

import pytest

from backend.account_store import SCHEMA
from backend.account_profile import username, random_username
from test_accounts import account_app, login, post, ORIGIN


def change(client, session, value):
    return post(client, '/profile', {'username': value}, session['csrf_token'], 'PATCH')


def test_profile_optional_persistent_and_separate_from_google(account_app, monkeypatch):
    client, session = login(account_app, monkeypatch)
    assert username(session['user']['username']) == session['user']['username']
    assert session['username_setup_pending'] is True
    changed = change(client, session, '  Ｂayan_Dev  ')
    assert changed.status_code == 200
    assert changed.json['user'] == session['user'] | {'username': 'Bayan_Dev'}
    assert changed.json['username_setup_pending'] is False
    assert changed.json['preferences'] == session['preferences']
    client, again = login(account_app, monkeypatch, client)
    assert again['user']['username'] == 'Bayan_Dev'
    assert change(client, again, ' ').json['user']['username'] == ''
    client, cleared = login(account_app, monkeypatch, client)
    assert cleared['user']['username'] == ''
    assert cleared['username_setup_pending'] is False


@pytest.mark.parametrize('value', [None, 123, {}, [], True, 'ab', 'a' * 31, 'x' * 121, 'abc\n', 'abc\t', 'abc\u202e', 'abc\u200d', 'a\x00bc', '<script>', 'person@example.com', '...', '😀abc'])
def test_invalid_names_never_change_profile(account_app, monkeypatch, value):
    client, session = login(account_app, monkeypatch)
    assert change(client, session, 'Bayan').status_code == 200
    assert change(client, session, value).status_code == 400
    assert client.get('/api/account/session', base_url=ORIGIN).json['user']['username'] == 'Bayan'


@pytest.mark.parametrize('value', ['Manggagawang Tech', 'José', '開発者', '𐐀' * 30, 'किरण', 'a.b-c_d', 'A12'])
def test_unicode_names_and_codepoint_limit(account_app, monkeypatch, value):
    client, session = login(account_app, monkeypatch)
    assert change(client, session, value).status_code == 200


def test_profile_guards_identity_ownership_and_no_unique_name_claim(account_app, monkeypatch):
    client, session = login(account_app, monkeypatch)
    other, second = login(account_app, monkeypatch, sub='second', email='other@example.com')
    assert change(account_app.test_client(), session, 'Bayan').status_code == 401
    assert post(client, '/profile', {'username': 'Bayan'}, method='PATCH').status_code == 403
    assert client.patch('/api/account/profile', json={'username': 'Bayan'}, base_url=ORIGIN,
                        headers={'Origin': 'https://other.example', 'X-CSRF-Token': session['csrf_token']}).status_code == 403
    for extra in ('id', 'name', 'email', 'google_sub', 'owner_access'):
        assert post(client, '/profile', {'username': 'Bayan', extra: second['user']['id']}, session['csrf_token'], 'PATCH').status_code == 400
    assert change(client, session, 'Bayan').status_code == 200
    assert change(other, second, 'Bayan').status_code == 200
    assert change(client, session, 'Changed').status_code == 200
    assert other.get('/api/account/session', base_url=ORIGIN).json['user']['username'] == 'Bayan'
    with account_app.extensions['accounts'].connect() as db:
        db.execute('UPDATE account_sessions SET expires=0')
    assert change(client, session, 'Expired').status_code == 401


def test_old_schema_migration_preserves_all_columns_and_is_concurrent(account_app):
    path = Path(account_app.config['ACCOUNTS_DATABASE'])
    path.parent.mkdir(parents=True, mode=0o700)
    with sqlite3.connect(path) as db:
        db.executescript(SCHEMA)
        db.execute("INSERT INTO account_users VALUES('old','sub','private@example.com','Google name',1,2,1,1,3,1,'generation')")
        before = db.execute('SELECT * FROM account_users').fetchone()
    store = account_app.extensions['accounts']
    def read(_):
        with store.connect() as db:
            return tuple(db.execute('SELECT * FROM account_users').fetchone())
    with ThreadPoolExecutor(max_workers=3) as pool:
        rows = list(pool.map(read, range(3)))
    assert rows[0] == rows[1] == rows[2]
    assert rows[0][:-2] == before
    assert username(rows[0][-2]) == rows[0][-2]
    assert rows[0][-1] == 1
    assert path.stat().st_mode & 0o777 == 0o600


def test_profile_write_limit(account_app, monkeypatch):
    client, session = login(account_app, monkeypatch)
    with account_app.extensions['accounts'].connect() as db:
        key = account_app.extensions['accounts'].digest('write:' + session['user']['id'])
        db.execute('INSERT INTO account_limits VALUES(?,120,9999999999)', (key,))
    assert change(client, session, 'Limited').status_code == 429


@pytest.mark.parametrize('value', ['FUCK', 'f.u.c.k', 'f_u_c_k', 'f u c k', 'fuuuck',
    'ＦＵＣＫ', 'fück', 'Sh1t', '123shit123', 'shit_head', 'b1tch', 'putang ina',
    'P_U_T_A_N_G_I_N_A_M_O', 'g4g0', 'tangina', 'n1gg3r', 'fаggot', 'admin',
    'Admin_2026', 'CommunIT Official', 'officialcommunit', 'moderator',
    'example.com', 'www.example.xyz', 'contact@example.com', 'f u c k you',
    'n.i.g.g.e.r guy', 'fuckyou', 'bobo', 'ass'])
def test_moderation_is_enforced_without_changing_pending_name(account_app, monkeypatch, value):
    client, session = login(account_app, monkeypatch)
    assert change(client, session, value).status_code == 400
    after = client.get('/api/account/session', base_url=ORIGIN).json
    assert after['user'] == session['user']
    assert after['username_setup_pending'] is True


@pytest.mark.parametrize('value', ['Scunthorpe', 'Dickinson', 'Cassie', 'Passion',
    'Class Builder', 'Analyst', 'José', '開発者', 'किरण', 'Manggagawang Tech'])
def test_moderation_does_not_match_innocent_substrings(value):
    assert username(value) == value


def test_normalization_and_random_names():
    assert username('  Ｂayan   Dev  ') == 'Bayan Dev'
    for _ in range(200):
        name = random_username()
        assert username(name) == name and 3 <= len(name) <= 30
        assert name[-4:].isdigit()


def test_confirm_generated_name_and_clear_are_durable(account_app, monkeypatch):
    client, session = login(account_app, monkeypatch)
    confirmed = change(client, session, session['user']['username']).json
    assert not confirmed['username_setup_pending']
    client, again = login(account_app, monkeypatch, client)
    assert again['user']['username'] == session['user']['username']
    assert not again['username_setup_pending']
    assert change(client, again, '').status_code == 200
    for _ in range(3):
        with account_app.extensions['accounts'].connect() as db:
            row = db.execute('SELECT username,username_setup_pending FROM account_users').fetchone()
            assert tuple(row) == ('', 0)


def test_existing_name_and_private_records_survive_backfill(account_app):
    path = Path(account_app.config['ACCOUNTS_DATABASE'])
    path.parent.mkdir(parents=True)
    with sqlite3.connect(path) as db:
        db.executescript(SCHEMA)
        db.execute("ALTER TABLE account_users ADD COLUMN username TEXT NOT NULL DEFAULT ''")
        for uid, name in [('named', '  My Existing Name  '), ('blank', ''), ('space', '   ')]:
            db.execute('INSERT INTO account_users VALUES(?,?,?,?,?,?,?,?,?,?,?,?)',
                       (uid, 'sub-' + uid, uid + '@example.com', 'Private name', 1, 2, 1, 1, 3, 1, 'generation', name))
        db.execute("INSERT INTO account_saved VALUES('blank','event-1',123)")
        before = db.execute('SELECT * FROM account_users ORDER BY id').fetchall()
    with account_app.extensions['accounts'].connect() as db:
        after = db.execute('SELECT * FROM account_users ORDER BY id').fetchall()
        for old, new in zip(before, after):
            assert tuple(new)[:11] == old[:11]
            if old[0] == 'named':
                assert new['username'] == old[-1] and new['username_setup_pending'] == 0
            else:
                assert username(new['username']) and new['username_setup_pending'] == 1
        assert tuple(db.execute('SELECT * FROM account_saved').fetchone()) == ('blank', 'event-1', 123)


def test_migration_failure_rolls_back_column_and_partial_assignments(account_app, monkeypatch):
    path = Path(account_app.config['ACCOUNTS_DATABASE'])
    path.parent.mkdir(parents=True)
    with sqlite3.connect(path) as db:
        db.executescript(SCHEMA)
        for uid in ('first', 'second'):
            db.execute('INSERT INTO account_users VALUES(?,?,?,?,?,?,?,?,?,?,?)',
                       (uid, uid, uid + '@example.com', 'Private', 1, 2, 0, 0, None, 0, 'g'))
    count = 0
    def broken():
        nonlocal count
        count += 1
        if count == 2:
            raise RuntimeError('Synthetic generation failure')
        return 'CalmOtter0001'
    monkeypatch.setattr('backend.account_profile.random_username', broken)
    with pytest.raises(RuntimeError):
        with account_app.extensions['accounts'].connect():
            pass
    with sqlite3.connect(path) as db:
        assert 'username_setup_pending' not in {row[1] for row in db.execute('PRAGMA table_info(account_users)')}
        assert db.execute('SELECT count(*) FROM account_users').fetchone()[0] == 2
