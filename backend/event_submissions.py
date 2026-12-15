"""Private, bounded event submissions. This module never retrieves URLs."""
from __future__ import annotations

import base64
import hashlib
import hmac
import ipaddress
import json
import os
import re
import sqlite3
import stat
import unicodedata
import uuid
from contextlib import contextmanager
from datetime import datetime, timedelta, timezone
from pathlib import Path
from urllib.parse import parse_qsl, quote, unquote, urlencode, urlsplit, urlunsplit

UTC = timezone.utc
MANILA = timezone(timedelta(hours=8))
APPLICATION_ID = 0x43455331
MAX_TOTAL = 5000
MAX_PENDING = 1000
STATUSES = frozenset(('pending', 'approved', 'rejected'))
FIELDS = 'id,event_name,event_start,event_link,status,created_at,reviewed_at,reviewed_by,submitter_user_id,is_anonymous,captcha_status,notification_status,published_at,public_event_id,removed_at'
ID_PATTERN = re.compile(r'^[0-9a-f]{32}$')
START_PATTERN = re.compile(r'^[0-9]{4}-[0-9]{2}-[0-9]{2}T[0-9]{2}:[0-9]{2}(?::[0-9]{2})?\+08:00$')
STAMP_PATTERN = re.compile(r'^[0-9]{4}-[0-9]{2}-[0-9]{2}T[0-9]{2}:[0-9]{2}:[0-9]{2}\.[0-9]{6}Z$')
LABEL_PATTERN = re.compile(r'^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$')
BAD_PERCENT = re.compile(r'%(?![0-9a-fA-F]{2})')
LOCAL_SUFFIXES = ('.localhost', '.local', '.localdomain', '.internal', '.lan', '.home', '.test', '.invalid', '.example', '.onion', '.arpa')


class InvalidSubmission(ValueError):
    def __init__(self, field, message):
        self.field = field
        super().__init__(message)


class SubmissionStorageError(RuntimeError):
    pass


def _now():
    return datetime.now(UTC)


def _stamp(value):
    return value.astimezone(UTC).isoformat(timespec='microseconds').replace('+00:00', 'Z')


def _has_controls(value):
    return any(unicodedata.category(char) in {'Cc', 'Cf', 'Cs'} for char in value)


def _invalid(field, message):
    raise InvalidSubmission(field, message)


def _public_url(value, blocked=()):
    field = 'event_link'
    if not isinstance(value, str) or not 1 <= len(value) <= 2048:
        _invalid(field, 'Enter an event link of up to 2,048 characters.')
    if _has_controls(value) or any(char.isspace() for char in value) or '\\' in value:
        _invalid(field, 'Enter a valid public HTTPS event link.')
    if BAD_PERCENT.search(value):
        _invalid(field, 'The event link contains invalid encoding.')
    decoded = value
    try:
        for _ in range(4):
            following = unquote(decoded, errors='strict')
            if _has_controls(following) or '\\' in following:
                _invalid(field, 'Enter a valid public HTTPS event link.')
            if following == decoded:
                break
            decoded = following
        else:
            _invalid(field, 'The event link contains ambiguous encoding.')
        parts = urlsplit(value)
        scheme = parts.scheme.lower()
        if scheme != 'https' or not parts.netloc:
            _invalid(field, 'Use a complete HTTPS event link.')
        if '%' in parts.netloc or parts.username is not None or parts.password is not None:
            _invalid(field, 'The event link must not contain credentials.')
        host, port = parts.hostname, parts.port
        if not host or port not in {None, 443}:
            _invalid(field, 'Use a public website with a standard web port.')
        host = host.rstrip('.').lower()
        if not host or '%' in host:
            _invalid(field, 'Enter a public website address.')
        try:
            address = ipaddress.ip_address(host)
        except ValueError:
            host = host.encode('idna').decode('ascii').lower()
            labels = host.split('.')
            if (len(host) > 253 or len(labels) < 2
                    or any(not LABEL_PATTERN.fullmatch(label) for label in labels)
                    or not re.fullmatch(r'(?:[a-z]{2,63}|xn--[a-z0-9-]{1,59})', labels[-1])
                    or host.endswith(LOCAL_SUFFIXES)):
                _invalid(field, 'Enter a public website address.')
            authority = host
        else:
            if not address.is_global or address.is_multicast or address.is_reserved or address.is_unspecified:
                _invalid(field, 'Local and private network addresses are not allowed.')
            authority = f'[{address.compressed}]' if address.version == 6 else str(address)
        if any(host == domain or host.endswith('.' + domain) for domain in blocked):
            _invalid(field, 'Use the original organizer link; this domain is not allowed.')
        default_port = 443
        if port is not None and port != default_port:
            authority += f':{port}'
        return urlunsplit((scheme, authority, parts.path or '/', parts.query, parts.fragment))
    except (UnicodeError, ValueError) as exc:
        if isinstance(exc, InvalidSubmission):
            raise
        raise InvalidSubmission(field, 'Enter a valid public event link.') from exc


def validate_submission(body, *, now=None, blocked=()):
    if not isinstance(body, dict) or set(body) != {'event_name', 'event_start', 'event_link'}:
        _invalid('form', 'Provide only the event name, date and time, and event link.')
    name = body['event_name']
    if not isinstance(name, str) or _has_controls(name):
        _invalid('event_name', 'Enter an event name without control characters.')
    name = unicodedata.normalize('NFC', name).strip()
    if not 3 <= len(name) <= 150:
        _invalid('event_name', 'Use an event name of 3–150 characters.')
    value = body['event_start']
    if not isinstance(value, str) or not START_PATTERN.fullmatch(value):
        _invalid('event_start', 'Enter a valid date and time with a timezone.')
    try:
        start = datetime.fromisoformat(value.replace('Z', '+00:00'))
        if start.utcoffset() != timedelta(hours=8):
            raise ValueError('Invalid offset')
    except ValueError as exc:
        raise InvalidSubmission('event_start', 'Enter a valid event date and time.') from exc
    current = now or _now()
    if current.tzinfo is None:
        raise ValueError('The validation clock must include a timezone.')
    today = current.astimezone(MANILA).date()
    try:
        latest = today.replace(year=today.year + 1)
    except ValueError:
        latest = today.replace(year=today.year + 1, day=28)
    if not today <= start.astimezone(MANILA).date() <= latest:
        _invalid('event_date', 'Choose today or a date within the next year.')
    return {'event_name': name, 'event_start': start.astimezone(MANILA).isoformat(timespec='seconds'),
            'event_link': _public_url(body['event_link'], blocked)}


@contextmanager
def _transaction(db):
    db.execute('BEGIN IMMEDIATE')
    try:
        yield
        db.commit()
    except BaseException:
        if db.in_transaction:
            db.rollback()
        raise


@contextmanager
def storage(path, protected=()):
    """Open only an owner-private, dedicated submissions database."""
    db = None
    try:
        requested = Path(path).expanduser().absolute()
        if any(node.is_symlink() for node in (requested, *requested.parents)):
            raise SubmissionStorageError('Submission storage must not use symlinks.')
        target = requested.resolve(strict=False)
        protected_paths = [Path(item).expanduser().resolve(strict=False) for item in protected if item]
        if any(target == item for item in protected_paths):
            raise SubmissionStorageError('Submission storage must be separate.')
        target.parent.mkdir(mode=0o700, parents=True, exist_ok=True)
        parent_info = target.parent.stat()
        if parent_info.st_uid != os.getuid() or stat.S_IMODE(parent_info.st_mode) & 0o077:
            raise SubmissionStorageError('Submission storage requires a private directory.')
        descriptor = os.open(target, os.O_RDWR | os.O_CREAT | os.O_NOFOLLOW, 0o600)
        try:
            info = os.fstat(descriptor)
            if (not stat.S_ISREG(info.st_mode) or info.st_uid != os.getuid()
                    or stat.S_IMODE(info.st_mode) & 0o077 or info.st_nlink != 1):
                raise SubmissionStorageError('Submission storage must be a private regular file.')
            for item in protected_paths:
                if item.exists():
                    other = item.stat()
                    if (info.st_dev, info.st_ino) == (other.st_dev, other.st_ino):
                        raise SubmissionStorageError('Submission storage must be separate.')
        finally:
            os.close(descriptor)
        db = sqlite3.connect(f"file:{quote(str(target), safe='/')}?mode=rw", uri=True, timeout=3, isolation_level=None)
        db.row_factory = sqlite3.Row
        db.execute('PRAGMA trusted_schema=OFF')
        db.execute('PRAGMA secure_delete=ON')
        with _transaction(db):
            app_id = db.execute('PRAGMA application_id').fetchone()[0]
            tables = {row[0] for row in db.execute("SELECT name FROM sqlite_master WHERE type='table'") if not row[0].startswith('sqlite_')}
            allowed = {'event_submissions', 'event_submission_limits', 'event_submission_tokens', 'approved_event_benchmarks', 'contact_messages'}
            if app_id not in {0, APPLICATION_ID} or tables - allowed or (app_id == 0 and tables):
                raise SubmissionStorageError('Submission storage is not a dedicated database.')
            db.execute(f'PRAGMA application_id={APPLICATION_ID}')
            db.execute("""CREATE TABLE IF NOT EXISTS event_submissions (
                id TEXT PRIMARY KEY, event_name TEXT NOT NULL, event_start TEXT NOT NULL,
                event_link TEXT NOT NULL, status TEXT NOT NULL CHECK(status IN ('pending','approved','rejected')),
                created_at TEXT NOT NULL, reviewed_at TEXT, reviewed_by TEXT, fingerprint TEXT NOT NULL UNIQUE)""")
            columns = {row['name'] for row in db.execute('PRAGMA table_info(event_submissions)')}
            for name, declaration in {
                'normalized_url': 'TEXT', 'submitter_user_id': 'TEXT',
                'is_anonymous': 'INTEGER NOT NULL DEFAULT 1',
                'captcha_status': "TEXT NOT NULL DEFAULT 'legacy'",
                'notification_status': "TEXT NOT NULL DEFAULT 'disabled'",
                'published_at': 'TEXT', 'public_event_id': 'TEXT',
                'removed_at': 'TEXT', 'removed_by': 'TEXT',
            }.items():
                if name not in columns:
                    db.execute(f'ALTER TABLE event_submissions ADD COLUMN {name} {declaration}')
            for row in db.execute('SELECT id,event_link FROM event_submissions WHERE normalized_url IS NULL').fetchall():
                db.execute('UPDATE event_submissions SET normalized_url=? WHERE id=?',
                           (normalize_url(row['event_link']), row['id']))
            db.execute('CREATE INDEX IF NOT EXISTS event_submission_url ON event_submissions(normalized_url)')
            db.execute('CREATE TABLE IF NOT EXISTS event_submission_tokens (digest TEXT PRIMARY KEY,expires_at INTEGER NOT NULL)')
            db.execute('CREATE INDEX IF NOT EXISTS event_submission_queue ON event_submissions(status,created_at DESC,id DESC)')
            db.execute('CREATE TABLE IF NOT EXISTS event_submission_limits (bucket TEXT PRIMARY KEY,hits INTEGER NOT NULL,expires_at INTEGER NOT NULL)')
            db.execute('CREATE INDEX IF NOT EXISTS event_submission_limit_expiry ON event_submission_limits(expires_at)')
            db.execute('''CREATE TABLE IF NOT EXISTS contact_messages (
                id TEXT PRIMARY KEY, kind TEXT NOT NULL CHECK(kind IN ('contact','correction')),
                event_id TEXT, event_name TEXT, name TEXT NOT NULL, reply_email TEXT NOT NULL,
                message TEXT NOT NULL, created_at TEXT NOT NULL,
                status TEXT NOT NULL CHECK(status IN ('unread','resolved')), resolved_at TEXT,
                submitter_user_id TEXT, fingerprint TEXT NOT NULL,
                notification_status TEXT NOT NULL)''')
            db.execute('CREATE INDEX IF NOT EXISTS contact_message_queue ON contact_messages(status,created_at DESC,id DESC)')
            db.execute('CREATE INDEX IF NOT EXISTS contact_message_duplicate ON contact_messages(fingerprint,created_at)')
            db.execute('CREATE UNIQUE INDEX IF NOT EXISTS event_submission_public_id ON event_submissions(public_event_id)')
            db.execute('''CREATE UNIQUE INDEX IF NOT EXISTS event_submission_active_url
                ON event_submissions(normalized_url) WHERE published_at IS NOT NULL AND removed_at IS NULL''')
            db.execute('''CREATE TABLE IF NOT EXISTS approved_event_benchmarks (
                submission_id TEXT PRIMARY KEY, event_name TEXT NOT NULL,
                event_start TEXT NOT NULL, event_link TEXT NOT NULL, approved_at TEXT NOT NULL)''')
            # Preserve prior approvals as benchmark references, without publishing
            # them before the owner has used the new confirmation.
            db.execute('''INSERT OR IGNORE INTO approved_event_benchmarks
                SELECT id,event_name,event_start,event_link,COALESCE(reviewed_at,created_at)
                FROM event_submissions WHERE status='approved' ''')
        yield db
    except (OSError, sqlite3.Error) as exc:
        raise SubmissionStorageError('Submission storage is unavailable.') from exc
    finally:
        if db is not None:
            db.close()


def normalize_url(value):
    """Comparison only: retain meaningful parameters, discard tracking/fragment."""
    parts = urlsplit(value)
    host = (parts.hostname or '').rstrip('.').encode('idna').decode('ascii').lower()
    if ':' in host:
        host = '[' + host + ']'
    if parts.port and parts.port not in (80, 443):
        host += ':' + str(parts.port)
    query = [(key, val) for key, val in parse_qsl(parts.query, keep_blank_values=True)
             if not key.lower().startswith('utm_') and key.lower() not in
             {'fbclid', 'gclid', 'dclid', 'msclkid', 'mc_cid', 'mc_eid', '_ga', 'igshid'}]
    path = re.sub(r'%([0-9a-fA-F]{2})', lambda match:
                  chr(int(match[1], 16)) if chr(int(match[1], 16)) in
                  'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-._~'
                  else '%' + match[1].upper(), parts.path).rstrip('/')
    return urlunsplit(('https', host, path, urlencode(sorted(query)), ''))


def consume_quota(db, secret, remote_addr, user_id=None):
    """Count attempts before provider calls; store only keyed identity hashes."""
    key = secret.encode('utf-8') if isinstance(secret, str) else secret
    if not isinstance(key, bytes) or len(key) < 32:
        raise SubmissionStorageError('Submission rate limiting requires a private secret.')
    identity = 'user:' + user_id if user_id else 'ip:' + remote_addr
    digest = hmac.new(key, ('event-submissions:' + identity).encode(), hashlib.sha256).hexdigest()
    timestamp = int(_now().timestamp())
    specs = [('global-hour', 3600, 100), ('global-day', 86400, 500)]
    specs += [(f'user-hour:{digest}', 3600, 5), (f'user-day:{digest}', 86400, 20)] if user_id else [(f'client-hour:{digest}', 3600, 5)]
    address_digest = hmac.new(key, ('submission-network:' + remote_addr).encode(), hashlib.sha256).hexdigest()
    specs += [(f'network-hour:{address_digest}', 3600, 30), (f'network-day:{address_digest}', 86400, 100)]
    specs = [(f'{label}:{timestamp // duration}', (timestamp // duration + 1) * duration, limit)
             for label, duration, limit in specs]
    with _transaction(db):
        db.execute('DELETE FROM event_submission_limits WHERE expires_at<=?', (timestamp,))
        for bucket, expires, maximum in specs:
            row = db.execute('SELECT hits FROM event_submission_limits WHERE bucket=?', (bucket,)).fetchone()
            if row and row['hits'] >= maximum:
                return max(1, expires - timestamp)
        for bucket, expires, _ in specs:
            db.execute('INSERT INTO event_submission_limits VALUES(?,1,?) '
                       'ON CONFLICT(bucket) DO UPDATE SET hits=hits+1', (bucket, expires))
    return 0


def claim_token(db, token):
    """Atomically prevent replay even during a provider outage or concurrent verify."""
    digest = hashlib.sha256(token.encode()).hexdigest()
    timestamp = int(_now().timestamp())
    with _transaction(db):
        db.execute('DELETE FROM event_submission_tokens WHERE expires_at<=?', (timestamp,))
        if db.execute('SELECT COUNT(*) FROM event_submission_tokens').fetchone()[0] >= 1000:
            return False
        try:
            db.execute('INSERT INTO event_submission_tokens VALUES (?,?)', (digest, timestamp + 86400))
        except sqlite3.IntegrityError:
            return False
    return True


def accept(db, secret, remote_addr, data, *, user_id=None, captcha_status='legacy',
           existing_urls=(), notify=False, quota_checked=False):
    """Persist pending data only; duplicate/capacity/insert share one transaction."""
    data = validate_submission(data)
    if not quota_checked and consume_quota(db, secret, remote_addr, user_id):
        return 'limited'
    normalized = normalize_url(data['event_link'])
    with _transaction(db):
        if normalized in existing_urls or db.execute(
                'SELECT 1 FROM event_submissions WHERE normalized_url=?', (normalized,)).fetchone():
            return 'duplicate'
        total, pending = db.execute("SELECT COUNT(*),COALESCE(SUM(status='pending'),0) FROM event_submissions").fetchone()
        if total >= MAX_TOTAL or pending >= MAX_PENDING:
            return 'full'
        identifier = uuid.uuid4().hex
        db.execute("""INSERT INTO event_submissions
                   (id,event_name,event_start,event_link,status,created_at,fingerprint,normalized_url,
                    submitter_user_id,is_anonymous,captcha_status,notification_status)
                   VALUES(?,?,?,?,'pending',?,?,?,?,?,?,?)""",
                   (identifier, data['event_name'], data['event_start'], data['event_link'], _stamp(_now()),
                    identifier, normalized, user_id, int(user_id is None), captcha_status,
                    'pending' if notify else 'disabled'))
        return identifier


def _encode_cursor(row, status):
    value = json.dumps({'t': row['created_at'], 'i': row['id'], 's': status}, separators=(',', ':')).encode()
    return base64.urlsafe_b64encode(value).decode().rstrip('=')


def _decode_cursor(value, status):
    try:
        if not isinstance(value, str) or len(value) > 512 or not re.fullmatch(r'[A-Za-z0-9_-]+', value):
            raise ValueError
        payload = json.loads(base64.b64decode(value + '=' * (-len(value) % 4), altchars=b'-_', validate=True))
        if (not isinstance(payload, dict) or set(payload) != {'t', 'i', 's'} or payload['s'] != status
                or not isinstance(payload['t'], str) or not STAMP_PATTERN.fullmatch(payload['t'])
                or not isinstance(payload['i'], str) or not ID_PATTERN.fullmatch(payload['i'])):
            raise ValueError
        datetime.fromisoformat(payload['t'].replace('Z', '+00:00'))
        return payload['t'], payload['i']
    except (ValueError, TypeError, UnicodeError) as exc:
        raise InvalidSubmission('before', 'The page cursor is invalid.') from exc


def listing(db, status='pending', limit=25, before=None):
    if not isinstance(status, str) or status not in STATUSES:
        _invalid('status', 'Choose pending, approved, or rejected submissions.')
    if type(limit) is not int or not 1 <= limit <= 100:
        _invalid('limit', 'Choose a page size from 1 to 100.')
    parameters = [status]
    condition = ''
    if before is not None:
        created_at, identifier = _decode_cursor(before, status)
        condition = ' AND (created_at<? OR (created_at=? AND id<?))'
        parameters.extend((created_at, created_at, identifier))
    parameters.append(limit + 1)
    rows = [dict(row) for row in db.execute(f'SELECT {FIELDS} FROM event_submissions WHERE status=?{condition} ORDER BY created_at DESC,id DESC LIMIT ?', parameters)]
    more = len(rows) > limit
    rows = rows[:limit]
    total, pending = db.execute("SELECT COUNT(*),COALESCE(SUM(status='pending'),0) FROM event_submissions").fetchone()
    return {'submissions': rows, 'next_cursor': _encode_cursor(rows[-1], status) if more else None,
            'capacity': {'total': total, 'pending': pending, 'total_limit': MAX_TOTAL,
                         'pending_limit': MAX_PENDING, 'full': total >= MAX_TOTAL or pending >= MAX_PENDING}}


def review(db, identifier, decision, username, *, existing_urls=(), blocked=()):
    if not isinstance(identifier, str) or not ID_PATTERN.fullmatch(identifier):
        return 'missing'
    if not isinstance(decision, str) or decision not in {'approved', 'rejected'}:
        _invalid('decision', 'Choose approved or rejected.')
    if not isinstance(username, str) or not 1 <= len(username) <= 128 or _has_controls(username):
        raise SubmissionStorageError('A valid authenticated owner is required.')
    with _transaction(db):
        existing = db.execute('SELECT * FROM event_submissions WHERE id=?', (identifier,)).fetchone()
        if existing is None:
            return 'missing'
        legacy_approval = existing['status'] == 'approved' and not existing['published_at'] and decision == 'approved'
        if existing['status'] != 'pending' and not legacy_approval:
            return 'conflict'
        if decision == 'approved':
            data = validate_submission({key: existing[key] for key in ('event_name', 'event_start', 'event_link')}, blocked=blocked)
            normalized = normalize_url(data['event_link'])
            if normalized in existing_urls or db.execute('''SELECT 1 FROM event_submissions
                    WHERE normalized_url=? AND id<>? AND published_at IS NOT NULL AND removed_at IS NULL''',
                    (normalized, identifier)).fetchone():
                return 'duplicate'
            stamp = _stamp(_now())
            # One private transaction owns approval, publication and benchmark.
            db.execute('''UPDATE event_submissions SET status='approved',
                reviewed_at=COALESCE(reviewed_at,?),reviewed_by=COALESCE(reviewed_by,?),
                published_at=?,public_event_id=? WHERE id=?''',
                (stamp, username, stamp, 'contributed-' + identifier, identifier))
            db.execute('''INSERT OR IGNORE INTO approved_event_benchmarks
                SELECT id,event_name,event_start,event_link,reviewed_at FROM event_submissions WHERE id=?''', (identifier,))
            return dict(db.execute(f'SELECT {FIELDS} FROM event_submissions WHERE id=?', (identifier,)).fetchone())
        result = db.execute("UPDATE event_submissions SET status=?,reviewed_at=?,reviewed_by=? WHERE id=? AND status='pending'",
                            (decision, _stamp(_now()), username, identifier))
        if result.rowcount != 1:
            return 'conflict'
        return dict(db.execute(f'SELECT {FIELDS} FROM event_submissions WHERE id=?', (identifier,)).fetchone())


def remove_publication(db, event_id, username):
    with _transaction(db):
        row = db.execute('SELECT removed_at FROM event_submissions WHERE public_event_id=? AND published_at IS NOT NULL', (event_id,)).fetchone()
        if row is None:
            return 'missing'
        if not row['removed_at']:
            db.execute('UPDATE event_submissions SET removed_at=?,removed_by=? WHERE public_event_id=?',
                       (_stamp(_now()), username, event_id))
        return 'removed'


def benchmarks(db):
    rows = [dict(row) for row in db.execute('''SELECT b.*,s.public_event_id,s.published_at,s.removed_at
        FROM approved_event_benchmarks b LEFT JOIN event_submissions s ON s.id=b.submission_id
        ORDER BY b.approved_at DESC,b.submission_id''')]
    return {'schema_version': 1, 'kind': 'approved_contributor_events', 'events': rows}
