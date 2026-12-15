#!/usr/bin/env python3
"""Read-only account checks: metadata/header reads, no SQLite connection or provider."""
import argparse
import importlib.metadata
import os
from pathlib import Path
import sys
from urllib.parse import urlsplit


def storage_errors(path):
    """Check existing private storage without creating files or opening SQLite."""
    try:
        if (not path.parent.is_dir() or path.parent.stat().st_mode & 0o077
                or not os.access(path.parent, os.W_OK | os.X_OK)):
            return ['Account storage needs a private 0700 directory writable by the service user.']
        if path.exists():
            if (not path.is_file() or path.stat().st_mode & 0o077
                    or not os.access(path, os.R_OK | os.W_OK)):
                return ['Existing account storage needs a private 0600 readable/writable file.']
            with path.open('rb') as file:
                if file.read(16) != b'SQLite format 3\0':
                    return ['Existing account storage is not a saved SQLite database.']
    except OSError:
        return ['Account storage cannot be inspected by the service user.']
    return []


def errors(values, mail=False):
    result = []
    if values.get('COMMUNIT_ACCOUNTS_ENABLED', '0') == '0' and not mail:
        return result
    if values.get('COMMUNIT_ACCOUNTS_ENABLED') != '1':
        result.append('Public accounts must be explicitly enabled.')
    value = values.get('COMMUNIT_PUBLIC_ORIGIN', '')
    try:
        origin = urlsplit(value)
        valid_origin = (origin.scheme == 'https' and origin.hostname and not origin.path
                        and not origin.query and not origin.fragment and origin.username is None
                        and origin.password is None and (origin.port is None or 1 <= origin.port <= 65535)
                        and not any(char.isspace() for char in value) and not any(char in value for char in '\\?#'))
    except ValueError:
        valid_origin = False
    if not valid_origin:
        result.append('Accounts require the exact public HTTPS origin.')
    if len(values.get('COMMUNIT_ACCOUNT_SECRET', '')) < 32:
        result.append('Configure a separate random account secret of at least 32 characters.')
    if not values.get('COMMUNIT_GOOGLE_CLIENT_ID', '').endswith('.apps.googleusercontent.com') or not values.get('COMMUNIT_GOOGLE_CLIENT_SECRET'):
        result.append('Configure the Google web application credentials.')
    path = Path(values.get('COMMUNIT_ACCOUNTS_DATABASE', ''))
    storage_valid = True
    try:
        if not path.is_absolute() or path.parent != Path('/var/lib/communit/accounts'):
            result.append('Use the separate /var/lib/communit/accounts storage directory.')
            storage_valid = False
        elif any(part.is_symlink() for part in (path, *path.parents)):
            result.append('Account storage cannot traverse links.')
            storage_valid = False
    except OSError:
        result.append('Account storage cannot be inspected by the service user.')
        storage_valid = False
    for key in ('CTF_DATABASE', 'CTF_SOURCES', 'COMMUNIT_OWNER_CONFIG',
                'COMMUNIT_ANALYTICS_DATABASE', 'COMMUNIT_SUBMISSIONS_DATABASE'):
        if values.get(key):
            other = Path(values[key])
            if mail and key in ('COMMUNIT_OWNER_CONFIG', 'COMMUNIT_ANALYTICS_DATABASE', 'COMMUNIT_SUBMISSIONS_DATABASE'):
                # The mail unit masks owner storage. Require its fixed separate
                # location without traversing it; API preflight checks inode/link
                # separation outside this mask before activation.
                if other.parent != Path('/var/lib/communit/owner') or '..' in other.parts:
                    result.append('Mail worker owner paths must use the separate /var/lib/communit/owner directory.')
                continue
            try:
                if path.resolve() == other.resolve() or (path.exists() and other.exists() and path.samefile(other)):
                    result.append('Account storage must not alias listing, configuration or submission storage.')
                    storage_valid = False
            except OSError:
                result.append('Unable to inspect account storage separation.')
                storage_valid = False
    # Reject path aliases before reading even the bounded SQLite header.
    if storage_valid:
        result.extend(storage_errors(path))
    dependencies = ['google-auth']
    if mail:
        sys.path.insert(0, str(Path(__file__).resolve().parents[2]))
        from backend.account_delivery import configured as delivery_configured
        if values.get('COMMUNIT_ACCOUNT_EMAIL_TRANSPORT') == 'azure':
            dependencies.append('azure-communication-email')
        config = {key.removeprefix('COMMUNIT_'): value for key, value in values.items()}
        if values.get('COMMUNIT_ACCOUNT_EMAIL_APPROVED') != '1' or not delivery_configured(config):
            result.append('Account email needs reviewed activation and valid Azure or SMTP configuration.')
        limit = values.get('COMMUNIT_ACCOUNT_EMAIL_DAILY_LIMIT', '100')
        if not limit.isdigit() or not 1 <= int(limit) <= 10000:
            result.append('Set an email daily limit between 1 and 10000.')
    for package in dependencies:
        try:
            importlib.metadata.version(package)
        except importlib.metadata.PackageNotFoundError:
            result.append('Missing Python dependency: ' + package)
    return result


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--mail', action='store_true')
    args = parser.parse_args()
    failures = errors(os.environ, args.mail)
    for failure in failures:
        print('FAIL: ' + failure, file=sys.stderr)
    if failures:
        raise SystemExit(1)
    print('Account preflight passed; no SQLite connection was made and no provider was accessed.')
