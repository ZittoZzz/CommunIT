"""Regression checks for user-reviewed additions, not discovery benchmarks."""
from copy import deepcopy
from datetime import datetime, timedelta, timezone
import json
from pathlib import Path

from backend import db
from backend.collect import collect
from backend.global_opportunities import public_opportunities, save, valid_offer
from backend.public_directory import public_event, public_listing

RECEIPT = json.loads((Path(__file__).resolve().parents[1] / 'docs/ignite-aws-reviewed-additions-2026-12-03.json').read_text())
NOW = datetime(2026, 12, 3, 8, tzinfo=timezone.utc)


def test_reviewed_event_is_upcoming_despite_closed_registration():
    connection = db.connect(':memory:')
    db.register_sources(connection, RECEIPT['sources'])
    event_id, _ = db.ingest(connection, RECEIPT['sources'][0]['id'], RECEIPT['aws_announcement'], NOW.isoformat())
    event = next(e for e in db.events(connection, now=NOW, window_days=45) if e['id'] == event_id)
    assert public_listing(event, NOW, scope='philippines')
    public = public_event(event)
    assert public['section'] == 'upcoming' and public['registration_status'] == 'closed'
    assert public['start']['value'] == '2026-12-04T09:00:00+08:00'
    assert public['taxonomy']['type'] == 'meetup'
    assert 'audience' not in public['taxonomy']
    assert public['taxonomy']['cost'] == 'free'
    assert public['source_credit'] == 'builder.aws.com'
    assert public['venue']['name'] == 'DICT 7 Mandaue Conference Room'
    assert public['venue']['name'] in public['field_evidence']['venue']['quote']
    assert public['attendance_options'] == []
    assert 'Cloud' not in public['organizer']


def test_manual_collection_never_fetches_or_renews_evidence():
    connection = db.connect(':memory:')
    sources = RECEIPT['sources']
    db.register_sources(connection, sources)
    save(connection, sources[1]['id'], RECEIPT['ignite_offer'], NOW.isoformat())
    db.ingest(connection, sources[0]['id'], RECEIPT['aws_announcement'], NOW.isoformat())
    connection.commit()
    before = dict(connection.execute('SELECT * FROM global_opportunities').fetchone())
    before_event = dict(connection.execute('SELECT * FROM announcements').fetchone())
    class NoNetwork:
        def discovered_page(self, *args, **kwargs): raise AssertionError('Manual source fetched')
    report = collect(connection, sources, client=NoNetwork(), adapters={}, now=NOW + timedelta(days=1))
    assert [s['status'] for s in report['sources']] == ['manual_review', 'manual_review']
    assert dict(connection.execute('SELECT * FROM global_opportunities').fetchone()) == before
    assert dict(connection.execute('SELECT * FROM announcements').fetchone()) == before_event
    published = public_opportunities(connection, sources, NOW)
    assert len(published) == 1 and published[0]['taxonomy']['type'] == 'training'
    assert 'audience' not in published[0]['taxonomy']
    assert published[0]['deadline'] is None
    assert public_opportunities(connection, sources, NOW + timedelta(days=7, seconds=1)) == []
    assert public_opportunities(connection, [], NOW) == []


def test_manual_ignite_horizon_is_not_presented_as_a_deadline():
    connection = db.connect(':memory:')
    sources = RECEIPT['sources']; db.register_sources(connection, sources)
    checked = datetime(2026, 12, 18, tzinfo=timezone.utc)
    save(connection, sources[1]['id'], RECEIPT['ignite_offer'], checked.isoformat())
    assert public_opportunities(connection, sources, checked)[0]['deadline'] is None
    assert public_opportunities(connection, sources, datetime(2026, 12, 19, tzinfo=timezone.utc)) == []
    for field, value in [('url', 'https://example.org/'), ('deadline', '2026-12-20'), ('status', 'self_paced'), ('review_before', '2027-01-01')]:
        changed = deepcopy(RECEIPT['ignite_offer']); changed[field] = value
        assert not valid_offer(changed)
