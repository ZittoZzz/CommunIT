from datetime import datetime, timedelta
from pathlib import Path
import time

import pytest

from backend.account_mail import enqueue_week, mail_token, prepare_message, MANILA
from backend.account_mail_worker import run_once
from test_accounts import account_app, login, post, ORIGIN


def subscribe(app, monkeypatch):
    client, session = login(app, monkeypatch)
    result = post(client, '/preferences', {'weekly_digest': True, 'include_learning': True}, session['csrf_token'], 'PATCH')
    assert result.status_code == 200
    store = app.extensions['accounts']
    with store.connect() as db:
        user = db.execute('SELECT * FROM account_users').fetchone()
        item = db.execute("SELECT * FROM account_outbox WHERE kind='confirmation'").fetchone()
        token = mail_token(store, user, 'confirm', item['created_at'])
    return client, session, token


def test_consent_confirmation_and_unsubscribe_without_session(account_app, monkeypatch):
    client, session, token = subscribe(account_app, monkeypatch)
    store = account_app.extensions['accounts']
    enqueue_week(store)
    with store.connect() as db:
        assert db.execute("SELECT count(*) FROM account_outbox WHERE kind='digest'").fetchone()[0] == 0
    # GET is deliberately inert, even for a valid link.
    assert client.get('/api/account/email/confirm', query_string={'token': token}, base_url=ORIGIN).status_code == 405
    assert post(client, '/email/unsubscribe', {'token': token}).status_code == 400
    assert post(client, '/email/confirm', {'token': token + 'x'}).status_code == 400
    assert post(account_app.test_client(), '/email/confirm', {'token': token}).status_code == 200
    assert post(client, '/email/confirm', {'token': token}).status_code == 400
    enqueue_week(store)
    with store.connect() as db:
        user = db.execute('SELECT * FROM account_users').fetchone()
        unsubscribe = mail_token(store, user, 'unsubscribe', int(time.time()))
        assert db.execute("SELECT count(*) FROM account_outbox WHERE kind='digest'").fetchone()[0] == 1
    assert post(account_app.test_client(), '/email/unsubscribe', {'token': unsubscribe}).status_code == 200
    assert not client.get('/api/account/session', base_url=ORIGIN).json['preferences']['weekly_digest']
    with store.connect() as db:
        assert db.execute('SELECT count(*) FROM account_outbox').fetchone()[0] == 0


def test_expired_confirmation_and_optout_cannot_be_revived(account_app, monkeypatch):
    client, session, token = subscribe(account_app, monkeypatch)
    store = account_app.extensions['accounts']
    with store.connect() as db:
        user = db.execute('SELECT * FROM account_users').fetchone()
        expired = mail_token(store, user, 'confirm', int(time.time()) - 49 * 3600)
    assert post(client, '/email/confirm', {'token': expired}).status_code == 400
    post(client, '/preferences', {'weekly_digest': False, 'include_learning': False}, session['csrf_token'], 'PATCH')
    assert post(client, '/email/confirm', {'token': token}).status_code == 400


def test_preview_private_does_not_send_or_suppress_real_delivery(account_app, monkeypatch, tmp_path):
    subscribe(account_app, monkeypatch)
    directory = tmp_path / 'previews'
    result = run_once(account_app, preview_dir=directory, sender=lambda *a: pytest.fail('Preview cannot send'))
    assert result['previewed'] == 1 and result['sent'] == 0
    files = list(directory.glob('*.eml'))
    assert len(files) == 1 and files[0].stat().st_mode & 0o777 == 0o600
    assert directory.stat().st_mode & 0o777 == 0o700
    content = files[0].read_text()
    assert 'Confirm your CommunIT weekly digest' in content and '#token=' in content
    with account_app.extensions['accounts'].connect() as db:
        assert db.execute('SELECT status,sent_at FROM account_outbox').fetchone()['status'] == 'pending'
    assert run_once(account_app, preview_dir=directory)['previewed'] == 0
    with pytest.raises(ValueError):
        run_once(account_app, send=True)
    monkeypatch.setenv('COMMUNIT_ACCOUNT_EMAIL_APPROVED', '1')
    account_app.config.update(ACCOUNT_EMAIL_TRANSPORT='azure', ACCOUNT_EMAIL_CONNECTION='fixture', ACCOUNT_EMAIL_SENDER='mail@example.com')
    sent = []
    assert run_once(account_app, send=True, sender=lambda config, message: sent.append(message))['sent'] == 1
    assert run_once(account_app, send=True, sender=lambda *a: pytest.fail('Duplicate send'))['sent'] == 0
    assert len(sent) == 1


def test_weekly_uniqueness_current_public_content_and_no_backfill(account_app, monkeypatch):
    client, _, token = subscribe(account_app, monkeypatch)
    post(client, '/email/confirm', {'token': token})
    store = account_app.extensions['accounts']
    enqueue_week(store); enqueue_week(store)
    today = datetime.now(MANILA).date().isoformat()
    events = [{'id': 'event-1', 'name': 'Published meetup', 'section': 'upcoming', 'start': {'value': today}},
              {'id': 'past', 'name': 'Past meetup', 'section': 'past', 'start': {'value': today}},
              {'id': 'far', 'name': 'Future month', 'section': 'upcoming', 'start': {'value': '2099-01-01'}}]
    with store.connect() as db:
        rows = db.execute("SELECT * FROM account_outbox WHERE kind='digest'").fetchall()
        assert len(rows) == 1
        message = prepare_message(store, db, rows[0], events, [])
        content = message.get_body(preferencelist=('plain',)).get_content()
        assert 'Published meetup' in content and 'Past meetup' not in content and 'Future month' not in content
        assert prepare_message(store, db, rows[0], [], []) is None
        assert prepare_message(store, db, rows[0], events, [], now=int(time.time()) + 8 * 86400) is None
    enqueue_week(store, now=int(time.time()) + 8 * 86400)
    with store.connect() as db:
        assert db.execute("SELECT count(*) FROM account_outbox WHERE kind='digest' AND status='pending'").fetchone()[0] == 1


def test_ambiguous_submission_is_never_automatically_retried(account_app, monkeypatch):
    subscribe(account_app, monkeypatch)
    monkeypatch.setenv('COMMUNIT_ACCOUNT_EMAIL_APPROVED', '1')
    account_app.config.update(ACCOUNT_EMAIL_TRANSPORT='azure', ACCOUNT_EMAIL_CONNECTION='fixture', ACCOUNT_EMAIL_SENDER='mail@example.com')
    def timeout(*args):
        raise TimeoutError('Provider might have accepted this message')
    result = run_once(account_app, send=True, sender=timeout)
    assert result['uncertain'] == 1
    assert run_once(account_app, send=True, sender=lambda *a: pytest.fail('Cannot blindly retry'))['sent'] == 0


def test_optout_before_worker_prevents_send(account_app, monkeypatch, tmp_path):
    client, session, _ = subscribe(account_app, monkeypatch)
    post(client, '/preferences', {'weekly_digest': False, 'include_learning': False}, session['csrf_token'], 'PATCH')
    assert run_once(account_app, preview_dir=tmp_path / 'previews')['previewed'] == 0


def test_deleted_account_has_no_mail_or_tokens(account_app, monkeypatch, tmp_path):
    client, session, token = subscribe(account_app, monkeypatch)
    post(client, '', {'confirm': True}, session['csrf_token'], 'DELETE')
    assert post(client, '/email/confirm', {'token': token}).status_code == 400
    assert run_once(account_app, preview_dir=tmp_path / 'previews')['previewed'] == 0


def test_daily_budget_survives_optout_and_reoptin(account_app, monkeypatch):
    client, session, _ = subscribe(account_app, monkeypatch)
    monkeypatch.setenv('COMMUNIT_ACCOUNT_EMAIL_APPROVED', '1')
    account_app.config.update(ACCOUNT_EMAIL_TRANSPORT='azure', ACCOUNT_EMAIL_CONNECTION='fixture',
                              ACCOUNT_EMAIL_SENDER='mail@example.com', ACCOUNT_EMAIL_DAILY_LIMIT='1')
    assert run_once(account_app, send=True, sender=lambda *args: None)['sent'] == 1
    post(client, '/preferences', {'weekly_digest': False, 'include_learning': False}, session['csrf_token'], 'PATCH')
    post(client, '/preferences', {'weekly_digest': True, 'include_learning': False}, session['csrf_token'], 'PATCH')
    assert run_once(account_app, send=True, sender=lambda *args: pytest.fail('Budget must survive opt-out'))['sent'] == 0
    with account_app.extensions['accounts'].connect() as db:
        assert db.execute("SELECT count(*) FROM account_outbox WHERE status='pending'").fetchone()[0] == 1


def test_digest_converts_zoned_events_to_philippine_day(account_app, monkeypatch):
    client, _, token = subscribe(account_app, monkeypatch)
    post(client, '/email/confirm', {'token': token})
    store = account_app.extensions['accounts']
    today = datetime.now(MANILA).date()
    enqueue_week(store)
    events = [
        {'id': 'midnight', 'name': 'Early Philippine meetup', 'section': 'upcoming',
         'start': {'value': (today - timedelta(days=1)).isoformat() + 'T17:00:00Z'}},
        {'id': 'late', 'name': 'Outside the next week', 'section': 'upcoming',
         'start': {'value': (today + timedelta(days=7)).isoformat() + 'T17:00:00Z'}},
        {'id': 'bad', 'name': 'Invalid date', 'section': 'upcoming', 'start': {'value': 'unknown'}},
    ]
    with store.connect() as db:
        item = db.execute("SELECT * FROM account_outbox WHERE kind='digest'").fetchone()
        content = prepare_message(store, db, item, events, []).get_body(preferencelist=('plain',)).get_content()
    assert 'Early Philippine meetup' in content and today.isoformat() in content
    assert 'Outside the next week' not in content and 'Invalid date' not in content
