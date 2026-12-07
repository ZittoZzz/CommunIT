"""Explicit, browser-facing source credits; never a runtime configuration export.

Validation is local and does not resolve hosts or fetch destinations. Admission
of a real public calendar remains the source configuration's responsibility.
"""
from __future__ import annotations

import re
import unicodedata
from urllib.parse import unquote, urlsplit, urlunsplit


_FIELDS = {'name', 'context', 'url', 'destination', 'category'}
_PUBLIC_FIELDS = ('name', 'context', 'url', 'destination')
_LOCAL_SUFFIXES = ('localhost', 'local', 'internal', 'intranet', 'lan', 'home',
                   'home.arpa', 'localdomain', 'test', 'invalid')
_ENDPOINT = re.compile(r'(^|[/.;_-])(api\d*|feeds?|rss|atom|ical(?:endar)?|ics|graphql)(?=$|[/.;_-])', re.I)
_HOST_LABEL = re.compile(r'[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\Z')


def _text(value, field, limit):
    if (not isinstance(value, str) or any(unicodedata.category(char).startswith('C') for char in value)
            or not value.strip() or len(value.strip()) > limit):
        raise ValueError(f'public_listing {field} requires nonempty text of at most {limit} characters without controls')
    return value.strip()


def _public_url(value):
    value = _text(value, 'url', 2048)
    if any(char.isspace() for char in value) or '\\' in value or '#' in value:
        raise ValueError('public_listing url must be an unambiguous HTTPS page without a fragment')
    try:
        parsed = urlsplit(value)
        hostname = (parsed.hostname or '').encode('idna').decode('ascii').lower()
        port = parsed.port
    except (ValueError, UnicodeError) as exc:
        raise ValueError('public_listing url is malformed') from exc
    # Require a DNS hostname, not numeric/hex IPv4 shorthand or an IP literal.
    labels = hostname.split('.')
    if (parsed.scheme != 'https' or parsed.username is not None or parsed.password is not None
            or port not in (None, 443) or len(hostname) > 253 or len(labels) < 2
            or any(not _HOST_LABEL.fullmatch(label) for label in labels)
            or not re.fullmatch(r'[a-z][a-z0-9-]*[a-z0-9]', labels[-1])
            or any(hostname == suffix or hostname.endswith('.' + suffix) for suffix in _LOCAL_SUFFIXES)):
        raise ValueError('public_listing url requires a public HTTPS hostname without credentials')
    path = parsed.path
    if re.search(r'%(?![0-9a-fA-F]{2})', path):
        raise ValueError('public_listing url contains malformed escaping')
    # Inspect escaped paths too, including nested escapes, without fetching them.
    for _ in range(8):
        decoded = unquote(path)
        if decoded == path:
            break
        path = decoded
    else:
        raise ValueError('public_listing url has excessive escaping')
    if (any(char.isspace() or unicodedata.category(char).startswith('C') for char in path)
            or any(char in path for char in '\\?#') or any(part in ('.', '..') for part in path.split('/'))
            or _ENDPOINT.search(hostname) or _ENDPOINT.search(path)
            or re.search(r'\.(json|xml)(?:[;/]|$)', path, re.I)):
        raise ValueError('public_listing url must be a public page, not an API or feed endpoint')
    if parsed.query or '?' in value:
        if (parsed.query != 'k=c' or hostname not in ('luma.com', 'lu.ma')
                or not re.fullmatch(r'/[A-Za-z0-9_-]+/?', parsed.path)):
            raise ValueError('public_listing url must not contain query parameters except Luma calendar k=c')
    return urlunsplit(('https', hostname, parsed.path or '/', parsed.query, ''))


def validate_public_listing(value):
    """Return normalized explicit metadata, or None for a hidden source.

    Extra keys are rejected rather than silently copied or ignored. The only
    allowed query is Luma's public calendar selector, ``?k=c``; it is not proof
    that a calendar has passed source admission.
    """
    if value is None:
        return None
    if not isinstance(value, dict) or set(value) != _FIELDS:
        raise ValueError('public_listing requires exactly name, context, url, destination and category')
    result = {field: _text(value[field], field, limit)
              for field, limit in (('name', 160), ('context', 300), ('destination', 80))}
    result['category'] = _text(value['category'], 'category', 20)
    if result['category'] not in ('community', 'platform'):
        raise ValueError('public_listing category must be community or platform')
    result['url'] = _public_url(value['url'])
    return result


def public_source_catalogue(sources):
    """Project resolved, enabled sources to safe credits with deterministic rows.

    Missing, hidden, restricted or invalid entries are omitted. A destination is
    shown once, preferring community credit over a platform credit, then the
    alphabetically first complete row. No internal source fields are returned.
    """
    candidates = []
    for source in sources:
        if (not isinstance(source, dict) or source.get('enabled', True) is not True
                or source.get('kind') == 'restricted'):
            continue
        try:
            listing = validate_public_listing(source.get('public_listing'))
        except ValueError:
            continue
        if listing is not None:
            candidates.append(listing)
    candidates.sort(key=lambda row: (row['category'], row['name'].casefold(), row['url'],
                                     row['name'], row['context'], row['destination']))
    catalogue = {'communities': [], 'platforms': []}
    seen = set()
    for row in candidates:
        parsed = urlsplit(row['url'])
        destination = urlunsplit((parsed.scheme, parsed.netloc, parsed.path.rstrip('/'), parsed.query, ''))
        if destination in seen:
            continue
        seen.add(destination)
        group = 'communities' if row['category'] == 'community' else 'platforms'
        catalogue[group].append({field: row[field] for field in _PUBLIC_FIELDS})
    return catalogue
