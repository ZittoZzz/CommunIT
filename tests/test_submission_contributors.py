from datetime import datetime, timedelta, timezone
from pathlib import Path
import sqlite3

import pytest

from backend.event_submissions import storage, accept, review, MANILA
from backend.submission_contributors import with_contributors
from backend.public_directory import public_event
from test_accounts import account_app, login, post, ORIGIN


@pytest.fixture
def credit(account_app, monkeypatch, tmp_path):
    app = account_app
    app.config['SUBMISSIONS_DATABASE'] = str(tmp_path / 'queue/submissions.sqlite3')
    client, session = login(app, monkeypatch)
    assert post(client, '/profile', {'username': 'Bayan_Dev'}, session['csrf_token'], 'PATCH').status_code == 200
    start = (datetime.now(timezone.utc) + timedelta(days=2)).astimezone(MANILA).replace(microsecond=0)
    event = {'id': 'published', 'announcement_url': 'https://example.org/meetup',
             'start': {'value': start.astimezone(timezone.utc).isoformat()}, 'announcements': []}
    with storage(app.config['SUBMISSIONS_DATABASE']) as db:
        sid = accept(db, 'test-secret-' * 4, '127.0.0.1', {'event_name': 'Community meetup',
                     'event_link': 'https://example.org/meetup/?utm_source=fixture#details',
                     'event_start': start.isoformat()}, user_id=session['user']['id'], captcha_status='not_required')
    return app, client, session, event, sid


def approve(app, sid):
    with storage(app.config['SUBMISSIONS_DATABASE']) as db:
        review(db, sid, 'approved', 'fixture-owner')


def names(app, event):
    return with_contributors(app, [event])[0]['contributors']


def test_only_approved_published_account_submissions_receive_credit(credit):
    app, client, session, event, sid = credit
    assert names(app, event) == []
    approve(app, sid)
    assert names(app, event) == ['Bayan_Dev']
    assert with_contributors(app, []) == []
    assert names(app, dict(event, announcement_url='https://example.org/another')) == []
    assert names(app, dict(event, start={'value': '2000-01-01'})) == []
    data = with_contributors(app, [event])[0]
    assert set(data) == set(event) | {'contributors'}
    assert session['user']['id'] not in str(data)
    assert session['user']['email'] not in str(data)
    assert session['user']['name'] not in str(data)
    assert names(app, dict(event, contributors=['Forged'])) == ['Bayan_Dev']


def test_rename_clear_delete_are_resolved_without_cached_identity(credit):
    app, client, session, event, sid = credit
    approve(app, sid)
    for value, expected in [('New name', ['New name']), ('', []), ('Restored', ['Restored'])]:
        assert post(client, '/profile', {'username': value}, session['csrf_token'], 'PATCH').status_code == 200
        assert names(app, event) == expected
    assert post(client, '', {'confirm': True}, session['csrf_token'], 'DELETE').status_code == 200
    assert names(app, event) == []


@pytest.mark.parametrize('update', ["status='rejected'", "status='pending'", 'is_anonymous=1', 'submitter_user_id=NULL', "removed_at='2026-12-05T00:00:00Z'"])
def test_hidden_submissions(credit, update):
    app, _, _, event, sid = credit
    approve(app, sid)
    with storage(app.config['SUBMISSIONS_DATABASE']) as db:
        db.execute('UPDATE event_submissions SET ' + update)
    assert names(app, event) == []


def test_exact_links_dates_ambiguity_and_query_meaning(credit):
    app, _, _, event, sid = credit
    approve(app, sid)
    ambiguous = with_contributors(app, [event, dict(event, id='other')])
    assert [row['contributors'] for row in ambiguous] == [[], []]
    for field in ('registration_url', 'organizer_event_url'):
        moved = dict(event, announcement_url='https://example.org/other', **{field: event['announcement_url']})
        assert names(app, moved) == ['Bayan_Dev']
    assert names(app, dict(event, announcement_url=event['announcement_url'] + '?edition=another')) == []
    assert names(app, dict(event, announcement_url='https://example.org/', announcements=[{'url': event['announcement_url'], 'access': 'search_only'}])) == []
    assert names(app, dict(event, competition_date={'value': '2000-01-01'})) == []


def test_public_reads_never_create_or_migrate_storage(credit, tmp_path):
    app, _, _, event, sid = credit
    approve(app, sid)
    queue_path = Path(app.config['SUBMISSIONS_DATABASE'])
    account_path = Path(app.config['ACCOUNTS_DATABASE'])
    before = (queue_path.read_bytes(), account_path.read_bytes())
    assert names(app, event) == ['Bayan_Dev']
    assert (queue_path.read_bytes(), account_path.read_bytes()) == before
    app.config['SUBMISSIONS_DATABASE'] = str(tmp_path / 'absent/queue.sqlite3')
    assert names(app, event) == []
    assert not Path(app.config['SUBMISSIONS_DATABASE']).parent.exists()
    app.config['SUBMISSIONS_DATABASE'] = str(queue_path)
    app.config['ACCOUNTS_DATABASE'] = str(tmp_path / 'absent/accounts.sqlite3')
    assert names(app, event) == []
    assert not Path(app.config['ACCOUNTS_DATABASE']).exists()
    app.config['ACCOUNTS_DATABASE'] = str(account_path)
    with sqlite3.connect(account_path) as db:
        db.execute('ALTER TABLE account_users DROP COLUMN username')
    before = account_path.read_bytes()
    assert names(app, event) == []
    assert account_path.read_bytes() == before


def test_untrusted_or_unreadable_private_data_fails_closed(credit, tmp_path):
    app, _, _, event, sid = credit
    approve(app, sid)
    with app.extensions['accounts'].connect() as db:
        db.execute("UPDATE account_users SET username='<script>attack</script>'")
    assert names(app, event) == []
    queue_path = Path(app.config['SUBMISSIONS_DATABASE'])
    queue_path.chmod(0o644)
    assert names(app, event) == []
    queue_path.chmod(0o600)
    link = tmp_path / 'linked.sqlite3'
    link.symlink_to(queue_path)
    app.config['SUBMISSIONS_DATABASE'] = str(link)
    assert names(app, event) == []


def test_scraped_contributor_fields_are_not_public():
    projected = public_event({'id': 'fixture', 'contributors': ['Forged'], 'username': 'Forged',
                              'submitter_user_id': 'private', 'announcements': []})
    assert 'contributors' not in projected and 'username' not in projected and 'submitter_user_id' not in projected


def test_manila_midnight_date_only_and_invalid_date(credit):
    app, _, _, event, sid = credit
    approve(app, sid)
    with storage(app.config['SUBMISSIONS_DATABASE']) as db:
        db.execute("UPDATE event_submissions SET event_start='2035-12-06T01:00:00+08:00'")
    assert names(app, dict(event, start={'value': '2035-12-05T17:00:00Z'})) == ['Bayan_Dev']
    assert names(app, dict(event, start={'value': '2035-12-06'})) == ['Bayan_Dev']
    for value in ('2035-12-05', '2035-12-06T01:00:00', 'invalid'):
        assert names(app, dict(event, start={'value': value})) == []


def test_explicit_publication_identity_handles_homepage_without_guessing(credit):
    app, _, _, event, sid = credit
    approve(app, sid)
    with storage(app.config['SUBMISSIONS_DATABASE']) as db:
        db.execute("UPDATE event_submissions SET event_link='https://example.org/'")
    assert names(app, dict(event, announcement_url='https://example.org/')) == []
    assert names(app, dict(event, id='contributed-' + sid, contributor_listing=True,
                           announcement_url='https://example.org/')) == ['Bayan_Dev']


def test_signed_submission_review_publication_and_rename_through_api(tmp_path, monkeypatch):
    import json
    import socket
    from backend.app import create_app
    from backend import db
    from backend.domain import parse_moment
    from backend.owner_setup import write_owner
    from test_pilot_listing import sample

    config = tmp_path / 'sources.json'
    config.write_text(json.dumps({'sources': [], 'listing_window_days': 45}))
    for key, value in {'CTF_SOURCES': str(config), 'CTF_ENABLE_MANUAL_FETCH': '0',
                       'CTF_LEARNING_REVIEW_DATABASE': '', 'COMMUNIT_PUBLIC_ORIGIN': ORIGIN,
                       'COMMUNIT_OWNER_CONFIG': str(tmp_path / 'owner/config.json'),
                       'COMMUNIT_OWNER_GOOGLE_CONFIG': str(tmp_path / 'owner/no-grant.json'),
                       'COMMUNIT_ANALYTICS_DATABASE': str(tmp_path / 'owner/analytics.sqlite3'),
                       'COMMUNIT_SUBMISSIONS_DATABASE': str(tmp_path / 'owner/submissions.sqlite3'),
                       'COMMUNIT_ACCOUNTS_DATABASE': str(tmp_path / 'accounts/accounts.sqlite3'),
                       'COMMUNIT_ACCOUNTS_ENABLED': '1', 'COMMUNIT_ACCOUNT_SECRET': 'fixture-' * 8,
                       'COMMUNIT_GOOGLE_CLIENT_ID': 'fixture.apps.googleusercontent.com',
                       'COMMUNIT_GOOGLE_CLIENT_SECRET': 'fixture-secret',
                       'COMMUNIT_ACCOUNT_EMAIL_TRANSPORT': 'disabled',
                       'COMMUNIT_SUBMISSION_NOTIFICATION_TRANSPORT': 'disabled',
                       'COMMUNIT_SUBMISSION_WEBHOOK_URL': '', 'COMMUNIT_ANALYTICS_ENABLED': '0'}.items():
        monkeypatch.setenv(key, value)
    write_owner(tmp_path / 'owner/config.json', 'fixture-owner', 'fixture-only-password')
    app = create_app(tmp_path / 'listings.sqlite3')
    app.config['TESTING'] = True
    app.config.update(RECAPTCHA_SITE_KEY='fixture-site-key', RECAPTCHA_PROJECT_ID='fixture-project', RECAPTCHA_API_KEY='fixture-api-key')
    monkeypatch.setattr('backend.submission_security.verify_captcha', lambda *a: 'verified')
    monkeypatch.setattr(socket, 'create_connection', lambda *a, **kw: pytest.fail('No external requests'))
    monkeypatch.setattr('backend.submission_routes.deliver', lambda *a, **kw: None)
    client, session = login(app, monkeypatch)
    assert post(client, '/profile', {'username': 'Bayan'}, session['csrf_token'], 'PATCH').status_code == 200
    start = (datetime.now(timezone.utc) + timedelta(days=2)).astimezone(MANILA).replace(microsecond=0)
    response = post(client, '/event-submissions', {'event_name': 'Community workshop',
                    'event_start': start.isoformat(), 'event_link': 'https://example.org/event', 'captcha_token': 'fixture-contributor-token'}, session['csrf_token'])
    assert response.status_code == 202
    owner = app.test_client()
    headers = {'Origin': ORIGIN}
    signed = owner.post('/api/owner/sign-in', json={'username': 'fixture-owner', 'password': 'fixture-only-password'}, headers=headers, base_url=ORIGIN)
    assert signed.status_code == 200
    row, = owner.get('/api/owner/submissions?status=pending', base_url=ORIGIN).json['submissions']
    assert client.get('/api/events', base_url=ORIGIN).json['events'] == []
    approved = owner.post('/api/owner/submissions/' + row['id'] + '/review', json={'decision': 'approved', 'publish': True},
                          headers=headers | {'X-CSRF-Token': signed.json['csrf_token']}, base_url=ORIGIN)
    assert approved.status_code == 200
    published, = client.get('/api/events', base_url=ORIGIN).json['events']
    assert published['id'] == 'contributed-' + row['id']
    assert published['contributors'] == ['Bayan']
    conn = db.connect(app.config['DATABASE'])
    sample(conn, start=parse_moment(start.isoformat()), name='Community workshop')
    conn.close()
    response = client.get('/api/events', base_url=ORIGIN)
    event, = response.json['events']
    assert event['contributors'] == ['Bayan']
    assert response.headers['Cache-Control'] == 'no-store'
    assert session['user']['id'] not in response.text and session['user']['email'] not in response.text
    assert post(client, '/profile', {'username': 'Renamed'}, session['csrf_token'], 'PATCH').status_code == 200
    assert client.get('/api/events', base_url=ORIGIN).json['events'][0]['contributors'] == ['Renamed']
    assert post(client, '', {'confirm': True}, session['csrf_token'], 'DELETE').status_code == 200
    client, recreated = login(app, monkeypatch, client)
    assert recreated['user']['id'] != session['user']['id']
    assert post(client, '/profile', {'username': 'Bayan'}, recreated['csrf_token'], 'PATCH').status_code == 200
    assert client.get('/api/events', base_url=ORIGIN).json['events'][0]['contributors'] == []
