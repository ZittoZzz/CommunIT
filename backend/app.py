from __future__ import annotations

import json
import os
import atexit
import signal
from pathlib import Path
from flask import Flask, jsonify, request, send_from_directory, make_response
from werkzeug.serving import WSGIRequestHandler
import secrets
import sqlite3
from .db import connect, events, reconcile_sources
from .public_directory import public_event, public_listing, listings_updated_at
from .event_retention import prune_expired
from .domain import utcnow
from .source_index import load_sources, load_listing_scope, load_exclude_paid_training
from .listing_policy import paid_training
from .public_sources import public_source_catalogue
from .manual_collection import ManualCollection, local_request
from .event_sharing import event_page_html, home_page_html
from .submission_contributors import with_contributors
from .submission_publications import merge_publications

ROOT = Path(__file__).resolve().parent.parent


class PrivateQueryRequestHandler(WSGIRequestHandler):
    """Keep OAuth codes and other query values out of local access logs."""

    def log_request(self, code='-', size='-'):
        original_path = getattr(self, 'path', None)
        original_line = self.requestline
        if original_path is not None:
            self.path = original_path.partition('?')[0]
        self.requestline = original_line.partition('?')[0]
        try:
            # Retain Werkzeug's status formatting and control-character escaping.
            super().log_request(code, size)
        finally:
            if original_path is not None:
                self.path = original_path
            self.requestline = original_line


def create_app(database=None):
    app = Flask(__name__, static_folder=None)
    selected_database = database if database is not None else os.environ.get('CTF_DATABASE')
    app.config['DATABASE'] = selected_database
    app.config['LEARNING_REVIEW_DATABASE'] = os.environ.get('CTF_LEARNING_REVIEW_DATABASE')
    from .owner_access import register_owner
    register_owner(app)
    db = connect(selected_database)
    config = Path(os.environ.get('CTF_SOURCES', str(ROOT / 'sources.json')))
    app.config['SOURCES_CONFIG'] = config.resolve()
    app.config['LISTING_WINDOW_DAYS'] = None
    app.config['LISTING_SCOPE'] = 'all'
    app.config['HIDDEN_EVENT_SOURCES'] = set()
    app.config['EXCLUDE_PAID_TRAINING'] = False
    if config.exists():
        app.config['LISTING_SCOPE'] = load_listing_scope(config)
        app.config['EXCLUDE_PAID_TRAINING'] = load_exclude_paid_training(config)
        sources = load_sources(config)
        reconcile_sources(db, sources, str(config.resolve()))
        app.config['HIDDEN_EVENT_SOURCES'] = {source['id'] for source in sources if source.get('hide_saved_events')}
        window = json.loads(config.read_text()).get('listing_window_days')
        if window is not None and (not isinstance(window, int) or isinstance(window, bool) or window <= 0):
            raise ValueError('listing_window_days must be a positive integer')
        app.config['LISTING_WINDOW_DAYS'] = window
    prune_expired(db)
    db.close()
    manual = ManualCollection(selected_database, config, enabled=os.environ.get('CTF_ENABLE_MANUAL_FETCH') == '1')
    app.extensions['manual_collection'] = manual
    if manual.enabled:
        atexit.register(manual.close)

    def public_records(db):
        records = events(db, window_days=app.config['LISTING_WINDOW_DAYS'])
        if prune_expired(db, records=records)['deleted_events']:
            records = events(db, window_days=app.config['LISTING_WINDOW_DAYS'])
        return [event for event in records
                if not app.config['HIDDEN_EVENT_SOURCES'].intersection(event.get('_source_ids', []))
                and not (app.config['EXCLUDE_PAID_TRAINING'] and paid_training(event))
                and public_listing(event, scope=app.config['LISTING_SCOPE'])]

    @app.get('/api/events')
    def event_list():
        db = connect(app.config['DATABASE'])
        try:
            records = public_records(db)
            return jsonify(events=with_contributors(app, merge_publications(app, [public_event(event) for event in records])),
                           listings_updated_at=listings_updated_at(records),
                           generated_at=utcnow(), timezone='Asia/Manila')
        finally:
            db.close()

    @app.get('/api/sources')
    def source_list():
        return jsonify(message='Not found.'), 404

    @app.get('/api/opportunities')
    def global_opportunity_list():
        from .global_opportunities import public_opportunities
        try:
            sources = load_sources(app.config['SOURCES_CONFIG'])
        except (OSError, ValueError, TypeError, KeyError):
            return jsonify(message='Learning opportunities are temporarily unavailable.'), 503
        db = connect(app.config['DATABASE'])
        try:
            from .learning_auto_review import merge_scheduled_reviews
            offers = merge_scheduled_reviews(public_opportunities(db, sources),
                                             app.config['LEARNING_REVIEW_DATABASE'], sources)
            return jsonify(opportunities=offers, timezone='Asia/Manila')
        finally:
            db.close()

    @app.get('/api/public-sources')
    def public_sources():
        # Read the current profile, including inherited decisions, without
        # consulting or modifying the database or running any collectors.
        try:
            catalogue = public_source_catalogue(load_sources(app.config['SOURCES_CONFIG']))
        except (OSError, ValueError, TypeError, KeyError, AttributeError):
            return jsonify(message='The source list is temporarily unavailable.'), 503
        return jsonify(catalogue)

    # Account saves and digests use the same published projections as browsing.
    # These callbacks never invoke collection or grant owner permissions.
    app.extensions['account_public_events'] = lambda: event_list().get_json()['events']
    def submission_public_events():
        # Duplicate checks must not initialize/migrate/prune listing storage.
        path = Path(app.config['DATABASE'] or ROOT / 'data/ctfinder.sqlite3').resolve()
        readonly = sqlite3.connect(path.as_uri() + '?mode=ro', uri=True)
        try:
            readonly.row_factory = sqlite3.Row
            records = events(readonly, window_days=app.config['LISTING_WINDOW_DAYS'])
            return merge_publications(app, [public_event(event) for event in records
                    if not app.config['HIDDEN_EVENT_SOURCES'].intersection(event.get('_source_ids', []))
                    and not (app.config['EXCLUDE_PAID_TRAINING'] and paid_training(event))
                    and public_listing(event, scope=app.config['LISTING_SCOPE'])])
        finally:
            readonly.close()
    app.extensions['submission_public_events'] = submission_public_events
    def account_programs():
        response = global_opportunity_list()
        if isinstance(response, tuple):
            raise ValueError('Published learning opportunities are unavailable.')
        return response.get_json()['opportunities']
    app.extensions['account_public_programs'] = account_programs
    from .account_routes import register_accounts
    register_accounts(app)

    @app.get('/api/health')
    def health():
        return jsonify(status='ok')

    @app.route('/api/collection', methods=['GET', 'POST'])
    def collection():
        if not manual.enabled or not local_request(request):
            return jsonify(message='Not found.'), 404
        if request.method == 'GET':
            return jsonify(manual.snapshot())
        if not secrets.compare_digest(request.headers.get('X-Collection-Token', '').encode(), manual.token.encode()):
            return jsonify(message='Invalid collection token. Reload the directory.'), 403
        if not request.is_json or request.get_json(silent=True) != {}:
            return jsonify(message='Send an empty JSON object; database and sources are configured by the server.'), 400
        try:
            started = manual.start()
        except (OSError, ValueError, TypeError, KeyError):
            return jsonify(enabled=True, state='failed', message='Collection configuration is unavailable or has no enabled sources.'), 400
        return jsonify(manual.snapshot()), 202 if started else 409

    @app.after_request
    def headers(response):
        response.headers['X-Content-Type-Options'] = 'nosniff'
        response.headers.setdefault('Referrer-Policy', 'strict-origin-when-cross-origin')
        if response.mimetype == 'application/json':
            response.headers['Cache-Control'] = 'no-store'
        return response

    @app.get('/')
    def index():
        dist = ROOT / 'frontend/dist'
        if not (dist / 'index.html').exists():
            return 'Frontend is not built yet. Run npm --prefix frontend run build.', 503
        if 'event' in request.args:
            db = connect(app.config['DATABASE'])
            try:
                record = next((record for record in merge_publications(app, public_records(db))
                               if record['id'] == request.args.get('event')), None)
                event = public_event(record) if record else None
            finally:
                db.close()
            origin = app.config.get('OWNER_ORIGIN') or request.url_root
            response = make_response(event_page_html((dist / 'index.html').read_text(), event, origin), 200 if event else 404)
            response.headers['Cache-Control'] = 'no-cache'
            return response
        origin = app.config.get('OWNER_ORIGIN') or request.url_root
        response = make_response(home_page_html((dist / 'index.html').read_text(), origin))
        response.headers['Cache-Control'] = 'no-cache'
        return response

    @app.get('/<path:path>')
    def assets(path):
        return send_from_directory(ROOT / 'frontend/dist', path)

    return app


if __name__ == '__main__':
    def stop_preview(signum, frame):
        raise SystemExit(0)
    signal.signal(signal.SIGTERM, stop_preview)
    create_app().run(host='127.0.0.1', port=int(os.environ.get('PORT', 5000)),
                     request_handler=PrivateQueryRequestHandler)
