"""Synthetic chapter templates; no real event IDs or discovery seeds."""
from datetime import datetime, timezone

import pytest

from backend.isaca import event_url, parse_event
from backend.network import FetchError
from backend.opportunity_pages import primary_event_url, page_event_links, verify_page
from backend.opportunity_search import opportunity_search

KEY = '11111111-2222-4333-8444-555555555555'
URL = 'https://engage.isaca.org/manilachapter/events/eventdescription?CalendarEventKey=' + KEY
ROOT = 'https://engage.isaca.org/manilachapter/events/calendar'
NOW = datetime(2035, 12, 1, tzinfo=timezone.utc)
SOURCE = {'id': 'chapter-example', 'name': 'Chapter example', 'kind': 'opportunity_calendar',
          'url': ROOT, 'allow_external_pages': True, 'listing_scope': 'philippines',
          'window_days': 45, 'max_pages': 8,
          'directory_links': {'container': 'main', 'card': 'article', 'link': 'h3 a'}}


def page():
    return f'''<meta property="og:url" content="{URL}&amp;Home=/manilachapter/events/calendar">
    <meta property="og:title" content="AI Practitioners Workshop">
    <meta property="og:site_name" content="Manila Chapter"><h1>AI Practitioners Workshop</h1>
    <div id="MainCopy_ContentWrapper"><div>
    <span id="ctl_EventWhenSpan">When:</span> Wed, Dec 5, 2035 from 08:00 to 17:00 (SG)
    <div id="ctl_EventLocalTimePanel" class="event-viewer-local-time"
    data-start-utc="2035-12-05T00:00:00Z" data-end-utc="2035-12-05T09:00:00Z"
    data-event-offset-minutes="480" data-event-end-offset-minutes="480">Your local time:</div>
    <div id="ctl_CommunityPanel">Associated with <a id="ctl_EventCommunityLink1"
    href="https://engage.isaca.org/manilachapter/home">Manila Chapter</a></div></div>
    <div id="ctl_DescriptionSection"><p>Hands-on artificial intelligence training.</p>
    <p>COURSE FEE:</p><p>ISACA Member Php1,000.00</p><p>Non-Member Php2,000.00</p>
    <p>Fees are subject to 12% VAT</p></div>
    <div><h2>Location</h2><div class="row"><div>Training Center, Makati City</div></div>
    <div id="OnlineContainer"></div><div id="ConferenceCallContainer"></div></div>
    <a id="ctl_RegisterLink" href="https://forms.example/registration">Register Now</a></div>
    <footer>Manila Chapter office, Makati City, Philippines</footer>'''


def test_primary_fact_evidence_and_unknown_signup_preserved():
    ann, _ = verify_page(page(), URL, SOURCE, None, NOW)
    assert ann['facts']['start']['value'] == '2035-12-05T08:00:00+08:00'
    assert ann['facts']['end']['value'] == '2035-12-05T17:00:00+08:00'
    assert ann['facts']['price'] == {'kind': 'paid', 'currency': 'PHP'}
    assert '12% VAT' in ann['facts']['description']
    assert 'amount' not in ann['facts']['price']
    assert ann['facts']['registration_state'] == 'unknown'
    assert ann['facts']['deadline'] is None and ann['facts']['eligibility'] is None
    assert ann['verification_method'] == 'event_page'
    assert all(p['url'] == URL for p in ann['field_evidence'].values())


def test_navigation_aliases_preserve_event_identity_and_distinct_editions():
    assert primary_event_url(URL + '&Home=/other&CommunityKey=chapter') == URL
    assert event_url(URL + '&CalendarEventKey=' + KEY) is None
    assert event_url(URL.replace(KEY, 'not-a-uuid')) is None
    assert event_url(URL.replace('engage.isaca.org', 'unrelated.example')) is None
    assert event_url(URL.replace('https:', 'http:')) is None
    changed = KEY[:-1] + '6'
    a, _ = parse_event(page(), URL, SOURCE, NOW)
    b, _ = parse_event(page().replace(KEY, changed), URL.replace(KEY, changed), SOURCE, NOW)
    assert a['identity'] != b['identity']


@pytest.mark.parametrize('old,new', [
    ('Training Center, Makati City', 'Singapore'),
    ('Training Center, Makati City', 'Singapore or Makati City'),
    ('Training Center, Makati City', 'Dial-in Instructions:'),
    ('Training Center, Makati City', ''),
    ('<div id="OnlineContainer"></div>', '<div id="OnlineContainer">Online via Zoom</div>'),
    ('content="Manila Chapter"', 'content="Other Chapter"'),
    ('href="https://engage.isaca.org/manilachapter/home"', 'href="https://unrelated.example/"'),
    ('<h1>AI Practitioners Workshop</h1>', '<h1>Different event</h1>'),
    ('<h1>AI Practitioners Workshop</h1>', '<h1>AI Practitioners Workshop</h1><h1>Other</h1>'),
    ('Hands-on artificial intelligence training.', 'This event is postponed.'),
])
def test_identity_foreign_online_or_footer_only_evidence_cannot_qualify(old, new):
    assert parse_event(page().replace(old, new), URL, SOURCE, NOW)[0] is None


@pytest.mark.parametrize('old,new', [
    ('2035-12-05T00:00:00Z', '2035-12-06T00:00:00Z'),
    ('2035-12-05T09:00:00Z', '2035-12-04T09:00:00Z'),
    ('2035-12-05T00:00:00Z', '2035-12-05T00:00:00'),
    ('data-event-offset-minutes="480"', 'data-event-offset-minutes="0"'),
    ('Wed, Dec 5, 2035', 'Thu, Dec 5, 2035'),
    ('When:', 'Book by:'),
])
def test_dates_require_explicit_zones_and_agreement(old, new):
    with pytest.raises(FetchError, match='ISACA'):
        parse_event(page().replace(old, new), URL, SOURCE, NOW)


def test_multiday_visible_schedule_and_encoded_title():
    raw = page().replace('When:</span> Wed, Dec 5, 2035 from 08:00 to 17:00 (SG)',
        'Starts:</span> Wed, Dec 5, 2035 08:00 (SG) Ends: Thu, Dec 6, 2035 17:00 (SG)')
    raw = raw.replace('2035-12-05T09:00:00Z', '2035-12-06T09:00:00Z')
    raw = raw.replace('AI Practitioners Workshop', "AI Practitioners' Workshop")
    raw = raw.replace('content="AI Practitioners\' Workshop"', 'content="AI Practitioners&amp;#39; Workshop"')
    ann, _ = parse_event(raw, URL, SOURCE, NOW)
    assert ann['facts']['end']['value'] == '2035-12-06T17:00:00+08:00'


def test_unknown_fees_and_cybersecurity_gate_are_unchanged():
    raw = page().replace('COURSE FEE:', 'Reference costs:')
    assert parse_event(raw, URL, SOURCE, NOW)[0]['facts']['price']['kind'] == 'unknown'
    raw = page().replace('AI Practitioners Workshop', 'Cybersecurity Essentials').replace(
        'Hands-on artificial intelligence training.', 'Cybersecurity training.')
    ann, reason = parse_event(raw, URL, SOURCE, NOW)
    assert ann is None and 'competition verification' in reason


@pytest.mark.parametrize('extra', ['Fees waived.', 'Previously charged these prices.', 'Optional purchase, not required.'])
def test_conflicting_fee_prose_is_not_promoted_to_paid(extra):
    raw = page().replace('Fees are subject to 12% VAT', extra)
    assert parse_event(raw, URL, SOURCE, NOW)[0]['facts']['price']['kind'] == 'unknown'


def test_recurring_directory_uses_primary_page_not_card_dates_or_recommendations():
    class Pages:
        def __init__(self): self.reads = []
        def discovered_page(self, url, allowed_hosts=None):
            self.reads.append(url)
            if url == ROOT:
                return f'<main><article><h3><a href="{URL}&amp;Home=/calendar">Generic event</a></h3><time>1999-01-01</time></article></main>'
            assert url == URL
            return page() + f'<a href="{URL.replace(KEY, KEY[:-1]+"6")}">Recommended workshop</a>'
    client = Pages()
    result = opportunity_search(SOURCE, client, [], NOW)
    ann, = result.announcements
    assert client.reads == [ROOT, URL]
    assert ann['facts']['start']['value'].startswith('2035-12-05')
    assert ann['discovery_path'] == [ROOT, URL]
    assert page_event_links(page(), URL, external_pages=True) == []
