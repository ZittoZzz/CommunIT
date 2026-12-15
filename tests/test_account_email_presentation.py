from datetime import datetime, timedelta
from email import policy
from email.parser import BytesParser
from html.parser import HTMLParser
from unittest.mock import MagicMock, Mock
from urllib.parse import parse_qs, urlsplit

import pytest

from backend.account_email_templates import confirmation_html
from backend.account_mail import enqueue_week, prepare_message, MANILA
from backend.account_mail_worker import azure_send
from backend.account_delivery import smtp_send
from test_accounts import account_app, post, ORIGIN
from test_account_mail import subscribe
from test_account_smtp import settings


class EmailLinks(HTMLParser):
    def __init__(self):
        super().__init__()
        self.links = []
        self.images = []
        self.text = []

    def handle_starttag(self, tag, attrs):
        values = dict(attrs)
        if tag == 'a':
            self.links.append(values['href'])
        if tag == 'img':
            self.images.append(values['src'])

    def handle_data(self, data):
        self.text.append(data)


def confirmation(app, monkeypatch):
    subscribe(app, monkeypatch)
    with app.extensions['accounts'].connect() as db:
        item = db.execute("SELECT * FROM account_outbox WHERE kind='confirmation'").fetchone()
        return prepare_message(app.extensions['accounts'], db, item, [], [])


def digest(app, monkeypatch, *, events=None, programs=None, learning=True):
    client, _, token = subscribe(app, monkeypatch)
    assert post(client, '/email/confirm', {'token': token}).status_code == 200
    store = app.extensions['accounts']
    today = datetime.now(MANILA).date().isoformat()
    if events is None:
        events = [{'id': 'fixture-event', 'name': 'Community meetup', 'section': 'upcoming', 'start': {'value': today}}]
    if programs is None:
        programs = [{'id': 'fixture-course', 'title': 'Learning opportunity'}]
    enqueue_week(store)
    with store.connect() as db:
        item = db.execute("SELECT * FROM account_outbox WHERE kind='digest'").fetchone()
        db.execute('UPDATE account_users SET include_learning=?', (int(learning),))
        if events:
            db.execute('INSERT INTO account_saved VALUES (?,?,?)', (item['user_id'], events[0]['id'], 0))
        return prepare_message(store, db, item, events, programs)


def test_confirmation_mime_has_matching_plain_and_html_links(account_app, monkeypatch):
    message = confirmation(account_app, monkeypatch)
    parsed = BytesParser(policy=policy.default).parsebytes(message.as_bytes())
    assert parsed.get_content_type() == 'multipart/alternative'
    assert [p.get_content_type() for p in parsed.iter_parts()] == ['text/plain', 'text/html']
    plain = parsed.get_body(preferencelist=('plain',)).get_content()
    html = parsed.get_body(preferencelist=('html',)).get_content()
    links = EmailLinks()
    links.feed(html)
    assert len(links.links) == 4
    assert links.images == [ORIGIN + '/brand/communit-cit-64.png']
    for link in links.links[1:]:
        assert link in plain
    assert '#token=' not in ''.join(links.text)
    assert '48 hours' in plain and '48 hours' in html
    assert 'No digest will be sent.' in plain and 'No digest will be sent.' in html
    assert str(parsed['Subject']) == 'Confirm your CommunIT weekly digest'
    assert parsed['From'].addresses[0].display_name == 'CommunIT'
    assert len(html.encode()) < 15000
    # The HTML action still uses the existing explicit confirmation endpoint.
    token = links.links[1].split('#token=', 1)[1]
    client = account_app.test_client()
    assert post(client, '/email/confirm', {'token': token}).status_code == 200
    assert post(client, '/email/confirm', {'token': token}).status_code == 400
    unsubscribe = links.links[-1].split('#token=', 1)[1]
    assert post(client, '/email/unsubscribe', {'token': unsubscribe}).status_code == 200


def test_template_escapes_url_attributes():
    url = 'https://example.invalid/?view=account&mail=confirm#token=fixture&"value'
    html = confirmation_html('https://example.invalid', url, url)
    links = EmailLinks()
    links.feed(html)
    assert links.links[1] == url and links.links[-1] == url
    assert '&amp;mail=confirm' in html and '&quot;value' in html
    assert '&"value' not in html


@pytest.mark.parametrize('kind', ['confirmation', 'digest'])
def test_smtp_retains_both_email_parts(account_app, monkeypatch, kind):
    account_app.config.update(settings())
    message = (confirmation if kind == 'confirmation' else digest)(account_app, monkeypatch)
    connection = Mock()
    connection.send_message.return_value = {}
    monkeypatch.setattr('backend.account_delivery.smtplib.SMTP_SSL', Mock(return_value=connection))
    smtp_send(account_app.config, message)
    sent = connection.send_message.call_args.args[0]
    parsed = BytesParser(policy=policy.default).parsebytes(sent.as_bytes())
    for kind in ('plain', 'html'):
        assert parsed.get_body(preferencelist=(kind,)).get_content() == message.get_body(preferencelist=(kind,)).get_content()
    assert connection.send_message.call_count == 1
    assert connection.send_message.call_args.kwargs['from_addr'] == account_app.config['ACCOUNT_EMAIL_SENDER']


@pytest.mark.parametrize('multipart', [False, True])
@pytest.mark.parametrize('kind', ['confirmation', 'digest'])
def test_azure_preserves_plain_and_optional_html(account_app, monkeypatch, multipart, kind):
    message = (confirmation if kind == 'confirmation' else digest)(account_app, monkeypatch)
    if not multipart:
        message = message.get_body(preferencelist=('plain',))
        message['Subject'] = 'Existing plain digest'
        message['To'] = 'fixture@example.invalid'
    client = MagicMock()
    client.__enter__.return_value = client
    client.begin_send.return_value.result.return_value = {'status': 'Succeeded'}
    constructor = Mock(return_value=client)
    monkeypatch.setattr('azure.communication.email.EmailClient.from_connection_string', constructor)
    config = {'ACCOUNT_EMAIL_CONNECTION': 'fixture-only', 'ACCOUNT_EMAIL_SENDER': 'sender@example.invalid'}
    azure_send(config, message)
    content = client.begin_send.call_args.args[0]['content']
    assert content['plainText'] == message.get_body(preferencelist=('plain',)).get_content()
    assert ('html' in content) is multipart
    if multipart:
        assert content['html'] == message.get_body(preferencelist=('html',)).get_content()
    assert content['subject'] == str(message['Subject'])
    assert constructor.call_args.kwargs['retry_total'] == 0
    client.begin_send.assert_called_once()


@pytest.mark.parametrize('learning', [False, True])
@pytest.mark.parametrize('with_events', [False, True])
def test_digest_sections_match_optin_and_content(account_app, monkeypatch, learning, with_events):
    message = digest(account_app, monkeypatch, events=None if with_events else [], learning=learning)
    if not with_events and not learning:
        assert message is None
        return
    parsed = BytesParser(policy=policy.default).parsebytes(message.as_bytes())
    assert [part.get_content_type() for part in parsed.iter_parts()] == ['text/plain', 'text/html']
    assert str(parsed['Subject']) == 'Your week in the CommunIT community'
    plain = parsed.get_body(preferencelist=('plain',)).get_content()
    html = parsed.get_body(preferencelist=('html',)).get_content()
    links = EmailLinks()
    links.feed(html)
    assert ('Upcoming community events' in html) is with_events
    assert ('Learning &amp; certification' in html) is learning
    assert ('Learning & certification' in plain) is learning
    assert ('Saved by you' in html) is with_events
    assert links.images == [ORIGIN + '/brand/communit-cit-64.png']
    assert '#token=' not in ''.join(links.text)
    assert all(link in plain for link in links.links[1:])
    # HTML adds presentation only; the original plain body remains exact.
    lines = ['A few reasons to meet your community this week.', 'Dates follow Philippine Time.', '']
    if with_events:
        lines += ['Community meetup · Saved by you', datetime.now(MANILA).date().isoformat(),
                  ORIGIN + '/?event=fixture-event', '']
    if learning:
        lines += ['Learning & certification', '', 'Learning opportunity',
                  ORIGIN + '/?view=program&program=fixture-course', '']
    lines += ['Check each organizer’s page for changes and registration details.', '', '',
              'Manage your preferences: ' + ORIGIN + '/?view=account', 'Unsubscribe: ' + links.links[-1]]
    assert plain == '\n'.join(lines) + '\n'
    unsubscribe = links.links[-1].split('#token=', 1)[1]
    assert post(account_app.test_client(), '/email/unsubscribe', {'token': unsubscribe}).status_code == 200


def test_digest_escapes_content_and_retains_selection_order_and_limits(account_app, monkeypatch):
    today = datetime.now(MANILA).date()
    events = [{'id': f'event-{i}', 'name': f'Meetup {i:02} <script> & "friends"',
               'section': 'upcoming', 'start': {'value': today.isoformat()}} for i in reversed(range(14))]
    events += [{'id': 'old', 'name': 'Old event', 'section': 'past', 'start': {'value': today.isoformat()}},
               {'id': 'future', 'name': 'Future event', 'section': 'upcoming',
                'start': {'value': (today + timedelta(days=8)).isoformat()}}]
    programs = [{'id': f'course-{i}&"', 'title': f'Course {i} <img src=x> & friends'} for i in range(6)]
    message = digest(account_app, monkeypatch, events=events, programs=programs)
    html = message.get_body(preferencelist=('html',)).get_content()
    plain = message.get_body(preferencelist=('plain',)).get_content()
    links = EmailLinks()
    links.feed(html)
    queries = [parse_qs(urlsplit(link).query) for link in links.links]
    assert [q['event'][0] for q in queries if 'event' in q] == [f'event-{i}' for i in range(12)]
    assert [q['program'][0] for q in queries if 'program' in q] == [f'course-{i}&"' for i in range(4)]
    assert all(link in plain for link in links.links[1:])
    assert 'Old event' not in html and 'Future event' not in html and 'Meetup 12' not in html
    assert '<script>' not in html and '<img src=x>' not in html
    assert 'Meetup 00 <script> & "friends"' in ''.join(links.text)
    assert len(html.encode()) < 40000
