"""Destructive retention is exercised only in isolated synthetic databases."""
from copy import deepcopy
from datetime import datetime, timedelta, timezone
import json
import sqlite3

import pytest

from backend import db as storage, app as api
from backend.adapters import Result
from backend.collect import collect
from backend.domain import parse_moment
from backend.event_retention import retention_deadline, prune_expired, prune_past_listings
from backend.public_directory import public_listing, public_event
from backend.publishers import ensure_schema

NOW = datetime(2035, 11, 23, 4, tzinfo=timezone.utc)
SOURCE = {'id': 'example', 'name': 'Example', 'url': 'https://example.org/', 'kind': 'html'}


def announcement(**facts):
    return {'url': 'https://example.org/event', 'title': 'Saved event', 'access': 'full', 'official': True,
            'identity': {'organizer_key': 'example', 'series': 'Tech event', 'edition': '2035', 'region': 'NCR', 'stage': 'main'},
            'facts': {'name': 'Saved event', 'start': parse_moment('2035-11-20T01:00:00Z'),
                      'end': parse_moment('2035-11-21T04:00:00Z'), **facts}, 'field_evidence': {}}


@pytest.fixture
def db():
    connection = storage.connect(':memory:')
    storage.register_sources(connection, [SOURCE])
    yield connection
    connection.close()


def seed(db, ann=None, observed='2035-11-20T00:00:00+00:00'):
    eid, _ = storage.ingest(db, SOURCE['id'], ann or announcement(), observed)
    db.commit()
    return eid


def test_exact_two_day_boundary_deletes_all_attached_records_and_prevents_reimport(db):
    eid = seed(db)
    assert prune_expired(db, NOW - timedelta(microseconds=1))['deleted_events'] == 0
    result = prune_expired(db, NOW)
    assert result == {'deleted_events': 1, 'deleted_announcements': 1}
    for table in ('events', 'announcements', 'revisions', 'announcement_discovery'):
        assert db.execute('SELECT COUNT(*) FROM ' + table).fetchone()[0] == 0
    assert not db.execute('PRAGMA foreign_key_check').fetchall()
    assert storage.ingest(db, 'example', announcement(), NOW.isoformat()) == (None, False)
    assert not db.in_transaction
    db.commit()
    assert prune_expired(db, NOW)['deleted_events'] == 0
    keys = db.execute('SELECT * FROM retired_event_keys').fetchall()
    assert len(keys) == 1 and len(keys[0]['key']) == 64 and eid not in keys[0]['key']


def test_date_only_end_keeps_whole_manila_day_plus_two_days(db):
    seed(db, announcement(end=parse_moment('2035-11-20')))
    before = datetime.fromisoformat('2035-11-22T23:59:59.999999+08:00')
    assert prune_expired(db, before)['deleted_events'] == 0
    assert prune_expired(db, before + timedelta(microseconds=1))['deleted_events'] == 1


@pytest.mark.parametrize('facts', [
    {'end': parse_moment('November 20')},
    {'end': {'value': '2035-11-20T03:00:00', 'precision': 'datetime', 'timezone': None}},
    {'end': parse_moment('2035-11-19T00:00:00Z')},
    {'end': parse_moment('2035-11-20T00:59:59Z')},
    {'end': parse_moment('2035-11-19')},
    {'start': None, 'end': None, 'deadline': parse_moment('2035-01-01T00:00:00Z')},
    {'start': None, 'end': None, 'parent_event_end': parse_moment('2035-01-01T00:00:00Z')},
    {'date_conflicts': [{'date': parse_moment('2035-12-01')}]},
    {'lifecycle': 'postponed'},
])
def test_uncertain_completion_never_causes_deletion(db, facts):
    seed(db, announcement(**facts))
    assert prune_expired(db, NOW + timedelta(days=300))['deleted_events'] == 0


@pytest.mark.parametrize('start', ['2035-11-20', '2035-11-19T20:00:00Z'])
def test_missing_end_uses_start_manila_day_without_renewing_on_rediscovery(db, start):
    seed(db, announcement(start=parse_moment(start), end=None,
                          deadline=parse_moment('2036-01-01'),
                          parent_event_end=parse_moment('2036-02-01')), NOW.isoformat())
    event, = storage.events(db, NOW)
    deadline = datetime.fromisoformat('2035-11-23T00:00:00+08:00')
    assert retention_deadline(event) == deadline
    assert public_event(event)['retention_expires_at'] == deadline.isoformat()
    assert prune_expired(db, deadline - timedelta(microseconds=1))['deleted_events'] == 0
    assert prune_expired(db, deadline)['deleted_events'] == 1


def test_cleanup_removes_relationships_without_erasing_publisher_or_source(db):
    eid = seed(db); ensure_schema(db)
    db.execute("INSERT INTO publisher_candidates(id,name,identity_status,first_seen,last_seen) VALUES('p','Publisher','confirmed','2035-01-01','2035-01-01')")
    db.execute("INSERT INTO publisher_relationships VALUES('r','p','example',?,'https://example.org/event','organizer','confirmed','Publisher','{}','2035-01-01','2035-01-01')", (eid,))
    db.commit()
    prune_expired(db, NOW)
    assert db.execute('SELECT COUNT(*) FROM publisher_relationships').fetchone()[0] == 0
    assert db.execute('SELECT COUNT(*) FROM publisher_candidates').fetchone()[0] == 1
    assert db.execute('SELECT COUNT(*) FROM sources').fetchone()[0] == 1


def test_failed_deletion_rolls_back_everything(db):
    seed(db)
    db.execute("CREATE TRIGGER prevent_delete BEFORE DELETE ON events BEGIN SELECT RAISE(ABORT, 'test failure'); END")
    db.commit()
    with pytest.raises(sqlite3.IntegrityError):
        prune_expired(db, NOW)
    for table in ('events', 'announcements', 'revisions', 'announcement_discovery'):
        assert db.execute('SELECT COUNT(*) FROM ' + table).fetchone()[0] == 1
    assert db.execute('SELECT COUNT(*) FROM retired_event_keys').fetchone()[0] == 0


def test_corrected_future_schedule_is_rechecked_under_write_lock(db, monkeypatch):
    seed(db)
    original = storage.events; calls = 0
    def reschedule(connection, *args, **kwargs):
        nonlocal calls
        calls += 1
        if calls == 2:
            updated = announcement(start=parse_moment('2035-12-01'), end=parse_moment('2035-12-02'))
            storage.ingest(connection, 'example', updated, NOW.isoformat())
        return original(connection, *args, **kwargs)
    monkeypatch.setattr(storage, 'events', reschedule)
    assert prune_expired(db, NOW)['deleted_events'] == 0
    assert storage.events(db, NOW)[0]['end']['value'] == '2035-12-02'


@pytest.mark.parametrize('platform', ['meetup', 'luma', 'facebook'])
def test_retired_platform_identity_survives_slug_and_organizer_changes(db, platform):
    ann = announcement()
    if platform == 'meetup':
        ann['url'] = 'https://www.meetup.com/old-group/events/123456/'
    elif platform == 'luma':
        ann['identity'].update(series='Luma event', edition='evt-synthetic')
        ann['url'] = 'https://luma.com/old-slug'
    else:
        ann['external_id'] = 'facebook:post:707070'
        ann['url'] = 'https://facebook.com/old-group/posts/707070'
    seed(db, ann); prune_expired(db, NOW)
    ann['identity']['organizer_key'] = 'changed'
    ann['url'] = ann['url'].replace('old-group', 'new-group').replace('old-slug', 'new-slug')
    assert storage.ingest(db, 'example', ann, NOW.isoformat()) == (None, False)


def test_future_edition_is_not_suppressed(db):
    seed(db); prune_expired(db, NOW)
    ann = announcement(start=parse_moment('2036-12-01'), end=parse_moment('2036-12-02'))
    ann['identity']['edition'] = '2036'
    assert storage.ingest(db, 'example', ann, NOW.isoformat())[0] is not None


def test_retired_ingestion_preserves_callers_transaction(db):
    seed(db); prune_expired(db, NOW)
    db.execute("UPDATE sources SET message='pending change' WHERE id='example'")
    assert storage.ingest(db, 'example', announcement(), NOW.isoformat()) == (None, False)
    assert db.in_transaction
    db.rollback()
    assert db.execute('SELECT message FROM sources').fetchone()[0] == ''


def test_no_expired_records_do_not_take_a_write_lock(db):
    seed(db)
    statements = []; db.set_trace_callback(statements.append)
    assert prune_expired(db, NOW - timedelta(days=1))['deleted_events'] == 0
    assert not any(statement.startswith('BEGIN') for statement in statements)


def test_explicit_past_cleanup_is_selected_and_preserves_live_future_and_uncertain(db):
    at = datetime.fromisoformat('2035-11-21T05:00:00+00:00')
    past = seed(db)
    selected = [past]
    for edition, facts in [
        ('ongoing', {'end': parse_moment('2035-11-22T04:00:00Z')}),
        ('future', {'start': parse_moment('2035-12-01'), 'end': None}),
        ('postponed', {'lifecycle': 'postponed'}),
        ('conflict', {'date_conflicts': [{'date': parse_moment('2035-12-01')}]}),
        ('not-selected', {}),
    ]:
        ann = announcement(**facts); ann['identity']['edition'] = edition
        eid = seed(db, ann)
        if edition != 'not-selected':
            selected.append(eid)
    assert prune_expired(db, at)['deleted_events'] == 0
    assert prune_past_listings(db, selected, at) == {'deleted_events': 1, 'deleted_announcements': 1}
    assert len(storage.events(db, at)) == 5
    assert storage.ingest(db, 'example', announcement(), at.isoformat()) == (None, False)
    assert not db.execute('PRAGMA foreign_key_check').fetchall()


def test_explicit_past_cleanup_rechecks_reschedule_under_lock(db, monkeypatch):
    eid = seed(db)
    original = storage.events
    def reschedule(connection, *args, **kwargs):
        if kwargs.get('include_storage_ids'):
            storage.ingest(connection, 'example', announcement(start=parse_moment('2035-12-01'), end=None), NOW.isoformat())
        return original(connection, *args, **kwargs)
    monkeypatch.setattr(storage, 'events', reschedule)
    assert prune_past_listings(db, [eid], NOW)['deleted_events'] == 0
    assert storage.events(db, NOW)[0]['section'] == 'upcoming'


def test_concurrent_ingestion_waits_for_retirement_then_cannot_resurrect(tmp_path, monkeypatch):
    from concurrent.futures import ThreadPoolExecutor
    from threading import Event
    path = tmp_path / 'concurrent.sqlite3'
    primary = storage.connect(path); storage.register_sources(primary, [SOURCE]); seed(primary)
    ready, locked, attempted = Event(), Event(), Event()
    def writer():
        connection = storage.connect(path)
        connection.set_trace_callback(lambda sql: attempted.set() if sql == 'BEGIN IMMEDIATE' else None)
        ready.set(); assert locked.wait(5)
        try:
            return storage.ingest(connection, 'example', announcement(), NOW.isoformat()), connection.in_transaction
        finally:
            connection.close()
    original = storage.events
    def under_lock(connection, *args, **kwargs):
        if kwargs.get('include_storage_ids'):
            locked.set(); assert attempted.wait(5)
        return original(connection, *args, **kwargs)
    monkeypatch.setattr(storage, 'events', under_lock)
    with ThreadPoolExecutor(max_workers=1) as pool:
        pending = pool.submit(writer); assert ready.wait(5)
        assert prune_expired(primary, NOW)['deleted_events'] == 1
        assert pending.result(timeout=5) == ((None, False), False)
    assert storage.events(primary, NOW) == []
    primary.close()


def test_collector_purges_before_refresh_and_cannot_resurrect_old_event(db):
    seed(db)
    def adapter(*args):
        result = Result(); result.announcements = [announcement()]; return result
    report = collect(db, [SOURCE], adapters={'html': adapter}, now=NOW)
    assert report['retention']['deleted_events'] == 1
    assert report['sources'][0]['accepted'] == 0
    assert storage.events(db, NOW) == []


@pytest.mark.parametrize('reschedule_mirror', [False, True])
def test_directory_duplicates_delete_all_backing_rows_but_keep_a_rescheduled_mirror(reschedule_mirror):
    from test_directory_duplicates import pair, stored, SOURCE as mirror_source
    platform, mirror = pair()
    connection = stored(platform, mirror); connection.commit()
    at = datetime.fromisoformat('2035-12-06T08:00:00+00:00')
    if reschedule_mirror:
        mirror['facts']['start'] = parse_moment('2035-12-20T04:00:00Z')
        mirror['facts']['end'] = parse_moment('2035-12-20T08:00:00Z')
        storage.ingest(connection, mirror_source['id'], mirror, at.isoformat()); connection.commit()
    result = prune_expired(connection, at)
    assert result['deleted_events'] == (1 if reschedule_mirror else 2)
    remaining = storage.events(connection, at)
    assert len(remaining) == int(reschedule_mirror)
    if reschedule_mirror:
        assert remaining[0]['start']['value'] == mirror['facts']['start']['value']
    assert not connection.execute('PRAGMA foreign_key_check').fetchall()
    connection.close()


@pytest.mark.parametrize('patch', [
    {'start': None}, {'start': parse_moment('November')},
    {'start': None, 'parent_event_start': parse_moment('2035-12-01')},
    {'start': None, 'deadline': parse_moment('2035-12-01')},
    {'date_conflicts': [{'date': parse_moment('2035-12-01')}]},
    {'section': 'unconfirmed'}, {'section': 'watchlist'}, {'section': 'archived'},
])
def test_public_projection_excludes_undated_or_unresolved_schedules(patch):
    event = {'section': 'upcoming', 'start': parse_moment('2035-12-01'), **patch}
    assert not public_listing(event, NOW)


def test_dated_event_keeps_useful_review_notes():
    event = {'section': 'upcoming', 'competition_date': parse_moment('2035-12-01'),
             'review': {'required': True, 'reasons': ['Exact venue unconfirmed.']}}
    assert public_listing(event, NOW)


def test_api_cleanup_and_permalink_share_the_same_policy(tmp_path, monkeypatch):
    config = tmp_path / 'sources.json'; config.write_text(json.dumps({'sources': []}))
    monkeypatch.setenv('CTF_SOURCES', str(config)); monkeypatch.setenv('CTF_ENABLE_MANUAL_FETCH', '0')
    monkeypatch.setattr(api, 'ROOT', tmp_path)
    dist = tmp_path / 'frontend/dist'; dist.mkdir(parents=True)
    (dist / 'index.html').write_text('<html><head><title>Board</title></head><body></body></html>')
    path = tmp_path / 'events.sqlite3'; connection = storage.connect(path)
    storage.register_sources(connection, [SOURCE])
    expired = seed(connection, announcement(start=parse_moment('2000-01-01'), end=parse_moment('2000-01-02')))
    undated = announcement(start=None, end=None); undated['identity']['edition'] = '2036'; undated_id = seed(connection, undated)
    dated = announcement(start=parse_moment('2099-01-01'), end=None); dated['identity']['edition'] = '2099'; dated_id = seed(connection, dated)
    connection.close()
    client = api.create_app(path).test_client()
    assert [e['id'] for e in client.get('/api/events').json['events']] == [dated_id]
    for eid in (expired, undated_id):
        assert client.get('/?event=' + eid).status_code == 404
    assert client.get('/?event=' + dated_id).status_code == 200
    connection = storage.connect(path)
    assert connection.execute('SELECT 1 FROM events WHERE id=?', (expired,)).fetchone() is None
    assert connection.execute('SELECT 1 FROM events WHERE id=?', (undated_id,)).fetchone()
    connection.close()
