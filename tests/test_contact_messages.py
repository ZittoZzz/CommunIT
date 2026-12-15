"""Disposable contact intake, account CAPTCHA and shared alert-budget coverage."""
import uuid
from concurrent.futures import ThreadPoolExecutor
from datetime import timedelta

import pytest

from backend import event_submissions as intake, contact_messages as messages, submission_security as security
from backend import submission_notifications as notifications
from test_event_submissions import app, owner, HEADERS, send, payload
from test_submission_rules import account


def post(app, client=None, headers=None, **data):
    return (client or app.test_client()).post('/api/account/contact-messages', json={
        'kind': 'contact', 'message': 'A fixture question about CommunIT.',
        'name': '', 'reply_email': '', 'event_id': None, 'captcha_token': uuid.uuid4().hex, **data}, headers=headers or HEADERS)


def inbox(app):
    client, _ = owner(app)
    response = client.get('/api/owner/contact-messages')
    assert response.status_code == 200
    return response.json['messages']


def test_private_message_owner_inbox_resolve_and_deduplicate(app, monkeypatch):
    monkeypatch.setattr('socket.getaddrinfo', lambda *a: pytest.fail('No network'))
    assert app.test_client().get('/api/account/contact-messages/config').json['captcha_required'] is True
    for _ in range(2):
        assert post(app, name='<b>Visitor</b>', reply_email='visitor@example.org').status_code == 202
    assert app.test_client().get('/api/owner/contact-messages').status_code == 401
    client, headers = owner(app)
    rows = client.get('/api/owner/contact-messages').json['messages']
    assert len(rows) == 1 and rows[0]['name'] == '<b>Visitor</b>'
    assert 'fingerprint' not in rows[0]
    route = '/api/owner/contact-messages/' + rows[0]['id'] + '/resolve'
    assert client.post(route, json={'resolve': True}, headers=HEADERS).status_code == 403
    assert client.post(route, json={'resolve': True}, headers=headers).status_code == 200
    assert client.post(route, json={'resolve': True}, headers=headers).status_code == 200
    assert client.get('/api/owner/contact-messages').json['messages'] == []
    assert len(client.get('/api/owner/contact-messages?status=resolved').json['messages']) == 1
    assert client.get('/api/owner/submissions').json['submissions'] == []


def test_correction_resolves_only_public_identity(app):
    app.extensions['submission_public_events'] = lambda: [{'id': 'saved /?&イベント', 'name': 'Saved event'}]
    assert post(app, kind='correction', event_id='private-or-missing').status_code == 400
    assert post(app, kind='correction', event_id='saved /?&イベント', event_name='Forged').status_code == 400
    assert post(app, kind='correction', event_id='saved /?&イベント').status_code == 202
    row = inbox(app)[0]
    assert row['event_id'] == 'saved /?&イベント' and row['event_name'] == 'Saved event'


@pytest.mark.parametrize('data,field', [({'message':'short'}, 'message'), ({'message':'x'*3001}, 'message'),
    ({'message':'text\x00not accepted'}, 'message'), ({'reply_email':'bad\nheader@example.org'}, 'reply_email'),
    ({'reply_email':'bad'}, 'reply_email'), ({'name':'x'*101}, 'name'), ({'kind':[]}, 'kind'),
    ({'event_id':'unexpected'}, 'event_id'), ({'website':[]}, 'form')])
def test_validation(app, data, field):
    response = post(app, **data)
    assert response.status_code == 400 and response.json['field'] == field


def test_multiline_unicode_and_byte_limit(app):
    assert post(app, message=('漢字\n\t' * 700)).status_code == 202
    response = app.test_client().post('/api/account/contact-messages', data=b' ' * 24576, content_type='application/json', headers=HEADERS)
    assert response.status_code == 413


def test_captcha_required_for_guest_and_account_and_outage_fails_closed(app, monkeypatch):
    client, headers = account(app)
    assert client.get('/api/account/contact-messages/config').json['captcha_required'] is True
    assert post(app, client, headers, captcha_token='').status_code == 400
    assert post(app, client, HEADERS).status_code == 403
    assert post(app, captcha_token='').status_code == 400
    monkeypatch.setattr(security, 'verify_captcha', lambda *a: 'unavailable')
    assert post(app, client, headers).status_code == 503
    assert inbox(app) == []
    app.config['RECAPTCHA_API_KEY'] = ''
    assert client.get('/api/account/contact-messages/config').json['enabled'] is False
    assert post(app, client, headers).status_code == 503


def test_replay_and_attempt_limit_shared_across_endpoints(app):
    assert post(app, captcha_token='cross-endpoint-token').status_code == 202
    result = app.test_client().post('/api/event-submissions', json=payload(captcha_token='cross-endpoint-token'), headers=HEADERS)
    assert result.status_code == 400
    for index in range(3):
        assert send(app, payload(event_link=f'https://example.org/{index}')).status_code == 202
    response = post(app)
    assert response.status_code == 429 and int(response.headers['Retry-After']) > 0


def test_honeypot_origin_and_unknown_fields_never_store(app):
    assert post(app, website='robot').status_code == 202
    assert post(app, headers={**HEADERS, 'Origin':'https://elsewhere.example'}).status_code == 403
    assert post(app, headers={**HEADERS, 'Sec-Fetch-Site':'cross-site'}).status_code == 403
    assert post(app, unexpected='field').status_code == 400
    assert inbox(app) == []


def test_concurrent_dedupe_capacity_and_pagination(app, monkeypatch):
    with ThreadPoolExecutor(max_workers=4) as pool:
        assert list(pool.map(lambda _: post(app).status_code, range(4))) == [202]*4
    assert len(inbox(app)) == 1
    monkeypatch.setattr(intake, 'MAX_PENDING', 1)
    assert post(app, message='Another message for capacity.').status_code == 503
    with intake.storage(app.config['SUBMISSIONS_DATABASE']) as db:
        monkeypatch.setattr(intake, 'MAX_PENDING', 1000)
        for index in range(30):
            assert messages.accept(db, 'x'*40, 'fixture', {'kind':'contact','event_id':None,'event_name':None,'name':'','reply_email':'','message':f'Message {index}'}) != 'full'
        first = messages.listing(db)
        second = messages.listing(db, before=first['next_cursor'])
        assert len(first['messages']) == 25 and len(second['messages']) == 6
        assert len({row['id'] for row in first['messages'] + second['messages']}) == 31


def test_shared_alert_budget_atomic_and_retains_all_items(app, monkeypatch):
    app.config['SUBMISSION_WEBHOOK_URL'] = 'https://example.org/fixture-webhook'
    calls=[]
    monkeypatch.setattr(notifications, '_send_webhook', lambda identifier, config, **kw: calls.append(identifier) or 'failed')
    storage = lambda: intake.storage(app.config['SUBMISSIONS_DATABASE'])
    identifiers=[]
    with storage() as db:
        for index in range(8):
            if index % 2:
                identifier=messages.accept(db,'x'*40,'fixture',{'kind':'contact','event_id':None,'event_name':None,'name':'','reply_email':'','message':f'Message {index}'},notify=True)
            else:
                identifier=intake.accept(db,'x'*40,'fixture',payload(event_link=f'https://example.org/{index}'),notify=True,quota_checked=True)
            identifiers.append((identifier, bool(index % 2)))
    def deliver(item):
        identifier, contact = item
        notifications.deliver(identifier, storage, app.config, contact=contact)
    with ThreadPoolExecutor(max_workers=8) as pool:
        list(pool.map(deliver, identifiers))
    assert len(calls) == 3
    list(map(deliver, identifiers))
    assert len(calls) == 3
    with storage() as db:
        statuses=[row[0] for table in ['contact_messages','event_submissions'] for row in db.execute(f'SELECT notification_status FROM {table}')]
        assert statuses.count('suppressed') == 5 and statuses.count('failed') == 3
        assert sum(db.execute(f'SELECT COUNT(*) FROM {table}').fetchone()[0] for table in ['contact_messages','event_submissions']) == 8


def test_rolling_daily_notification_budget_survives_new_connections(app, monkeypatch):
    app.config['SUBMISSION_WEBHOOK_URL']='https://example.org/fixture'
    calls=[]
    monkeypatch.setattr(notifications,'_send_webhook',lambda identifier, config: calls.append(identifier) or 'sending')
    start = intake._now()
    storage=lambda: intake.storage(app.config['SUBMISSIONS_DATABASE'])
    for index in range(12):
        monkeypatch.setattr(intake,'_now',lambda index=index: start + timedelta(hours=index//3, seconds=index))
        with storage() as db:
            identifier=intake.accept(db,'x'*40,'fixture',payload(event_link=f'https://example.org/{index}'),notify=True,quota_checked=True)
        notifications.deliver(identifier,storage,app.config)
    assert len(calls)==10


def test_authenticated_contact_is_private_and_shares_account_hourly_quota(app):
    client, headers = account(app)
    for index in range(4):
        assert client.post('/api/account/event-submissions', json=payload(event_link=f'https://example.org/account/{index}', captcha_token=f'signed-event-{index}'), headers=headers).status_code == 202
    assert post(app, client, headers).status_code == 202
    assert post(app, client, headers, message='A different message.').status_code == 429
    row = inbox(app)[0]
    assert row['submitter_user_id'] == 'fixture-user' and row['reply_email'] == ''


def test_contact_smtp_contains_only_metadata_and_uses_fixed_recipient(app, monkeypatch):
    from test_submission_notifications import SMTP_CONFIG
    app.config.update(SMTP_CONFIG)
    sent=[]
    class SMTP:
        def __init__(self, host, port, **options):
            assert options['context'].check_hostname
            with intake.storage(app.config['SUBMISSIONS_DATABASE']) as db:
                assert db.execute('SELECT notification_status FROM contact_messages').fetchone()[0] == 'sending'
        def login(self, *args): pass
        def send_message(self, message, **envelope):
            sent.append((message, envelope)); return {}
        def quit(self): pass
    monkeypatch.setattr(notifications.smtplib, 'SMTP_SSL', SMTP)
    assert post(app, name='Private visitor', reply_email='private@example.org', message='Private message content.').status_code == 202
    assert len(sent) == 1
    message, envelope = sent[0]
    assert envelope['to_addrs'] == ['admin@example.org']
    assert message['Reply-To'] is None
    assert '&inbox=messages' in message.get_content()
    for value in ['Private visitor', 'private@example.org', 'Private message content.']:
        assert value not in message.as_string()
    assert inbox(app)[0]['notification_status'] == 'sent'
