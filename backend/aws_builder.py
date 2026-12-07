"""Public AWS Builder event pages; directory cards supply links, never facts."""
import re
from datetime import datetime, timedelta, timezone
from urllib.parse import urlsplit, urljoin
from bs4 import BeautifulSoup
from .domain import canonical_url, region_from
from .event_text import retain_description
from .luma import community_topic, manila_moment
from .network import FetchError

HOST = 'builder.aws.com'
EVENT_PATH = re.compile(r'/connect/event/([0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12})/?', re.I)


def event_url(value):
    try:
        p = urlsplit(value or '')
        match = EVENT_PATH.fullmatch(p.path)
        if p.scheme == 'https' and p.hostname == HOST and p.port in (None, 443) and not p.username and not p.password and match:
            return f'https://{HOST}/connect/event/{match[1].lower()}'
    except (ValueError, TypeError):
        pass
    return None


def text(node):
    return node.get_text('\n', strip=True) if node else ''


def inspect_directory(raw, url):
    if urlsplit(url).hostname != HOST or urlsplit(url).path != '/connect/events':
        return None
    from .luma_discovery import Directory
    soup = BeautifulSoup(raw, 'html.parser')
    main = soup.find('main')
    if not main or [text(h) for h in main.select('h1')] != ['Events']:
        raise FetchError('AWS public directory heading unavailable')
    buttons = [b.get_text(' ', strip=True) for b in main.select('button')]
    if 'Philippines' not in buttons:
        raise FetchError('AWS directory country filter is missing or changed')
    links = list(dict.fromkeys(target for a in main.select('a[href]')
                              if (target := event_url(urljoin(url, a['href'])))))
    if not links and not re.search(r'(?m)^No events found[.!]?$', text(main)):
        raise FetchError('AWS directory has no readable cards or explicit empty state')
    incomplete = any(re.fullmatch(r'Load more|Show more|Next', b, re.I) for b in buttons)
    return Directory('aws_builder', links, incomplete)


def parse_event(raw, url, source, now):
    url = event_url(url)
    soup = BeautifulSoup(raw, 'html.parser')
    canonical = soup.select_one('link[rel="canonical"]')
    main = soup.find('main')
    if not url or not canonical or event_url(canonical.get('href')) != url or not main:
        raise FetchError('AWS event canonical identity or public main content unavailable')
    headings = main.select('h1')
    about = main.select('[role="tabpanel"][id$="-about-panel"]')
    if len(headings) != 1 or len(about) != 1 or not text(about[0]):
        raise FetchError('AWS public event heading or About panel missing or ambiguous')
    title = headings[0].get_text(' ', strip=True)
    header = headings[0].parent
    header_text = text(header)
    if not re.search(r'(?m)^Public$', header_text):
        return None, 'AWS event does not declare public visibility'
    paragraphs = about[0].select('p, [class*="_paragraph_"]')
    description = '\n'.join(p.get_text(' ', strip=True) for p in paragraphs) if paragraphs else text(about[0])
    topic, topic_quote = community_topic(title, description)
    if not topic or topic == 'cybersecurity':
        return None, 'AWS event lacks supported technical subject or requires separate CTF verification'
    # Scope comes from this event's own physical location, not the PH filter.
    pins = header.select('[class*="name-location-pin"]')
    location_heading = [h for h in main.select('h3') if text(h) == 'Location']
    if len(pins) != 1 or len(location_heading) != 1:
        return None, 'AWS physical event location is unavailable'
    city_region = pins[0].parent.get_text(' ', strip=True)
    location = text(location_heading[0].parent).removeprefix('Location\n')
    # Require an explicit, fully named Philippine region at the end of the
    # event's location row. A city/community name alone is insufficient.
    regions = r'(?:Metro Manila|National Capital Region|Cordillera Administrative Region|Ilocos Region|Cagayan Valley|Central Luzon|Calabarzon|Mimaropa|Bicol Region|Western Visayas|Central Visayas|Eastern Visayas|Zamboanga Peninsula|Northern Mindanao|Davao Region|Soccsksargen|Caraga|Bangsamoro|Negros Island Region)'
    place = re.fullmatch(r'(.+?),\s*(' + regions + r')(?:,\s*Philippines)?', city_region, re.I)
    if not place or place[2].casefold() not in location.casefold():
        return None, 'AWS event-owned location does not corroborate Philippine physical scope'
    clocks = header.select('[class*="name-calendar"]')
    schedule = clocks[0].parent.get_text(' ', strip=True) if len(clocks) == 1 else ''
    match = re.fullmatch(r'([A-Za-z]+ \d{1,2}, \d{4})\s*·\s*(\d{1,2}:\d{2} [AP]M)\s*[-–]\s*(\d{1,2}:\d{2} [AP]M) GMT([+-]\d{1,2})(?::(\d{2}))?', schedule)
    if not match:
        raise FetchError('AWS visible event schedule missing, multi-day or unsupported')
    day, first, last, hours, minutes = match.groups()
    offset = int(hours) * 60 + (int(minutes or 0) * (-1 if hours.startswith('-') else 1))
    if abs(offset) > 14 * 60 or int(minutes or 0) >= 60:
        raise FetchError('AWS event timezone is invalid')
    zone = timezone(timedelta(minutes=offset))
    try:
        times = [datetime.strptime(day + ' ' + clock, '%B %d, %Y %I:%M %p').replace(tzinfo=zone) for clock in (first, last)]
    except ValueError as exc:
        raise FetchError('AWS event date is invalid') from exc
    if times[1] < times[0]:
        raise FetchError('AWS event end precedes start; no overnight date inferred')
    start, end = [manila_moment(t.isoformat()) for t in times]
    host_headings = [h for h in main.select('h3') if text(h) == 'Hosts']
    hosts = text(host_headings[0].parent).splitlines()[1:] if len(host_headings) == 1 else []
    names = [hosts[i - 1] for i, value in enumerate(hosts) if i and value in ('Host', 'Co-host')]
    if not names:
        raise FetchError('AWS public event hosts are unavailable')
    org = re.search(r'(?im)^[^\w\n]*Organized by\s+([^\n]+)', description)
    organizer = re.split(r'\s+(?:with support from|in partnership with)\b', org[1], maxsplit=1, flags=re.I)[0].strip(' ,') if org else ', '.join(dict.fromkeys(names))
    buttons = [b.get_text(' ', strip=True) for b in header.select('button')]
    closed = next((b for b in buttons if b.startswith('Registration closed')), None)
    # A sign-in/register prompt is not proof of available inventory.
    state = 'closed' if closed or times[1] <= now else 'unknown'
    from .opportunity_pages import _price
    price, price_quote = _price(description)
    hidden = 'Only attendees can view event location details.' in location
    facts = {'name': title, 'organizer': organizer, 'geography': 'PH',
             'region': region_from(place[2], place[2]), 'topic': topic, 'format': 'in_person',
             'start': start, 'end': end, 'deadline': None, 'registration_state': state,
             'registration_url': url, 'organizer_event_url': url, 'price': price,
             'attendance_options': [], 'venue_needs_confirmation': hidden,
             'venue': None if hidden else {'name': location.split(',')[0].strip(), 'city': place[1]},
             'eligibility': None, 'account_required': None, 'lifecycle': None}
    quotes = {'name': title, 'organizer': 'Organized by ' + organizer if org else 'Public event Hosts: ' + ', '.join(names),
              'geography': city_region, 'region': city_region, 'format': 'Event Location: ' + location,
              'start': schedule, 'end': schedule, 'topic': topic_quote,
              'organizer_event_url': url, 'registration_url': 'Public event page; registration requires an account check'}
    if not hidden:
        quotes['venue'] = location
    if closed or state == 'closed':
        quotes['registration_state'] = closed or 'Confirmed event end has passed: ' + end['value']
    if price_quote:
        quotes['price'] = price_quote
    proof = {field: {'url': url, 'quote': quote} for field, quote in quotes.items()}
    cover = header.select_one('img[class*="event-cover-image"]')
    if cover and cover.get('alt') == title and canonical_url(cover.get('src', '')):
        facts.update(image_url=cover['src'], image_source_url=url)
        proof['image_url'] = proof['image_source_url'] = {'url': url, 'quote': 'Event cover: ' + cover['src']}
    retain_description(facts, proof, description, url)
    identifier = url.rsplit('/', 1)[-1]
    return {'url': url, 'title': title, 'external_id': 'aws-builder:' + identifier,
            'posted_at': None, 'access': 'full', 'official': True, 'verification_method': 'event_page',
            'kind': 'announcement', 'identity': {'organizer_key': 'aws-builder:' + identifier,
                'series': 'AWS Builder event', 'edition': identifier, 'region': 'Philippines', 'stage': 'main'},
            'facts': facts, 'field_evidence': proof, 'publisher_leads': [], 'discovery_path': [url]}, \
           'Verified public AWS event identity, visible schedule and own Philippine location'
