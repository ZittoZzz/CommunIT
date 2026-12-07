"""Direct admin email boundaries: temporary queue and fake SMTP only."""
import os
import smtplib
import sqlite3
import ssl
from concurrent.futures import ThreadPoolExecutor
from types import SimpleNamespace

import pytest
from flask import Flask

from backend import event_submissions as intake
from backend import submission_notifications as notifications
from backend import submission_security as security
from test_event_submissions import app, payload, send, ORIGIN


SMTP_CONFIG = {
    'SUBMISSION_NOTIFICATION_TRANSPORT': 'smtp',
    'SUBMISSION_SMTP_HOST': 'smtp.example.org',
    'SUBMISSION_SMTP_PORT': 465,
    'SUBMISSION_SMTP_USERNAME': 'fixture-smtp-login',
    'SUBMISSION_SMTP_PASSWORD': 'fixture-secret-password',
    'SUBMISSION_SMTP_FROM': 'sender@example.org',
    'SUBMISSION_SMTP_TO': 'admin@example.org',
}


@pytest.fixture
def smtp(app, monkeypatch):
    app.config.update(SMTP_CONFIG)
    app.config['ACCOUNT_EMAIL_TRANSPORT'] = 'disabled'
    monkeypatch.setenv('COMMUNIT_ACCOUNT_EMAIL_APPROVED', '0')
    state = SimpleNamespace(connections=[], logins=[], messages=[], quits=0,
                            fail_stage=None, error=None, refused={})

    def fail(stage):
        if state.fail_stage == stage:
            raise state.error

    class FakeSMTP:
        def __init__(self, host, port, *, context, timeout):
            state.connections.append((host, port, context, timeout))
            # A separate connection can see the row and acquire a write lock:
            # neither intake nor its delivery claim is still uncommitted.
            with sqlite3.connect(app.config['SUBMISSIONS_DATABASE'], timeout=0) as db:
                assert db.execute('SELECT status,notification_status FROM event_submissions').fetchone() == ('pending', 'sending')
                db.execute('BEGIN IMMEDIATE')
                db.rollback()
            fail('connect')

        def login(self, username, password):
            state.logins.append((username, password))
            fail('login')

        def send_message(self, message, *, from_addr, to_addrs):
            state.messages.append((message, from_addr, to_addrs))
            fail('send')
            return state.refused

        def quit(self):
            state.quits += 1
            fail('quit')

        def close(self):
            pass

    monkeypatch.setattr(smtplib, 'SMTP_SSL', FakeSMTP)
    monkeypatch.setattr(smtplib, 'SMTP', lambda *a, **k: pytest.fail('Plain SMTP is forbidden'))
    monkeypatch.setattr(notifications.requests, 'post', lambda *a, **k: pytest.fail('No webhook fallback'))
    return state


def row(app):
    with sqlite3.connect(app.config['SUBMISSIONS_DATABASE']) as db:
        db.row_factory = sqlite3.Row
        result = db.execute('SELECT * FROM event_submissions').fetchall()
    assert len(result) == 1
    return dict(result[0])


def deliver_again(app, identifier):
    notifications.deliver(identifier, lambda: intake.storage(app.config['SUBMISSIONS_DATABASE']), app.config)


def test_direct_email_after_commit_uses_verified_tls_and_private_minimal_message(app, smtp):
    data = payload(event_name='Private event title', event_link='https://example.org/private-link')
    assert send(app, data).status_code == 202
    saved = row(app)
    assert saved['notification_status'] == 'sent'
    assert saved['status'] == 'pending'
    assert app.config['ACCOUNT_EMAIL_TRANSPORT'] == 'disabled'
    assert os.environ['COMMUNIT_ACCOUNT_EMAIL_APPROVED'] == '0'
    assert len(smtp.connections) == len(smtp.messages) == smtp.quits == 1
    host, port, context, timeout = smtp.connections[0]
    assert (host, port, timeout) == ('smtp.example.org', 465, 5)
    assert isinstance(context, ssl.SSLContext)
    assert context.check_hostname and context.verify_mode == ssl.CERT_REQUIRED
    assert smtp.logins == [('fixture-smtp-login', 'fixture-secret-password')]
    message, sender, recipients = smtp.messages[0]
    assert sender == 'sender@example.org' and recipients == ['admin@example.org']
    assert str(message['From']) == sender and str(message['To']) == recipients[0]
    assert message['Subject'] == 'CommunIT: New event awaiting review'
    assert message['Cc'] is None and message['Bcc'] is None and message['Reply-To'] is None
    body = message.get_content()
    assert saved['id'] in body and ORIGIN + '/?owner=analytics' in body
    assert 'waiting for review' in body.lower()
    rendered = message.as_string()
    for private in (data['event_name'], data['event_link'], data['event_start'],
                    'fixture-secret-password', 'test-api-key', '127.0.0.1'):
        assert private not in rendered
    deliver_again(app, saved['id'])
    assert len(smtp.connections) == len(smtp.messages) == 1


@pytest.mark.parametrize('stage,error,status', [
    ('connect', TimeoutError('fixture connect timeout'), 'failed'),
    ('connect', ssl.SSLCertVerificationError('fixture invalid certificate'), 'failed'),
    ('login', smtplib.SMTPAuthenticationError(535, b'fixture-secret-password'), 'failed'),
    ('login', smtplib.SMTPServerDisconnected('fixture disconnected before send'), 'failed'),
    ('send', smtplib.SMTPRecipientsRefused({'admin@example.org': (550, b'rejected')}), 'failed'),
    ('send', smtplib.SMTPDataError(554, b'fixture rejected data'), 'failed'),
    ('send', TimeoutError('fixture uncertain delivery'), 'sending'),
    ('send', smtplib.SMTPServerDisconnected('fixture uncertain delivery'), 'sending'),
    ('quit', smtplib.SMTPServerDisconnected('fixture disconnect after accepted'), 'sent'),
    ('quit', TimeoutError('fixture quit timeout after accepted'), 'sent'),
])
def test_smtp_failure_does_not_lose_submission_retry_or_fall_back(app, smtp, caplog, stage, error, status):
    app.config['SUBMISSION_WEBHOOK_URL'] = 'https://example.org/unwanted-fallback'
    smtp.fail_stage, smtp.error = stage, error
    assert send(app).status_code == 202
    saved = row(app)
    assert saved['status'] == 'pending' and saved['notification_status'] == status
    deliver_again(app, saved['id'])
    assert len(smtp.connections) == 1
    assert len(smtp.messages) == (1 if stage in {'send', 'quit'} else 0)
    assert 'fixture-secret-password' not in caplog.text


def test_smtp_reported_recipient_refusal_is_not_marked_sent(app, smtp):
    smtp.refused = {'admin@example.org': (550, b'fixture rejected')}
    assert send(app).status_code == 202
    assert row(app)['notification_status'] == 'failed'


@pytest.mark.parametrize('key,value', [
    ('SUBMISSION_SMTP_HOST', ''),
    ('SUBMISSION_SMTP_HOST', 'smtp.example.org\r\nattack'),
    ('SUBMISSION_SMTP_HOST', 'https://smtp.example.org'),
    ('SUBMISSION_SMTP_PORT', 'not-a-port'),
    ('SUBMISSION_SMTP_PORT', 0),
    ('SUBMISSION_SMTP_PORT', 65536),
    ('SUBMISSION_SMTP_USERNAME', ''),
    ('SUBMISSION_SMTP_USERNAME', 'user\r\nattack'),
    ('SUBMISSION_SMTP_USERNAME', 'usér'),
    ('SUBMISSION_SMTP_PASSWORD', ''),
    ('SUBMISSION_SMTP_PASSWORD', 'sécret'),
    ('SUBMISSION_SMTP_FROM', ''),
    ('SUBMISSION_SMTP_FROM', 'sender@example.org\r\nBcc: attacker@example.org'),
    ('SUBMISSION_SMTP_FROM', 'Sender <sender@example.org>'),
    ('SUBMISSION_SMTP_TO', ''),
    ('SUBMISSION_SMTP_TO', 'invalid-address'),
    ('SUBMISSION_SMTP_TO', 'admin@example.org,attacker@example.org'),
    ('SUBMISSION_SMTP_TO', 'admin@example.org\nBcc: attacker@example.org'),
    ('SUBMISSION_SMTP_TO', 'admin@exämple.org'),
])
def test_incomplete_or_unsafe_smtp_config_accepts_review_with_notifications_disabled(app, smtp, key, value):
    app.config[key] = value
    assert notifications.configured(app.config) is False
    assert send(app).status_code == 202
    saved = row(app)
    assert saved['notification_status'] == 'disabled'
    deliver_again(app, saved['id'])
    assert smtp.connections == [] and smtp.messages == []


@pytest.mark.parametrize('transport', ['disabled', 'unknown'])
def test_explicit_disabled_or_unknown_transport_never_sends(app, smtp, transport):
    app.config['SUBMISSION_NOTIFICATION_TRANSPORT'] = transport
    app.config['SUBMISSION_WEBHOOK_URL'] = 'https://example.org/hook'
    assert notifications.configured(app.config) is False
    assert send(app).status_code == 202
    assert row(app)['notification_status'] == 'disabled'
    assert smtp.connections == []


def test_duplicate_honeypot_and_invalid_submission_never_send_additional_email(app, smtp):
    assert send(app, payload(website='bot filled this')).status_code == 202
    assert send(app, payload(event_name='x')).status_code == 400
    assert smtp.connections == []
    assert send(app).status_code == 202
    assert send(app).status_code == 409
    assert len(smtp.connections) == len(smtp.messages) == 1
    assert row(app)['notification_status'] == 'sent'


def test_atomic_claim_allows_one_email_across_competing_deliveries(app, smtp, monkeypatch):
    monkeypatch.setattr('backend.submission_routes.deliver', lambda *a: None)
    assert send(app).status_code == 202
    saved = row(app)
    assert saved['notification_status'] == 'pending'
    with ThreadPoolExecutor(max_workers=4) as workers:
        list(workers.map(lambda _: deliver_again(app, saved['id']), range(4)))
    assert row(app)['notification_status'] == 'sent'
    assert len(smtp.connections) == len(smtp.messages) == 1


def test_submission_configuration_defaults_and_env_are_separate_from_digest_email(monkeypatch):
    for name in SMTP_CONFIG:
        monkeypatch.delenv('COMMUNIT_' + name, raising=False)
    fresh = Flask(__name__)
    security.configure(fresh)
    assert fresh.config['SUBMISSION_NOTIFICATION_TRANSPORT'] == 'webhook'
    assert fresh.config['SUBMISSION_SMTP_HOST'] == 'smtp.gmail.com'
    assert str(fresh.config['SUBMISSION_SMTP_PORT']) == '465'
    assert all(fresh.config[name] == '' for name in (
        'SUBMISSION_SMTP_USERNAME', 'SUBMISSION_SMTP_PASSWORD',
        'SUBMISSION_SMTP_FROM', 'SUBMISSION_SMTP_TO'))
    for name, value in SMTP_CONFIG.items():
        monkeypatch.setenv('COMMUNIT_' + name, str(value))
    configured = Flask(__name__)
    configured.config['ACCOUNT_EMAIL_TRANSPORT'] = 'disabled'
    monkeypatch.setenv('COMMUNIT_ACCOUNT_EMAIL_APPROVED', '0')
    security.configure(configured)
    assert notifications.configured(configured.config) is True
    assert configured.config['ACCOUNT_EMAIL_TRANSPORT'] == 'disabled'
    assert os.environ['COMMUNIT_ACCOUNT_EMAIL_APPROVED'] == '0'
    assert all(str(configured.config[name]) == str(value) for name, value in SMTP_CONFIG.items())
