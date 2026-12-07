"""Private public-account storage. Never shares a database with listings or owners."""
from __future__ import annotations

from contextlib import contextmanager
import hashlib
import hmac
import os
from pathlib import Path
import sqlite3
import time

ROOT = Path(__file__).resolve().parent.parent
TABLES = {'account_users', 'account_sessions', 'account_flows', 'account_limits',
          'account_saved', 'account_outbox'}
SCHEMA = '''
CREATE TABLE IF NOT EXISTS account_users (
 id TEXT PRIMARY KEY, google_sub TEXT NOT NULL UNIQUE, email TEXT NOT NULL,
 name TEXT NOT NULL, created_at INTEGER NOT NULL, last_login INTEGER NOT NULL,
 weekly_digest INTEGER NOT NULL DEFAULT 0, include_learning INTEGER NOT NULL DEFAULT 0,
 consent_at INTEGER, email_confirmed INTEGER NOT NULL DEFAULT 0,
 mail_generation TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS account_sessions (
 token TEXT PRIMARY KEY, user_id TEXT NOT NULL REFERENCES account_users(id) ON DELETE CASCADE,
 csrf TEXT NOT NULL, created_at INTEGER NOT NULL, expires INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS account_flows (
 state TEXT PRIMARY KEY, browser TEXT NOT NULL, nonce TEXT NOT NULL,
 verifier TEXT NOT NULL, expires INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS account_limits (key TEXT PRIMARY KEY, count INTEGER NOT NULL, expires INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS account_saved (
 user_id TEXT NOT NULL REFERENCES account_users(id) ON DELETE CASCADE,
 event_id TEXT NOT NULL, saved_at INTEGER NOT NULL, PRIMARY KEY(user_id,event_id)
);
CREATE TABLE IF NOT EXISTS account_outbox (
 id TEXT PRIMARY KEY, user_id TEXT NOT NULL REFERENCES account_users(id) ON DELETE CASCADE,
 kind TEXT NOT NULL, period TEXT NOT NULL, generation TEXT NOT NULL,
 status TEXT NOT NULL DEFAULT 'pending', attempts INTEGER NOT NULL DEFAULT 0,
 created_at INTEGER NOT NULL, attempted_at INTEGER, sent_at INTEGER,
 UNIQUE(user_id,kind,period,generation)
);
'''


class AccountStore:
    def __init__(self, app):
        self.app = app

    def digest(self, value):
        return hmac.new(self.app.config['ACCOUNT_SECRET'].encode(), value.encode(), hashlib.sha256).hexdigest()

    def path(self):
        candidate = Path(self.app.config['ACCOUNTS_DATABASE']).absolute()
        if any(part.is_symlink() for part in (candidate, *candidate.parents)):
            raise ValueError('Account storage cannot traverse symbolic links.')
        path = candidate.resolve()
        protected = [self.app.config.get(key) for key in
                     ('DATABASE', 'LEARNING_REVIEW_DATABASE', 'OWNER_CONFIG', 'ANALYTICS_DATABASE', 'SUBMISSIONS_DATABASE')]
        protected += [ROOT / 'data/ctfinder.sqlite3', ROOT / 'data/search-motion/local-preview.sqlite3']
        for other in filter(None, protected):
            other = Path(other).resolve()
            if path == other or (path.exists() and other.exists() and path.samefile(other)):
                raise ValueError('Accounts require a separate private database.')
        if path.is_relative_to(ROOT / 'frontend'):
            raise ValueError('Account storage cannot be inside the frontend.')
        if path.exists():
            if not path.is_file():
                raise ValueError('Account storage must be a regular file.')
            with sqlite3.connect(f'{path.as_uri()}?mode=ro', uri=True) as db:
                tables = {row[0] for row in db.execute("SELECT name FROM sqlite_master WHERE type='table'")}
                if tables - TABLES:
                    raise ValueError('Account database contains unrelated tables.')
        return path

    @contextmanager
    def connect(self):
        path = self.path()
        path.parent.mkdir(parents=True, exist_ok=True, mode=0o700)
        fd = os.open(path, os.O_CREAT | os.O_RDWR | os.O_NOFOLLOW, 0o600)
        os.close(fd)
        os.chmod(path, 0o600)
        db = sqlite3.connect(path, timeout=5)
        db.row_factory = sqlite3.Row
        db.execute('PRAGMA foreign_keys=ON')
        db.execute('PRAGMA secure_delete=ON')
        db.executescript(SCHEMA)
        try:
            db.execute('BEGIN IMMEDIATE')
            # Additive and serialized with account writes; existing identities,
            # sessions, consent and saves retain their exact values.
            columns = {row['name'] for row in db.execute('PRAGMA table_info(account_users)')}
            if 'username' not in columns:
                db.execute("ALTER TABLE account_users ADD COLUMN username TEXT NOT NULL DEFAULT ''")
            if 'username_setup_pending' not in columns:
                db.execute('ALTER TABLE account_users ADD COLUMN username_setup_pending INTEGER NOT NULL DEFAULT 0')
                from .account_profile import random_username
                # One-time backfill within the migration transaction. Later
                # explicit clears remain blank, including on subsequent login.
                for row in db.execute('SELECT id,username FROM account_users').fetchall():
                    if not (row['username'] or '').strip():
                        db.execute('UPDATE account_users SET username=?,username_setup_pending=1 WHERE id=?',
                                   (random_username(), row['id']))
            now = int(time.time())
            db.execute('DELETE FROM account_flows WHERE expires <= ?', (now,))
            db.execute('DELETE FROM account_sessions WHERE expires <= ?', (now,))
            db.execute('DELETE FROM account_limits WHERE expires <= ?', (now,))
            db.execute("DELETE FROM account_outbox WHERE status IN ('sent','cancelled','failed') AND created_at < ?", (now - 90 * 86400,))
            yield db
            db.commit()
        except BaseException:
            db.rollback()
            raise
        finally:
            db.close()

    def limit(self, db, kind, identity, maximum, seconds):
        key = self.digest(kind + ':' + identity)
        row = db.execute('SELECT count FROM account_limits WHERE key=?', (key,)).fetchone()
        if row and row['count'] >= maximum:
            return False
        if not row and db.execute('SELECT count(*) FROM account_limits').fetchone()[0] >= 10000:
            return False
        db.execute('INSERT INTO account_limits VALUES (?,?,?) ON CONFLICT(key) DO UPDATE SET count=count+1',
                   (key, 1, int(time.time()) + seconds))
        return True
