"""Private intake and confirmed owner publication. Never retrieve submitted URLs."""
from __future__ import annotations

import hmac
import json
import re
import sqlite3
from datetime import date, datetime, time
from pathlib import Path

from flask import Blueprint, jsonify, request
from werkzeug.exceptions import RequestEntityTooLarge

from . import event_submissions as submissions
from . import contact_messages as messages
from . import submission_security as security
from .submission_notifications import configured as notifications_configured, deliver
from .submission_publications import event_urls
from .domain import MANILA, instant, manila_day

ROOT = Path(__file__).resolve().parent.parent


def register_submissions(app, *, owner, owner_storage, session):
    security.configure(app)
    bp = Blueprint('event_submissions', __name__)

    def storage():
        return submissions.storage(app.config['SUBMISSIONS_DATABASE'], [
            app.config.get('DATABASE'), app.config.get('LEARNING_REVIEW_DATABASE'),
            app.config['OWNER_CONFIG'], app.config['ANALYTICS_DATABASE'],
            app.config.get('ACCOUNTS_DATABASE'),
            ROOT / 'data/ctfinder.sqlite3', ROOT / 'data/search-motion/local-preview.sqlite3',
        ])

    def available():
        # Never infer an allowed origin from attacker-controlled Host/forwarded headers.
        return bool(app.config.get('OWNER_ORIGIN') and owner())

    @bp.before_request
    def guard():
        request.max_content_length = 24576 if 'contact-messages' in request.path else 8192
        site = request.headers.get('Sec-Fetch-Site')
        origin = request.headers.get('Origin')
        expected = app.config.get('OWNER_ORIGIN')
        if site not in (None, 'same-origin', 'none'):
            return jsonify(message='This request must come from CommunIT.'), 403
        if origin and origin != expected:
            return jsonify(message='This request must come from CommunIT.'), 403
        if request.method == 'POST':
            if not expected or origin != expected or request.mimetype != 'application/json' or request.headers.get('Content-Encoding'):
                return jsonify(message='This request must come from CommunIT.'), 403

    @bp.after_request
    def headers(response):
        response.headers['Cache-Control'] = 'no-store'
        response.headers['Vary'] = 'Cookie, Origin'
        response.headers['X-Frame-Options'] = 'DENY'
        response.headers['X-Content-Type-Options'] = 'nosniff'
        response.headers['Referrer-Policy'] = 'no-referrer'
        return response

    @bp.errorhandler(RequestEntityTooLarge)
    def too_large(error):
        return jsonify(message='The submission is too large. Shorten the details and try again.'), 413

    @bp.errorhandler(sqlite3.Error)
    @bp.errorhandler(OSError)
    @bp.errorhandler(ValueError)
    @bp.errorhandler(submissions.SubmissionStorageError)
    def unavailable(error):
        app.logger.warning('Event submissions unavailable: %s', type(error).__name__)
        return jsonify(message='Event submissions are temporarily unavailable. Please try again.'), 503

    def body():
        # Reject duplicate keys instead of silently letting the last one win.
        def unique(pairs):
            result = {}
            for key, value in pairs:
                if key in result:
                    raise ValueError('Duplicate key')
                result[key] = value
            return result
        try:
            raw = request.get_data()
            # Werkzeug bounds a terminated stream without Content-Length but can
            # return exactly the cap; never parse that potentially truncated body.
            if len(raw) >= request.max_content_length:
                raise RequestEntityTooLarge()
            return json.loads(raw, object_pairs_hook=unique)
        except (ValueError, UnicodeError, RecursionError):
            return None

    def public_user():
        configured = app.extensions.get('accounts_configured')
        if not configured or not configured():
            return None
        with app.extensions['accounts'].connect() as db:
            row = app.extensions['account_session'](db)
            return dict(row) if row else None

    def captcha_settings(user):
        return {'captcha_required': True, 'captcha_provider': 'recaptcha-enterprise',
                'captcha_site_key': app.config['RECAPTCHA_SITE_KEY'],
                'csrf_token': user['csrf'] if user else None}

    def check_captcha(payload, user):
        if not security.captcha_configured(app.config):
            return jsonify(message='Submissions are temporarily unavailable.', code='captcha_unconfigured', **captcha_settings(user)), 503
        token = payload.get('captcha_token')
        if not isinstance(token, str) or not 1 <= len(token) <= 4096 or not token.strip() or submissions._has_controls(token):
            return jsonify(message='Complete the CAPTCHA to submit. Your details are still here.', field='captcha', code='captcha_required', **captcha_settings(user)), 400
        with storage() as db:
            fresh = submissions.claim_token(db, token)
        if not fresh:
            return jsonify(message='Complete a new CAPTCHA and try again.', field='captcha', code='captcha_required', **captcha_settings(user)), 400
        result = security.verify_captcha(token, app.config)
        if result == 'unavailable':
            return jsonify(message='CAPTCHA verification is temporarily unavailable. Your details are still here; please try again.', code='captcha_unavailable'), 503
        if result != 'verified':
            return jsonify(message='Complete a new CAPTCHA and try again.', field='captcha', code='captcha_required', **captcha_settings(user)), 400
        return None

    @bp.get('/api/account/event-submissions/config')
    @bp.get('/api/event-submissions/config')
    @bp.get('/api/account/contact-messages/config')
    @bp.get('/api/contact-messages/config')
    def configuration():
        if not available():
            return jsonify(enabled=False)
        with storage():
            pass
        user = public_user()
        return jsonify(enabled=security.captcha_configured(app.config), **captcha_settings(user))

    @bp.post('/api/account/event-submissions')
    @bp.post('/api/event-submissions')
    def submit():
        if not available():
            return jsonify(message='Event submissions are temporarily unavailable.'), 503
        config = owner()
        user = public_user()
        if user and not hmac.compare_digest(user['csrf'].encode(), request.headers.get('X-CSRF-Token', '').encode()):
            return jsonify(message='Refresh the form and try again. Your details are still here.', code='csrf_expired'), 403
        payload = body()
        if not isinstance(payload, dict):
            return jsonify(message='Provide the event details as a JSON object.', field='form'), 400
        address = security.client_address(request, app.config)
        with storage() as db:
            retry = submissions.consume_quota(db, config['secret'], address, user['id'] if user else None)
        if retry:
            response = jsonify(message='Too many submissions, please try again later.')
            response.headers['Retry-After'] = str(retry)
            return response, 429
        failure = check_captcha(payload, user)
        if failure is not None:
            return failure
        # CAPTCHA precedes field processing for every visitor. A bot trap
        # returns the same receipt without a submission or notification.
        if isinstance(payload.get('website'), str) and payload['website']:
            return jsonify(status='pending'), 202
        if set(payload) - {'event_name', 'event_start', 'event_link', 'captcha_token', 'website'} or not isinstance(payload.get('website', ''), str):
            return jsonify(message='Provide only the requested event details.', field='form'), 400
        try:
            data = submissions.validate_submission({key: value for key, value in payload.items()
                                                   if key not in ('captcha_token', 'website')},
                                                  blocked=security.blocked_domains(app.config))
        except submissions.InvalidSubmission as error:
            return jsonify(message=str(error), field=error.field), 400
        urls = set()
        public_events = app.extensions.get('submission_public_events')
        if public_events is None:
            raise submissions.SubmissionStorageError('Public duplicate checks are unavailable.')
        for event in public_events():
            candidates = [event.get(key) for key in ('organizer_event_url', 'registration_url', 'announcement_url')]
            candidates.extend(item.get('url') for item in event.get('announcements', []))
            for url in filter(None, candidates):
                try:
                    urls.add(submissions.normalize_url(url))
                except (ValueError, UnicodeError):
                    continue
        with storage() as db:
            result = submissions.accept(db, config['secret'], address, data, user_id=user['id'] if user else None,
                                        captcha_status='verified', existing_urls=urls,
                                        notify=notifications_configured(app.config), quota_checked=True)
        if result == 'duplicate':
            return jsonify(message='This event is already on the board or in review.', field='event_link'), 409
        if result == 'full':
            return jsonify(message='Event submissions are temporarily unavailable. Please try again later.'), 503
        try:
            deliver(result, storage, app.config)
        except (OSError, ValueError, sqlite3.Error, submissions.SubmissionStorageError):
            # Intake is committed. Notification failures never misreport it.
            app.logger.warning('Submission notification unavailable')
        return jsonify(status='pending'), 202

    @bp.post('/api/account/contact-messages')
    @bp.post('/api/contact-messages')
    def contact_submit():
        if not available():
            return jsonify(message='Messages are temporarily unavailable.'), 503
        config, user = owner(), public_user()
        if user and not hmac.compare_digest(user['csrf'].encode(), request.headers.get('X-CSRF-Token', '').encode()):
            return jsonify(message='Refresh the form and try again. Your details are still here.', code='csrf_expired'), 403
        payload = body()
        if not isinstance(payload, dict):
            return jsonify(message='Provide the message details as a JSON object.', field='form'), 400
        address = security.client_address(request, app.config)
        with storage() as db:
            retry = submissions.consume_quota(db, config['secret'], address, user['id'] if user else None)
        if retry:
            response = jsonify(message='Too many submissions. Please try again later. Your details are still here.')
            response.headers['Retry-After'] = str(retry)
            return response, 429
        failure = check_captcha(payload, user)
        if failure is not None:
            return failure
        if isinstance(payload.get('website'), str) and payload['website']:
            return jsonify(status='received'), 202
        public_events = app.extensions.get('submission_public_events')
        if public_events is None:
            raise submissions.SubmissionStorageError('Public event checks are unavailable.')
        try:
            data = messages.validate(payload, public_events)
        except submissions.InvalidSubmission as error:
            return jsonify(message=str(error), field=error.field), 400
        with storage() as db:
            result = messages.accept(db, config['secret'], address, data, user_id=user['id'] if user else None,
                                     notify=notifications_configured(app.config))
        if result == 'full':
            return jsonify(message='Messages are temporarily unavailable. Your details are still here; please try again later.'), 503
        if result != 'duplicate':
            try:
                deliver(result, storage, app.config, contact=True)
            except (OSError, ValueError, sqlite3.Error, submissions.SubmissionStorageError):
                app.logger.warning('Contact notification unavailable')
        return jsonify(status='received'), 202

    def authenticated(*, mutation=False):
        config = owner()
        if not config:
            return None, (jsonify(message='Sign in to continue.'), 401)
        with owner_storage() as db:
            row = session(db, config)
            if row is None:
                return None, (jsonify(message='Your session has ended. Sign in again.'), 401)
            if mutation and not hmac.compare_digest(row['csrf'].encode(), request.headers.get('X-CSRF-Token', '').encode()):
                return None, (jsonify(message='Reload the page and try again.'), 403)
        return config, None

    @bp.get('/api/owner/submissions')
    def queue():
        config, failure = authenticated()
        if failure is not None:
            return failure
        if set(request.args) - {'status', 'limit', 'before'} or any(len(request.args.getlist(key)) != 1 for key in request.args):
            return jsonify(message='Invalid queue filters.'), 400
        status = request.args.get('status', 'pending')
        raw_limit = request.args.get('limit', '25')
        before = request.args.get('before')
        if status not in ('pending', 'approved', 'rejected') or not re.fullmatch(r'[0-9]{1,3}', raw_limit) or not 1 <= int(raw_limit) <= 100:
            return jsonify(message='Invalid queue filters.'), 400
        try:
            with storage() as db:
                result = submissions.listing(db, status, int(raw_limit), before)
        except submissions.InvalidSubmission:
            return jsonify(message='Invalid queue cursor.'), 400
        return jsonify(result)

    @bp.get('/api/owner/contact-messages')
    def contact_queue():
        _, failure = authenticated()
        if failure is not None:
            return failure
        if set(request.args) - {'status', 'before'} or any(len(request.args.getlist(key)) != 1 for key in request.args):
            return jsonify(message='Invalid inbox filters.'), 400
        status = request.args.get('status', 'unread')
        if status not in ('unread', 'resolved'):
            return jsonify(message='Invalid inbox status.'), 400
        try:
            with storage() as db:
                result = messages.listing(db, status, request.args.get('before'))
        except submissions.InvalidSubmission:
            return jsonify(message='Invalid inbox cursor.'), 400
        return jsonify(result)

    @bp.post('/api/owner/contact-messages/<identifier>/resolve')
    def contact_resolve(identifier):
        _, failure = authenticated(mutation=True)
        if failure is not None:
            return failure
        payload = body()
        if not isinstance(payload, dict) or set(payload) != {'resolve'} or payload['resolve'] is not True:
            return jsonify(message='Confirm that this message is resolved.'), 400
        if not re.fullmatch(r'[a-f0-9]{32}', identifier):
            return jsonify(message='Message not found.'), 404
        with storage() as db, submissions._transaction(db):
            row = db.execute('SELECT status FROM contact_messages WHERE id=?', (identifier,)).fetchone()
            if not row:
                return jsonify(message='Message not found.'), 404
            db.execute("UPDATE contact_messages SET status='resolved',resolved_at=? WHERE id=? AND status='unread'",
                       (submissions._stamp(submissions._now()), identifier))
        return jsonify(status='resolved')

    @bp.post('/api/owner/submissions/<submission_id>/review')
    def review(submission_id):
        config, failure = authenticated(mutation=True)
        if failure is not None:
            return failure
        payload = body()
        if (not isinstance(payload, dict) or set(payload) - {'decision', 'publish'}
                or not isinstance(payload.get('decision'), str)
                or payload['decision'] not in ('approved', 'rejected')):
            return jsonify(message='Choose Approve or Reject.'), 400
        if payload['decision'] == 'approved' and payload.get('publish') is not True:
            return jsonify(message='Confirm publication to approve this event.'), 400
        if payload['decision'] == 'rejected' and set(payload) != {'decision'}:
            return jsonify(message='Choose Approve or Reject.'), 400
        if not re.fullmatch(r'[a-f0-9]{32}', submission_id):
            return jsonify(message='Submission not found.'), 404
        public = app.extensions.get('submission_public_events')
        if payload['decision'] == 'approved' and public is None:
            raise submissions.SubmissionStorageError('Public duplicate checks are unavailable.')
        urls = event_urls(public()) if payload['decision'] == 'approved' else set()
        try:
            with storage() as db:
                result = submissions.review(db, submission_id, payload['decision'], config['username'],
                                            existing_urls=urls, blocked=security.blocked_domains(app.config))
        except submissions.InvalidSubmission as error:
            return jsonify(message=str(error)), 400
        if result == 'missing':
            return jsonify(message='Submission not found.'), 404
        if result == 'conflict':
            return jsonify(message='This submission has already been reviewed.'), 409
        if result == 'duplicate':
            return jsonify(message='This event is already in the public listing.'), 409
        return jsonify(status=payload['decision'], published=bool(result['published_at']), event_id=result['public_event_id'])

    @bp.get('/api/owner/listings')
    def current_listings():
        _, failure = authenticated()
        if failure is not None:
            return failure
        public = app.extensions.get('submission_public_events')
        if public is None:
            raise submissions.SubmissionStorageError('Public listings are unavailable.')
        with storage() as db:
            owned = {row['public_event_id'] for row in db.execute("SELECT public_event_id FROM event_submissions WHERE published_at IS NOT NULL AND removed_at IS NULL")}
        active = [event for event in public() if event.get('section') == 'upcoming'
                  and event.get('status') != 'cancelled']
        def start_key(event):
            start = event.get('start') or event.get('competition_date')
            return (instant(start) or datetime.combine(manila_day(start) or date.max, time(), MANILA), event['id'])
        active.sort(key=start_key)
        return jsonify(listings=[{'id': event['id'], 'name': event['name'], 'start': event.get('start'),
                                  'section': event.get('section'), 'status': event.get('status'),
                                  'removable': bool(event.get('contributor_listing') and event['id'] in owned)}
                                 for event in active])

    @bp.post('/api/owner/listings/<event_id>/remove')
    def remove_listing(event_id):
        config, failure = authenticated(mutation=True)
        if failure is not None:
            return failure
        payload = body()
        if not isinstance(payload, dict) or set(payload) != {'confirm'} or payload['confirm'] is not True:
            return jsonify(message='Confirm removal from the public listing.'), 400
        if not re.fullmatch(r'contributed-[a-f0-9]{32}', event_id):
            return jsonify(message='Contributor listing not found.'), 404
        with storage() as db:
            result = submissions.remove_publication(db, event_id, config['username'])
        if result == 'missing':
            return jsonify(message='Contributor listing not found.'), 404
        return jsonify(status='removed')

    @bp.get('/api/owner/benchmarks')
    def benchmark_list():
        _, failure = authenticated()
        if failure is not None:
            return failure
        if request.args and request.args.to_dict(flat=False) != {'download': ['1']}:
            return jsonify(message='Invalid benchmark options.'), 400
        with storage() as db:
            result = submissions.benchmarks(db)
        response = jsonify(result)
        if request.args.get('download'):
            response.headers['Content-Disposition'] = 'attachment; filename="communit-approved-events.json"'
        return response

    app.register_blueprint(bp)
