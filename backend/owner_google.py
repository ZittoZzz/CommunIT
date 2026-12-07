"""Explicit local grant for one existing Google account; never an email allowlist."""
from __future__ import annotations

import argparse
import hashlib
import hmac
import json
import os
from pathlib import Path
import re
import secrets
import sqlite3
import stat
import tempfile
import time
from types import SimpleNamespace

from .account_store import AccountStore, ROOT

GRANT_KEYS = {'version', 'account_id', 'google_sub', 'email', 'generation'}


def private_path(path, protected=(), *, json_file=False, required=False):
    candidate = Path(path).absolute()
    if any(part.is_symlink() for part in (candidate, *candidate.parents)):
        raise ValueError('Private owner files cannot traverse symbolic links.')
    path = candidate.resolve()
    if json_file and path.suffix.lower() != '.json':
        raise ValueError('The Google owner grant requires a dedicated .json file.')
    if path.is_relative_to(ROOT / 'frontend'):
        raise ValueError('Private owner files cannot be inside the frontend.')
    for other in filter(None, protected):
        other = Path(other).resolve()
        if path == other or (path.exists() and other.exists() and path.samefile(other)):
            raise ValueError('The Google owner grant must stay separate from other private and operational files.')
    if path.exists():
        info = path.stat()
        if not stat.S_ISREG(info.st_mode) or info.st_nlink != 1 or info.st_mode & 0o077:
            raise ValueError('Private owner files require a regular, unshared file with owner-only permissions.')
    elif required:
        raise ValueError('The required private file does not exist.')
    return path


def protected_paths(config):
    return [config.get(key) for key in ('DATABASE', 'LEARNING_REVIEW_DATABASE', 'ACCOUNTS_DATABASE',
                                      'OWNER_CONFIG', 'ANALYTICS_DATABASE', 'SUBMISSIONS_DATABASE')] + [
        ROOT / 'data/ctfinder.sqlite3', ROOT / 'data/search-motion/local-preview.sqlite3']


def read_grant(path, protected=()):
    path = private_path(path, protected, json_file=True)
    if not path.exists():
        return None
    if path.stat().st_size > 4096:
        raise ValueError('Invalid Google owner grant.')
    value = json.loads(path.read_text())
    if (not isinstance(value, dict) or set(value) != GRANT_KEYS
            or type(value['version']) is not int or value['version'] != 1
            or not isinstance(value['account_id'], str) or not re.fullmatch(r'[a-f0-9]{32}', value['account_id'])
            or not isinstance(value['google_sub'], str) or not re.fullmatch(r'[A-Za-z0-9_-]{1,255}', value['google_sub'])
            or not isinstance(value['email'], str) or len(value['email']) > 254
            or not re.fullmatch(r'[^\s@<>\x00-\x1f]+@[^\s@<>\x00-\x1f]+\.[^\s@<>\x00-\x1f]+', value['email'])
            or not isinstance(value['generation'], str) or not re.fullmatch(r'[a-f0-9]{64}', value['generation'])):
        raise ValueError('Invalid Google owner grant.')
    return value


def configured_grant(app):
    if not app.extensions.get('accounts_configured', lambda: False)():
        return None
    if not app.config.get('OWNER_ORIGIN') or app.config['OWNER_ORIGIN'] != app.config.get('ACCOUNT_ORIGIN'):
        return None
    try:
        return read_grant(app.config['OWNER_GOOGLE_CONFIG'], protected_paths(app.config))
    except (OSError, ValueError, TypeError):
        # A malformed/revoked grant must not break ordinary public accounts.
        return None


def matches(grant, user):
    return bool(grant and user
                and hmac.compare_digest(grant['account_id'], user['id'])
                and hmac.compare_digest(grant['google_sub'], user['google_sub'])
                and hmac.compare_digest(grant['email'].casefold().encode(), user['email'].casefold().encode()))


def secret_generation(app, owner_secret):
    return hmac.new(owner_secret.encode(), ('google-account:' + app.config['ACCOUNT_SECRET']).encode(), hashlib.sha256).hexdigest()


def bound_account(app, account_token, grant):
    """Read only: never open an account write transaction from an owner request."""
    if not grant:
        return None
    store = app.extensions.get('accounts')
    if store is None:
        return None
    path = private_path(store.path(), required=True)
    db = sqlite3.connect(f'{path.as_uri()}?mode=ro', uri=True, timeout=3)
    db.row_factory = sqlite3.Row
    try:
        row = db.execute('SELECT s.created_at AS signed_in_at,s.expires AS account_expires,u.* '
                         'FROM account_sessions s JOIN account_users u ON s.user_id=u.id '
                         'WHERE s.token=? AND s.expires>?', (account_token, int(time.time()))).fetchone()
        return dict(row) if row is not None and matches(grant, row) else None
    finally:
        db.close()


def grant_owner(*, email, accounts_database, grant_config, owner_config, protected=(), replace=False):
    """Resolve one existing verified account privately; do not pre-authorize future signups."""
    from .owner_access import read_owner
    config_path = private_path(owner_config, [accounts_database, grant_config, *protected], required=True)
    if read_owner(config_path) is None:
        raise ValueError('Configure the existing owner password fallback first.')
    config = {'ACCOUNTS_DATABASE': str(accounts_database), 'OWNER_CONFIG': str(config_path)}
    for key, env in (('DATABASE', 'CTF_DATABASE'), ('LEARNING_REVIEW_DATABASE', 'CTF_LEARNING_REVIEW_DATABASE'),
                     ('ANALYTICS_DATABASE', 'COMMUNIT_ANALYTICS_DATABASE'), ('SUBMISSIONS_DATABASE', 'COMMUNIT_SUBMISSIONS_DATABASE')):
        config[key] = os.environ.get(env)
    store = AccountStore(SimpleNamespace(config=config))
    account_path = private_path(store.path(), [grant_config, *protected], required=True)
    grant_path = private_path(grant_config, [*protected_paths(config), *protected], json_file=True)
    # Only the requested identity is read. No sessions, secrets or unrelated users are exported.
    with sqlite3.connect(f'{account_path.as_uri()}?mode=ro', uri=True) as db:
        rows = db.execute('SELECT id,google_sub,email FROM account_users WHERE email=? COLLATE NOCASE LIMIT 2', (email,)).fetchall()
    if len(rows) != 1:
        raise ValueError('Exactly one existing Google account must match this email. Sign in first or resolve duplicates locally.')
    account_id, google_sub, stored_email = rows[0]
    value = {'version': 1, 'account_id': account_id, 'google_sub': google_sub,
             'email': stored_email.casefold(), 'generation': secrets.token_hex(32)}
    previous = read_grant(grant_path, [*protected_paths(config), *protected])
    if previous is not None:
        if all(previous[key] == value[key] for key in ('account_id', 'google_sub', 'email')):
            return False  # Idempotent setup must not revoke an active owner session.
        if not replace:
            raise ValueError('A different Google owner grant exists. Use --replace only for an intentional reassignment.')
    grant_path.parent.mkdir(parents=True, exist_ok=True, mode=0o700)
    if grant_path.parent.stat().st_mode & 0o077:
        raise ValueError('The Google owner grant directory must have owner-only permissions.')
    fd, temporary = tempfile.mkstemp(prefix='.google-owner-', dir=grant_path.parent)
    try:
        with os.fdopen(fd, 'w') as output:
            json.dump(value, output)
            output.write('\n')
        if previous is None:
            os.link(temporary, grant_path)
        else:
            os.replace(temporary, grant_path)
    finally:
        Path(temporary).unlink(missing_ok=True)
    return True


def revoke_owner(*, grant_config, protected=()):
    path = private_path(grant_config, protected, json_file=True)
    if read_grant(path, protected) is None:
        return False
    path.unlink()
    return True


def main():
    parser = argparse.ArgumentParser(description='Manually grant or revoke owner access for one existing Google account.')
    action = parser.add_mutually_exclusive_group(required=True)
    action.add_argument('--email', help='Exact email of an existing Google account; never creates an account.')
    action.add_argument('--revoke', action='store_true')
    parser.add_argument('--accounts-database', default=os.environ.get('COMMUNIT_ACCOUNTS_DATABASE', str(ROOT / 'data/accounts/accounts.sqlite3')))
    parser.add_argument('--owner-config', default=os.environ.get('COMMUNIT_OWNER_CONFIG', str(ROOT / 'data/owner/config.json')))
    parser.add_argument('--grant-config', default=os.environ.get('COMMUNIT_OWNER_GOOGLE_CONFIG', str(ROOT / 'data/owner/google-owner.json')))
    parser.add_argument('--replace', action='store_true', help='Intentionally replace an existing, different grant.')
    args = parser.parse_args()
    protected = [args.accounts_database, args.owner_config, os.environ.get('CTF_DATABASE'),
                 os.environ.get('CTF_LEARNING_REVIEW_DATABASE'), os.environ.get('COMMUNIT_ANALYTICS_DATABASE'),
                 os.environ.get('COMMUNIT_SUBMISSIONS_DATABASE'), ROOT / 'data/ctfinder.sqlite3',
                 ROOT / 'data/search-motion/local-preview.sqlite3']
    try:
        if args.revoke:
            changed = revoke_owner(grant_config=args.grant_config, protected=protected)
        else:
            changed = grant_owner(email=args.email, accounts_database=args.accounts_database,
                                  owner_config=args.owner_config, grant_config=args.grant_config,
                                  protected=protected[2:], replace=args.replace)
    except (OSError, ValueError, sqlite3.Error):
        # Do not echo potentially sensitive file contents, account IDs or database details.
        parser.exit(1, 'Owner grant was not changed. Check the private paths, existing account match and file permissions.\n')
    print('Google owner grant updated.' if changed else 'Google owner grant unchanged.')


if __name__ == '__main__':
    main()
