"""Local-only provisioning of the single owner. Never accepts a password argument."""
import argparse
import getpass
import json
import os
from pathlib import Path
import re
import secrets
import tempfile

from werkzeug.security import generate_password_hash
from .owner_access import ROOT, read_owner


def write_owner(path, username, password, *, replace=False):
    path = Path(path).resolve()
    if path.suffix.lower() != '.json':
        raise ValueError('Owner configuration must be a dedicated .json file, never a database.')
    protected = [ROOT / 'data/ctfinder.sqlite3', ROOT / 'data/search-motion/local-preview.sqlite3',
                 os.environ.get('CTF_DATABASE'), os.environ.get('CTF_LEARNING_REVIEW_DATABASE'),
                 os.environ.get('COMMUNIT_ANALYTICS_DATABASE')]
    for candidate in protected:
        if candidate:
            other = Path(candidate).resolve()
            if path == other or (path.exists() and other.exists() and path.samefile(other)):
                raise ValueError('Owner configuration must not replace operational data.')
    if not re.fullmatch(r'[A-Za-z0-9_.-]{3,64}', username):
        raise ValueError('Use 3–64 letters, numbers, dots, underscores or hyphens for the username.')
    if not 12 <= len(password) <= 1024:
        raise ValueError('Use a password of 12–1024 characters.')
    if path.exists() and not replace:
        raise ValueError('An owner configuration already exists. Use --reset to replace it.')
    previous = read_owner(path) if path.exists() else None
    if path.exists() and previous is None:
        raise ValueError('Refusing to replace an unrelated or invalid owner configuration. Check its path and permissions.')
    # Keep the analytics salt stable; password hash changes revoke every session.
    value = {'username': username, 'password_hash': generate_password_hash(password, method='scrypt'),
             'secret': previous['secret'] if previous else secrets.token_hex(32)}
    path.parent.mkdir(parents=True, exist_ok=True, mode=0o700)
    fd, temporary = tempfile.mkstemp(prefix='.owner-', dir=path.parent)
    try:
        with os.fdopen(fd, 'w') as output:
            json.dump(value, output)
            output.write('\n')
        if replace:
            os.replace(temporary, path)
        else:
            os.link(temporary, path)  # Atomic create, never overwrite a concurrent setup.
    finally:
        Path(temporary).unlink(missing_ok=True)


def main():
    parser = argparse.ArgumentParser(description='Set up CommunIT’s single owner account locally.')
    parser.add_argument('--username', default='zittomiguel')
    parser.add_argument('--config', default=os.environ.get('COMMUNIT_OWNER_CONFIG', str(ROOT / 'data/owner/config.json')))
    parser.add_argument('--reset', action='store_true', help='Replace owner credentials and revoke existing sessions.')
    args = parser.parse_args()
    if not os.isatty(0):
        parser.error('Run this command in a terminal so the password can be entered privately.')
    try:
        password = getpass.getpass('New owner password (at least 12 characters): ')
        if password != getpass.getpass('Confirm password: '):
            raise ValueError('Passwords did not match. Nothing was changed.')
        write_owner(args.config, args.username, password, replace=args.reset)
    except (OSError, ValueError) as error:
        parser.error(str(error))
    print(f'Owner {args.username} configured. No public accounts are enabled.')


if __name__ == '__main__':
    main()
