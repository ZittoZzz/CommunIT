"""One bounded outbox pass. No scheduling, collection, or delivery by default."""
import argparse
import json
import os
from pathlib import Path
import time
from datetime import datetime
from urllib.parse import urlsplit

from .account_mail import enqueue_week, prepare_message, MANILA
from .account_store import ROOT
from .public_origin import public_origin
from .account_delivery import configured as delivery_configured, smtp_send


def public_rows(origin, endpoint, key):
    import requests
    # Read the same published projections as visitors, without owner storage,
    # cookies, proxies, redirects or an independent listing-retention write.
    with requests.Session() as client:
        client.trust_env = False
        with client.get(origin + endpoint, timeout=(5, 15), stream=True, allow_redirects=False) as response:
            if response.status_code != 200:
                raise ValueError('Published email content is unavailable.')
            body = bytearray()
            for block in response.iter_content(65536):
                body.extend(block)
                if len(body) > 4_000_000:
                    raise ValueError('Published email content exceeds its limit.')
    value = json.loads(body)
    if not isinstance(value, dict) or not isinstance(value.get(key), list) or not all(isinstance(row, dict) for row in value[key]):
        raise ValueError('Published email content is invalid.')
    return value[key]


def create_worker_app():
    from flask import Flask
    from .account_routes import register_accounts
    app = Flask(__name__)
    app.config.update(DATABASE=os.environ['CTF_DATABASE'],
                      LEARNING_REVIEW_DATABASE=os.environ.get('CTF_LEARNING_REVIEW_DATABASE', ''))
    register_accounts(app)
    origin = public_origin(app.config['ACCOUNT_ORIGIN'])
    if not origin or origin != app.config['ACCOUNT_ORIGIN'] or not origin.startswith('https://'):
        raise ValueError('The mail worker requires the exact public HTTPS origin.')
    app.extensions['account_public_events'] = lambda: public_rows(origin, '/api/events', 'events')
    app.extensions['account_public_programs'] = lambda: public_rows(origin, '/api/opportunities', 'opportunities')
    return app


def preview_path(value):
    path = Path(value).absolute()
    if any(part.is_symlink() for part in (path, *path.parents)):
        raise ValueError('Preview directory cannot traverse symbolic links.')
    path = path.resolve()
    if path.is_relative_to(ROOT) and not path.is_relative_to(ROOT / 'data'):
        raise ValueError('In this checkout, email previews belong under ignored data/.')
    path.mkdir(parents=True, exist_ok=True, mode=0o700)
    os.chmod(path, 0o700)
    return path


def azure_send(config, message):
    from azure.communication.email import EmailClient
    plain = message.get_body(preferencelist=('plain',))
    html = message.get_body(preferencelist=('html',))
    content = {'subject': str(message['Subject']),
               'plainText': plain.get_content() if plain is not None else ''}
    if html is not None:
        content['html'] = html.get_content()
    # SDK submission retries are disabled: an ambiguous send is never replayed.
    with EmailClient.from_connection_string(config['ACCOUNT_EMAIL_CONNECTION'], retry_total=0,
                                            connection_timeout=5, read_timeout=15) as client:
        poller = client.begin_send({'senderAddress': config['ACCOUNT_EMAIL_SENDER'],
                                   'recipients': {'to': [{'address': str(message['To'])}]},
                                   'content': content})
        result = poller.result(timeout=45)
        if not isinstance(result, dict) or result.get('status') != 'Succeeded':
            raise RuntimeError('Provider submission not confirmed.')


def run_once(app, *, preview_dir=None, send=False, limit=25, sender=None):
    if (preview_dir is None) == (not send):
        raise ValueError('Choose preview or send explicitly.')
    if not 1 <= limit <= 100:
        raise ValueError('Limit must be between 1 and 100.')
    origin = public_origin(app.config['ACCOUNT_ORIGIN'])
    parsed = urlsplit(origin)
    if (not app.config['ACCOUNTS_ENABLED'] or len(app.config['ACCOUNT_SECRET']) < 32 or not origin
            or origin != app.config['ACCOUNT_ORIGIN']
            or (parsed.scheme != 'https' and parsed.hostname not in ('127.0.0.1', 'localhost', '::1'))):
        raise ValueError('Accounts are not configured.')
    if send and (os.environ.get('COMMUNIT_ACCOUNT_EMAIL_APPROVED') != '1'
                 or not delivery_configured(app.config)):
        raise ValueError('Email delivery has not been configured and explicitly enabled.')
    if sender is None:
        sender = smtp_send if app.config['ACCOUNT_EMAIL_TRANSPORT'] == 'smtp' else azure_send
    daily_limit = int(app.config.get('ACCOUNT_EMAIL_DAILY_LIMIT', '100'))
    if not 1 <= daily_limit <= 10000:
        raise ValueError('Email daily limit must be between 1 and 10000.')
    now_manila = datetime.now(MANILA)
    day_key = now_manila.date().isoformat()
    remaining_day = 86400 - (now_manila.hour * 3600 + now_manila.minute * 60 + now_manila.second)
    destination = preview_path(preview_dir) if preview_dir is not None else None
    store = app.extensions['accounts']
    # A prior crash during submission requires operator review, never an automatic resend.
    with store.connect() as db:
        db.execute("UPDATE account_outbox SET status='uncertain' WHERE status='submitting' AND attempted_at<?", (int(time.time()) - 300,))
    enqueue_week(store)
    with store.connect() as db:
        ids = [row[0] for row in db.execute("SELECT id FROM account_outbox WHERE status='pending' ORDER BY created_at,id LIMIT ?", (limit,))]
    totals = {'previewed': 0, 'sent': 0, 'cancelled': 0, 'uncertain': 0}
    for item_id in ids:
        # Read current validated public projections for every message. Never run collection.
        events = app.extensions['account_public_events']()
        programs = app.extensions['account_public_programs']()
        with store.connect() as db:
            item = db.execute("SELECT * FROM account_outbox WHERE id=? AND status='pending'", (item_id,)).fetchone()
            if item is None:
                continue
            message = prepare_message(store, db, item, events, programs)
            if message is None:
                db.execute("UPDATE account_outbox SET status='cancelled' WHERE id=?", (item_id,))
                totals['cancelled'] += 1
                continue
            if destination:
                path = destination / (item_id + '.eml')
                try:
                    fd = os.open(path, os.O_CREAT | os.O_WRONLY | os.O_EXCL | os.O_NOFOLLOW, 0o600)
                except FileExistsError:
                    continue
                with os.fdopen(fd, 'wb') as output:
                    output.write(message.as_bytes())
                totals['previewed'] += 1
                # Preview is deliberately not a delivered state and cannot suppress real mail.
                continue
            # The budget survives user deletion/opt-out and counts uncertain submissions.
            if not store.limit(db, 'mail-send-day', day_key, daily_limit, remaining_day):
                break
            db.execute("UPDATE account_outbox SET status='submitting',attempts=attempts+1,attempted_at=? WHERE id=?", (int(time.time()), item_id))
        # Commit submission intent before any provider call. Recheck consent under lock;
        # once submitted, an email cannot be recalled by a later opt-out.
        with store.connect() as db:
            item = db.execute("SELECT * FROM account_outbox WHERE id=? AND status='submitting'", (item_id,)).fetchone()
            if item is None:
                continue
            message = prepare_message(store, db, item, events, programs)
            if message is None:
                db.execute("UPDATE account_outbox SET status='cancelled' WHERE id=?", (item_id,))
                totals['cancelled'] += 1
                continue
        try:
            sender(app.config, message)
        except Exception:
            with store.connect() as db:
                # No provider exception text: it may include addresses or credentials.
                db.execute("UPDATE account_outbox SET status='uncertain' WHERE id=? AND status='submitting'", (item_id,))
                totals['uncertain'] += 1
        else:
            with store.connect() as db:
                db.execute("UPDATE account_outbox SET status='sent',sent_at=? WHERE id=? AND status='submitting'", (int(time.time()), item_id))
                totals['sent'] += 1
    return totals


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    mode = parser.add_mutually_exclusive_group(required=True)
    mode.add_argument('--preview-dir', help='Private .eml output directory; never sends email.')
    mode.add_argument('--send', action='store_true', help='Explicitly enabled Azure or SMTP delivery only.')
    parser.add_argument('--limit', type=int, default=25)
    args = parser.parse_args()
    if not os.environ.get('CTF_DATABASE') or not os.environ.get('CTF_SOURCES'):
        parser.error('Set explicit CTF_DATABASE and CTF_SOURCES before opening the app.')
    if args.send:
        app = create_worker_app()
    else:
        # Preserve the existing offline/copied-store preview workflow.
        from .app import create_app
        app = create_app()
    with app.app_context():
        print(run_once(app, preview_dir=args.preview_dir, send=args.send, limit=args.limit))


if __name__ == '__main__':
    main()
