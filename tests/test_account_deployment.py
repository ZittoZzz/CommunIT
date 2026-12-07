import importlib.util
import os
from pathlib import Path
import sqlite3

import pytest

ROOT = Path(__file__).resolve().parents[1]
spec = importlib.util.spec_from_file_location('account_preflight', ROOT / 'deploy/azure-vm/account-preflight.py')
preflight = importlib.util.module_from_spec(spec)
spec.loader.exec_module(preflight)


def test_disabled_accounts_need_no_private_config():
    assert preflight.errors({}) == []
    assert preflight.errors({'COMMUNIT_ACCOUNTS_ENABLED': '0'}) == []
    assert preflight.errors({}, mail=True)


@pytest.fixture
def account_storage(tmp_path, monkeypatch):
    """Use the real preflight with only its fixed VM directory relocated."""
    directory = tmp_path / 'accounts'
    directory.mkdir(mode=0o700)
    vm_directory = Path('/var/lib/communit/accounts')

    def relocated(value):
        path = Path(value)
        return directory / path.relative_to(vm_directory) if path.is_relative_to(vm_directory) else path

    monkeypatch.setattr(preflight, 'Path', relocated)
    monkeypatch.setattr(preflight.importlib.metadata, 'version', lambda package: 'fixture')
    values = {'COMMUNIT_ACCOUNTS_ENABLED': '1', 'COMMUNIT_PUBLIC_ORIGIN': 'https://communit.example.com',
              'COMMUNIT_ACCOUNT_SECRET': 'synthetic-account-secret-for-tests-only',
              'COMMUNIT_GOOGLE_CLIENT_ID': 'fixture.apps.googleusercontent.com',
              'COMMUNIT_GOOGLE_CLIENT_SECRET': 'fixture',
              'COMMUNIT_ACCOUNTS_DATABASE': str(vm_directory / 'accounts.sqlite3')}
    return values, directory / 'accounts.sqlite3'


@pytest.mark.parametrize('existing', [False, True])
def test_account_preflight_accepts_valid_storage_without_initialization(account_storage, monkeypatch, existing):
    values, path = account_storage
    if existing:
        with sqlite3.connect(path) as db:
            db.execute('CREATE TABLE fixture (id INTEGER)')
        path.chmod(0o600)
    before = {p.name: (p.read_bytes(), p.stat().st_mode) for p in path.parent.iterdir()}
    monkeypatch.setattr(sqlite3, 'connect', lambda *a, **kw: pytest.fail('Preflight must not connect to SQLite'))
    assert preflight.errors(values) == []
    assert before == {p.name: (p.read_bytes(), p.stat().st_mode) for p in path.parent.iterdir()}


@pytest.mark.parametrize('contents', [b'', b'not a SQLite database', b'SQLite format 3'])
def test_account_preflight_rejects_malformed_storage_without_changing_it(account_storage, contents):
    values, path = account_storage
    path.write_bytes(contents)
    path.chmod(0o600)
    assert 'Existing account storage is not a saved SQLite database.' in preflight.errors(values)
    assert path.read_bytes() == contents
    assert sorted(p.name for p in path.parent.iterdir()) == [path.name]
    assert path.stat().st_mode & 0o777 == 0o600


@pytest.mark.parametrize('denied_access', [os.R_OK, os.W_OK])
def test_account_preflight_rejects_service_user_file_access(account_storage, monkeypatch, denied_access):
    values, path = account_storage
    contents = b'SQLite format 3\0'
    path.write_bytes(contents)
    path.chmod(0o600)
    original = os.access
    monkeypatch.setattr(preflight.os, 'access', lambda p, mode: False if p == path and mode & denied_access else original(p, mode))
    assert 'Existing account storage needs a private 0600 readable/writable file.' in preflight.errors(values)
    assert path.read_bytes() == contents


@pytest.mark.parametrize('invalid', ['public_directory', 'public_file', 'missing_directory', 'non_file', 'directory_access'])
def test_account_preflight_rejects_unsafe_private_storage(account_storage, monkeypatch, invalid):
    values, path = account_storage
    if invalid == 'public_directory':
        path.parent.chmod(0o755)
    elif invalid == 'public_file':
        path.write_bytes(b'SQLite format 3\0')
        path.chmod(0o644)
    elif invalid == 'missing_directory':
        path.parent.rmdir()
    elif invalid == 'non_file':
        path.mkdir(mode=0o700)
    else:
        original = os.access
        monkeypatch.setattr(preflight.os, 'access', lambda p, mode: False if p == path.parent else original(p, mode))
    monkeypatch.setattr(Path, 'open', lambda *a, **kw: pytest.fail('Do not read unsafe storage'))
    assert preflight.errors(values)


@pytest.mark.parametrize('alias', ['same_file', 'hardlink', 'symlink', 'parent_symlink', 'outside_directory'])
def test_account_preflight_rejects_path_aliases_before_reading_headers(account_storage, tmp_path, monkeypatch, alias):
    values, path = account_storage
    protected = tmp_path / 'protected.sqlite3'
    protected.write_bytes(b'synthetic protected contents')
    protected.chmod(0o600)
    values['COMMUNIT_SUBMISSIONS_DATABASE'] = str(protected)
    if alias == 'same_file':
        values['COMMUNIT_SUBMISSIONS_DATABASE'] = values['COMMUNIT_ACCOUNTS_DATABASE']
    elif alias == 'hardlink':
        path.hardlink_to(protected)
    elif alias == 'symlink':
        path.symlink_to(protected)
    elif alias == 'parent_symlink':
        path.parent.rmdir()
        path.parent.symlink_to(tmp_path, target_is_directory=True)
    else:
        values['COMMUNIT_ACCOUNTS_DATABASE'] = str(protected)
    monkeypatch.setattr(Path, 'open', lambda *a, **kw: pytest.fail('Do not read an aliased or misplaced header'))
    assert preflight.errors(values)


def test_account_preflight_reports_header_access_failure_without_details(account_storage, monkeypatch):
    values, path = account_storage
    path.write_bytes(b'SQLite format 3\0')
    path.chmod(0o600)

    def denied(*args, **kwargs):
        raise PermissionError('private-path-or-credential-detail')

    monkeypatch.setattr(Path, 'open', denied)
    result = preflight.errors(values)
    assert result == ['Account storage cannot be inspected by the service user.']
    assert 'private-path-or-credential-detail' not in ' '.join(result)


def test_account_preflight_reports_path_access_failure_without_details(account_storage, monkeypatch):
    values, path = account_storage
    original = Path.is_symlink

    def denied(candidate):
        if candidate == path:
            raise PermissionError('private-path-or-credential-detail')
        return original(candidate)

    monkeypatch.setattr(Path, 'is_symlink', denied)
    monkeypatch.setattr(Path, 'open', lambda *a, **kw: pytest.fail('Do not open inaccessible storage'))
    assert preflight.errors(values) == ['Account storage cannot be inspected by the service user.']
    assert not path.exists()


@pytest.mark.parametrize('origin', ['', 'http://example.com', 'https://example.com/',
                                   'https://user:password@example.com', 'https://example.com:bad',
                                   'https://example.com?x=1', 'https://example.com#',
                                   'https://example.com\\evil', 'https://example.com path'])
def test_preflight_rejects_unsafe_origin_without_echoing_config(origin):
    result = preflight.errors({'COMMUNIT_ACCOUNTS_ENABLED': '1', 'COMMUNIT_PUBLIC_ORIGIN': origin})
    assert 'Accounts require the exact public HTTPS origin.' in result
    assert not any('password' in value for value in result)


def test_account_units_keep_secrets_from_collector_and_do_not_install_themselves():
    folder = ROOT / 'deploy/azure-vm'
    api = (folder / 'communit-api.service').read_text()
    worker = (folder / 'communit-account-mail.service').read_text()
    collector = (folder / 'communit-collect.service').read_text()
    timer = (folder / 'communit-account-mail.timer').read_text()
    assert 'EnvironmentFile=-/etc/communit/accounts.env' in api
    assert 'EnvironmentFile=/etc/communit/accounts.env' in worker
    assert 'EnvironmentFile=/etc/communit/accounts.env' not in collector
    assert '-/etc/communit/accounts.env' in collector and '-/var/lib/communit/accounts' in collector
    assert 'account-preflight.py --mail' in worker and '--send --limit 25' in worker
    assert 'Persistent=false' in timer
    assert 'COMMUNIT_ACCOUNTS_ENABLED=0' in (folder / 'accounts.env.example').read_text()


def test_full_app_preserves_account_headers_and_current_public_projections(tmp_path, monkeypatch):
    from backend.app import create_app
    sources = tmp_path / 'sources.json'
    sources.write_text('{"sources": []}')
    for key, value in {
        'CTF_SOURCES': str(sources), 'CTF_ENABLE_MANUAL_FETCH': '0', 'CTF_LEARNING_REVIEW_DATABASE': '',
        'COMMUNIT_ACCOUNTS_ENABLED': '0', 'COMMUNIT_ACCOUNTS_DATABASE': str(tmp_path / 'accounts.sqlite3'),
        'COMMUNIT_OWNER_CONFIG': str(tmp_path / 'owner.json'),
        'COMMUNIT_ANALYTICS_DATABASE': str(tmp_path / 'analytics.sqlite3'),
        'COMMUNIT_SUBMISSIONS_DATABASE': str(tmp_path / 'submissions.sqlite3'),
        'COMMUNIT_PUBLIC_ORIGIN': 'https://communit.example',
    }.items():
        monkeypatch.setenv(key, value)
    app = create_app(str(tmp_path / 'listings.sqlite3'))
    client = app.test_client()
    response = client.get('/api/account/session')
    assert response.headers['Referrer-Policy'] == 'no-referrer'
    assert response.headers['Cache-Control'] == 'no-store'
    with app.app_context():
        assert app.extensions['account_public_events']() == client.get('/api/events').json['events']
        assert app.extensions['account_public_programs']() == client.get('/api/opportunities').json['opportunities']
    assert not (tmp_path / 'accounts.sqlite3').exists()
