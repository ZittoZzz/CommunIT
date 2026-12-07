"""Conservative read-time reconciliation of verified web-directory mirrors.

Keep stored identities, announcements and revisions intact. A title alone is
never enough, and two distinct platform event IDs must never collapse.
"""
from datetime import datetime, timezone
import json
from urllib.parse import urlsplit

from .verification import event_page_verified, meetup_id


def text(value):
    return ' '.join(value.casefold().split()) if isinstance(value, str) else ''


def instant(value):
    if not isinstance(value, dict) or value.get('precision') != 'datetime':
        return None
    try:
        stamp = datetime.fromisoformat(value['value'].replace('Z', '+00:00'))
        return stamp.astimezone(timezone.utc).isoformat() if stamp.tzinfo else None
    except (KeyError, TypeError, ValueError, AttributeError):
        return None


def mirror_signature(payload):
    """Require matching primary facts, full copied description and named venue."""
    if not event_page_verified(payload):
        return None
    facts = payload.get('facts') or {}
    proof = payload.get('field_evidence') or {}
    url = payload.get('url')
    required = ('name', 'organizer', 'description', 'start', 'end', 'format')
    if any(not isinstance(proof.get(k), dict) or proof[k].get('url') != url
           or not proof[k].get('quote') for k in required):
        return None
    if (facts.get('format') != 'in_person' or facts.get('geography') != 'PH'
            or facts.get('date_conflicts') or facts.get('lifecycle') in ('cancelled', 'canceled', 'postponed')):
        return None
    name, organizer, description = (text(facts.get(k)) for k in required[:3])
    start, end = (instant(facts.get(k)) for k in ('start', 'end'))
    if not name or not organizer or len(description) < 80 or not start or not end or end <= start:
        return None
    # Only the event's retained structured location, never organizer addresses.
    quote = proof['format']['quote']
    if not isinstance(quote, str) or not quote.startswith('Schema.org eventAttendanceMode='):
        return None
    try:
        location = json.loads(quote.split('; location=', 1)[1])
    except (ValueError, IndexError):
        return None
    if not isinstance(location, dict) or not isinstance(location.get('address'), dict):
        return None
    address = location['address']
    country, city = text(address.get('addressCountry')), text(address.get('addressLocality'))
    # Some directories append the street address to the venue's name.
    venue = text(location.get('name')).split(',', 1)[0].strip()
    if country not in ('ph', 'philippines') or not city or not venue:
        return None
    return (name, organizer, description, start, end, city, venue), text(address.get('streetAddress'))


def fold_directory_mirrors(groups):
    """Fold only a unique web-directory → platform match; no fuzzy title merges."""
    platforms, mirrors = {}, []
    for key, (event, rows) in groups.items():
        verified = [(row, json.loads(row['payload'])) for row in rows]
        verified = [(row, p) for row, p in verified if event_page_verified(p)]
        if not verified:
            continue
        row, payload = max(verified, key=lambda item: (item[0]['last_seen'], item[0]['id']))
        signature = mirror_signature(payload)
        if not signature:
            continue
        identity = payload.get('identity') or {}
        host = urlsplit(payload['url']).hostname
        if meetup_id(payload['url']):
            platforms.setdefault(signature[0], []).append((key, signature[1], host))
        elif identity.get('series') == 'web event' and str(identity.get('organizer_key', '')).startswith('web:'):
            mirrors.append((key, signature, host))
    result = {key: (event, list(rows)) for key, (event, rows) in groups.items()}
    for key, (signature, street), host in mirrors:
        candidates = platforms.get(signature, [])
        # Multiple identical platform sessions are ambiguous; do not pick one.
        if len(candidates) != 1:
            continue
        target, other_street, other_host = candidates[0]
        if host == other_host or street and other_street and street != other_street:
            continue
        event, rows = result[target]
        mirror_event, mirror_rows = result.pop(key)
        result[target] = ({**dict(event), '_directory_mirror': True,
                           'first_seen': min(event['first_seen'], mirror_event['first_seen'])}, rows + mirror_rows)
    return result
