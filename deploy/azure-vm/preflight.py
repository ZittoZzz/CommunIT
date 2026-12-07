#!/usr/bin/env python3
"""Read-only VM checks; never import the app, open SQLite, collect or install.

Use --env-file for a manual check. systemd supplies the environment directly.
Values are not printed. A passing check is not a migration or cloud approval.
"""
from __future__ import annotations

import argparse
import importlib.metadata
import ipaddress
import os
from pathlib import Path
import re
import shutil
import subprocess
import sys
from urllib.parse import urlsplit

# Manual checks should not create backend bytecode caches either.
sys.dont_write_bytecode = True
ROOT = Path(__file__).resolve().parents[2]
PATH_KEYS = ('CTF_DATABASE', 'CTF_SOURCES', 'COMMUNIT_OWNER_CONFIG',
             'COMMUNIT_ANALYTICS_DATABASE', 'COMMUNIT_SUBMISSIONS_DATABASE', 'PLAYWRIGHT_BROWSERS_PATH')


def read_environment(path):
    """Accept the simple KEY=value format shipped here, without shell execution."""
    values = {}
    for line in path.read_text().splitlines():
        if not line.strip() or line.lstrip().startswith('#'):
            continue
        key, separator, value = line.partition('=')
        if (not separator or not re.fullmatch(r'[A-Z][A-Z0-9_]*', key)
                or any(char.isspace() for char in value)
                or any(char in value for char in "'\"`$\\") or key in values):
            raise ValueError('Use unique, unquoted KEY=value entries without shell expansion.')
        values[key] = value
    return values


def configuration_errors(values, *, collector=False):
    errors = []
    if values.get('COMMUNIT_MIGRATION_REVIEWED') != '1':
        errors.append('Migration reconciliation has not been marked reviewed.')
    if collector and values.get('COMMUNIT_COLLECTION_APPROVED') != '1':
        errors.append('Collector activation is not configured.')
    for key in ('CTF_ENABLE_MANUAL_FETCH', 'COMMUNIT_ANALYTICS_ALLOW_LOCAL'):
        if values.get(key) != '0':
            errors.append(f'{key} must explicitly be 0.')
    if values.get('COMMUNIT_ANALYTICS_ENABLED') not in ('0', '1'):
        errors.append('COMMUNIT_ANALYTICS_ENABLED must explicitly be 0 or 1.')
    if values.get('CTF_LEARNING_REVIEW_DATABASE') != '':
        errors.append('This reconciled single-database template requires an explicit empty overlay.')
    try:
        raw_origin = values.get('COMMUNIT_PUBLIC_ORIGIN', '')
        origin = urlsplit(raw_origin)
        host = origin.hostname or ''
        canonical_host = host.encode('idna').decode('ascii').lower()
        reserved = host.lower().endswith(('.invalid', '.example', '.test', '.localhost'))
        try:
            address = ipaddress.ip_address(host)
            reserved = reserved or not address.is_global
            canonical_host = address.compressed
        except ValueError:
            reserved = reserved or '.' not in host
        authority = f'[{canonical_host}]' if ':' in canonical_host else canonical_host
        if (origin.scheme != 'https' or not host or reserved or 'REPLACE_' in host.upper()
                or origin.username or origin.password or origin.path or origin.query
                or origin.fragment or origin.port is not None
                or raw_origin != f'https://{authority}'):
            raise ValueError
    except ValueError:
        errors.append('COMMUNIT_PUBLIC_ORIGIN must be the exact public HTTPS UI origin, without placeholders.')

    paths = {}
    path_keys = (*PATH_KEYS, 'COMMUNIT_ACCOUNTS_DATABASE') if values.get('COMMUNIT_ACCOUNTS_ENABLED') == '1' else PATH_KEYS
    for key in path_keys:
        raw = values.get(key, '')
        if not raw or not Path(raw).is_absolute() or 'REPLACE_' in raw.upper():
            errors.append(f'{key} requires an explicit absolute path.')
            continue
        raw_path = Path(raw)
        # Canonical placement alone would permit an alias into a private store.
        private_key = key in ('COMMUNIT_OWNER_CONFIG', 'COMMUNIT_ANALYTICS_DATABASE',
                              'COMMUNIT_SUBMISSIONS_DATABASE', 'COMMUNIT_ACCOUNTS_DATABASE')
        if not (collector and private_key) and any(part.is_symlink() for part in (raw_path, *raw_path.parents)):
            errors.append(f'{key} cannot traverse symbolic links.')
        path = Path(os.path.normpath(raw)) if collector and private_key else raw_path.resolve()
        if path == ROOT or ROOT in path.parents:
            errors.append(f'{key} must stay outside the application checkout.')
        paths[key] = path
    if len(paths) != len(path_keys):
        return errors

    # The systemd writable paths and collector report path use this exact layout.
    expected = {
        'CTF_DATABASE': Path('/var/lib/communit/listings'),
        'CTF_SOURCES': Path('/var/lib/communit/listings'),
        'COMMUNIT_OWNER_CONFIG': Path('/var/lib/communit/owner'),
        'COMMUNIT_ANALYTICS_DATABASE': Path('/var/lib/communit/owner'),
        'COMMUNIT_SUBMISSIONS_DATABASE': Path('/var/lib/communit/owner'),
    }
    if 'COMMUNIT_ACCOUNTS_DATABASE' in paths:
        expected['COMMUNIT_ACCOUNTS_DATABASE'] = Path('/var/lib/communit/accounts')
    for key, parent in expected.items():
        if paths[key].parent != parent:
            errors.append(f'{key} must use the storage directory named in the reviewed units.')
    if paths['PLAYWRIGHT_BROWSERS_PATH'] != Path('/var/lib/communit/playwright'):
        errors.append('PLAYWRIGHT_BROWSERS_PATH must match the documented VM browser directory.')
    files = [(key, path) for key, path in paths.items() if key != 'PLAYWRIGHT_BROWSERS_PATH']
    for index, (left_key, left) in enumerate(files):
        for right_key, right in files[index + 1:]:
            # The collector cannot read owner files under its systemd sandbox.
            # API preflight additionally checks existing hard-link identities.
            same_inode = not collector and left.exists() and right.exists() and left.samefile(right)
            if left == right or same_inode:
                errors.append(f'{left_key} and {right_key} must use separate files.')
    return errors


def submission_storage_errors(path):
    """Inspect private storage without connecting to SQLite or creating a file."""
    errors = []
    try:
        if (not path.parent.is_dir() or path.parent.stat().st_mode & 0o077
                or not os.access(path.parent, os.W_OK | os.X_OK)):
            errors.append('Submission storage needs a private 0700 directory writable by the service user.')
        if path.exists():
            if (not path.is_file() or path.stat().st_mode & 0o077
                    or not os.access(path, os.R_OK | os.W_OK)):
                errors.append('Existing submission storage needs a private 0600 readable/writable file.')
            else:
                with path.open('rb') as file:
                    if file.read(16) != b'SQLite format 3\0':
                        errors.append('Existing submission storage is not a saved SQLite database.')
    except OSError:
        errors.append('Submission storage cannot be inspected by the service user.')
    return errors


def runtime_errors(values, *, collector=False):
    errors = []
    if sys.version_info < (3, 12):
        errors.append('Use Python 3.12 or newer.')
    for name in ('Flask', 'requests', 'beautifulsoup4', 'feedparser', 'gunicorn'):
        try:
            version = importlib.metadata.version(name)
            if name == 'gunicorn' and version != '27.0.1':
                errors.append('Install the pinned Gunicorn from deploy/requirements.txt.')
        except importlib.metadata.PackageNotFoundError:
            errors.append(f'Missing Python dependency: {name}.')
    database = Path(values['CTF_DATABASE'])
    try:
        with database.open('rb') as file:
            if file.read(16) != b'SQLite format 3\0':
                errors.append('The selected listing file is not a saved SQLite database.')
        if not os.access(database, os.W_OK):
            errors.append('The service user cannot write the selected listing database.')
    except OSError:
        errors.append('A readable, migrated listing database must already exist.')
    directories = [database.parent]
    if not collector:
        directories.append(Path(values['COMMUNIT_OWNER_CONFIG']).parent)
    for directory in directories:
        if not directory.is_dir() or not os.access(directory, os.W_OK | os.X_OK):
            errors.append('A required storage directory is missing or not writable by the service user.')
    try:
        # The source loader validates policy and inherited profile files; it does
        # not create an application, connect to a database or fetch sources.
        sys.path.insert(0, str(ROOT))
        from backend.source_index import load_sources
        if not load_sources(values['CTF_SOURCES']):
            errors.append('The migrated source profile is empty.')
    except (OSError, ValueError, TypeError, KeyError, ImportError):
        errors.append('The migrated source profile or an inherited dependency is unavailable or invalid.')
    if not collector and not (ROOT / 'frontend/dist/index.html').is_file():
        errors.append('Build the matching frontend release into frontend/dist before API activation.')
    if not collector:
        errors.extend(submission_storage_errors(Path(values['COMMUNIT_SUBMISSIONS_DATABASE'])))
        config = Path(values['COMMUNIT_OWNER_CONFIG'])
        if config.exists() and (not config.is_file() or config.stat().st_mode & 0o077):
            errors.append('Existing owner configuration must be a private file with mode 0600.')
    else:
        unshare = shutil.which('unshare')
        try:
            if not unshare:
                raise OSError()
            subprocess.run([unshare, '--user', '--map-root-user', '--net', '--pid', '--fork', '--kill-child=KILL', '--', 'true'],
                           check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, timeout=5)
        except (OSError, subprocess.SubprocessError):
            errors.append('Public browser rendering requires working Linux user/network namespaces; no direct-network fallback is allowed.')
        node = ROOT / '.tools/node/bin/node'
        executable = str(node) if node.exists() else shutil.which('node')
        if not executable:
            errors.append('The collector needs Node 22.12 or newer on its service PATH.')
        else:
            check = """
const fs = require('node:fs');
const [major, minor] = process.versions.node.split('.').map(Number);
if (major < 22 || (major === 22 && minor < 12)) process.exit(1);
const { chromium } = require('./frontend/node_modules/playwright');
fs.accessSync(chromium.executablePath(), fs.constants.X_OK);
"""
            try:
                subprocess.run([executable, '-e', check], cwd=ROOT, check=True,
                               env={**os.environ, 'PLAYWRIGHT_BROWSERS_PATH': values['PLAYWRIGHT_BROWSERS_PATH']},
                               stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, timeout=15)
            except (OSError, subprocess.SubprocessError):
                errors.append('Node, locked frontend Playwright or its Chromium executable is unavailable.')
    return errors


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--env-file', type=Path)
    parser.add_argument('--collector', action='store_true')
    args = parser.parse_args()
    try:
        values = read_environment(args.env_file) if args.env_file else os.environ
        errors = configuration_errors(values, collector=args.collector)
        if not errors:
            errors = runtime_errors(values, collector=args.collector)
    except (OSError, ValueError):
        errors = ['Unable to read the configuration or storage paths; check syntax and permissions.']
    for error in errors:
        print('FAIL: ' + error, file=sys.stderr)
    if errors:
        return 1
    print('Preflight passed; no SQLite connection was made, no database was changed and no source was fetched.')
    if args.collector:
        print('Chromium presence checked only; verify OS libraries with an offline browser smoke check before activation.')
    return 0


if __name__ == '__main__':
    raise SystemExit(main())
