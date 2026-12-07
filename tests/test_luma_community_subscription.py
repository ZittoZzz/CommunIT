"""Recurring subscriptions reach events omitted from a calendar's HTML slice."""
from copy import deepcopy

import pytest

from backend.db import events
from backend.luma import subscription_links
from backend.network import FetchError, RateLimited
from test_luma_community import CALENDAR, EVENT, NOW, SOURCE, Pages, calendar, detail, page, run

FEED = 'https://api.luma.com/ics/get?entity=calendar&id=cal-example'
CONFIG = {**SOURCE, 'topic': 'community', 'ical_url': FEED,
          'expected_calendar_id': 'cal-example', 'page_fallback': False, 'max_items': 1}


def feed():
    return ('BEGIN:VCALENDAR\n'
            'BEGIN:VEVENT\nDTSTART:20300101T010000Z\nURL:https://luma.com/old-edition\nEND:VEVENT\n'
            'BEGIN:VEVENT\nDTSTART:20351125T010000Z\nDTSTAMP:20350101T000000Z\nURL:' + EVENT + '\nEND:VEVENT\n'
            'END:VCALENDAR')


def pages():
    data = calendar()
    data['calendar'].update(access_level='public', is_personal=False)
    event = detail()
    event['event']['name'] = 'Workflow automation meetup'
    event['description_mirror'] = 'Explore n8n with local software builders.'
    return Pages({CALENDAR: page(data, 'calendar'), FEED: feed(), EVENT: page(event)})


def test_subscription_finds_omitted_event_and_primary_page_owns_dates():
    client = pages()
    db, report = run(client, source=CONFIG)
    event, = events(db, NOW)
    assert client.requests == [CALENDAR, FEED, EVENT]
    assert report['sources'][0]['accepted'] == 1
    assert event['start']['value'] == '2035-11-29T15:00:00+08:00'
    assert event['announcements'][0]['discovery_path'] == [CALENDAR, FEED, EVENT]
    assert event['field_evidence']['start']['url'] == EVENT
    assert event['announcements'][0]['posted_at'] is None
    db.close()


@pytest.mark.parametrize('change', ['wrong_owner', 'personal', 'private', 'no_access', 'bad_feed', 'duplicate_id', 'missing_expected', 'blocked', 'rate_limited'])
def test_subscription_requires_readable_public_owner_and_matching_feed(change):
    client, config = pages(), deepcopy(CONFIG)
    data = calendar()
    data['calendar'].update(access_level='public', is_personal=False)
    if change == 'wrong_owner': data['calendar']['api_id'] = 'cal-other'
    if change == 'personal': data['calendar']['is_personal'] = True
    if change == 'private': data['calendar']['access_level'] = 'private'
    if change == 'no_access': data['has_access'] = False
    if change == 'bad_feed': config['ical_url'] = FEED.replace('cal-example', 'cal-other')
    if change == 'duplicate_id': config['ical_url'] += '&id=cal-example'
    if change == 'missing_expected': config.pop('expected_calendar_id')
    client.values[CALENDAR] = (FetchError('robots.txt disallows automated access') if change == 'blocked'
                              else RateLimited(90) if change == 'rate_limited' else page(data, 'calendar'))
    db, report = run(client, source=config)
    assert client.requests == [CALENDAR]
    assert report['sources'][0]['status'] in ('error', 'rate_limited', 'blocked')
    assert not events(db, NOW)
    db.close()


def test_schedule_hints_only_reorder_and_do_not_drop_unknown_or_old_entries():
    raw = feed().replace('END:VCALENDAR', 'BEGIN:VEVENT\nURL:https://luma.com/unknown-date\nEND:VEVENT\nEND:VCALENDAR')
    unsorted, count = subscription_links(raw)
    ordered, _ = subscription_links(raw, now=NOW)
    assert count == 3 and set(ordered) == set(unsorted)
    assert ordered == [EVENT, 'https://luma.com/unknown-date', 'https://luma.com/old-edition']


def test_repeated_url_uses_upcoming_hint_before_deduplication():
    raw = feed().replace('https://luma.com/old-edition', EVENT)
    urls, count = subscription_links(raw, now=NOW)
    assert count == 2 and urls == [EVENT]
