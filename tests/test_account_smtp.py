import ssl
from unittest.mock import Mock

import pytest

from backend.account_delivery import configured
from backend.account_mail_worker import run_once, public_rows, create_worker_app
from test_accounts import account_app, ORIGIN
from test_account_mail import subscribe
from test_account_deployment import account_storage, preflight


def settings():
    return dict(ACCOUNT_EMAIL_TRANSPORT='smtp', ACCOUNT_EMAIL_SENDER='sender@example.com',
                ACCOUNT_SMTP_HOST='smtp.gmail.com', ACCOUNT_SMTP_PORT='465',
                ACCOUNT_SMTP_USERNAME='sender@example.com', ACCOUNT_SMTP_PASSWORD='test-password')


def smtp_mock(monkeypatch):
    connection = Mock()
    connection.send_message.return_value = {}
    constructor = Mock(return_value=connection)
    monkeypatch.setattr('backend.account_delivery.smtplib.SMTP_SSL', constructor)
    return constructor, connection


def test_default_worker_smtp_tls_and_exactly_once(account_app, monkeypatch):
    account_app.config.update(settings())
    monkeypatch.setenv('COMMUNIT_ACCOUNT_EMAIL_APPROVED', '1')
    constructor, connection = smtp_mock(monkeypatch)
    assert account_app.test_client().get('/api/account/session', base_url=ORIGIN).json['email_delivery_available']
    subscribe(account_app, monkeypatch)
    assert run_once(account_app, send=True)['sent'] == 1
    assert run_once(account_app, send=True)['sent'] == 0
    assert connection.send_message.call_count == 1
    context = constructor.call_args.kwargs['context']
    assert context.check_hostname and context.verify_mode == ssl.CERT_REQUIRED
    connection.login.assert_called_once_with('sender@example.com', 'test-password')
    message = connection.send_message.call_args.args[0]
    assert connection.send_message.call_args.kwargs == {
        'from_addr': 'sender@example.com', 'to_addrs': [str(message['To'])]}


@pytest.mark.parametrize('failure', ['timeout', 'rejected'])
def test_smtp_uncertain_is_not_retried(account_app, monkeypatch, failure):
    account_app.config.update(settings())
    monkeypatch.setenv('COMMUNIT_ACCOUNT_EMAIL_APPROVED', '1')
    _, connection = smtp_mock(monkeypatch)
    if failure == 'timeout':
        connection.send_message.side_effect = TimeoutError()
    else:
        connection.send_message.return_value = {'recipient@example.com': (550, b'rejected')}
    subscribe(account_app, monkeypatch)
    assert run_once(account_app, send=True)['uncertain'] == 1
    assert run_once(account_app, send=True)['sent'] == 0
    assert connection.send_message.call_count == 1


def test_quit_failure_does_not_undo_accepted_message(account_app, monkeypatch):
    account_app.config.update(settings())
    monkeypatch.setenv('COMMUNIT_ACCOUNT_EMAIL_APPROVED', '1')
    _, connection = smtp_mock(monkeypatch)
    connection.quit.side_effect = OSError()
    subscribe(account_app, monkeypatch)
    assert run_once(account_app, send=True)['sent'] == 1
    connection.close.assert_called_once()


@pytest.mark.parametrize('key,value', [('ACCOUNT_SMTP_PASSWORD', ''), ('ACCOUNT_SMTP_PORT', '587x'),
    ('ACCOUNT_EMAIL_SENDER', 'a@example.com\r\nBcc: b@example.com'), ('ACCOUNT_EMAIL_TRANSPORT', 'disabled')])
def test_invalid_smtp_never_available(key, value):
    config = settings(); config[key] = value
    assert not configured(config)


def test_smtp_preflight_needs_approval_and_valid_credentials(account_storage):
    values, _ = account_storage
    values.update({'COMMUNIT_' + k: v for k, v in settings().items()})
    assert preflight.errors(values, mail=True)
    values['COMMUNIT_ACCOUNT_EMAIL_APPROVED'] = '1'
    assert preflight.errors(values, mail=True) == []
    values['COMMUNIT_ACCOUNT_SMTP_PASSWORD'] = ''
    assert preflight.errors(values, mail=True)


def test_mail_preflight_keeps_masked_owner_paths_separate(account_storage):
    values, _ = account_storage
    values.update({'COMMUNIT_' + k: v for k, v in settings().items()})
    values.update(COMMUNIT_ACCOUNT_EMAIL_APPROVED='1',
                  COMMUNIT_OWNER_CONFIG='/var/lib/communit/owner/config.json',
                  COMMUNIT_ANALYTICS_DATABASE='/var/lib/communit/owner/analytics.sqlite3',
                  COMMUNIT_SUBMISSIONS_DATABASE='/var/lib/communit/owner/event-submissions.sqlite3')
    assert preflight.errors(values, mail=True) == []
    values['COMMUNIT_OWNER_CONFIG'] = values['COMMUNIT_ACCOUNTS_DATABASE']
    assert preflight.errors(values, mail=True)


def test_worker_reads_only_public_projections_without_owner_storage(monkeypatch, tmp_path):
    monkeypatch.setenv('CTF_DATABASE', str(tmp_path / 'listings.sqlite3'))
    monkeypatch.setenv('COMMUNIT_PUBLIC_ORIGIN', ORIGIN)
    monkeypatch.setenv('COMMUNIT_OWNER_CONFIG', '/inaccessible/owner/config.json')
    app = create_worker_app()
    assert not app.config.get('OWNER_CONFIG')
    assert not app.config.get('SUBMISSIONS_DATABASE')
    reader = Mock(return_value=[])
    monkeypatch.setattr('backend.account_mail_worker.public_rows', reader)
    assert app.extensions['account_public_events']() == []
    reader.assert_called_once_with(ORIGIN, '/api/events', 'events')


@pytest.mark.parametrize('status,body,valid', [(200, b'{"events":[{"id":"public"}]}', True),
    (302, b'{}', False), (503, b'{}', False), (200, b'{"events":{}}', False),
    (200, b'x' * 4_000_001, False)])
def test_worker_public_reads_are_bounded_and_reject_redirects(monkeypatch, status, body, valid):
    from unittest.mock import MagicMock
    response = MagicMock(status_code=status)
    response.__enter__.return_value = response
    response.iter_content.return_value = [body]
    client = MagicMock()
    client.__enter__.return_value = client
    client.get.return_value = response
    monkeypatch.setattr('requests.Session', lambda: client)
    if valid:
        assert public_rows(ORIGIN, '/api/events', 'events') == [{'id': 'public'}]
    else:
        with pytest.raises(ValueError):
            public_rows(ORIGIN, '/api/events', 'events')
    assert client.trust_env is False
    assert client.get.call_args.kwargs['allow_redirects'] is False
