"""Disposable full-stack test server. No real owner config or listing DB access."""
import os
import sys
import tempfile
import time
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT))
from flask import Flask, jsonify, send_from_directory
from backend.owner_access import register_owner
from backend.owner_setup import write_owner
from backend import submission_security
from backend.account_routes import register_accounts
from backend.submission_publications import merge_publications

BUILD = Path(os.environ.get('COMMUNIT_SUBMISSIONS_TEST_BUILD', str(ROOT / 'data/beta-build')))

with tempfile.TemporaryDirectory(prefix='communit-submissions-') as directory:
    private = Path(directory)
    app = Flask(__name__, static_folder=None)
    app.config.update(OWNER_CONFIG=str(private / 'config.json'), ANALYTICS_DATABASE=str(private / 'analytics.sqlite3'),
                      SUBMISSIONS_DATABASE=str(private / 'submissions.sqlite3'),
                      DATABASE=str(private / 'events.sqlite3'), LEARNING_REVIEW_DATABASE='',
                      OWNER_ORIGIN='http://127.0.0.1:5188', ANALYTICS_ENABLED=False,
                      RECAPTCHA_SITE_KEY='fixture-site-key', RECAPTCHA_PROJECT_ID='fixture-project', RECAPTCHA_API_KEY='fixture-api-key',
                      SUBMISSION_WEBHOOK_URL='', SUBMISSION_TRUSTED_PROXIES='',
                      ACCOUNTS_ENABLED=True, ACCOUNTS_DATABASE=str(private / 'accounts.sqlite3'),
                      ACCOUNT_SECRET='fixture-account-secret-' * 3, ACCOUNT_ORIGIN='http://127.0.0.1:5188',
                      GOOGLE_CLIENT_ID='fixture.apps.googleusercontent.com', GOOGLE_CLIENT_SECRET='fixture-only',
                      ACCOUNT_EMAIL_TRANSPORT='disabled')
    # This disposable server never contacts Google. Production has no bypass.
    submission_security.verify_captcha = lambda token, config: 'verified' if token.startswith('fixture-captcha-') else 'invalid'
    write_owner(app.config['OWNER_CONFIG'], 'fixture-owner', 'fixture-only-long-password')
    register_owner(app)
    app.extensions['submission_public_events'] = lambda: merge_publications(app, [])
    register_accounts(app)
    # Synthetic session is only for this temporary test server, never a real user.
    store = app.extensions['accounts']
    with store.connect() as db:
        now = int(time.time())
        db.execute('INSERT INTO account_users(id,google_sub,email,name,created_at,last_login,mail_generation) VALUES(?,?,?,?,?,?,?)',
                   ('fixture-user', 'fixture-subject', 'fixture@example.org', 'Fixture user', now, now, 'fixture-generation'))
        db.execute('INSERT INTO account_sessions VALUES(?,?,?,?,?)',
                   (store.digest('fixture-account-session-' + 'x' * 32), 'fixture-user', 'fixture-csrf', now, now + 3600))

    @app.get('/api/events')
    def events():
        return jsonify(events=merge_publications(app, []), timezone='Asia/Manila')

    @app.get('/api/opportunities')
    def opportunities():
        return jsonify(opportunities=[], timezone='Asia/Manila')

    @app.get('/')
    def index():
        return send_from_directory(BUILD, 'index.html')

    @app.get('/<path:path>')
    def assets(path):
        return send_from_directory(BUILD, path)

    app.run(host='127.0.0.1', port=5188, debug=False, use_reloader=False)
