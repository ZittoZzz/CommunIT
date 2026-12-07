"""Conservative event-specific Philippine location evidence for hidden venues."""
from __future__ import annotations

import re

CITY = r'(?:Metro Manila|Manila|Quezon City|Makati|Taguig|Pasig|Mandaluyong|Cebu(?: City)?|Davao(?: City)?|Iloilo(?: City)?|Bacolod|Baguio|Cagayan de Oro)'
FORM = r'\b(?:meetup|workshop|conference|summit|hackathon|build night|bootcamp|seminar|community day)\b'
# Capture a location phrase, not country mentions in guest biographies/audiences.
LOCATION = re.compile(r'\b(?:join us in|meet us in|takes? place in|will be held in|will take place in|'
                      r'(?:event|workshop|meetup|conference|summit|build night)\s+(?:(?:is|will be)\s+)?(?:held\s+)?(?:in|at)|'
                      r'venue\s*:|location\s*:)\s*([^\n.!?;]+)', re.I)
PHRASE = re.compile(r'(?:the\s+)?Philippines\b|(?:' + CITY + r')\s*,\s*(?:the\s+)?Philippines\b', re.I)


def philippine_location(event, title, description):
    """Return (confirmed/title/None, retained excerpt).

    City-bearing event titles establish PH scope without inventing a venue.
    Structured foreign locations and conflicting/superseded text win over hints.
    """
    address = event.get('geo_address_info') or {}
    if not isinstance(address, dict):
        return None, ''
    countries = [str(address.get(k) or '').strip().casefold() for k in ('country_code', 'country')]
    if any(c and c not in ('ph', 'philippines') for c in countries):
        return None, ''
    if any(c in ('ph', 'philippines') for c in countries):
        return 'confirmed', ''  # Caller cites the structured address.
    if event.get('location_type') != 'offline':
        return None, ''
    narrative = re.split(r'(?im)^\s*(?:organi[sz]ers?|hosts?|sponsors?|partners?|speaker bios?)\s*:|'
                         r'^\s*About\s+(?!(?:(?:this|the)\s+)?(?:event|workshop|meetup|conference)\b)', description)[0]
    combined = title + '\n' + narrative
    # Refuse to choose between old, negated, virtual, or conflicting locations.
    for sentence in re.split(r'\n|(?<=[.!?])\s+', combined):
        if (re.search(r'\b(?:not|no longer|originally|previously|last year|previous event|moved|relocated|instead|cancelled|canceled)\b', sentence, re.I)
                and (LOCATION.search(sentence) or re.search(r'\bPhilippines\b|' + CITY, sentence, re.I))):
            return None, ''
    matches = list(LOCATION.finditer(combined))
    confirmed = []
    for match in matches:
        phrase = match[1].strip()
        country = PHRASE.match(phrase)
        if country:
            # A second venue/country in the same claim is not resolved here.
            tail = phrase[country.end():]
            if re.search(r'\b(?:or|and|but|then|now|rather)\b', tail, re.I):
                return None, ''
            confirmed.append(match[0])
        elif not re.fullmatch(CITY + r'(?:\s*[,—-]\s*(?:address|venue).*)?', phrase, re.I):
            return None, ''
    if confirmed:
        cities = {m[0].casefold() for claim in confirmed for m in re.finditer(CITY, claim, re.I)}
        if len(cities) > 1:
            return None, ''
        return 'confirmed', confirmed[0]
    # An offline event's own city-bearing title is sufficient for PH scope.
    # An address need not be public, but explicit contrary evidence still wins.
    city = re.search(r'\b' + CITY + r'\b', title, re.I)
    if not city or not re.search(FORM, title, re.I):
        return None, ''
    if address.get('city') and not re.fullmatch(CITY, str(address['city']).strip(), re.I):
        return None, ''
    suffix = title[city.end():]
    if re.match(r'\s*,\s*(?!Philippines\b)[A-Za-z]', suffix, re.I):
        return None, ''
    # Explicit "in/at <elsewhere>" cannot be overridden by a community name.
    for place in re.finditer(r'\b(?:in|at)\s+([A-Za-z]+(?:\s+[A-Za-z]+)*)', title, re.I):
        if not re.fullmatch(CITY + r'|Philippines', place[1], re.I):
            return None, ''
    return 'title', title
