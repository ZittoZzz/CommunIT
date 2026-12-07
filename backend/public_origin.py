"""Validate an explicitly configured browser origin without trusting proxy headers."""
from urllib.parse import urlsplit


def public_origin(value):
    if not value:
        return ''
    try:
        parsed = urlsplit(value)
        port = parsed.port
    except (TypeError, ValueError):
        raise ValueError('COMMUNIT_PUBLIC_ORIGIN must be an HTTP(S) origin.') from None
    if (not isinstance(value, str) or any(character.isspace() for character in value)
            or parsed.scheme not in ('http', 'https') or not parsed.hostname
            or parsed.username is not None or parsed.password is not None
            or parsed.path not in ('', '/') or parsed.query or parsed.fragment
            or '?' in value or '#' in value or '\\' in value
            or any(ord(character) < 32 for character in value)
            or (port is not None and not 1 <= port <= 65535)):
        raise ValueError('COMMUNIT_PUBLIC_ORIGIN must be an HTTP(S) origin without credentials, path, query or fragment.')
    return value.rstrip('/')
