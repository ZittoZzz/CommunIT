#!/usr/bin/env python3
"""Loopback-only account integration fixture. NEVER deploy this Google stub."""
import argparse
from datetime import datetime, timedelta, timezone
from pathlib import Path
import secrets
import sys
from tempfile import TemporaryDirectory
from urllib.parse import parse_qs, urlsplit

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from flask import Flask, jsonify, send_from_directory
from backend import account_routes
from backend.owner_access import register_owner
from backend.owner_google import grant_owner
from backend.owner_setup import write_owner


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--port', type=int, default=5186)
    parser.add_argument('--build', default='data/beta-build')
    args = parser.parse_args()
    build = Path(args.build).resolve()
    if not (build / 'index.html').is_file():
        parser.error('Build the disposable frontend first.')
    with TemporaryDirectory(prefix='communit-account-fixture-') as private:
        private = Path(private)
        app = Flask(__name__, static_folder=None)
        app.config.update(ACCOUNTS_ENABLED=True, ACCOUNTS_DATABASE=str(private / 'accounts.sqlite3'),
                          ACCOUNT_SECRET=secrets.token_urlsafe(48), GOOGLE_CLIENT_ID='fixture.apps.googleusercontent.com',
                          GOOGLE_CLIENT_SECRET='fixture-only', ACCOUNT_ORIGIN=f'http://127.0.0.1:{args.port}',
                          ACCOUNT_EMAIL_TRANSPORT='disabled', ACCOUNT_EMAIL_SENDER='', ACCOUNT_EMAIL_CONNECTION='',
                          OWNER_CONFIG=str(private / 'owner.json'), OWNER_GOOGLE_CONFIG=str(private / 'google-owner.json'),
                          ANALYTICS_DATABASE=str(private / 'analytics.sqlite3'), ANALYTICS_ENABLED=False,
                          ANALYTICS_ALLOW_LOCAL=False, OWNER_ORIGIN=f'http://127.0.0.1:{args.port}',
                          SUBMISSIONS_DATABASE=str(private / 'submissions.sqlite3'),
                          DATABASE=str(private / 'events.sqlite3'), LEARNING_REVIEW_DATABASE='')
        start = (datetime.now(timezone.utc) + timedelta(days=2)).isoformat()
        event = {'id': 'fixture-meetup', 'name': 'Community cloud workshop', 'organizer': 'Community builders',
                 'geography': 'PH', 'region': 'NCR', 'status': 'scheduled', 'section': 'upcoming',
                 'start': {'value': start, 'precision': 'datetime', 'timezone': 'UTC'}, 'end': None, 'deadline': None,
                 'registration_status': 'unknown', 'notices': [], 'announcements': [], 'topics': ['cloud'],
                 'format': 'online', 'announcement_url': 'https://example.org/workshop'}
        app.extensions['account_public_events'] = lambda: [event]
        app.extensions['account_public_programs'] = lambda: []
        # Only this disposable test executable substitutes Google. Production always verifies it.
        identities = {
            'disposable-fixture-code': {'sub': 'fixture-google-subject', 'email': 'fixture@example.com',
                                       'email_verified': True, 'name': 'Community member'},
            'disposable-owner-code': {'sub': 'fixture-owner-google-subject', 'email': 'owner@example.com',
                                     'email_verified': True, 'name': 'Community owner'},
        }
        account_routes.google_identity = lambda config, code, verifier, nonce: identities[code]
        write_owner(app.config['OWNER_CONFIG'], 'fixture-owner', secrets.token_urlsafe(32))
        register_owner(app)
        account_routes.register_accounts(app)
        app.add_url_rule('/api/events', 'events', lambda: jsonify(events=[event]))
        app.add_url_rule('/api/opportunities', 'programs', lambda: jsonify(opportunities=[]))
        app.add_url_rule('/api/public-sources', 'sources', lambda: jsonify(communities=[], platforms=[]))
        app.add_url_rule('/', 'index', lambda: send_from_directory(build, 'index.html'))
        app.add_url_rule('/<path:filename>', 'assets', lambda filename: send_from_directory(build, filename))
        # Establish an existing fixture identity through the real callback before
        # using the private CLI grant function. There is no HTTP grant endpoint.
        with app.test_client() as client:
            response = client.post('/api/account/google/start', json={},
                                   headers={'Origin': app.config['ACCOUNT_ORIGIN']})
            state = parse_qs(urlsplit(response.json['authorization_url']).query)['state'][0]
            response = client.get('/api/account/google/callback', query_string={
                'state': state, 'code': 'disposable-owner-code'})
            if response.status_code != 303 or not client.get('/api/account/session').json['authenticated']:
                raise RuntimeError('The disposable owner identity could not be established.')
        grant_owner(email='owner@example.com', accounts_database=app.config['ACCOUNTS_DATABASE'],
                    owner_config=app.config['OWNER_CONFIG'], grant_config=app.config['OWNER_GOOGLE_CONFIG'],
                    protected=[app.config['ANALYTICS_DATABASE'], app.config['SUBMISSIONS_DATABASE']])
        # No query-string access logs, even for disposable OAuth codes.
        import logging
        logging.getLogger('werkzeug').setLevel(logging.ERROR)
        app.run(host='127.0.0.1', port=args.port, debug=False, use_reloader=False)


if __name__ == '__main__':
    main()
