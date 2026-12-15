"""Once-attempted admin alerts, separate from account/digest email."""
from datetime import datetime, timezone
from email.message import EmailMessage
from email.utils import format_datetime
import re
import smtplib
import ssl

import requests

from . import event_submissions as submissions


def _mailbox(value):
    # Support one bare ASCII mailbox, never a display-name/address list or headers.
    if (not isinstance(value, str) or len(value) > 254
            or not re.fullmatch(r"[A-Za-z0-9!#$%&'*+/=?^_`{|}~-]+(?:\.[A-Za-z0-9!#$%&'*+/=?^_`{|}~-]+)*@"
                                r"(?:[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?\.)+"
                                r"[A-Za-z]{2,63}", value)
            or len(value.partition('@')[0]) > 64):
        raise ValueError('Invalid notification mailbox')
    return value


def _smtp_settings(config):
    host = config.get('SUBMISSION_SMTP_HOST', '')
    if (not isinstance(host, str) or len(host) > 253
            or not re.fullmatch(r'(?:[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?\.)*'
                                r'[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?', host)):
        raise ValueError('Invalid SMTP host')
    raw_port = config.get('SUBMISSION_SMTP_PORT', '')
    if not re.fullmatch(r'[0-9]{1,5}', str(raw_port)) or not 1 <= int(raw_port) <= 65535:
        raise ValueError('Invalid SMTP port')
    user, password = (config.get('SUBMISSION_SMTP_' + key, '') for key in ('USERNAME', 'PASSWORD'))
    if any(not isinstance(value, str) or not value.strip() or not value.isascii() or submissions._has_controls(value)
           for value in (user, password)):
        raise ValueError('Missing SMTP credentials')
    return host, int(raw_port), user, password, _mailbox(config.get('SUBMISSION_SMTP_FROM')), _mailbox(config.get('SUBMISSION_SMTP_TO'))


def configured(config):
    transport = config.get('SUBMISSION_NOTIFICATION_TRANSPORT', 'webhook')
    if transport == 'webhook':
        return bool(config.get('SUBMISSION_WEBHOOK_URL'))
    if transport == 'smtp':
        try:
            _smtp_settings(config)
            return True
        except ValueError:
            pass
    return False


def _send_smtp(identifier, config, *, contact=False):
    host, port, user, password, sender, recipient = _smtp_settings(config)
    message = EmailMessage()
    message['Subject'] = 'CommunIT: New message awaiting review' if contact else 'CommunIT: New event awaiting review'
    message['From'], message['To'] = sender, recipient
    message['Date'] = format_datetime(datetime.now(timezone.utc))
    message['Message-ID'] = f'<{identifier}.submission@{sender.partition("@")[2]}>'
    message['Auto-Submitted'] = 'auto-generated'
    message.set_content(('A new contact message or correction is waiting for review.\n\n' if contact else 'A new event is waiting for review.\n\n') +
                        'Submission: ' + identifier + '\n'
                        'Open the owner dashboard:\n' + config['OWNER_ORIGIN'] + '/?owner=analytics' + ('&inbox=messages' if contact else '') + '\n\n'
                        'Review all pending items in the dashboard. Email alerts are limited to 3 per hour and 10 per 24 hours.\n')
    connection = None
    sending = False
    status = 'failed'
    try:
        connection = smtplib.SMTP_SSL(host, port, timeout=5, context=ssl.create_default_context())
        connection.login(user, password)
        sending = True
        rejected = connection.send_message(message, from_addr=sender, to_addrs=[recipient])
        status = 'failed' if rejected else 'sent'
    except smtplib.SMTPResponseException:
        # A definite SMTP rejection, including credentials or message data.
        status = 'failed'
    except smtplib.SMTPRecipientsRefused:
        status = 'failed'
    except OSError:
        # A lost response during DATA may follow acceptance. Never retry it.
        status = 'sending' if sending else 'failed'
    finally:
        if connection is not None:
            try:
                connection.quit()
            except OSError:
                # A failed QUIT cannot undo an already accepted message.
                try:
                    connection.close()
                except OSError:
                    pass
    return status


def _send_webhook(identifier, config, *, contact=False):
    url = config['SUBMISSION_WEBHOOK_URL']
    try:
        submissions._public_url(url)
        response = requests.post(url, json={
            'type': 'contact_message.pending' if contact else 'event_submission.pending', 'submission_id': identifier,
            'message': 'A new message is waiting for review.' if contact else 'A new event is waiting for review.',
            'review_url': config['OWNER_ORIGIN'] + '/?owner=analytics' + ('&inbox=messages' if contact else ''),
        }, timeout=(3, 5), allow_redirects=False)
        if 200 <= response.status_code < 300:
            return 'sent'
    except (requests.RequestException, ValueError):
        pass
    return 'failed'


def deliver(identifier, storage, config, *, contact=False):
    if not configured(config):
        return
    # Both destinations are administrator configuration, never submitted data.
    table = 'contact_messages' if contact else 'event_submissions'
    with storage() as db, submissions._transaction(db):
        pending = db.execute(f"SELECT 1 FROM {table} WHERE id=? AND notification_status='pending'", (identifier,)).fetchone()
        if not pending:
            return
        now = int(submissions._now().timestamp())
        db.execute('DELETE FROM event_submission_limits WHERE expires_at<=?', (now,))
        day, hour = db.execute("SELECT COUNT(*),COALESCE(SUM(expires_at>?),0) FROM event_submission_limits WHERE bucket LIKE 'notification:%'",
                               (now + 86400 - 3600,)).fetchone()
        if day >= 10 or hour >= 3:
            db.execute(f"UPDATE {table} SET notification_status='suppressed' WHERE id=?", (identifier,))
            return
        # Shared rolling quota is reserved before I/O. Failed or uncertain sends
        # consume it too; process restarts cannot reset it or retry a claim.
        db.execute('INSERT INTO event_submission_limits VALUES(?,1,?)', ('notification:' + identifier, now + 86400))
        claimed = db.execute(f"UPDATE {table} SET notification_status='sending' "
                             "WHERE id=? AND notification_status='pending'", (identifier,)).rowcount
    if not claimed:
        return
    options = {'contact': True} if contact else {}
    status = (_send_smtp(identifier, config, **options) if config.get('SUBMISSION_NOTIFICATION_TRANSPORT') == 'smtp'
              else _send_webhook(identifier, config, **options))
    # An uncertain send is not retried automatically. An interrupted process
    # leaves 'sending' for the owner to inspect, without losing the submission.
    with storage() as db, submissions._transaction(db):
        db.execute(f'UPDATE {table} SET notification_status=? WHERE id=?', (status, identifier))
