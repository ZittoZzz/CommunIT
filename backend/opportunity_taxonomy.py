"""Source-independent labels derived from saved event-owned evidence.

Labels aid discovery, never establish attendance eligibility or new event facts.
The projection backfills existing records without rewriting their revisions.
"""
import re
import unicodedata
from urllib.parse import urlsplit

TYPES = ('meetup', 'training', 'competition', 'cert_perk', 'job_fair', 'conference', 'unknown')


def normalize(event):
    title = unicodedata.normalize('NFKC', str(event.get('name') or ''))
    description = unicodedata.normalize('NFKC', str(event.get('description') or event.get('summary') or ''))
    url = event.get('organizer_event_url') or event.get('announcement_url') or ''
    evidence = {}
    kind = 'unknown'
    patterns = [
        ('competition', r'\b(hackathon|ctf|capture the flag|competition|contest)\b'),
        ('job_fair', r'\b(job fair|career fair|internship fair|ojt fair|recruitment fair)\b'),
        ('cert_perk', r'\b(exam voucher|certification voucher|free exam)\b'),
        ('training', r'\b(workshop|training|course|boot\s?camp|masterclass|upskilling|seminar|webinar)\b'),
        ('conference', r'\b(conference|summit|devfest)\b'),
        ('meetup', r'\b(meetup|meet.up|networking night|community gathering|watch party|watch & build party|build night|hangout|roundtable|salon|mixer|user group event|year.end celebration)\b'),
    ]
    for label, pattern in patterns:
        if re.search(pattern, title, re.I):
            kind = label; evidence['type'] = {'url': url, 'quote': title}; break
    if kind == 'unknown':
        match = re.search(r'\b(course description|training program|learning objectives|after the workshop)\b', description, re.I)
        if match:
            kind = 'training'; evidence['type'] = {'url': url, 'quote': match[0]}
    if kind == 'unknown':
        for label, pattern in [
            ('training', r'\b(?:a|an|this|our)\s+(?:(?:free|online|hands-on|introductory|beginner)\s+)*(?:workshop|training|course|webinar|seminar)\b|\bhands-on[^.!?\n]{0,80}\b(?:workshop|session)\b'),
            ('meetup', r'\b(?:community|year-end|exclusive) gathering\b|\bdigital nomad mixer\b|\bco-work\b'),
            ('conference', r'\b(?:this|our|the annual) (?:conference|summit)\b')]:
            match = re.search(pattern, description[:1200], re.I)
            if match:
                kind = label; evidence['type'] = {'url': url, 'quote': match[0]}; break
    price = event.get('price') or {}
    cost = price.get('kind') if isinstance(price, dict) and price.get('kind') in ('free', 'paid') else 'unknown'
    fee = re.search(r'(?im)^\s*(?:[^\w\s]*\s*)?(?:course|training|workshop|tuition) fee\s*:\s*(?:₱|PHP\s*|USD\s*|US\$\s*|\$)\s*([\d,]+(?:\.\d+)?)', description)
    cost_conflict = bool(fee and float(fee[1].replace(',', '')) > 0 and cost == 'free')
    if cost_conflict:
        cost = 'unknown'; evidence['cost_conflict'] = {'url': url, 'quote': fee[0]}
    elif (event.get('field_evidence') or {}).get('price'):
        evidence['cost'] = event['field_evidence']['price']
    funding = event.get('funding') or {}
    subsidized = (isinstance(funding, dict) and funding.get('kind') == 'subsidized'
                  and funding.get('guaranteed') is True and bool(funding.get('eligibility'))
                  and bool((event.get('field_evidence') or {}).get('funding', {}).get('quote')))
    if subsidized:
        evidence['funding'] = event['field_evidence']['funding']
    mode = {'in_person': 'onsite', 'online': 'online', 'hybrid': 'hybrid'}.get(event.get('format'), 'unknown')
    return {'version': 1, 'type': kind, 'cost': cost,
            'subsidized': subsidized, 'cost_conflict': cost_conflict, 'mode': mode,
            'region': event.get('region') or None, 'evidence': evidence}


def platform(event):
    host = urlsplit(event.get('organizer_event_url') or event.get('announcement_url') or '').hostname or ''
    if host in ('luma.com', 'lu.ma') or host.endswith('.luma.com'): return 'Luma'
    if host == 'meetup.com' or host.endswith('.meetup.com'): return 'Meetup'
    return host.removeprefix('www.') or 'Unconfirmed'


def source_mix(events):
    counts = {}
    for event in events:
        label = platform(event); counts[label] = counts.get(label, 0) + 1
    total = len(events)
    return {'denominator': total, 'basis': 'Unique saved public listings by primary publication platform, not discovery route.',
            'platforms': [{'platform': key, 'count': value, 'percent': round(value * 100 / total, 1)} for key, value in sorted(counts.items())],
            'non_luma_percent': round((total - counts.get('Luma', 0) - counts.get('Unconfirmed', 0)) * 100 / total, 1) if total else None,
            'target_non_luma_percent': [40, 50]}
