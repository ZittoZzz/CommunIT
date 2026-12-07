"""Read-only public projection of explicitly confirmed contributor publications."""
from contextlib import closing
from datetime import datetime
import sqlite3

from . import event_submissions as submissions
from .public_directory import public_event, public_listing
from .submission_contributors import _readonly


def event_record(row, now=None):
    now = now or submissions._now()
    link = submissions._public_url(row['event_link'])
    start = datetime.fromisoformat(row['event_start'])
    if not start.tzinfo or not submissions.ID_PATTERN.fullmatch(row['id']):
        raise ValueError('Invalid published submission')
    return {
        'id': 'contributed-' + row['id'], 'name': row['event_name'],
        'organizer': 'Organizer not provided', 'region': 'Not provided', 'format': 'unknown',
        'eligibility': None, 'announcement_url': link, 'organizer_event_url': link,
        'announcement_label': 'Submitted event page', 'registration_url': None,
        'registration_status': 'unknown', 'status': 'upcoming' if start >= now else 'past',
        'section': 'upcoming' if start.astimezone(submissions.MANILA).date() >= now.astimezone(submissions.MANILA).date() else 'past',
        'start': {'raw': row['event_start'], 'value': row['event_start'], 'precision': 'datetime', 'timezone': 'Asia/Manila'},
        'end': None, 'deadline': None, 'registration_opens': None, 'posted_at': None,
        'first_seen': row['published_at'], 'summary': None,
        'description': 'Community-submitted event, approved for listing. Visit the event page for the full details.',
        'stage': '', 'edition': '', 'notices': [], 'announcements': [],
        'price': {'kind': 'unknown'}, 'field_evidence': {},
        'verification': {'last_observed_at': row['created_at'], 'last_content_fetched_at': None,
                         'last_event_page_checked_at': None, 'basis': 'owner_approved_submission'},
    }


def published_events(app):
    try:
        with closing(_readonly(app.config['SUBMISSIONS_DATABASE'])) as db:
            if db.execute('PRAGMA application_id').fetchone()[0] != submissions.APPLICATION_ID:
                return []
            rows = db.execute('''SELECT id,event_name,event_start,event_link,created_at,published_at
                FROM event_submissions WHERE status='approved' AND published_at IS NOT NULL
                AND removed_at IS NULL ORDER BY published_at,id LIMIT ?''', (submissions.MAX_TOTAL + 1,)).fetchall()
        if len(rows) > submissions.MAX_TOTAL:
            return []
        result = []
        for row in rows:
            try:
                now = submissions._now()
                event = event_record(row, now)
                if public_listing(event, now):
                    result.append(public_event(event))
            except (ValueError, TypeError):
                continue
        return result
    except (OSError, sqlite3.Error, ValueError, KeyError):
        # Missing/pre-migration private storage never initializes on public reads.
        return []


def event_urls(events):
    result = set()
    for event in events:
        urls = [event.get(key) for key in ('announcement_url', 'organizer_event_url', 'registration_url')]
        urls += [item.get('url') for item in event.get('announcements', [])]
        for url in filter(None, urls):
            try:
                result.add(submissions.normalize_url(url))
            except (ValueError, UnicodeError):
                continue
    return result


def merge_publications(app, events):
    # Prefer the richer collected event if it has since acquired the same URL.
    seen = event_urls(events)
    ids = {event['id'] for event in events}
    additions = [dict(event, contributor_listing=True) for event in published_events(app)
                 if event['id'] not in ids and not event_urls([event]).intersection(seen)]
    return [*[dict(event, contributor_listing=False) for event in events], *additions]
