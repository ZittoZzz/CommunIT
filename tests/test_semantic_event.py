"""Synthetic publisher contracts; no benchmark fixtures or event seeds."""
from copy import deepcopy
from datetime import datetime, timezone

import pytest

from backend.semantic_event import parse_event
from backend.opportunity_pages import page_event_links, verify_page
from backend.public_directory import public_listing
from backend.network import FetchError
from test_opportunity_pages import luma_data, luma_page, LUMA, NOW, page, meetup_state, verify, CalendarPages

URL = 'https://organizer.example/annual-software-forum'


def forum(date='December 8, 2035', venue='TBA · Iloilo City, Philippines', extra=''):
    return f'''<link rel="canonical" href="{URL}"><main><h1>Software Builders Forum 2035</h1>
    <p>In-person conference about software development and artificial intelligence.</p>
    <dl><dt>Date</dt><dd>{date}</dd><dt>Venue</dt><dd>{venue}</dd>
    <dt>Organized by</dt><dd>Example Builders</dd></dl>{extra}</main>'''


def country(cutoff='Tue 8 Jan 2036', demo='Between Mon 9 and Sun 22 Feb 2036, in Philippines time'):
    return f'''<title>Philippines · Example AI Hackathon 2036 | Example Community</title>
    <link rel="canonical" href="{URL}"><header><a href="/">Example Community</a></header>
    <main><h1>Philippines</h1><p>The Philippines round of the AI hackathon takes place online.</p>
    <div><p>Call for teams</p><div>Mon 1 Dec 2035 to {cutoff}</div></div>
    <div><p>Country demo day</p><div>{demo}</div></div></main>'''


def test_labelled_forum_preserves_date_precision_and_unknown_venue_signup_price():
    ann, _ = parse_event(forum(), URL, {}, NOW)
    f = ann['facts']
    assert f['start']['value'] == '2035-12-08' and f['start']['precision'] == 'date'
    assert f['end'] is None and f['deadline'] is None
    assert f['price']['kind'] == 'unknown' and f['registration_state'] == 'unknown'
    assert f['exact_venue_unconfirmed'] and f['geography'] == 'PH'
    assert ann['verification_method'] == 'event_page'


@pytest.mark.parametrize('raw', [forum(date='December 8'), forum(date='December 8–9, 2035'),
                               forum(venue='Singapore'), forum().replace('Organized by', 'Sponsor'),
                               forum().replace(URL, 'https://unrelated.example/event')])
def test_ambiguous_or_unattributed_forum_is_not_accepted(raw):
    assert parse_event(raw, URL, {}, NOW)[0] is None


def test_conflicting_labelled_dates_raise_and_do_not_choose_one():
    with pytest.raises(FetchError, match='Conflicting'):
        parse_event(forum(extra='<dl><dt>Date</dt><dd>December 9, 2035</dd></dl>'), URL, {}, NOW)


def test_application_window_does_not_create_a_competition_start_or_end():
    ann, _ = parse_event(country(), URL, {}, NOW)
    f = ann['facts']
    assert f['start'] is None and f['end'] is None
    assert f['deadline']['value'] == '2036-01-08'
    assert f['deadline']['precision'] == 'date'
    assert f['registration_opens']['value'] == '2035-12-01'
    assert f['registration_state'] == 'not_yet_open'
    assert not public_listing({**f, 'section': 'upcoming'}, NOW, scope='philippines')
    assert 'Between' in f['summary']


def test_country_deadline_preserves_entire_manila_day_without_inventing_cutoff_time():
    now = datetime(2036, 1, 8, 15, 59, tzinfo=timezone.utc)
    ann, _ = parse_event(country(), URL, {}, now)
    assert ann['facts']['registration_state'] == 'unknown'
    later, _ = parse_event(country(), URL, {}, now.replace(hour=16))
    assert later['facts']['registration_state'] == 'closed'


def test_country_own_scope_and_reversed_applications_are_checked():
    assert parse_event(country().replace('Philippines round', 'Singapore round'), URL, {}, NOW)[0] is None
    assert parse_event(country(cutoff='1 Jan 2035'), URL, {}, NOW)[0] is None


def test_canonical_featured_event_is_discovered_from_publisher_root_not_seeded():
    assert page_event_links(forum(), 'https://organizer.example/', external_pages=True) == [URL]
    assert page_event_links(forum(), URL, external_pages=True) == []
    assert URL not in page_event_links(forum(), 'https://unrelated.example/', external_pages=True)


def test_country_navigation_uses_explicit_country_tags_only_under_ph_scope():
    raw = '<main><a href="/rounds/a"><span data-country="PH">Philippines</span></a><a href="/rounds/b"><span data-country="SG">Singapore</span></a></main>'
    assert page_event_links(raw, URL, external_pages=True, listing_scope='philippines') == ['https://organizer.example/rounds/a']


def luma_terms(body, free=True):
    data = deepcopy(luma_data())
    data['description_mirror'] = 'Join this artificial intelligence workshop.\n' + body
    data['ticket_info']['is_free'] = free
    return verify_page(luma_page(data), LUMA, {'url': LUMA, 'online_scope': 'public'}, CalendarPages(), NOW)[0]


def test_luma_explicit_free_types_and_flag_support_free_price():
    ann = luma_terms('Bring your laptop.')
    assert ann['facts']['price'] == {'kind': 'free', 'amount': 0}
    assert 'is_free=true' in ann['field_evidence']['price']['quote']


def test_manual_payment_overrides_free_rsvp_without_selecting_promotion_or_deposit():
    ann = luma_terms('Come to a free preview demo.\nWorkshop fee: PHP 6000.\nBook by November 25.\nPay a PHP 1000 deposit and the balance by November 27.')
    f = ann['facts']
    assert f['price'] == {'kind': 'paid'}
    assert all(t['price']['kind'] == 'paid' for t in f['ticket_options'])
    assert f['deadline']['value'] == '2035-11-25' and f['deadline']['precision'] == 'date'
    assert 'year from this event start' in ann['field_evidence']['deadline']['quote']


@pytest.mark.parametrize('body', ['Free preview demo: book by November 25.',
                                'Book by November 25.\nBook by November 26.',
                                'Book by December 5.', 'Pay the balance by November 25.',
                                'Previously: Book by November 25.'])
def test_booking_dates_require_unambiguous_event_context(body):
    assert luma_terms(body)['facts']['deadline'] is None


def test_booking_negation_is_scoped_to_its_sentence():
    ann = luma_terms('Not recorded. Book by November 25. Optional extras cost USD 20.')
    assert ann['facts']['deadline']['value'] == '2035-11-25'
    assert luma_terms('Do not book by November 25.')['facts']['deadline'] is None


def test_extra_subscription_cost_does_not_become_event_fee():
    assert luma_terms('Your optional software plan costs USD 20. Free preview demo.')['facts']['price']['kind'] == 'free'


def test_contradictory_event_fee_prose_does_not_turn_free_metadata_into_free_admission():
    assert luma_terms('This is not a free workshop. Admission fee to be announced.')['facts']['price']['kind'] == 'unknown'


def test_linked_offer_requires_matching_title_day_and_one_positive_amount():
    from backend.semantic_event import linked_ticket_offer
    from backend.domain import parse_moment
    raw = '''<time data-oe-expression="event.date_begin" datetime="2035-12-08 00:00:00">8 December</time>
    <div class="o_wevent_registration_single"><span itemprop="name">Registration for Software Builders Forum 2035</span>
    <span itemprop="price">2300</span><span itemprop="priceCurrency">PHP</span></div>'''
    args = (URL, 'Software Builders Forum 2035', parse_moment('2035-12-08'))
    assert linked_ticket_offer(raw, *args)[0] == {'kind': 'paid', 'amount': 2300, 'currency': 'PHP'}
    for invalid in [raw.replace('2300', 'NaN'), raw.replace('2300', '0'), raw.replace('2035-12-08', '2035-12-09'),
                    raw.replace('Software Builders Forum', 'Unrelated Seminar'), raw.replace('PHP', '')]:
        assert linked_ticket_offer(invalid, *args) is None


def test_ticket_read_failure_keeps_verified_event_dates_and_unknown_fee():
    class Blocked:
        def public_page(self, *args, **kwargs):
            raise FetchError('HTTP 403')
    raw = forum(extra='<a href="https://tickets.example/register">Register Now</a>')
    ann, _ = parse_event(raw, URL, {}, NOW, client=Blocked())
    assert ann['facts']['start']['value'] == '2035-12-08'
    assert ann['facts']['price']['kind'] == 'unknown'
    assert ann['facts']['ticket_terms_unconfirmed']


def test_manual_fee_does_not_overwrite_distinct_attendance_ticket_prices():
    data = deepcopy(luma_data())
    data['description_mirror'] += '\nWorkshop fee: PHP 4000.'
    data['ticket_types'][0]['name'] = 'Standard - Onsite'
    online = {**data['ticket_types'][0], 'name': 'Standard - Online', 'cents': 0}
    data['ticket_types'].append(online)
    ann, _ = verify_page(luma_page(data), LUMA, {'url': LUMA}, CalendarPages(), NOW)
    assert ann['facts']['price']['kind'] == 'unknown'
    assert ann['facts']['ticket_options'][1]['price']['kind'] == 'free'
    assert ann['facts']['payment_terms_needs_confirmation']


def test_conflicting_booking_and_widget_cutoffs_stay_unresolved():
    data = deepcopy(luma_data())
    data['description_mirror'] += '\nBook by November 25.'
    data['ticket_types'][0]['end_at'] = '2035-11-27T04:00:00Z'
    ann, _ = verify_page(luma_page(data), LUMA, {'url': LUMA}, CalendarPages(), NOW)
    assert ann['facts']['deadline'] is None
    assert ann['facts']['booking_deadline_needs_confirmation']
    assert '2035-11-27' in ann['field_evidence']['booking_deadline_needs_confirmation']['quote']


@pytest.mark.parametrize('disabled,status,expected', [(True, 'ACTIVE', 'unknown'), (False, 'CANCELLED', 'unknown'), (False, 'ACTIVE', 'open')])
def test_meetup_zero_capacity_requires_current_active_event_and_enabled_action(disabled, status, expected):
    metadata = meetup_state(5, 0)
    metadata['props']['pageProps']['__APOLLO_STATE__']['Event:1234567']['status'] = status
    raw = page(control=f'<button data-disabled="{str(disabled).lower()}">Attend event</button>', metadata=metadata)
    assert verify(raw)[0]['facts']['registration_state'] == expected


@pytest.mark.parametrize('heading,event_path,hidden,expected', [
    ('Cloud Computing Workshop', '1234567', '', 'open'),
    ('Other workshop', '1234567', '', 'unknown'),
    ('Cloud Computing Workshop', '7654321', '', 'unknown'),
    ('Cloud Computing Workshop', '1234567', 'aria-hidden="true"', 'unknown'),
])
def test_meetup_event_sidebar_requires_matching_heading_and_attendee_identity(heading, event_path, hidden, expected):
    control = f'''<div data-event-category="eventHome"><main><aside {hidden}>
    <h1>{heading}</h1><a href="mailto:host@example.test">Contact</a><a href="https://www.meetup.com/example-builders/events/{event_path}/attendees/">Hosts</a>
    <button data-disabled="false">Attend event</button></aside></main></div>'''
    assert verify(page(control=control, metadata=meetup_state(5, 0)))[0]['facts']['registration_state'] == expected
