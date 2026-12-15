"""Google-only public identity, with an explicit separately stored owner grant."""
from __future__ import annotations

import base64
import hashlib
import hmac
import os
import re
import secrets
import sqlite3
import time
from urllib.parse import urlencode, urlsplit

from flask import Blueprint, jsonify, redirect, request
import requests

from .account_store import AccountStore, ROOT
from .public_origin import public_origin

COOKIE = 'communit_account'
FLOW_COOKIE = 'communit_google_flow'
CALLBACK = '/api/account/google/callback'
TOKEN = re.compile(r'^[A-Za-z0-9_-]{32,128}$')


def google_identity(config, code, verifier, nonce):
    """Fixed provider endpoints; codes/tokens are never retained or logged."""
    from google.auth.transport.requests import Request
    from google.oauth2.id_token import verify_oauth2_token

    with requests.Session() as transport:
        response = transport.post('https://oauth2.googleapis.com/token', data={
            'client_id': config['GOOGLE_CLIENT_ID'], 'client_secret': config['GOOGLE_CLIENT_SECRET'],
            'code': code, 'code_verifier': verifier, 'grant_type': 'authorization_code',
            'redirect_uri': config['ACCOUNT_ORIGIN'] + CALLBACK,
        }, timeout=(5, 10), allow_redirects=False, stream=True)
        try:
            response.raise_for_status()
            raw = b''
            for chunk in response.iter_content(8192):
                raw += chunk
                if len(raw) > 32768:
                    raise ValueError('Invalid provider response.')
            import json
            body = json.loads(raw)
        finally:
            response.close()
        token = body.get('id_token')
        if not isinstance(token, str) or len(token) > 16000:
            raise ValueError('Invalid provider response.')
        google_request = Request(session=transport)
        def bounded_request(*args, **kwargs):
            kwargs['timeout'] = 10
            return google_request(*args, **kwargs)
        claims = verify_oauth2_token(token, bounded_request, audience=config['GOOGLE_CLIENT_ID'])
    if (claims.get('iss') not in ('accounts.google.com', 'https://accounts.google.com')
            or claims.get('aud') != config['GOOGLE_CLIENT_ID']
            or claims.get('azp', config['GOOGLE_CLIENT_ID']) != config['GOOGLE_CLIENT_ID']
            or not isinstance(claims.get('nonce'), str)
            or not hmac.compare_digest(claims['nonce'].encode(), nonce.encode())
            or claims.get('email_verified') is not True):
        raise ValueError('Invalid Google identity.')
    return claims


def register_accounts(app):
    for key, env, default in (
        ('ACCOUNTS_ENABLED', 'COMMUNIT_ACCOUNTS_ENABLED', False),
        ('ACCOUNTS_DATABASE', 'COMMUNIT_ACCOUNTS_DATABASE', str(ROOT / 'data/accounts/accounts.sqlite3')),
        ('ACCOUNT_SECRET', 'COMMUNIT_ACCOUNT_SECRET', ''),
        ('GOOGLE_CLIENT_ID', 'COMMUNIT_GOOGLE_CLIENT_ID', ''),
        ('GOOGLE_CLIENT_SECRET', 'COMMUNIT_GOOGLE_CLIENT_SECRET', ''),
        ('ACCOUNT_ORIGIN', 'COMMUNIT_PUBLIC_ORIGIN', ''),
        ('ACCOUNT_EMAIL_TRANSPORT', 'COMMUNIT_ACCOUNT_EMAIL_TRANSPORT', 'disabled'),
        ('ACCOUNT_EMAIL_SENDER', 'COMMUNIT_ACCOUNT_EMAIL_SENDER', ''),
        ('ACCOUNT_EMAIL_CONNECTION', 'COMMUNIT_ACCOUNT_EMAIL_CONNECTION', ''),
        ('ACCOUNT_EMAIL_DAILY_LIMIT', 'COMMUNIT_ACCOUNT_EMAIL_DAILY_LIMIT', '100'),
        ('ACCOUNT_SMTP_HOST', 'COMMUNIT_ACCOUNT_SMTP_HOST', ''),
        ('ACCOUNT_SMTP_PORT', 'COMMUNIT_ACCOUNT_SMTP_PORT', '465'),
        ('ACCOUNT_SMTP_USERNAME', 'COMMUNIT_ACCOUNT_SMTP_USERNAME', ''),
        ('ACCOUNT_SMTP_PASSWORD', 'COMMUNIT_ACCOUNT_SMTP_PASSWORD', ''),
    ):
        app.config.setdefault(key, os.environ.get(env, default) == '1' if key == 'ACCOUNTS_ENABLED' else os.environ.get(env, default))
    store = AccountStore(app)
    app.extensions['accounts'] = store
    bp = Blueprint('accounts', __name__, url_prefix='/api/account')

    def configured():
        origin = public_origin(app.config['ACCOUNT_ORIGIN'])
        parsed = urlsplit(origin)
        return bool(app.config['ACCOUNTS_ENABLED'] and origin and origin == app.config['ACCOUNT_ORIGIN']
                    and (parsed.scheme == 'https' or parsed.hostname in ('127.0.0.1', 'localhost', '::1'))
                    and len(app.config['ACCOUNT_SECRET']) >= 32
                    and app.config['GOOGLE_CLIENT_ID'].endswith('.apps.googleusercontent.com')
                    and app.config['GOOGLE_CLIENT_SECRET'])

    def delivery_available():
        from .account_delivery import configured as delivery_configured
        return bool(delivery_configured(app.config)
                    and os.environ.get('COMMUNIT_ACCOUNT_EMAIL_APPROVED') == '1')

    app.extensions['accounts_configured'] = configured

    def fail(message, status=400):
        return jsonify(message=message), status

    def body():
        if not request.is_json or request.content_length is None or request.content_length > 4096:
            return None
        value = request.get_json(silent=True)
        return value if isinstance(value, dict) else None

    def session(db):
        token = request.cookies.get(COOKIE, '')
        if not TOKEN.fullmatch(token):
            return None
        return db.execute('SELECT s.csrf,s.created_at AS signed_in_at,s.token AS account_token,s.expires AS account_expires,u.* FROM account_sessions s '
                          'JOIN account_users u ON s.user_id=u.id WHERE s.token=? AND s.expires>?',
                          (store.digest(token), int(time.time()))).fetchone()

    # Submission aliases live under the existing cookie path. Reuse the exact
    # session lookup so client flags can never confer authenticated privileges.
    app.extensions['account_session'] = session

    def snapshot(db=None, user=None):
        result = {'enabled': bool(app.config['ACCOUNTS_ENABLED']), 'configured': configured(),
                  'authenticated': user is not None, 'saved_event_ids': [],
                  'preferences': {'weekly_digest': False, 'include_learning': False},
                  'email_delivery_available': delivery_available(), 'email_confirmed': False}
        if user is not None:
            result.update(user={'id': user['id'], 'name': user['name'], 'email': user['email'], 'username': user['username']},
                          username_setup_pending=bool(user['username_setup_pending']),
                          csrf_token=user['csrf'], email_confirmed=bool(user['email_confirmed']),
                          preferences={key: bool(user[key]) for key in ('weekly_digest', 'include_learning')},
                          saved_event_ids=[row[0] for row in db.execute('SELECT event_id FROM account_saved WHERE user_id=? ORDER BY saved_at DESC', (user['id'],))])
            access = app.extensions.get('google_owner_access')
            if access is not None:
                result.update(access(user))
        return result

    def mutation_user(db):
        user = session(db)
        if user is None:
            return None, fail('Sign in with Google to continue.', 401)
        if not hmac.compare_digest(user['csrf'].encode(), request.headers.get('X-CSRF-Token', '').encode()):
            return None, fail('Reload your account and try again.', 403)
        if not store.limit(db, 'write', user['id'], 120, 60):
            return None, fail('Too many changes. Try again in a minute.', 429)
        return user, None

    @bp.before_request
    def guard():
        if request.path != '/api/account/session' and not configured():
            return fail('Account sign-in is not available on this site yet.', 503)
        if request.method not in ('GET', 'HEAD', 'OPTIONS'):
            if request.headers.get('Origin') != app.config['ACCOUNT_ORIGIN'] or not request.is_json:
                return fail('Use this website to make account changes.', 403)
            if request.content_length is None or request.content_length > 4096:
                return fail('Account request is too large.', 413)

    @bp.after_request
    def headers(response):
        response.headers['Cache-Control'] = 'no-store'
        response.headers['Vary'] = 'Cookie'
        response.headers['Referrer-Policy'] = 'no-referrer'
        response.headers['X-Frame-Options'] = 'DENY'
        response.headers['X-Content-Type-Options'] = 'nosniff'
        return response

    @bp.errorhandler(sqlite3.Error)
    @bp.errorhandler(OSError)
    @bp.errorhandler(ValueError)
    def unavailable(error):
        app.logger.warning('Account request unavailable: %s', type(error).__name__)
        return fail('Accounts are temporarily unavailable. Please try again.', 503)

    @bp.get('/session')
    def get_session():
        if not configured():
            return jsonify(snapshot())
        with store.connect() as db:
            return jsonify(snapshot(db, session(db)))

    @bp.post('/google/start')
    def start():
        if body() != {}:
            return fail('Invalid sign-in request.')
        with store.connect() as db:
            if (not store.limit(db, 'oauth', request.remote_addr or 'unknown', 15, 900)
                    or not store.limit(db, 'oauth-global', 'all', 300, 900)):
                return fail('Too many sign-in attempts. Try again later.', 429)
            state, browser, nonce, verifier = (secrets.token_urlsafe(32) for _ in range(4))
            previous = request.cookies.get(FLOW_COOKIE, '')
            if TOKEN.fullmatch(previous):
                db.execute('DELETE FROM account_flows WHERE browser=?', (store.digest(previous),))
            db.execute('INSERT INTO account_flows VALUES (?,?,?,?,?)',
                       (store.digest(state), store.digest(browser), nonce, verifier, int(time.time()) + 600))
        query = urlencode({'client_id': app.config['GOOGLE_CLIENT_ID'],
                           'redirect_uri': app.config['ACCOUNT_ORIGIN'] + CALLBACK,
                           'response_type': 'code', 'scope': 'openid email profile',
                           'state': state, 'nonce': nonce, 'prompt': 'select_account',
                           'code_challenge': base64.urlsafe_b64encode(hashlib.sha256(verifier.encode()).digest()).decode().rstrip('='),
                           'code_challenge_method': 'S256'})
        response = jsonify(authorization_url='https://accounts.google.com/o/oauth2/v2/auth?' + query)
        response.set_cookie(FLOW_COOKIE, browser, max_age=600, httponly=True,
                            secure=app.config['ACCOUNT_ORIGIN'].startswith('https:'), samesite='Lax', path='/api/account/google')
        return response

    @bp.get('/google/callback')
    def callback():
        def result(error=None):
            response = redirect(app.config['ACCOUNT_ORIGIN'] + '/?view=account' + ('&auth_error=' + error if error else ''), 303)
            response.delete_cookie(FLOW_COOKIE, path='/api/account/google', httponly=True,
                                   secure=app.config['ACCOUNT_ORIGIN'].startswith('https:'), samesite='Lax')
            return response
        state, browser = request.args.get('state', ''), request.cookies.get(FLOW_COOKIE, '')
        if (not TOKEN.fullmatch(state) or not TOKEN.fullmatch(browser)
                or any(len(request.args.getlist(key)) != 1 for key in request.args)):
            return result('invalid')
        with store.connect() as db:
            flow = db.execute('SELECT * FROM account_flows WHERE state=? AND browser=? AND expires>?',
                              (store.digest(state), store.digest(browser), int(time.time()))).fetchone()
            if flow is None:
                return result('expired')
            db.execute('DELETE FROM account_flows WHERE state=?', (flow['state'],))
        # Consume before any external request, including cancellation and provider failure.
        if request.args.get('error'):
            return result('cancelled')
        code = request.args.get('code', '')
        if not code or len(code) > 4096:
            return result('invalid')
        try:
            claims = google_identity(app.config, code, flow['verifier'], flow['nonce'])
            sub, email, name = claims.get('sub'), claims.get('email'), claims.get('name', '')
            if (not isinstance(sub, str) or not re.fullmatch(r'[A-Za-z0-9_-]{1,255}', sub)
                    or claims.get('email_verified') is not True or not isinstance(email, str)
                    or len(email) > 254 or not re.fullmatch(r'[^\s@<>\x00-\x1f]+@[^\s@<>\x00-\x1f]+\.[^\s@<>\x00-\x1f]+', email)
                    or not isinstance(name, str) or len(name) > 200
                    or any(ord(c) < 32 for c in name)):
                raise ValueError('Invalid identity fields.')
        except Exception:
            # The provider's exceptions can contain codes/tokens; never log them.
            return result('unavailable')
        with store.connect() as db:
            now = int(time.time())
            user = db.execute('SELECT * FROM account_users WHERE google_sub=?', (sub,)).fetchone()
            if user is None:
                if db.execute('SELECT count(*) FROM account_users').fetchone()[0] >= 10000:
                    return result('capacity')
                uid = secrets.token_hex(16)
                from .account_profile import random_username
                db.execute('INSERT INTO account_users(id,google_sub,email,name,created_at,last_login,mail_generation,username,username_setup_pending) VALUES (?,?,?,?,?,?,?,?,1)',
                           (uid, sub, email, name, now, now, secrets.token_urlsafe(24), random_username()))
            else:
                uid = user['id']
                if user['email'] != email:
                    db.execute('UPDATE account_users SET email_confirmed=0,weekly_digest=0,consent_at=NULL,mail_generation=? WHERE id=?',
                               (secrets.token_urlsafe(24), uid))
                    db.execute('DELETE FROM account_outbox WHERE user_id=?', (uid,))
                    db.execute('DELETE FROM account_sessions WHERE user_id=?', (uid,))
                db.execute('UPDATE account_users SET email=?,name=?,last_login=? WHERE id=?', (email, name, now, uid))
            old = request.cookies.get(COOKIE, '')
            db.execute('DELETE FROM account_sessions WHERE token=?', (store.digest(old),))
            # Keep at most ten active devices per account.
            db.execute('DELETE FROM account_sessions WHERE user_id=? AND token NOT IN (SELECT token FROM account_sessions WHERE user_id=? ORDER BY created_at DESC LIMIT 9)', (uid, uid))
            token, csrf = secrets.token_urlsafe(32), secrets.token_urlsafe(32)
            db.execute('INSERT INTO account_sessions VALUES (?,?,?,?,?)', (store.digest(token), uid, csrf, now, now + 7 * 86400))
        response = result()
        response.set_cookie(COOKIE, token, max_age=7 * 86400, httponly=True,
                            secure=app.config['ACCOUNT_ORIGIN'].startswith('https:'), samesite='Strict', path='/api/account')
        return response

    @bp.post('/sign-out')
    def sign_out():
        if body() != {}:
            return fail('Invalid sign-out request.')
        with store.connect() as db:
            user, failure = mutation_user(db)
            if failure is not None:
                return failure
            db.execute('DELETE FROM account_sessions WHERE token=?', (store.digest(request.cookies[COOKIE]),))
        response = jsonify(authenticated=False)
        response.delete_cookie(COOKIE, path='/api/account', httponly=True, secure=app.config['ACCOUNT_ORIGIN'].startswith('https:'), samesite='Strict')
        return response

    @bp.post('/owner-session')
    def owner_session():
        if body() != {}:
            return fail('Invalid owner access request.')
        if request.headers.get('Sec-Fetch-Site') not in (None, 'same-origin', 'none'):
            return fail('Use this website to open owner access.', 403)
        with store.connect() as db:
            user, failure = mutation_user(db)
            if failure is not None:
                return failure
            identity = dict(user)
        # Release the public account write transaction before entering owner storage.
        bridge = app.extensions.get('google_owner_session')
        if bridge is None:
            return fail('Owner access has not been granted to this account.', 403)
        return bridge(identity)

    @bp.get('/saved')
    def saved():
        with store.connect() as db:
            user = session(db)
            if user is None:
                return fail('Sign in with Google to see saved events.', 401)
            ids = [row[0] for row in db.execute('SELECT event_id FROM account_saved WHERE user_id=? ORDER BY saved_at DESC', (user['id'],))]
        public = {event['id']: event for event in app.extensions['account_public_events']()}
        return jsonify(events=[public[eid] for eid in ids if eid in public], unavailable_count=sum(eid not in public for eid in ids))

    @bp.route('/saved/<event_id>', methods=['PUT', 'DELETE'])
    def save_event(event_id):
        if not re.fullmatch(r'[A-Za-z0-9_-]{1,100}', event_id) or body() != {}:
            return fail('Invalid saved event.')
        if request.method == 'PUT' and event_id not in {event['id'] for event in app.extensions['account_public_events']()}:
            return fail('This event is no longer available.', 404)
        with store.connect() as db:
            user, failure = mutation_user(db)
            if failure is not None:
                return failure
            if request.method == 'PUT':
                if db.execute('SELECT count(*) FROM account_saved WHERE user_id=?', (user['id'],)).fetchone()[0] >= 500:
                    return fail('Your saved list is full. Remove an event first.', 409)
                db.execute('INSERT OR IGNORE INTO account_saved VALUES (?,?,?)', (user['id'], event_id, int(time.time())))
            else:
                db.execute('DELETE FROM account_saved WHERE user_id=? AND event_id=?', (user['id'], event_id))
            return jsonify(snapshot(db, user))

    @bp.patch('/profile')
    def profile():
        payload = body()
        if payload is None or set(payload) != {'username'}:
            return fail('Provide only your username.')
        with store.connect() as db:
            user, failure = mutation_user(db)
            if failure is not None:
                return failure
            from .account_profile import username
            try:
                value = username(payload['username'])
            except ValueError as error:
                return fail(str(error))
            db.execute('UPDATE account_users SET username=?,username_setup_pending=0 WHERE id=?', (value, user['id']))
            return jsonify(snapshot(db, dict(user) | {'username': value, 'username_setup_pending': 0}))

    @bp.patch('/preferences')
    def preferences():
        payload = body()
        if payload is None or set(payload) != {'weekly_digest', 'include_learning'} or any(type(value) is not bool for value in payload.values()):
            return fail('Choose valid notification preferences.')
        with store.connect() as db:
            user, failure = mutation_user(db)
            if failure is not None:
                return failure
            from .account_mail import set_preferences
            set_preferences(store, db, user, payload)
            user = dict(user) | dict(db.execute('SELECT * FROM account_users WHERE id=?', (user['id'],)).fetchone())
            return jsonify(snapshot(db, user))

    @bp.delete('')
    def delete_account():
        if body() != {'confirm': True} or type(body()['confirm']) is not bool:
            return fail('Confirm account deletion.')
        with store.connect() as db:
            user, failure = mutation_user(db)
            if failure is not None:
                return failure
            if user['signed_in_at'] < int(time.time()) - 900:
                return fail('Sign in with Google again before deleting your account.', 409)
            db.execute('DELETE FROM account_users WHERE id=?', (user['id'],))
        response = jsonify(deleted=True)
        response.delete_cookie(COOKIE, path='/api/account', httponly=True, secure=app.config['ACCOUNT_ORIGIN'].startswith('https:'), samesite='Strict')
        return response

    from .account_mail import register_mail_routes
    register_mail_routes(bp, store, body, fail)
    app.register_blueprint(bp)
