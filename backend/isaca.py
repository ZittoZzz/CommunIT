"""Public ISACA Manila event pages, without account or private API access.

The recurring calendar supplies links only. Each detail must corroborate its
identity, visible schedule and own physical venue. Online chapter membership
does not establish Philippine participation. Existing CTF gates are retained.
"""
import re
from html import unescape
from datetime import datetime, timedelta, timezone
from urllib.parse import parse_qs, urlsplit
from uuid import UUID

from bs4 import BeautifulSoup

from .domain import canonical_url, norm, region_from
from .event_images import retain_event_image
from .event_text import retain_description
from .luma import community_topic, manila_moment
from .network import FetchError

HOST = 'engage.isaca.org'
PATH = '/manilachapter/events/eventdescription'
HOME = 'https://engage.isaca.org/manilachapter/home'


def event_url(value):
    """Only the event key identifies an edition; Home is navigation state."""
    try:
        url = canonical_url(value or '')
        p = urlsplit(url or '')
        if p.scheme != 'https' or p.hostname != HOST or p.port not in (None, 443) or p.path != PATH:
            return None
        keys = parse_qs(p.query).get('CalendarEventKey', [])
        if len(keys) != 1 or str(UUID(keys[0])) != keys[0].lower():
            return None
        return f'https://{HOST}{PATH}?CalendarEventKey={keys[0].lower()}'
    except (ValueError, TypeError, AttributeError):
        return None


def _schedule(main):
    panels = main.select('[id$="EventLocalTimePanel"][data-start-utc][data-end-utc]')
    if len(panels) != 1:
        raise FetchError('ISACA event schedule is missing or ambiguous')
    panel = panels[0]
    # This reviewed template displays SG at UTC+08. Reject changed offsets or
    # missing zones rather than substituting the chapter's timezone.
    if any(panel.get(k) != '480' for k in ('data-event-offset-minutes', 'data-event-end-offset-minutes')):
        raise FetchError('ISACA event timezone is unsupported or ambiguous')
    parent = BeautifulSoup(str(panel.parent), 'html.parser')
    for node in parent.select('script, .event-viewer-local-time, [id$="CommunityPanel"]'):
        node.decompose()
    visible = re.sub(r'\s+', ' ', parent.get_text(' ', strip=True))
    day = r'([A-Za-z]{3}, [A-Za-z]{3} \d{1,2}, \d{4})'
    clock = r'(\d{2}:\d{2})'
    one = re.fullmatch(r'When:\s*' + day + r' from ' + clock + r' to ' + clock + r' \(SG\)', visible)
    multi = re.fullmatch(r'Starts:\s*' + day + ' ' + clock + r' \(SG\) Ends:\s*' + day + ' ' + clock + r' \(SG\)', visible)
    if one:
        ds, ts, te = one.groups()
        de = ds
    elif multi:
        ds, ts, de, te = multi.groups()
    else:
        raise FetchError('ISACA visible event schedule is unsupported or ambiguous')
    try:
        visible_times = [datetime.strptime(d + ' ' + t, '%a, %b %d, %Y %H:%M').replace(
            tzinfo=timezone(timedelta(hours=8))) for d, t in ((ds, ts), (de, te))]
        if any(value.strftime('%a') != d[:3] for value, d in zip(visible_times, (ds, de))):
            raise ValueError('weekday conflict')
        stored = [datetime.fromisoformat(panel[k].replace('Z', '+00:00'))
                  for k in ('data-start-utc', 'data-end-utc')]
        if any(not v.tzinfo for v in stored) or stored != visible_times or stored[1] < stored[0]:
            raise ValueError('schedule conflict')
    except ValueError as exc:
        raise FetchError('ISACA visible and embedded event dates conflict') from exc
    return manila_moment(panel['data-start-utc']), manila_moment(panel['data-end-utc']), visible


def parse_event(raw, url, source, now):
    url = event_url(url)
    if not url:
        return None, 'Not a supported ISACA Manila event URL'
    soup = BeautifulSoup(raw, 'html.parser')
    def meta(key):
        nodes = soup.select(f'meta[property="{key}"]')
        return unescape(nodes[0].get('content', '')) if len(nodes) == 1 else ''
    headings = soup.select('h1')
    mains = soup.select('#MainCopy_ContentWrapper')
    if (event_url(meta('og:url')) != url or len(headings) != 1 or len(mains) != 1
            or not meta('og:title') or norm(headings[0].get_text(' ', strip=True)) != norm(meta('og:title'))):
        return None, 'ISACA primary identity or unique heading is not corroborated'
    main = mains[0]
    owners = main.select('[id$="EventCommunityLink1"]')
    if (len(owners) != 1 or canonical_url(owners[0].get('href', '')) != HOME
            or owners[0].get_text(' ', strip=True) != 'Manila Chapter' or meta('og:site_name') != 'Manila Chapter'):
        return None, 'ISACA event chapter identity is not corroborated'
    descriptions = main.select('[id$="DescriptionSection"]')
    if len(descriptions) != 1:
        raise FetchError('ISACA event description is missing or ambiguous')
    title = headings[0].get_text(' ', strip=True)
    description = descriptions[0].get_text('\n', strip=True)
    if re.search(r'\b(?:cancelled|canceled|postponed|rescheduled|on hold)\b', title + '\n' + description, re.I):
        return None, 'ISACA event has a schedule-change notice requiring review'
    topic, topic_quote = community_topic(title, description)
    if not topic or topic == 'cybersecurity':
        return None, 'No supported community topic; cybersecurity retains separate competition verification'
    locations = [h for h in main.select('h2') if h.get_text(' ', strip=True) == 'Location']
    if len(locations) != 1:
        return None, 'ISACA event-owned physical location is unavailable'
    location = locations[0].parent
    # The current physical-location row precedes separate online/call sections.
    rows = location.select(':scope > .row:not([id])')
    venue = rows[0].get_text(' ', strip=True) if len(rows) == 1 else ''
    online = ' '.join(n.get_text(' ', strip=True) for n in location.select('#OnlineContainer, #ConferenceCallContainer')).strip()
    # Deliberately narrow to the observed event-owned Makati venue. Never read
    # the identical address in the global chapter footer as event geography.
    if (not re.search(r'\bMakati City\s*$', venue, re.I) or online
            or re.search(r'\b(?:online|virtual|zoom|Singapore|Malaysia|Thailand|Vietnam|Indonesia|Japan|USA|Australia)\b', venue, re.I)):
        return None, 'ISACA event does not establish an unambiguous supported Philippine physical venue'
    start, end, schedule = _schedule(main)
    facts = {'name': title, 'organizer': 'ISACA Manila Chapter', 'geography': 'PH',
             'region': region_from(venue, 'Philippines'), 'topic': topic,
             'format': 'in_person', 'attendance_options': ['Onsite'],
             'start': start, 'end': end, 'competition_date': None, 'deadline': None,
             'submission_deadline': None, 'registration_opens': None,
             'registration_state': 'unknown', 'registration_url': None,
             'organizer_event_url': url, 'price': {'kind': 'unknown'},
             'ticket_options': [], 'eligibility': None, 'account_required': None,
             'summary': None, 'lifecycle': None}
    proof = {field: {'url': url, 'quote': quote} for field, quote in {
        'name': title, 'organizer': 'ISACA chapter event associated with Manila Chapter: ' + HOME,
        'organizer_event_url': 'Matching primary event key and heading: ' + url,
        'topic': topic_quote, 'start': schedule, 'end': schedule,
        'geography': 'Event Location: ' + venue, 'region': 'Event Location: ' + venue,
        'format': 'Event Location: ' + venue,
    }.items()}
    fees = re.search(r'\bCOURSE FEE[S]?\s*:(.+)', description, re.I | re.S)
    amount = r'PHP\s*[1-9][\d,]*(?:\s*\.\d{2})?'
    if (fees and re.search(r'^ISACA Member\s+' + amount + r'\s*$', fees[1], re.I | re.M)
            and re.search(r'^Non-Member\s+' + amount + r'\s*$', fees[1], re.I | re.M)
            and not re.search(r'\b(?:free|waived|previously|formerly|optional|not required)\b', fees[1], re.I)):
        # Paid admission is explicit. Keep member tiers and VAT in the original
        # description rather than publishing a misleading tax-exclusive total.
        facts['price'] = {'kind': 'paid', 'currency': 'PHP'}
        proof['price'] = {'url': url, 'quote': fees[0][:1200]}
    controls = main.select('a[id$="RegisterLink"][href]')
    if len(controls) == 1:
        target = canonical_url(controls[0]['href'])
        if target:
            facts['registration_url'] = target
            proof['registration_url'] = {'url': url, 'quote': 'Advertised registration link; availability unverified: ' + target}
    retain_event_image(raw, url, facts, proof)
    retain_description(facts, proof, description, url)
    return {'url': url, 'title': title, 'external_id': 'isaca:' + parse_qs(urlsplit(url).query)['CalendarEventKey'][0],
            'posted_at': None, 'official': True, 'access': 'full', 'verification_method': 'event_page',
            'kind': 'announcement', 'identity': {'organizer_key': HOME, 'series': 'ISACA chapter event',
                'edition': parse_qs(urlsplit(url).query)['CalendarEventKey'][0], 'region': 'Philippines', 'stage': 'main'},
            'facts': facts, 'field_evidence': proof, 'publisher_leads': [], 'discovery_path': [url]}, \
           'Verified primary ISACA event identity, visible schedule and physical venue; signup remains unconfirmed'
