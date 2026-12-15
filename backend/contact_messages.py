"""Private contact/correction intake, sharing the bounded submissions store.

No submitted URL is fetched; text stays inert and messages never publish events.
"""
import hashlib
import hmac
import json
import unicodedata
import uuid
from datetime import timedelta

from . import event_submissions as intake
from .submission_notifications import _mailbox

FIELDS = 'id,kind,event_id,event_name,name,reply_email,message,created_at,status,resolved_at,submitter_user_id,notification_status'


def validate(payload, public_events):
    allowed = {'kind', 'event_id', 'name', 'reply_email', 'message', 'captcha_token', 'website'}
    if set(payload) - allowed or not isinstance(payload.get('website', ''), str):
        intake._invalid('form', 'Provide only the requested message details.')
    kind = payload.get('kind')
    if kind not in ('contact', 'correction'):
        intake._invalid('kind', 'Choose Contact us or Report a correction.')
    result = {'kind': kind, 'event_id': None, 'event_name': None}
    for field, minimum, maximum in [('name', 0, 100), ('reply_email', 0, 254), ('message', 10, 3000)]:
        value = payload.get(field, '')
        if not isinstance(value, str):
            intake._invalid(field, 'Enter text in this field.')
        value = unicodedata.normalize('NFC', value.replace('\r\n', '\n')).strip()
        controls = value.replace('\n', '').replace('\t', '') if field == 'message' else value
        if intake._has_controls(controls):
            intake._invalid(field, 'Remove unsupported control characters.')
        if not minimum <= len(value) <= maximum:
            intake._invalid(field, f'Use {minimum}–{maximum:,} characters.' if minimum else f'Use no more than {maximum} characters.')
        result[field] = value
    if result['reply_email']:
        try:
            _mailbox(result['reply_email'])
        except ValueError:
            intake._invalid('reply_email', 'Enter a valid email address, or leave it blank.')
    event_id = payload.get('event_id')
    if kind == 'correction':
        if not isinstance(event_id, str) or not 1 <= len(event_id) <= 256 or intake._has_controls(event_id):
            intake._invalid('event_id', 'Choose Report a correction on the event you want to report.')
        event = next((row for row in public_events() if row.get('id') == event_id), None)
        if event is None:
            intake._invalid('event_id', 'This event is no longer available. Choose Contact us to send a general message.')
        result.update(event_id=event_id, event_name=str(event['name'])[:500])
    elif event_id not in (None, ''):
        intake._invalid('event_id', 'A general message does not need an event ID.')
    return result


def accept(db, secret, address, data, *, user_id=None, notify=False):
    identity = 'user:' + user_id if user_id else 'ip:' + address
    content = json.dumps([identity, data], sort_keys=True, ensure_ascii=False)
    fingerprint = hmac.new(secret.encode(), content.encode(), hashlib.sha256).hexdigest()
    now = intake._now()
    with intake._transaction(db):
        if db.execute('SELECT 1 FROM contact_messages WHERE fingerprint=? AND created_at>=?',
                      (fingerprint, intake._stamp(now - timedelta(days=1)))).fetchone():
            return 'duplicate'
        total, unread = db.execute("SELECT COUNT(*),COALESCE(SUM(status='unread'),0) FROM contact_messages").fetchone()
        if total >= intake.MAX_TOTAL or unread >= intake.MAX_PENDING:
            return 'full'
        identifier = uuid.uuid4().hex
        db.execute('''INSERT INTO contact_messages
            (id,kind,event_id,event_name,name,reply_email,message,created_at,status,submitter_user_id,fingerprint,notification_status)
            VALUES(?,?,?,?,?,?,?,?,'unread',?,?,?)''',
            (identifier, data['kind'], data['event_id'], data['event_name'], data['name'], data['reply_email'],
             data['message'], intake._stamp(now), user_id, fingerprint, 'pending' if notify else 'disabled'))
        return identifier


def listing(db, status='unread', before=None):
    parameters = [status]
    condition = ''
    if before is not None:
        created_at, identifier = intake._decode_cursor(before, status)
        condition = ' AND (created_at<? OR (created_at=? AND id<?))'
        parameters.extend([created_at, created_at, identifier])
    rows = db.execute(f'SELECT {FIELDS} FROM contact_messages WHERE status=?{condition} ORDER BY created_at DESC,id DESC LIMIT 26', parameters).fetchall()
    return {'messages': [dict(row) for row in rows[:25]],
            'next_cursor': intake._encode_cursor(rows[24], status) if len(rows) > 25 else None}
