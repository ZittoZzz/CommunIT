"""Publication/removal/benchmark lifecycle uses only disposable private storage."""
import json
import sqlite3
from concurrent.futures import ThreadPoolExecutor
from datetime import timedelta
from pathlib import Path

import pytest

from backend import event_submissions as intake
from backend.submission_publications import published_events, merge_publications
from test_event_submissions import app, owner, send, payload, queue, HEADERS


def publish(app, client, headers):
    row = queue(client)[0]
    response = client.post(f"/api/owner/submissions/{row['id']}/review", json={'decision': 'approved', 'publish': True}, headers=headers)
    assert response.status_code == 200, response.json
    return row, response.json['event_id']


def test_publish_is_immediate_allowlisted_and_removal_keeps_benchmark(app, monkeypatch):
    assert send(app).status_code == 202
    client, headers = owner(app)
    monkeypatch.setattr('socket.create_connection', lambda *a, **k: pytest.fail('No network permitted'))
    assert published_events(app) == []
    row, event_id = publish(app, client, headers)
    events = published_events(app)
    assert len(events) == 1 and events[0]['id'] == event_id
    event = events[0]
    assert event['name'] == row['event_name'] and event['start']['value'] == row['event_start']
    assert event['verification']['last_event_page_checked_at'] is None
    assert event['price'] == {'kind': 'unknown'} and event['registration_url'] is None
    assert not {'submitter_user_id', 'reviewed_by', 'captcha_status', 'notification_status', 'fingerprint', 'normalized_url', 'removed_by'} & event.keys()
    app.extensions['submission_public_events'] = lambda: merge_publications(app, [])
    assert client.get('/api/owner/listings').json['listings'][0]['removable'] is True
    benchmark = client.get('/api/owner/benchmarks').json['events'][0]
    assert benchmark['event_link'] == row['event_link']
    assert 'submitter_user_id' not in benchmark and 'reviewed_by' not in benchmark
    assert client.post(f'/api/owner/listings/{event_id}/remove', json={'confirm': True}, headers=headers).status_code == 200
    assert published_events(app) == []
    assert client.get('/api/owner/listings').json['listings'] == []
    after = client.get('/api/owner/benchmarks').json['events'][0]
    assert after['removed_at'] and after['approved_at'] == benchmark['approved_at']
    assert queue(client, 'approved')[0]['status'] == 'approved'
    assert client.post(f'/api/owner/listings/{event_id}/remove', json={'confirm': True}, headers=headers).status_code == 200
    assert client.post(f"/api/owner/submissions/{row['id']}/review", json={'decision': 'approved', 'publish': True}, headers=headers).status_code == 409
    assert len(client.get('/api/owner/benchmarks').json['events']) == 1
    exported = client.get('/api/owner/benchmarks?download=1')
    assert exported.headers['Cache-Control'] == 'no-store'
    assert 'attachment' in exported.headers['Content-Disposition']
    assert exported.json['events'] == [after]


def test_publication_rolls_back_when_benchmark_insert_fails(app):
    assert send(app).status_code == 202
    client, _ = owner(app)
    row = queue(client)[0]
    with intake.storage(app.config['SUBMISSIONS_DATABASE']) as db:
        db.execute("CREATE TRIGGER fail_benchmark BEFORE INSERT ON approved_event_benchmarks BEGIN SELECT RAISE(ABORT, 'fixture'); END")
        with pytest.raises(sqlite3.IntegrityError):
            intake.review(db, row['id'], 'approved', 'fixture-owner')
        result = db.execute('SELECT status,published_at FROM event_submissions').fetchone()
        assert tuple(result) == ('pending', None)
        assert db.execute('SELECT COUNT(*) FROM approved_event_benchmarks').fetchone()[0] == 0


@pytest.mark.parametrize('confirmation', [None, False, 1, 'true'])
def test_approval_requires_explicit_confirmation(app, confirmation):
    send(app)
    client, headers = owner(app)
    row = queue(client)[0]
    result = client.post(f"/api/owner/submissions/{row['id']}/review", json={'decision': 'approved', 'publish': confirmation}, headers=headers)
    assert result.status_code == 400
    assert queue(client)[0]['id'] == row['id']
    assert client.get('/api/owner/benchmarks').json['events'] == []


@pytest.mark.parametrize('path', ['/api/owner/listings', '/api/owner/benchmarks', '/api/owner/benchmarks?download=1'])
def test_new_reads_require_owner(app, path):
    assert app.test_client().get(path).status_code == 401
    client, _ = owner(app)
    assert client.get(path, headers={'Origin': 'https://attacker.example'}).status_code == 403


def test_remove_guards_and_collected_records_cannot_be_removed(app):
    send(app)
    client, headers = owner(app)
    _, event_id = publish(app, client, headers)
    path = f'/api/owner/listings/{event_id}/remove'
    assert app.test_client().post(path, json={'confirm': True}, headers=HEADERS).status_code == 401
    assert client.post(path, json={'confirm': True}, headers=HEADERS).status_code == 403
    assert client.post(path, json={'confirm': True}, headers={**headers, 'Origin': 'https://attacker.example'}).status_code == 403
    for invalid in ({}, {'confirm': False}, {'confirm': 1}, {'confirm': True, 'extra': 1}):
        assert client.post(path, json=invalid, headers=headers).status_code == 400
    assert client.post('/api/owner/listings/collected-event/remove', json={'confirm': True}, headers=headers).status_code == 404
    assert len(published_events(app)) == 1


def test_previous_approval_backfills_benchmark_but_needs_publish_confirmation(app):
    send(app)
    client, headers = owner(app)
    row = queue(client)[0]
    with intake.storage(app.config['SUBMISSIONS_DATABASE']) as db:
        db.execute("UPDATE event_submissions SET status='approved',reviewed_at=?,reviewed_by='earlier-owner' WHERE id=?", (row['created_at'], row['id']))
    assert published_events(app) == []
    first = client.get('/api/owner/benchmarks').json['events'][0]
    assert first['published_at'] is None and first['approved_at'] == row['created_at']
    result = client.post(f"/api/owner/submissions/{row['id']}/review", json={'decision': 'approved', 'publish': True}, headers=headers)
    assert result.status_code == 200
    assert len(published_events(app)) == 1
    assert queue(client, 'approved')[0]['reviewed_by'] == 'earlier-owner'
    assert len(client.get('/api/owner/benchmarks').json['events']) == 1


def test_duplicate_and_invalid_old_submissions_cannot_publish(app):
    send(app)
    client, headers = owner(app)
    row = queue(client)[0]
    app.extensions['submission_public_events'] = lambda: [{'announcement_url': row['event_link'] + '?utm_source=test'}]
    route = f"/api/owner/submissions/{row['id']}/review"
    assert client.post(route, json={'decision': 'approved', 'publish': True}, headers=headers).status_code == 409
    app.extensions['submission_public_events'] = lambda: []
    with intake.storage(app.config['SUBMISSIONS_DATABASE']) as db:
        db.execute("UPDATE event_submissions SET event_link='http://127.0.0.1/private' WHERE id=?", (row['id'],))
    assert client.post(route, json={'decision': 'approved', 'publish': True}, headers=headers).status_code == 400
    assert queue(client)[0]['status'] == 'pending'
    assert client.get('/api/owner/benchmarks').json['events'] == []


def test_concurrent_approvals_publish_and_snapshot_once(app):
    send(app)
    client, _ = owner(app)
    row = queue(client)[0]
    def approve(_):
        with intake.storage(app.config['SUBMISSIONS_DATABASE']) as db:
            return intake.review(db, row['id'], 'approved', 'fixture-owner')
    with ThreadPoolExecutor(max_workers=2) as pool:
        results = list(pool.map(approve, range(2)))
    assert sum(isinstance(result, dict) for result in results) == 1
    assert results.count('conflict') == 1
    assert len(published_events(app)) == 1
    assert len(client.get('/api/owner/benchmarks').json['events']) == 1


def test_concurrent_legacy_duplicate_urls_only_publish_once(app):
    send(app)
    send(app, payload(event_link='https://example.org/other'))
    client, _ = owner(app)
    rows = queue(client)
    with intake.storage(app.config['SUBMISSIONS_DATABASE']) as db:
        # Simulate distinct older rows admitted before URL normalization.
        db.execute('UPDATE event_submissions SET event_link=?,normalized_url=?',
                   (rows[0]['event_link'], intake.normalize_url(rows[0]['event_link'])))
    def approve(row):
        with intake.storage(app.config['SUBMISSIONS_DATABASE']) as db:
            return intake.review(db, row['id'], 'approved', 'fixture-owner')
    with ThreadPoolExecutor(max_workers=2) as pool:
        results = list(pool.map(approve, rows))
    assert sum(isinstance(result, dict) for result in results) == 1
    assert results.count('duplicate') == 1
    assert len(published_events(app)) == 1
    assert len(client.get('/api/owner/benchmarks').json['events']) == 1


def test_collected_id_collision_never_grants_removal(app):
    send(app)
    client, headers = owner(app)
    _, event_id = publish(app, client, headers)
    collected = {'id': event_id, 'name': 'Collected record', 'section': 'upcoming', 'announcement_url': 'https://example.org/different'}
    app.extensions['submission_public_events'] = lambda: merge_publications(app, [collected])
    result = client.get('/api/owner/listings').json['listings']
    assert len(result) == 1 and result[0]['name'] == 'Collected record'
    assert result[0]['removable'] is False


def test_expiry_and_collected_duplicate_hide_only_public_overlay(app, monkeypatch):
    send(app)
    client, headers = owner(app)
    row, _ = publish(app, client, headers)
    events = published_events(app)
    assert len(merge_publications(app, events)) == 1
    future = intake._now() + timedelta(days=30)
    monkeypatch.setattr(intake, '_now', lambda: future)
    # public_listing's retention clock is explicitly passed by the projection.
    assert published_events(app) == []
    assert len(client.get('/api/owner/benchmarks').json['events']) == 1


def test_owner_current_listings_only_active_in_chronological_order(app):
    client, _ = owner(app)
    rows = [
        {'id': 'later', 'name': 'Later', 'section': 'upcoming', 'status': 'scheduled', 'start': {'value': '2035-12-02', 'precision': 'date'}},
        {'id': 'cancelled', 'name': 'Cancelled', 'section': 'upcoming', 'status': 'cancelled'},
        {'id': 'finished', 'name': 'Finished', 'section': 'finished'},
        {'id': 'past', 'name': 'Past', 'section': 'past'},
        {'id': 'live', 'name': 'Live', 'section': 'upcoming', 'status': 'live', 'start': {'value': '2035-12-01T01:00:00+08:00', 'precision': 'datetime', 'timezone': 'Asia/Manila'}},
        {'id': 'earlier', 'name': 'Earlier', 'section': 'upcoming', 'status': 'scheduled', 'start': {'value': '2035-11-30T18:00:00Z', 'precision': 'datetime', 'timezone': 'UTC'}},
    ]
    app.extensions['submission_public_events'] = lambda: rows
    response = client.get('/api/owner/listings')
    assert response.status_code == 200
    assert response.headers['Cache-Control'] == 'no-store'
    assert [event['id'] for event in response.json['listings']] == ['live', 'earlier', 'later']


def test_contributor_two_day_expiry_keeps_private_approval_and_benchmark(app, monkeypatch):
    from datetime import datetime, time
    from backend.domain import MANILA
    send(app)
    client, headers = owner(app)
    row, _ = publish(app, client, headers)
    day = datetime.fromisoformat(row['event_start']).astimezone(MANILA).date()
    boundary = datetime.combine(day + timedelta(days=3), time(), MANILA)
    monkeypatch.setattr(intake, '_now', lambda: boundary - timedelta(microseconds=1))
    assert len(published_events(app)) == 1
    monkeypatch.setattr(intake, '_now', lambda: boundary)
    assert published_events(app) == []
    assert len(client.get('/api/owner/benchmarks').json['events']) == 1
    assert queue(client, 'approved')[0]['status'] == 'approved'


def test_public_read_does_not_create_or_migrate_private_storage(app):
    path = Path(app.config['SUBMISSIONS_DATABASE'])
    assert not path.exists()
    assert published_events(app) == []
    assert not path.exists()


def test_real_app_list_account_projection_and_permalink_share_publication(app, tmp_path, monkeypatch):
    from backend.app import create_app
    sources = tmp_path / 'sources.json'
    sources.write_text('{"sources": []}')
    for key, value in {'CTF_SOURCES': sources, 'CTF_ENABLE_MANUAL_FETCH': '0',
                       'COMMUNIT_OWNER_CONFIG': app.config['OWNER_CONFIG'],
                       'COMMUNIT_OWNER_GOOGLE_CONFIG': tmp_path / 'absent-grant.json',
                       'COMMUNIT_SUBMISSIONS_DATABASE': app.config['SUBMISSIONS_DATABASE'],
                       'COMMUNIT_ANALYTICS_DATABASE': app.config['ANALYTICS_DATABASE'],
                       'COMMUNIT_ACCOUNTS_DATABASE': tmp_path / 'accounts/accounts.sqlite3',
                       'COMMUNIT_ACCOUNTS_ENABLED': '0', 'COMMUNIT_PUBLIC_ORIGIN': 'http://localhost'}.items():
        monkeypatch.setenv(key, str(value))
    send(app)
    client, headers = owner(app)
    _, event_id = publish(app, client, headers)
    real = create_app(tmp_path / 'listing.sqlite3')
    public = real.test_client()
    response = public.get('/api/events')
    assert response.status_code == 200 and response.json['events'][0]['id'] == event_id
    assert response.json['listings_updated_at'] is None
    with real.test_request_context('/'):
        assert real.extensions['account_public_events']()[0]['id'] == event_id
        assert real.extensions['submission_public_events']()[0]['id'] == event_id
    # Metadata endpoint uses exactly the same public visibility.
    assert public.get('/?event=' + event_id).status_code == 200
    client.post(f'/api/owner/listings/{event_id}/remove', json={'confirm': True}, headers=headers)
    assert public.get('/api/events').json['events'] == []
    assert public.get('/?event=' + event_id).status_code == 404
