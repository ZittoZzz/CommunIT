"""Single-owner access and bounded first-party analytics, isolated from listings."""
from __future__ import annotations

from contextlib import contextmanager
from datetime import datetime, timedelta
import hashlib
import hmac
import json
import os
from pathlib import Path
import re
import secrets
import sqlite3
import time
from uuid import UUID
from zoneinfo import ZoneInfo

from flask import Blueprint, jsonify, request
from werkzeug.security import check_password_hash
from .public_origin import public_origin

ROOT = Path(__file__).resolve().parent.parent
MANILA = ZoneInfo('Asia/Manila')
COOKIE = 'communit_owner'
EVENTS = frozenset(('page_view', 'event_open', 'registration_click', 'course_click',
                    'calendar_select', 'courses_view', 'sources_view', 'submission_open'))
ENTITY_EVENTS = frozenset(('event_open', 'registration_click', 'course_click'))
SCHEMA = """
CREATE TABLE IF NOT EXISTS owner_sessions (token TEXT PRIMARY KEY, csrf TEXT NOT NULL,
  expires INTEGER NOT NULL, generation TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS owner_google_sessions (token TEXT PRIMARY KEY REFERENCES owner_sessions(token) ON DELETE CASCADE,
  account_token TEXT NOT NULL, grant_generation TEXT NOT NULL, account_generation TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS owner_limits (key TEXT PRIMARY KEY, count INTEGER NOT NULL, expires INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS analytics_events (id TEXT PRIMARY KEY, created INTEGER NOT NULL,
  day TEXT NOT NULL, event TEXT NOT NULL, visitor TEXT NOT NULL, visit TEXT NOT NULL,
  entity TEXT NOT NULL, referrer TEXT NOT NULL, device TEXT NOT NULL, page TEXT NOT NULL);
CREATE INDEX IF NOT EXISTS analytics_day ON analytics_events(day);
"""


def read_owner(path):
    try:
        path = Path(path)
        if path.stat().st_mode & 0o077:
            return None
        data = json.loads(path.read_text())
        if (not isinstance(data, dict) or not re.fullmatch(r'[A-Za-z0-9_.-]{3,64}', data.get('username', ''))
                or not str(data.get('password_hash', '')).startswith('scrypt:')
                or not re.fullmatch(r'[a-f0-9]{64}', data.get('secret', ''))):
            return None
        return data
    except (OSError, ValueError, TypeError):
        return None


def digest(secret, value):
    return hmac.new(secret.encode(), value.encode(), hashlib.sha256).hexdigest()


def safe_storage(path, protected):
    path = Path(path).resolve()
    for candidate in protected:
        if not candidate:
            continue
        other = Path(candidate).resolve()
        if path == other or (path.exists() and other.exists() and path.samefile(other)):
            raise ValueError('Owner analytics must use a separate database.')
    # Never initialize an event snapshot, even if its name is unfamiliar.
    if path.exists():
        db = sqlite3.connect(f'{path.as_uri()}?mode=ro', uri=True)
        try:
            tables = {row[0] for row in db.execute("SELECT name FROM sqlite_master WHERE type='table'")}
        finally:
            db.close()
        if tables - {'owner_sessions', 'owner_google_sessions', 'owner_limits', 'analytics_events'}:
            raise ValueError('Owner analytics storage contains unrelated tables.')
    return path


def register_owner(app):
    bp = Blueprint('owner', __name__)
    app.config.setdefault('OWNER_CONFIG', os.environ.get('COMMUNIT_OWNER_CONFIG', str(ROOT / 'data/owner/config.json')))
    app.config.setdefault('OWNER_GOOGLE_CONFIG', os.environ.get('COMMUNIT_OWNER_GOOGLE_CONFIG', str(ROOT / 'data/owner/google-owner.json')))
    app.config.setdefault('ANALYTICS_DATABASE', os.environ.get('COMMUNIT_ANALYTICS_DATABASE', str(ROOT / 'data/owner/analytics.sqlite3')))
    app.config.setdefault('ANALYTICS_ENABLED', os.environ.get('COMMUNIT_ANALYTICS_ENABLED') == '1')
    app.config.setdefault('ANALYTICS_ALLOW_LOCAL', os.environ.get('COMMUNIT_ANALYTICS_ALLOW_LOCAL') == '1')
    app.config.setdefault('OWNER_ORIGIN', os.environ.get('COMMUNIT_PUBLIC_ORIGIN', ''))
    app.config['OWNER_ORIGIN'] = public_origin(app.config['OWNER_ORIGIN'])
    app.config.setdefault('SUBMISSIONS_DATABASE', os.environ.get('COMMUNIT_SUBMISSIONS_DATABASE', str(ROOT / 'data/owner/event-submissions.sqlite3')))
    last_cleanup = [0.0]

    def owner():
        return read_owner(app.config['OWNER_CONFIG'])

    @contextmanager
    def storage():
        path = safe_storage(app.config['ANALYTICS_DATABASE'], [
            app.config.get('DATABASE'), app.config.get('LEARNING_REVIEW_DATABASE'),
            app.config.get('SUBMISSIONS_DATABASE'),
            app.config.get('ACCOUNTS_DATABASE'), app.config['OWNER_GOOGLE_CONFIG'],
            app.config['OWNER_CONFIG'], ROOT / 'data/ctfinder.sqlite3',
            ROOT / 'data/search-motion/local-preview.sqlite3'])
        path.parent.mkdir(parents=True, exist_ok=True, mode=0o700)
        fd = os.open(path, os.O_CREAT | os.O_WRONLY, 0o600)
        os.close(fd)
        os.chmod(path, 0o600)
        db = sqlite3.connect(path, timeout=3)
        db.row_factory = sqlite3.Row
        db.execute('PRAGMA foreign_keys=ON')
        try:
            db.executescript(SCHEMA)
            now = int(time.time())
            if now - last_cleanup[0] > 3600:
                cutoff = (datetime.now(MANILA).date() - timedelta(days=89)).isoformat()
                db.execute('DELETE FROM analytics_events WHERE day < ?', (cutoff,))
                db.execute('DELETE FROM owner_sessions WHERE expires <= ?', (now,))
                db.execute('DELETE FROM owner_limits WHERE expires <= ?', (now,))
                db.commit()
                last_cleanup[0] = now
            yield db
            db.commit()
        finally:
            db.close()

    def session(db, config):
        token = request.cookies.get(COOKIE, '')
        if not re.fullmatch(r'[A-Za-z0-9_-]{40,100}', token):
            return None
        row = db.execute('SELECT * FROM owner_sessions WHERE token=? AND expires>?',
                         (digest(config['secret'], token), int(time.time()))).fetchone()
        if row is None:
            return None
        generation = digest(config['secret'], config['username'] + config['password_hash'])
        if row['generation'].startswith('google:'):
            # The distinct generation prefix prevents a missing/corrupt link from
            # ever being interpreted as a password-authenticated owner session.
            if not hmac.compare_digest(row['generation'], 'google:' + generation):
                return None
            from .owner_google import configured_grant, secret_generation, bound_account
            grant = configured_grant(app)
            link = db.execute('SELECT * FROM owner_google_sessions WHERE token=?', (row['token'],)).fetchone()
            if (not grant or link is None
                    or not hmac.compare_digest(link['grant_generation'], grant['generation'])
                    or not hmac.compare_digest(link['account_generation'], secret_generation(app, config['secret']))
                    or bound_account(app, link['account_token'], grant) is None):
                return None
            return row
        return row if hmac.compare_digest(row['generation'], generation) else None

    def google_owner_access(user):
        from .owner_google import configured_grant, matches
        allowed = bool(owner() and matches(configured_grant(app), user))
        age = int(time.time()) - user['signed_in_at']
        return {'owner_access': allowed, 'owner_reauth_required': allowed and not 0 <= age <= 900}

    def google_owner_session(user):
        from .owner_google import configured_grant, matches, secret_generation, bound_account
        config, grant = owner(), configured_grant(app)
        if not config or not matches(grant, user):
            return jsonify(message='Owner access has not been granted to this account.'), 403
        if not 0 <= int(time.time()) - user['signed_in_at'] <= 900:
            return jsonify(message='Sign in with Google again before opening owner access.'), 409
        with storage() as db:
            # Recheck the public session after its transaction closed; never create
            # an owner session for a concurrently signed-out or deleted account.
            current = bound_account(app, user['account_token'], grant)
            if current is None:
                return jsonify(message='Sign in with Google again before opening owner access.'), 401
            old = request.cookies.get(COOKIE, '')
            db.execute('DELETE FROM owner_sessions WHERE token=?', (digest(config['secret'], old),))
            # At most one owner elevation per public session, even if a client
            # deliberately drops its owner cookie between requests.
            db.execute('DELETE FROM owner_sessions WHERE token IN '
                       '(SELECT token FROM owner_google_sessions WHERE account_token=?)', (user['account_token'],))
            token, csrf = secrets.token_urlsafe(32), secrets.token_urlsafe(32)
            hashed = digest(config['secret'], token)
            now = int(time.time())
            expires = min(now + 28800, current['account_expires'])
            db.execute('INSERT INTO owner_sessions VALUES (?,?,?,?)',
                       (hashed, csrf, expires, 'google:' + digest(config['secret'], config['username'] + config['password_hash'])))
            db.execute('INSERT INTO owner_google_sessions VALUES (?,?,?,?)',
                       (hashed, user['account_token'], grant['generation'], secret_generation(app, config['secret'])))
            response = jsonify(redirect_url='/?owner=analytics')
            response.set_cookie(COOKIE, token, max_age=expires - now, httponly=True, secure=secure(), samesite='Strict', path='/api')
            return response

    app.extensions['google_owner_access'] = google_owner_access
    app.extensions['google_owner_session'] = google_owner_session

    def session_json(config, row=None):
        result = {'configured': bool(config), 'authenticated': row is not None}
        if row is not None:
            result.update(username=config['username'], csrf_token=row['csrf'])
        return result

    def secure():
        return request.is_secure or app.config['OWNER_ORIGIN'].startswith('https://')

    def same_origin():
        expected = app.config['OWNER_ORIGIN'] or request.host_url.rstrip('/')
        supplied = request.headers.get('Origin')
        return (supplied == expected and request.headers.get('Sec-Fetch-Site') not in ('cross-site', 'same-site'))

    def limit(db, config, kind, maximum, seconds, identity=None):
        # Do not trust forwarded IP headers. Behind a proxy this is a shared limit.
        key = digest(config['secret'], kind + ':' + (identity or request.remote_addr or 'unknown'))
        now = int(time.time())
        row = db.execute('''INSERT INTO owner_limits(key,count,expires) VALUES (?,1,?)
            ON CONFLICT(key) DO UPDATE SET count=CASE WHEN expires<=? THEN 1 ELSE count+1 END,
            expires=CASE WHEN expires<=? THEN excluded.expires ELSE expires END RETURNING count''',
                         (key, now + seconds, now, now)).fetchone()
        db.commit()
        return row['count'] <= maximum

    def tracking_allowed(config):
        local = request.host.split(':')[0] in ('localhost', '127.0.0.1', '[', '::1')
        return bool(config and app.config['ANALYTICS_ENABLED'] and (not local or app.config['ANALYTICS_ALLOW_LOCAL']))

    @bp.before_request
    def check_request():
        request.max_content_length = 4096
        if request.method == 'POST' and (not same_origin() or not request.is_json):
            return jsonify(message='This request must come from CommunIT.'), 403

    @bp.after_request
    def private_headers(response):
        response.headers['Cache-Control'] = 'no-store'
        response.headers['Vary'] = 'Cookie'
        response.headers['X-Frame-Options'] = 'DENY'
        return response

    @bp.errorhandler(sqlite3.Error)
    @bp.errorhandler(OSError)
    @bp.errorhandler(ValueError)
    def unavailable(error):
        app.logger.warning('Owner analytics storage/configuration unavailable: %s', type(error).__name__)
        return jsonify(message='Owner access is temporarily unavailable. Please try again.'), 503

    @bp.get('/api/owner/session')
    def get_session():
        config = owner()
        if not config:
            return jsonify(session_json(None))
        with storage() as db:
            return jsonify(session_json(config, session(db, config)))

    @bp.post('/api/owner/sign-in')
    def sign_in():
        config = owner()
        if not config:
            return jsonify(message='Owner sign-in has not been configured.'), 503
        body = request.get_json(silent=True)
        if (not isinstance(body, dict) or set(body) != {'username', 'password'}
                or not isinstance(body['username'], str) or not isinstance(body['password'], str)
                or len(body['username']) > 64 or len(body['password']) > 1024):
            return jsonify(message='Enter your username and password.'), 400
        with storage() as db:
            if not limit(db, config, 'login', 10, 900) or not limit(db, config, 'login-global', 60, 900, 'owner'):
                response = jsonify(message='Too many sign-in attempts. Try again in 15 minutes.')
                response.headers['Retry-After'] = '900'
                return response, 429
            password_ok = check_password_hash(config['password_hash'], body['password'])
            if not password_ok or not hmac.compare_digest(config['username'].encode(), body['username'].encode()):
                return jsonify(message='The username or password is incorrect.'), 401
            old = request.cookies.get(COOKIE, '')
            db.execute('DELETE FROM owner_sessions WHERE token=?', (digest(config['secret'], old),))
            token, csrf = secrets.token_urlsafe(32), secrets.token_urlsafe(32)
            db.execute('INSERT INTO owner_sessions VALUES (?,?,?,?)',
                       (digest(config['secret'], token), csrf, int(time.time()) + 28800,
                        digest(config['secret'], config['username'] + config['password_hash'])))
            response = jsonify(session_json(config, {'csrf': csrf}))
            response.set_cookie(COOKIE, token, max_age=28800, httponly=True, secure=secure(), samesite='Strict', path='/api')
            return response

    @bp.post('/api/owner/sign-out')
    def sign_out():
        config = owner()
        if not config:
            return jsonify(message='Sign in to continue.'), 401
        with storage() as db:
            row = session(db, config)
            if row is None:
                return jsonify(message='Sign in to continue.'), 401
            if not hmac.compare_digest(row['csrf'].encode(), request.headers.get('X-CSRF-Token', '').encode()):
                return jsonify(message='Reload the page and try again.'), 403
            db.execute('DELETE FROM owner_sessions WHERE token=?', (row['token'],))
            response = jsonify(session_json(config))
            response.delete_cookie(COOKIE, path='/api', secure=secure(), httponly=True, samesite='Strict')
            return response

    @bp.get('/api/analytics/config')
    def analytics_config():
        config = owner()
        if not tracking_allowed(config):
            return jsonify(enabled=False)
        with storage() as db:
            return jsonify(enabled=session(db, config) is None)

    @bp.post('/api/analytics/events')
    def track():
        config = owner()
        if not tracking_allowed(config) or request.headers.get('DNT') == '1' or request.headers.get('Sec-GPC') == '1':
            return '', 204
        body = request.get_json(silent=True)
        if not valid_event(body):
            return jsonify(message='Invalid analytics event.'), 400
        with storage() as db:
            if session(db, config) is not None:
                return '', 204
            if not limit(db, config, 'ingest', 600, 60):
                return jsonify(message='Too many requests.'), 429
            now = int(time.time())
            db.execute('INSERT OR IGNORE INTO analytics_events VALUES (?,?,?,?,?,?,?,?,?,?)', (
                body['event_id'], now, datetime.fromtimestamp(now, MANILA).date().isoformat(), body['event'],
                digest(config['secret'], 'visitor:' + body['visitor_id']),
                digest(config['secret'], 'visit:' + body['session_id']), body.get('entity_id', ''),
                body.get('referrer', '') or 'Direct / unknown', body.get('device', 'unknown'), body.get('page', 'home')))
        return '', 204

    @bp.get('/api/owner/analytics')
    def analytics():
        config = owner()
        if not config:
            return jsonify(message='Sign in to continue.'), 401
        with storage() as db:
            if session(db, config) is None:
                return jsonify(message='Your session has ended. Sign in again.'), 401
            try:
                days = int(request.args.get('days', '7'))
            except ValueError:
                days = 0
            if days not in (7, 30, 90):
                return jsonify(message='Choose 7, 30 or 90 days.'), 400
            return jsonify(analytics_summary(db, days, tracking_allowed(config)))

    @bp.get('/api/owner/users/count')
    def user_count():
        config = owner()
        if not config or not re.fullmatch(r'[A-Za-z0-9_-]{40,100}', request.cookies.get(COOKIE, '')):
            return jsonify(message='Sign in to continue.'), 401
        with storage() as db:
            if session(db, config) is None:
                return jsonify(message='Your session has ended. Sign in again.'), 401
        # Release owner storage before a read-only aggregate of registered users.
        return jsonify(registered_users=registered_user_count(app))

    # Reuse the same session and CSRF verification for the private review queue.
    # The separate blueprint keeps its stricter origin/body rules scoped to intake.
    from .submission_routes import register_submissions
    register_submissions(app, owner=owner, owner_storage=storage, session=session)
    app.register_blueprint(bp)


def registered_user_count(app):
    """Current account rows only; no sessions, identities, cleanup or migration."""
    from .owner_google import private_path
    store = app.extensions.get('accounts')
    if store is None:
        raise ValueError('Account storage is unavailable.')
    path = private_path(store.path())
    if not path.exists():
        return 0
    db = sqlite3.connect(f'{path.as_uri()}?mode=ro', uri=True, timeout=3)
    try:
        db.execute('PRAGMA query_only=ON')
        return db.execute('SELECT count(*) FROM account_users').fetchone()[0]
    finally:
        db.close()


def valid_event(body):
    if not isinstance(body, dict) or set(body) - {'event_id', 'event', 'visitor_id', 'session_id', 'entity_id', 'referrer', 'device', 'page'}:
        return False
    if not isinstance(body.get('event'), str) or body.get('event') not in EVENTS:
        return False
    for key in ('event_id', 'visitor_id', 'session_id'):
        try:
            if not isinstance(body.get(key), str) or str(UUID(body[key])) != body[key]:
                return False
        except (ValueError, TypeError, AttributeError):
            return False
    entity = body.get('entity_id', '')
    if not isinstance(entity, str) or (entity and not re.fullmatch(r'[A-Za-z0-9_-]{1,80}', entity)):
        return False
    if body['event'] in ENTITY_EVENTS and not entity:
        return False
    if body['event'] not in ENTITY_EVENTS and entity:
        return False
    referrer = body.get('referrer', '')
    if not isinstance(referrer, str) or len(referrer) > 253 or (referrer and not re.fullmatch(r'[a-z0-9](?:[a-z0-9.-]*[a-z0-9])?', referrer)):
        return False
    return body.get('device', 'unknown') in ('desktop', 'mobile', 'tablet', 'unknown') and body.get('page', 'home') in ('home', 'event', 'sources')


def analytics_summary(db, days, enabled):
    today = datetime.now(MANILA).date()
    start = (today - timedelta(days=days - 1)).isoformat()
    rows = db.execute('SELECT * FROM analytics_events WHERE day>=? ORDER BY created,id', (start,)).fetchall()
    daily = { (today - timedelta(days=i)).isoformat(): {'visitors': set(), 'visits': set(), 'pageviews': 0} for i in reversed(range(days)) }
    visitors, visits = set(), set()
    events, courses, actions, referrers, devices = {}, {}, {}, {}, {}
    for row in rows:
        visitors.add(row['visitor'])
        if row['visit'] not in visits:
            referrers[row['referrer']] = referrers.get(row['referrer'], 0) + 1
            devices[row['device']] = devices.get(row['device'], 0) + 1
        visits.add(row['visit'])
        group = daily.get(row['day'])
        if group is not None:
            group['visitors'].add(row['visitor'])
            group['visits'].add(row['visit'])
            group['pageviews'] += row['event'] == 'page_view'
        name = row['event']
        actions[name] = actions.get(name, 0) + 1
        if name in ('event_open', 'registration_click'):
            target = events.setdefault(row['entity'], {'id': row['entity'], 'opens': 0, 'clicks': 0})
            target['opens' if name == 'event_open' else 'clicks'] += 1
        if name == 'course_click':
            target = courses.setdefault(row['entity'], {'id': row['entity'], 'clicks': 0})
            target['clicks'] += 1
    return {'days': days, 'timezone': 'Asia/Manila', 'tracking_enabled': enabled,
            'totals': {'visitors': len(visitors), 'visits': len(visits), 'pageviews': actions.get('page_view', 0),
                       'event_opens': actions.get('event_open', 0), 'registration_clicks': actions.get('registration_click', 0),
                       'course_clicks': actions.get('course_click', 0)},
            'daily': [{'date': date, 'visitors': len(row['visitors']), 'visits': len(row['visits']), 'pageviews': row['pageviews']} for date, row in daily.items()],
            'events': sorted(events.values(), key=lambda row: (-row['opens'], row['id']))[:20],
            'courses': sorted(courses.values(), key=lambda row: (-row['clicks'], row['id']))[:20],
            'referrers': [{'name': key, 'visits': val} for key, val in sorted(referrers.items(), key=lambda row: -row[1])[:20]],
            'devices': [{'name': key, 'visits': val} for key, val in sorted(devices.items(), key=lambda row: -row[1])],
            'actions': [{'name': key, 'count': val} for key, val in sorted(actions.items())]}
