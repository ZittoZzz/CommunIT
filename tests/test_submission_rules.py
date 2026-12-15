"""Rule and provider boundaries; all credentials/data/network calls are fixtures."""
import json
import secrets
import sqlite3
import time
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime, timedelta, timezone
from types import SimpleNamespace

import pytest
import requests

from backend import event_submissions as intake, submission_security as security
from backend.account_routes import register_accounts
from test_event_submissions import app, payload, send, owner, queue, HEADERS, ORIGIN

VERIFY = security.verify_captcha


def post(app, **values):
    return app.test_client().post('/api/account/event-submissions', json={**payload(), **values}, headers=HEADERS)


def test_missing_invalid_replayed_tokens_and_provider_before_fields(app, monkeypatch):
    calls = []
    monkeypatch.setattr(security, 'verify_captcha', lambda token, config: calls.append(token) or 'invalid')
    assert post(app).json['field'] == 'captcha'
    assert post(app, captcha_token='bad', event_name='x').json['field'] == 'captcha'
    assert post(app, captcha_token='bad').status_code == 400
    assert calls == ['bad']
    assert post(app, captcha_token=' ' * 2).status_code == 400
    assert post(app, captcha_token='x' * 4097).status_code == 400
    with intake.storage(app.config['SUBMISSIONS_DATABASE']) as db:
        assert db.execute('SELECT COUNT(*) FROM event_submissions').fetchone()[0] == 0
        tokens = db.execute('SELECT digest FROM event_submission_tokens').fetchall()
        assert len(tokens) == 1 and tokens[0][0] != 'bad'


def test_outage_fails_closed_and_still_blocks_replay(app, monkeypatch):
    monkeypatch.setattr(security, 'verify_captcha', lambda token, config: 'unavailable')
    assert post(app).status_code == 400
    assert post(app, captcha_token='outage-token').status_code == 503
    assert post(app, captcha_token='outage-token').status_code == 400
    client, _ = owner(app)
    assert queue(client) == []


def test_absent_configuration_is_not_an_outage(app):
    app.config['RECAPTCHA_API_KEY'] = ''
    assert app.test_client().get('/api/account/event-submissions/config').json['enabled'] is False
    assert post(app, captcha_token='anything').status_code == 503


def test_honeypot_does_not_insert_or_notify(app, monkeypatch):
    monkeypatch.setattr('backend.submission_routes.deliver', lambda *a: pytest.fail('No notification'))
    assert post(app, captcha_token='bot-token', website='spam', event_name='x').json == {'status': 'pending'}
    with intake.storage(app.config['SUBMISSIONS_DATABASE']) as db:
        assert db.execute('SELECT COUNT(*) FROM event_submissions').fetchone()[0] == 0


def account(app, uid='fixture-user'):
    if 'accounts' not in app.extensions:
        app.config.update(ACCOUNTS_ENABLED=True, ACCOUNTS_DATABASE=app.config['SUBMISSIONS_DATABASE'].replace('submissions.sqlite3', 'accounts.sqlite3'),
                          ACCOUNT_SECRET='fixture-secret-' * 4, ACCOUNT_ORIGIN=ORIGIN,
                          GOOGLE_CLIENT_ID='fixture.apps.googleusercontent.com', GOOGLE_CLIENT_SECRET='fixture-only')
        register_accounts(app)
    store = app.extensions['accounts']
    token, csrf = secrets.token_urlsafe(32), secrets.token_urlsafe(32)
    with store.connect() as db:
        db.execute('INSERT OR IGNORE INTO account_users(id,google_sub,email,name,created_at,last_login,mail_generation) VALUES(?,?,?,?,?,?,?)',
                   (uid, uid, uid + '@example.org', 'Fixture', int(time.time()), int(time.time()), 'generation'))
        db.execute('INSERT INTO account_sessions VALUES(?,?,?,?,?)', (store.digest(token), uid, csrf, int(time.time()), int(time.time()) + 3600))
    client = app.test_client()
    client.set_cookie('communit_account', token, path='/api/account')
    return client, {**HEADERS, 'X-CSRF-Token': csrf}


def test_account_cookie_alias_csrf_captcha_and_expiry(app, monkeypatch):
    client, headers = account(app)
    verified = []
    monkeypatch.setattr(security, 'verify_captcha', lambda token, config: verified.append(token) or 'verified')
    config = client.get('/api/account/event-submissions/config').json
    assert config['captcha_required'] is True and config['csrf_token'] == headers['X-CSRF-Token']
    assert client.post('/api/account/event-submissions', json=payload(), headers=HEADERS).status_code == 403
    assert client.post('/api/account/event-submissions', json=payload(), headers=headers).status_code == 400
    assert client.post('/api/account/event-submissions', json=payload(captcha_token='signed-token'), headers=headers).status_code == 202
    assert verified == ['signed-token']
    owner_client, _ = owner(app)
    row = queue(owner_client)[0]
    assert row['submitter_user_id'] == 'fixture-user' and row['is_anonymous'] == 0 and row['captcha_status'] == 'verified'
    # Browser does not attach its account cookie to the legacy anonymous path.
    assert client.post('/api/event-submissions', json=payload(), headers=headers).json['code'] == 'captcha_required'
    with app.extensions['accounts'].connect() as db:
        db.execute('UPDATE account_sessions SET expires=0')
    result = client.post('/api/account/event-submissions', json=payload(), headers=headers)
    assert result.status_code == 400 and result.json['captcha_required'] is True


def test_account_limits_five_per_hour_shared_across_sessions(app):
    client, headers = account(app)
    other, other_headers = account(app, 'other-user')
    for index in range(5):
        assert client.post('/api/account/event-submissions', json=payload(event_link=f'https://example.org/{index}', captcha_token=f'account-{index}'), headers=headers).status_code == 202
    assert client.post('/api/account/event-submissions', json=payload(), headers=headers).status_code == 429
    assert other.post('/api/account/event-submissions', json=payload(captcha_token='other-token'), headers=other_headers).status_code == 202
    with app.extensions['accounts'].connect() as db:
        db.execute('DELETE FROM account_users WHERE id=?', ('fixture-user',))
    assert client.get('/api/account/event-submissions/config').json['captcha_required'] is True


def test_account_storage_failure_does_not_fall_back_to_anonymous(app, monkeypatch):
    client, headers = account(app)
    def fail(): raise sqlite3.OperationalError('fixture failure')
    monkeypatch.setattr(app.extensions['accounts'], 'connect', fail)
    assert client.post('/api/account/event-submissions', json=payload(), headers=headers).status_code == 503


@pytest.mark.parametrize('link', ['http://example.org/event', 'https://bit.ly/event', 'https://sub.bit.ly/event', 'https://tinyurl.com/event'])
def test_https_and_domain_blocklist(app, link):
    result = send(app, payload(event_link=link))
    assert result.status_code == 400 and result.json['field'] == 'event_link'


def test_configurable_domain_blocklist_and_label_boundaries(app):
    app.config['SUBMISSION_BLOCKED_DOMAINS'] += ',bad.example.org'
    assert send(app, payload(event_link='https://sub.bad.example.org/event')).status_code == 400
    assert send(app, payload(event_link='https://notbit.ly/event')).status_code == 202


def test_normalized_duplicates_in_pending_and_public_and_significant_parameters(app):
    assert send(app, payload(event_link='https://EXAMPLE.org:443/event/?id=123&utm_source=mail#details')).status_code == 202
    result = send(app, payload(event_name='Changed title', event_link='https://example.org/event?id=123&fbclid=tracking'))
    assert result.status_code == 409 and result.json['field'] == 'event_link'
    assert send(app, payload(event_link='https://example.org/event?id=456')).status_code == 202
    app.extensions['submission_public_events'] = lambda: [{'organizer_event_url': 'http://public.example.org/workshop/?utm_medium=post'}]
    assert send(app, payload(event_link='https://PUBLIC.example.org/workshop')).status_code == 409
    assert intake.normalize_url('https://example.org/A%2fB') != intake.normalize_url('https://example.org/A/B')
    assert intake.normalize_url('https://example.org/A') != intake.normalize_url('https://example.org/a')


def test_concurrent_url_duplicates_and_token_claims(app):
    with ThreadPoolExecutor(max_workers=4) as pool:
        outcomes = list(pool.map(lambda _: send(app).status_code, range(4)))
    assert sorted(outcomes) == [202, 409, 409, 409]
    def claim(_):
        with intake.storage(app.config['SUBMISSIONS_DATABASE']) as db:
            return intake.claim_token(db, 'concurrent-token')
    with ThreadPoolExecutor(max_workers=4) as pool:
        assert list(pool.map(claim, range(4))).count(True) == 1


def test_public_duplicate_lookup_failure_never_inserts(app):
    app.extensions.pop('submission_public_events')
    assert send(app).status_code == 503
    def unavailable(): raise sqlite3.OperationalError('fixture failure')
    app.extensions['submission_public_events'] = unavailable
    assert send(app).status_code == 503
    with intake.storage(app.config['SUBMISSIONS_DATABASE']) as db:
        assert db.execute('SELECT COUNT(*) FROM event_submissions').fetchone()[0] == 0


def test_actual_public_projection_uses_readonly_listing_connection(tmp_path, monkeypatch):
    from backend import app as application
    sources = tmp_path / 'sources.json'
    sources.write_text('{"sources": []}')
    monkeypatch.setenv('CTF_SOURCES', str(sources))
    monkeypatch.setenv('CTF_ENABLE_MANUAL_FETCH', '0')
    # The real application also overlays contributor publications and credits.
    # Keep every private read in this fixture, independent of local account data.
    for key, name in {
        'COMMUNIT_SUBMISSIONS_DATABASE': 'submissions.sqlite3',
        'COMMUNIT_ACCOUNTS_DATABASE': 'accounts.sqlite3',
        'COMMUNIT_ANALYTICS_DATABASE': 'analytics.sqlite3',
        'COMMUNIT_OWNER_CONFIG': 'owner.json',
        'COMMUNIT_OWNER_GOOGLE_CONFIG': 'owner-google.json',
        'CTF_LEARNING_REVIEW_DATABASE': 'learning.sqlite3',
    }.items():
        monkeypatch.setenv(key, str(tmp_path / name))
    listing = tmp_path / 'listing.sqlite3'
    instance = application.create_app(listing)
    original = application.events
    def inspect(db, **kwargs):
        with pytest.raises(sqlite3.OperationalError, match='readonly'):
            db.execute("INSERT INTO events VALUES ('probe','{}','now')")
        return original(db, **kwargs)
    monkeypatch.setattr(application, 'events', inspect)
    monkeypatch.setattr(application, 'connect', lambda *a: pytest.fail('Must not initialize listing storage'))
    monkeypatch.setattr(application, 'prune_expired', lambda *a, **k: pytest.fail('Must not prune listings'))
    assert instance.extensions['submission_public_events']() == []


def test_date_name_and_timezone_boundaries():
    now = datetime(2028, 2, 28, 16, tzinfo=timezone.utc)  # Feb 29 Manila
    for date in ('2028-02-29', '2029-02-28'):
        assert intake.validate_submission(payload(event_start=date + 'T00:00:00+08:00', event_name=' x y '), now=now)['event_name'] == 'x y'
    for date in ('2028-02-28', '2029-03-01', '2028-02-30'):
        with pytest.raises(intake.InvalidSubmission):
            intake.validate_submission(payload(event_start=date + 'T12:00:00+08:00'), now=now)
    for name in ('ab', 'x' * 151):
        with pytest.raises(intake.InvalidSubmission):
            intake.validate_submission(payload(event_name=name), now=datetime.now(timezone.utc))
    assert len(intake.validate_submission(payload(event_name='x' * 150))['event_name']) == 150
    with pytest.raises(intake.InvalidSubmission):
        intake.validate_submission(payload(event_start=(datetime.now(timezone.utc) + timedelta(days=1)).isoformat()))
    with pytest.raises(intake.InvalidSubmission):
        intake.validate_submission(payload(event_start=payload()['event_start'].replace('+08:00', '+07:60')))


def test_proxy_chain_uses_only_trusted_peers(app):
    def address(peer, forwarded):
        with app.test_request_context(headers={'X-Forwarded-For': forwarded}, environ_base={'REMOTE_ADDR': peer}):
            from flask import request
            return security.client_address(request, app.config)
    assert address('127.0.0.1', '8.8.8.8') == '127.0.0.1'
    app.config['SUBMISSION_TRUSTED_PROXIES'] = '127.0.0.1/32,10.0.0.0/8'
    assert address('127.0.0.1', 'attacker-value') == '127.0.0.1'
    assert address('127.0.0.1', '1.1.1.1, 8.8.8.8, 10.0.0.2') == '8.8.8.8'
    assert address('11.0.0.1', '8.8.8.8') == '11.0.0.1'


def test_fixed_window_quota_expiry_and_atomic_final_slot(app, monkeypatch):
    clock = datetime(2026, 12, 5, 4, tzinfo=timezone.utc)
    monkeypatch.setattr(intake, '_now', lambda: clock)
    def attempt(_):
        with intake.storage(app.config['SUBMISSIONS_DATABASE']) as db:
            return intake.consume_quota(db, 's' * 32, '1.2.3.4')
    with ThreadPoolExecutor(max_workers=8) as pool:
        results = list(pool.map(attempt, range(8)))
    assert results.count(0) == 5 and results.count(3600) == 3
    clock += timedelta(hours=1)
    assert attempt(None) == 0


def provider_body(**properties):
    return {'tokenProperties': {'valid': True, 'hostname': 'localhost',
            'createTime': datetime.now(timezone.utc).isoformat(), **properties}}


@pytest.mark.parametrize('properties', [{'valid': False}, {'valid': 'true'}, {'hostname': 'evil.org'},
    {'createTime': 'invalid'}, lambda: {'createTime': datetime.now().isoformat()},
    lambda: {'createTime': (datetime.now(timezone.utc) - timedelta(minutes=3)).isoformat()},
    lambda: {'createTime': (datetime.now(timezone.utc) + timedelta(minutes=3)).isoformat()}])
def test_provider_rejects_invalid_properties(app, monkeypatch, properties):
    # Generate relative timestamps at execution, not collection of a long suite.
    properties = properties() if callable(properties) else properties
    monkeypatch.setattr(requests, 'post', lambda *a, **k: SimpleNamespace(status_code=200, json=lambda: provider_body(**properties)))
    assert VERIFY('token', app.config) == 'invalid'


@pytest.mark.parametrize('status,expected', [(200, 'verified'), (302, 'invalid'), (400, 'invalid'), (401, 'invalid'),
    (403, 'invalid'), (429, 'invalid'), (500, 'unavailable'), (503, 'unavailable')])
def test_provider_http_and_private_contract(app, monkeypatch, status, expected):
    def request(url, **kwargs):
        assert url == 'https://recaptchaenterprise.googleapis.com/v1/projects/test-project/assessments'
        assert kwargs['headers'] == {'X-Goog-Api-Key': 'test-api-key'}
        assert kwargs['json']['event'] == {'token': 'token', 'siteKey': 'test-site-key'}
        assert kwargs['allow_redirects'] is False and kwargs['timeout'] == (3, 5)
        return SimpleNamespace(status_code=status, json=lambda: provider_body())
    monkeypatch.setattr(requests, 'post', request)
    assert VERIFY('token', app.config) == expected


@pytest.mark.parametrize('failure,expected', [(requests.Timeout(), 'unavailable'), (requests.ConnectionError(), 'unavailable'),
    (requests.exceptions.InvalidHeader(), 'invalid'), (ValueError(), 'invalid')])
def test_provider_failures_classified(app, monkeypatch, failure, expected):
    def request(*a, **k): raise failure
    monkeypatch.setattr(requests, 'post', request)
    assert VERIFY('token', app.config) == expected


@pytest.mark.parametrize('status', [204, 302, 503])
def test_notification_once_after_commit_and_no_private_payload(app, monkeypatch, status):
    app.config['SUBMISSION_WEBHOOK_URL'] = 'https://notify.example.org/hook?secret=fixture'
    calls = []
    def notify(url, **kwargs):
        with sqlite3.connect(app.config['SUBMISSIONS_DATABASE']) as db:
            assert db.execute('SELECT status,notification_status FROM event_submissions').fetchone() == ('pending', 'sending')
        calls.append(kwargs['json'])
        assert kwargs['allow_redirects'] is False
        return SimpleNamespace(status_code=status)
    monkeypatch.setattr(requests, 'post', notify)
    assert send(app).status_code == 202
    assert send(app).status_code == 409
    assert len(calls) == 1
    assert set(calls[0]) == {'type', 'submission_id', 'message', 'review_url'}
    client, _ = owner(app)
    assert queue(client)[0]['notification_status'] == ('sent' if status == 204 else 'failed')


def test_legacy_schema_migration_preserves_review_and_duplicate_keys(app):
    path = app.config['SUBMISSIONS_DATABASE']
    with intake.storage(path) as db:
        # Recreate the former schema to exercise the additive migration.
        db.execute('DROP TABLE event_submissions')
        db.execute("CREATE TABLE event_submissions(id TEXT PRIMARY KEY,event_name TEXT,event_start TEXT,event_link TEXT,status TEXT,created_at TEXT,reviewed_at TEXT,reviewed_by TEXT,fingerprint TEXT UNIQUE)")
        db.execute('INSERT INTO event_submissions VALUES(?,?,?,?,?,?,?,?,?)',
                   ('a' * 32, 'Old workshop', payload()['event_start'], 'http://EXAMPLE.org/old/?utm_source=mail', 'approved', intake._stamp(intake._now()), 'old-review', 'owner', 'original-fingerprint'))
    with intake.storage(path) as db:
        row = db.execute('SELECT * FROM event_submissions').fetchone()
        assert row['status'] == 'approved' and row['reviewed_at'] == 'old-review'
        assert row['fingerprint'] == 'original-fingerprint' and row['captcha_status'] == 'legacy'
    assert send(app, payload(event_link='https://example.org/old')).status_code == 409
