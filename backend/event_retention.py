"""Two-day event retention, separate from public schedule eligibility."""
from datetime import datetime, time, timedelta, timezone
import hashlib
import json

from .domain import MANILA, event_key, instant, manila_day
from .verification import meetup_id, aws_builder_id

RETENTION_DAYS = 2


def retention_deadline(event):
    """Keep two days after the end, or the start day when no end is saved.

    Date-only ends and the start fallback retain the complete Manila day plus
    two full days. Cutoffs and parent schedules never supply the last day.
    """
    if event.get('date_conflicts') or event.get('lifecycle') == 'postponed':
        return None
    end, start = event.get('end'), event.get('start') or event.get('competition_date')
    if end:
        end_day, start_day = manila_day(end), manila_day(start)
        end_at, start_at = instant(end), instant(start)
        if not end_day or start_day and end_day < start_day or end_at and start_at and end_at < start_at:
            return None
        if end_at:
            return end_at.astimezone(timezone.utc) + timedelta(days=RETENTION_DAYS)
        if end.get('precision') == 'date':
            return datetime.combine(end_day + timedelta(days=RETENTION_DAYS + 1), time(), MANILA)
        return None
    if start_day := manila_day(start):
        return datetime.combine(start_day + timedelta(days=RETENTION_DAYS + 1), time(), MANILA)
    return None


def expired_event(event, now=None):
    deadline = retention_deadline(event)
    return bool(deadline and (now or datetime.now(timezone.utc)) >= deadline)


def retirement_keys(announcement, stored_id=None):
    """Opaque stable keys only: no retired title, URL, facts or evidence."""
    identity = announcement.get('identity') or {}
    values = {'identity:' + (stored_id or event_key(identity))}
    if platform := meetup_id(announcement.get('url')) or aws_builder_id(announcement.get('url')):
        values.add(platform)
    if identity.get('series') == 'Luma event' and str(identity.get('edition', '')).startswith('evt-'):
        values.add('luma:' + identity['edition'])
    external_id = announcement.get('external_id') or ''
    if external_id.startswith('facebook:post:') and external_id.removeprefix('facebook:post:').isdigit():
        values.add(external_id)
    return {hashlib.sha256(value.encode()).hexdigest() for value in values}


def is_retired(db, announcement):
    return any(db.execute('SELECT 1 FROM retired_event_keys WHERE key=?', (key,)).fetchone()
               for key in retirement_keys(announcement))


def prune_expired(db, now=None, *, records=None):
    """Physically delete expired events and dependent records atomically.

    Normal reads do not acquire a write lock unless a candidate has expired.
    Recheck after acquiring the lock so a concurrent reschedule wins. Callers
    must finish their own transaction before maintenance.
    """
    at = now or datetime.now(timezone.utc)
    return _prune(db, at, lambda event: expired_event(event, at), records=records)


def prune_past_listings(db, event_ids, now=None):
    """Explicit maintenance only: retire selected past public listing IDs.

    The caller must back up the database first. Never used by automatic retention;
    recheck schedule and stable IDs under the write lock before deleting anything.
    """
    selected = frozenset(event_ids)
    at = now or datetime.now(timezone.utc)
    return _prune(db, at, lambda event: event['id'] in selected
                  and event.get('section') in ('past', 'finished')
                  and retention_deadline(event) is not None)


def _prune(db, at, eligible, *, records=None):
    from .db import events
    if db.in_transaction:
        raise ValueError('Retention requires a committed connection')
    records = events(db, at) if records is None else records
    if not any(eligible(event) for event in records):
        return {'deleted_events': 0, 'deleted_announcements': 0}
    try:
        db.execute('BEGIN IMMEDIATE')
        candidates = [e for e in events(db, at, include_storage_ids=True) if eligible(e)]
        ids = {eid for event in candidates for eid in event['_storage_event_ids']}
        announcements = 0
        has_relationships = db.execute("SELECT 1 FROM sqlite_master WHERE name='publisher_relationships' AND type='table'").fetchone()
        for eid in sorted(ids):
            rows = db.execute('SELECT id,payload FROM announcements WHERE event_id=?', (eid,)).fetchall()
            for row in rows:
                payload = json.loads(row['payload'])
                keys = retirement_keys(payload, eid)
                db.executemany('INSERT OR IGNORE INTO retired_event_keys VALUES(?,?)',
                               [(key, at.isoformat()) for key in keys])
                db.execute('DELETE FROM announcement_discovery WHERE announcement_id=?', (row['id'],))
                db.execute('DELETE FROM revisions WHERE announcement_id=?', (row['id'],))
            announcements += len(rows)
            if has_relationships:
                db.execute('DELETE FROM publisher_relationships WHERE event_id=?', (eid,))
            db.execute('DELETE FROM announcements WHERE event_id=?', (eid,))
            db.execute('DELETE FROM events WHERE id=?', (eid,))
        db.commit()
    except Exception:
        db.rollback()
        raise
    return {'deleted_events': len(ids), 'deleted_announcements': announcements}
