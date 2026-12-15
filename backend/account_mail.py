"""Explicit subscription consent and a durable, content-free email outbox."""
from datetime import datetime, timedelta
from email.message import EmailMessage
from email.utils import formataddr
import hashlib
import hmac
import re
import secrets
import time
from urllib.parse import urlencode
from zoneinfo import ZoneInfo

MANILA = ZoneInfo('Asia/Manila')


def mail_token(store, user, purpose, created):
    payload = f"{user['id']}.{user['mail_generation']}.{created}"
    signature = hmac.new(store.app.config['ACCOUNT_SECRET'].encode(),
                         ('account-mail:' + purpose + ':' + payload).encode(), hashlib.sha256).hexdigest()
    return payload + '.' + signature


def token_user(store, db, token, purpose):
    if not isinstance(token, str) or len(token) > 300:
        return None
    parts = token.split('.')
    if len(parts) != 4 or not re.fullmatch(r'[0-9]{1,12}', parts[2]):
        return None
    user = db.execute('SELECT * FROM account_users WHERE id=?', (parts[0],)).fetchone()
    if user is None or not user['weekly_digest']:
        return None
    expected = mail_token(store, user, purpose, parts[2])
    if not hmac.compare_digest(expected.encode(), token.encode()):
        return None
    if purpose == 'confirm' and (user['email_confirmed'] or not 0 <= time.time() - int(parts[2]) < 48 * 3600):
        return None
    return user


def queue(db, user, kind, period, now):
    db.execute('INSERT OR IGNORE INTO account_outbox(id,user_id,kind,period,generation,created_at) VALUES (?,?,?,?,?,?)',
               (secrets.token_hex(16), user['id'], kind, period, user['mail_generation'], now))


def set_preferences(store, db, user, values):
    now = int(time.time())
    if not values['weekly_digest']:
        db.execute('UPDATE account_users SET weekly_digest=0,include_learning=?,consent_at=NULL,email_confirmed=0,mail_generation=? WHERE id=?',
                   (int(values['include_learning']), secrets.token_urlsafe(24), user['id']))
        db.execute('DELETE FROM account_outbox WHERE user_id=?', (user['id'],))
        return
    if not user['weekly_digest']:
        db.execute('UPDATE account_users SET weekly_digest=1,include_learning=?,consent_at=?,email_confirmed=0,mail_generation=? WHERE id=?',
                   (int(values['include_learning']), now, secrets.token_urlsafe(24), user['id']))
    else:
        db.execute('UPDATE account_users SET include_learning=? WHERE id=?', (int(values['include_learning']), user['id']))
    user = db.execute('SELECT * FROM account_users WHERE id=?', (user['id'],)).fetchone()
    if not user['email_confirmed']:
        # Re-saving preferences can request a new link after its 48-hour expiry.
        # At most one confirmation request a day, and never revive uncertain sends.
        queue(db, user, 'confirmation', str(now // 86400), now)


def register_mail_routes(bp, store, body, fail):
    def action(purpose):
        payload = body()
        if payload is None or set(payload) != {'token'}:
            return fail('This email link is invalid or has expired.')
        with store.connect() as db:
            from flask import request, jsonify
            if not store.limit(db, 'mail-link', request.remote_addr or 'unknown', 30, 900):
                return fail('Too many attempts. Try again later.', 429)
            user = token_user(store, db, payload['token'], purpose)
            if user is None:
                return fail('This email link is invalid or has expired. Open your account to manage emails.')
            if purpose == 'confirm':
                db.execute('UPDATE account_users SET email_confirmed=1 WHERE id=?', (user['id'],))
                db.execute("UPDATE account_outbox SET status='cancelled' WHERE user_id=? AND kind='confirmation' AND status='pending'", (user['id'],))
                return jsonify(message='Your email is confirmed. Your weekly digest is on.')
            set_preferences(store, db, user, {'weekly_digest': False, 'include_learning': bool(user['include_learning'])})
            return jsonify(message='You’re unsubscribed. You can still use your saved events.')
    bp.add_url_rule('/email/confirm', 'email_confirm', lambda: action('confirm'), methods=['POST'])
    bp.add_url_rule('/email/unsubscribe', 'email_unsubscribe', lambda: action('unsubscribe'), methods=['POST'])


def enqueue_week(store, now=None):
    now = int(time.time()) if now is None else now
    day = datetime.fromtimestamp(now, MANILA).date()
    week = (day - timedelta(days=day.weekday())).isoformat()
    with store.connect() as db:
        # Never backfill a previous week after downtime.
        db.execute("UPDATE account_outbox SET status='cancelled' WHERE kind='digest' AND period<>? AND status='pending'", (week,))
        for user in db.execute('SELECT * FROM account_users WHERE weekly_digest=1 AND email_confirmed=1').fetchall():
            queue(db, user, 'digest', week, now)
    return week


def prepare_message(store, db, item, events, programs, now=None):
    now = int(time.time()) if now is None else now
    user = db.execute('SELECT * FROM account_users WHERE id=?', (item['user_id'],)).fetchone()
    if not user or not user['weekly_digest'] or user['mail_generation'] != item['generation']:
        return None
    origin = store.app.config['ACCOUNT_ORIGIN']
    def link(purpose):
        token = mail_token(store, user, purpose, item['created_at'])
        # Fragments never reach access logs or HTTP Referer headers.
        return origin + '/?view=account&mail=' + purpose + '#token=' + token
    lines = []
    if item['kind'] == 'confirmation':
        if user['email_confirmed'] or now - item['created_at'] >= 48 * 3600:
            return None
        subject = 'Confirm your CommunIT weekly digest'
        lines = ['You asked to receive a weekly CommunIT email.', '',
                 'Confirm your email to turn it on (this link expires in 48 hours):', link('confirm'), '',
                 'If you didn’t request this, you can ignore this email. No digest will be sent.']
    else:
        if not user['email_confirmed']:
            return None
        day = datetime.fromtimestamp(now, MANILA).date()
        week = (day - timedelta(days=day.weekday())).isoformat()
        if item['period'] != week:
            return None
        selected = []
        for event in events:
            value = (event.get('start') or event.get('competition_date') or {}).get('value', '')
            try:
                start = datetime.fromisoformat(value)
                if start.tzinfo is None:
                    start = start.replace(tzinfo=MANILA)
                date = start.astimezone(MANILA).date().isoformat()
            except (ValueError, TypeError):
                continue
            if event.get('section') == 'upcoming' and day.isoformat() <= date <= (day + timedelta(days=7)).isoformat():
                selected.append((date, event))
        selected.sort(key=lambda value: (value[0], value[1]['name']))
        offers = programs[:4] if user['include_learning'] else []
        if not selected and not offers:
            return None
        saved = {row[0] for row in db.execute('SELECT event_id FROM account_saved WHERE user_id=?', (user['id'],))}
        subject = 'Your week in the CommunIT community'
        lines = ['A few reasons to meet your community this week.', 'Dates follow Philippine Time.', '']
        for date, event in selected[:12]:
            lines += [event['name'] + (' · Saved by you' if event['id'] in saved else ''), date,
                      origin + '/?' + urlencode({'event': event['id']}), '']
        if offers:
            lines += ['Learning & certification', '']
            for offer in offers:
                lines += [offer['title'], origin + '/?' + urlencode({'view': 'program', 'program': offer['id']}), '']
        lines += ['Check each organizer’s page for changes and registration details.', '']
    lines += ['', 'Manage your preferences: ' + origin + '/?view=account', 'Unsubscribe: ' + link('unsubscribe')]
    message = EmailMessage()
    message['Subject'] = subject
    message['From'] = formataddr(('CommunIT', store.app.config.get('ACCOUNT_EMAIL_SENDER') or 'preview@example.invalid'))
    message['To'] = user['email']
    message['Message-ID'] = f"<{item['id']}@communit.invalid>"
    message.set_content('\n'.join(lines))
    if item['kind'] == 'confirmation':
        from .account_email_templates import confirmation_html
        message.add_alternative(confirmation_html(origin, link('confirm'), link('unsubscribe')), subtype='html')
    else:
        from .account_email_templates import digest_html
        message.add_alternative(digest_html(origin, selected[:12], offers, saved, link('unsubscribe')), subtype='html')
    return message
