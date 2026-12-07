"""Read-only credit for approved submissions that became public events.

No publication, account creation, migration, submitted-link retrieval or private
identity projection occurs here. Current usernames are resolved on every read.
"""
from collections import defaultdict
from contextlib import closing
from datetime import datetime
import os
from pathlib import Path
import sqlite3
import stat
from urllib.parse import urlsplit

from .account_profile import username
from .event_submissions import APPLICATION_ID, MANILA, MAX_TOTAL, normalize_url, _public_url


def _day(value):
    if not isinstance(value, str):
        return None
    try:
        if len(value) == 10:
            return datetime.strptime(value, '%Y-%m-%d').date().isoformat()
        stamp = datetime.fromisoformat(value.replace('Z', '+00:00'))
        return stamp.astimezone(MANILA).date().isoformat() if stamp.tzinfo else None
    except ValueError:
        return None


def _url(value):
    try:
        url = _public_url(value)
        # Generic homepages cannot establish a collected event's identity.
        return normalize_url(url) if urlsplit(url).path.strip('/') else None
    except (ValueError, TypeError):
        return None


def _readonly(path):
    path = Path(path).absolute()
    if any(node.is_symlink() for node in (path, *path.parents)):
        raise ValueError('Private storage must not use symbolic links.')
    info = path.stat()
    if (not stat.S_ISREG(info.st_mode) or info.st_uid != os.getuid()
            or stat.S_IMODE(info.st_mode) & 0o077 or info.st_nlink != 1):
        raise ValueError('Private storage must be a private regular file.')
    db = sqlite3.connect(path.as_uri() + '?mode=ro', uri=True, timeout=1)
    db.row_factory = sqlite3.Row
    db.execute('PRAGMA query_only=ON')
    db.execute('PRAGMA trusted_schema=OFF')
    return db


def with_contributors(app, events):
    # Never trust attribution from scraped event data or earlier projections.
    result = [dict(event, contributors=[]) for event in events]
    publications = {event['id']: index for index, event in enumerate(result)
                    if event.get('contributor_listing') is True}
    matches = defaultdict(set)
    for index, event in enumerate(result):
        start = event.get('competition_date') or event.get('start') or {}
        day = _day(start.get('value'))
        if not day:
            continue
        urls = [event.get(key) for key in ('announcement_url', 'organizer_event_url', 'registration_url')]
        urls += [item.get('url') for item in event.get('announcements', []) if item.get('access') == 'full']
        for value in urls:
            if url := _url(value):
                matches[(url, day)].add(index)
    if not matches and not publications:
        return result
    try:
        accounts = app.extensions.get('accounts')
        if accounts is None:
            return result
        account_path = accounts.path()  # path checks only, never connect/migrate
        queue_path = Path(app.config['SUBMISSIONS_DATABASE']).absolute()
        if queue_path.resolve() == account_path or (queue_path.exists() and account_path.exists() and queue_path.samefile(account_path)):
            return result
        with closing(_readonly(queue_path)) as queue:
            if queue.execute('PRAGMA application_id').fetchone()[0] != APPLICATION_ID:
                return result
            columns = {row['name'] for row in queue.execute('PRAGMA table_info(event_submissions)')}
            retained = ' AND removed_at IS NULL ' if 'removed_at' in columns else ' '
            rows = queue.execute("SELECT id,event_link,event_start,submitter_user_id FROM event_submissions "
                                 "WHERE status='approved' AND is_anonymous=0 AND submitter_user_id IS NOT NULL "
                                 + retained + "ORDER BY created_at,id LIMIT ?", (MAX_TOTAL + 1,)).fetchall()
        if len(rows) > MAX_TOTAL:
            return result
        credits = defaultdict(set)
        for row in rows:
            direct = publications.get('contributed-' + row['id'])
            if direct is not None:
                credits[row['submitter_user_id']].add(direct)
                continue
            targets = matches.get((_url(row['event_link']), _day(row['event_start'])), set())
            # Reused organizer/registration links must not credit multiple events.
            if len(targets) == 1:
                credits[row['submitter_user_id']].update(targets)
        if not credits:
            return result
        names = {}
        with closing(_readonly(account_path)) as db:
            ids = list(credits)
            for offset in range(0, len(ids), 400):
                batch = ids[offset:offset + 400]
                for row in db.execute('SELECT id,username FROM account_users WHERE id IN (' + ','.join('?' for _ in batch) + ')', batch):
                    try:
                        name = username(row['username'])
                    except ValueError:
                        continue
                    if name:
                        names[row['id']] = name
        for uid, name in names.items():
            for index in credits[uid]:
                if name not in result[index]['contributors']:
                    result[index]['contributors'].append(name)
    except (OSError, sqlite3.Error, ValueError, TypeError, KeyError):
        # Unavailable or pre-migration private storage cannot break browsing or
        # expose an earlier username. Do not log identities or private paths.
        return [dict(event, contributors=[]) for event in events]
    return result
