"""Evidence from explicit event fact lists and country-round programme cards.

No publisher names, event titles, reference URLs or expected dates live here.
Only self-canonical pages and their own labelled sections supply facts.
"""
import re
import math
from urllib.parse import urljoin, urlsplit

from bs4 import BeautifulSoup

from .domain import canonical_url, norm, parse_moment, region_from, manila_day, MANILA
from .event_text import retain_description
from .luma import community_topic
from .network import FetchError


def text(node):
    return node.get_text(' ', strip=True) if node else ''


def labelled_values(main):
    values = {}
    for dt in main.select('dt'):
        dd = dt.find_next_sibling('dd')
        if dd:
            values.setdefault(text(dt).lower(), set()).add(text(dd))
    for label in main.select('p'):
        if text(label).lower() not in ('call for teams', 'country demo day', 'language'):
            continue
        value = label.find_next_sibling(['div', 'p'])
        if value:
            values.setdefault(text(label).lower(), set()).add(text(value))
    if any(len(v) != 1 for v in values.values()):
        raise FetchError('Conflicting labelled event facts; no value selected')
    return {k: next(iter(v)) for k, v in values.items()}


def date_only(value):
    # Weekday annotations do not add time precision. Reject ranges rather than
    # selecting one endpoint as the event's date.
    value = re.sub(r'^(?:Mon|Tue|Wed|Thu|Fri|Sat|Sun)(?:day)?\s+', '', value.strip(), flags=re.I)
    value = value.split(' · ')[0]
    parsed = parse_moment(value)
    return parsed if parsed.get('precision') == 'date' else None


def linked_ticket_offer(raw, url, title, start):
    """Read one matching Odoo ticket widget, never another event's offer.

    The platform's date is used only to cross-check the already confirmed
    calendar day. Its naive internal timestamps do not supply event times.
    """
    soup = BeautifulSoup(raw, 'html.parser')
    day = start.get('value') if start else None
    dates = {t.get('datetime', '')[:10] for t in soup.select('time[data-oe-expression="event.date_begin"]')}
    if not day or dates != {day}:
        return None
    offers = []
    for widget in soup.select('.o_wevent_registration_single'):
        names = [text(n) for n in widget.select('[itemprop="name"]')]
        prices = [text(n) for n in widget.select('[itemprop="price"]')]
        currencies = [text(n) for n in widget.select('[itemprop="priceCurrency"]')]
        if (names != ['Registration for ' + title] or len(prices) != 1 or len(currencies) != 1
                or not re.fullmatch(r'[A-Z]{3}', currencies[0])):
            continue
        try:
            amount = float(prices[0])
        except ValueError:
            continue
        if math.isfinite(amount) and amount > 0:
            offers.append({'kind': 'paid', 'amount': amount, 'currency': currencies[0]})
    if len(offers) != 1:
        return None
    return offers[0], f'Matching event ticket: Registration for {title}; event calendar day {day}; advertised {offers[0]["currency"]} {offers[0]["amount"]}; inventory and signup unverified'


def parse_event(raw, url, source, now, client=None):
    soup = BeautifulSoup(raw, 'html.parser')
    canonical = soup.select_one('link[rel="canonical"]')
    if not canonical or canonical_url(urljoin(url, canonical.get('href', ''))) != canonical_url(url):
        return None, 'Labelled event page does not confirm its canonical URL'
    main = soup.find('main')
    if not main:
        return None, 'Labelled primary event content unavailable'
    for n in main.select('script,style,nav,aside,footer,header'):
        n.decompose()
    fields = labelled_values(main)
    headings = list(dict.fromkeys(text(h) for h in main.select('h1') if text(h)))
    if len(headings) != 1:
        return None, 'A unique primary event heading is required'
    title = headings[0]
    own_description = '\n'.join(dict.fromkeys(text(p) for p in main.select('p') if text(p)))
    start = end = deadline = opens = None
    state = 'unknown'
    state_quote = None
    facts_proof = {}
    if all(k in fields for k in ('date', 'venue', 'organized by')):
        if not any({'date', 'venue', 'organized by'} <= {text(t).lower() for t in dl.select('dt')}
                   for dl in main.select('dl')):
            return None, 'Event labels must belong to one primary fact list'
        start = date_only(fields['date'])
        if not start:
            return None, 'Labelled event date is absent, ambiguous or a range'
        venue, organizer = fields['venue'], fields['organized by']
        if not re.search(r'\bPhilippines\b', venue, re.I):
            return None, 'Labelled event venue does not establish Philippine scope'
        if not re.search(r'\b(?:in[- ]person|face[- ]to[- ]face|onsite)\b', text(main), re.I):
            return None, 'Labelled event attendance is unconfirmed'
        mode = 'in_person'
        facts_proof = {'start': 'Date: ' + fields['date'], 'geography': 'Venue: ' + venue,
                       'format': 'Primary event declares in-person attendance; Venue: ' + venue,
                       'organizer': 'Organized by: ' + organizer}
        region = region_from(venue, 'Philippines')
    elif all(k in fields for k in ('call for teams', 'country demo day')):
        # The heading and own introductory round statement must agree. A
        # global programme's footer/country navigation cannot establish scope.
        if title != 'Philippines' or not re.search(r'\bPhilippines round\b[^\n]*\bonline\b', own_description, re.I):
            return None, 'Country round does not establish Philippine online participation'
        parts = fields['call for teams'].split(' to ')
        if len(parts) != 2:
            return None, 'Country application window is ambiguous'
        opens, deadline = map(date_only, parts)
        if not opens or not deadline or opens['value'] > deadline['value']:
            return None, 'Country application dates are unavailable or reversed'
        home = next((a for a in soup.select('header a[href]')
                     if canonical_url(urljoin(url, a['href'])) == f'{urlsplit(url).scheme}://{urlsplit(url).netloc}/'), None)
        organizer = text(home)
        page_title = text(soup.title).split('|')[0].strip()
        if not organizer or not re.search(r'\bhackathon\b', page_title, re.I) or title not in page_title:
            return None, 'Country programme identity is not corroborated by its page title and publisher'
        title = page_title
        mode, region = 'online', 'Philippines'
        # "Between X and Y" is an unresolved choice, not a continuous event.
        demo = fields['country demo day']
        start = None if re.search(r'\bbetween\b|\bto\b|[–—]', demo, re.I) else date_only(demo.split(', in ')[0])
        today = now.astimezone(MANILA).date()
        state = 'not_yet_open' if manila_day(opens) > today else 'closed' if manila_day(deadline) < today else 'unknown'
        facts_proof = {'geography': re.search(r'[^\n]*\bPhilippines round\b[^\n]*', own_description, re.I)[0],
                       'format': 'Country round introduction explicitly declares online attendance',
                       'organizer': 'Country programme published by ' + organizer,
                       'deadline': 'Call for teams: ' + fields['call for teams'],
                       'registration_opens': 'Call for teams: ' + fields['call for teams']}
        if start:
            facts_proof['start'] = 'Country demo day: ' + demo
        state_quote = 'Call for teams: ' + fields['call for teams'] + '; no open registration action inferred'
    else:
        return None, 'Supported labelled event sections unavailable'
    topic, topic_quote = community_topic(title, own_description)
    if not topic or topic == 'cybersecurity':
        return None, 'No supported community topic; cybersecurity retains separate competition verification'
    facts = {'name': title, 'organizer': organizer, 'geography': 'PH', 'region': region,
             'topic': topic, 'format': mode, 'attendance_options': ['Online' if mode == 'online' else 'Onsite'],
             'start': start, 'end': end, 'competition_date': None, 'deadline': deadline,
             'registration_opens': opens, 'submission_deadline': None, 'registration_state': state,
             'registration_url': None, 'organizer_event_url': url, 'price': {'kind': 'unknown'},
             'ticket_options': [], 'eligibility': None, 'account_required': None, 'summary': None,
             'lifecycle': None}
    if 'country demo day' in fields and not start:
        facts['summary'] = 'Country demo day: ' + fields['country demo day'] + '. Exact event date is unconfirmed. Applications have a separate cutoff.'
        facts_proof['summary'] = facts['summary']
    if mode == 'in_person' and re.search(r'\bTBA\b|to be announced|to be confirmed', fields.get('venue', ''), re.I):
        facts['exact_venue_unconfirmed'] = True
    proof = {k: {'url': url, 'quote': v} for k, v in facts_proof.items()}
    for k, v in {'name': title, 'topic': topic_quote, 'region': facts_proof['geography'],
                 'organizer_event_url': 'Primary self-canonical event page: ' + url}.items():
        proof[k] = {'url': url, 'quote': v}
    if state_quote:
        proof['registration_state'] = {'url': url, 'quote': state_quote}
    if mode == 'in_person':
        targets = list(dict.fromkeys(canonical_url(urljoin(url, a['href'])) for a in main.select('a[href]')
                       if re.fullmatch(r'Register(?: now)?|Buy tickets?|Get tickets?', text(a), re.I)))
        targets = [target for target in targets if target and target != canonical_url(url)]
        if len(targets) == 1:
            ticket_url = targets[0]
            facts['registration_url'] = ticket_url
            proof['registration_url'] = {'url': url, 'quote': 'Organizer-linked ticket page; signup availability unverified: ' + ticket_url}
            if client:
                try:
                    ticket_raw = client.public_page(ticket_url, allowed_hosts=[urlsplit(ticket_url).hostname])
                    offer = linked_ticket_offer(ticket_raw, ticket_url, title, start)
                    if offer:
                        facts['price'], quote = offer
                        proof['price'] = {'url': ticket_url, 'quote': quote}
                except FetchError:
                    # PublicPages records the failed secondary read. It must
                    # not turn a verified event schedule into a guessed fee.
                    facts['ticket_terms_unconfirmed'] = True
    retain_description(facts, proof, own_description, url)
    return {'url': url, 'title': title, 'external_id': 'semantic:' + norm(title), 'posted_at': None,
            'official': True, 'access': 'full', 'verification_method': 'event_page', 'kind': 'announcement',
            'identity': {'organizer_key': urlsplit(url).netloc, 'series': 'labelled community event',
                         'edition': title, 'region': 'Philippines', 'stage': 'country' if mode == 'online' else 'main'},
            'facts': facts, 'field_evidence': proof, 'publisher_leads': [], 'discovery_path': [url]}, \
           'Verified labelled primary event facts; application dates remain separate from event dates'
