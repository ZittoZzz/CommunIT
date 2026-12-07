"""Synthetic Luma calendar-ID routes; no known event or publisher seeds."""
from copy import deepcopy
from datetime import timedelta
import json
import pytest

from backend import db as storage
from backend.collect import collect
from backend.luma import page_data
from backend.luma_discovery import inspect_directory
from backend.network import FetchError
from backend.opportunity_pages import verify_page
from backend.public_directory import public_listing
from test_opportunity_pages import NOW, LUMA, luma_data, luma_page
from test_discovery_expansion import ROOT, SOURCE, category

CALENDAR_ID = 'cal-example'
CALENDAR_URL = 'https://luma.com/calendar/' + CALENDAR_ID


def calendar_document(calendar_id=CALENDAR_ID, query_id=CALENDAR_ID, route='/calendar/[...calendarId]', access=True):
    data = {'calendar': {'api_id': calendar_id, 'name': 'Example Builders', 'slug': None, 'access_level': 'public'},
            'has_access': access, 'upcoming': {'entries': [{'event': {'url': LUMA}}], 'has_more': False}}
    return {'page': route, 'query': {'calendarId': [query_id]}, 'props': {'pageProps': {'initialData': data}}}


def raw_document(data):
    return '<script id="__NEXT_DATA__">' + json.dumps(data) + '</script>'


def event_page(href='/calendar/cal-example', country='PH'):
    data = luma_data();data['calendar']['slug'] = None
    data['event'].update(start_at=(NOW-timedelta(hours=1)).isoformat(), end_at=(NOW+timedelta(hours=1)).isoformat())
    data['event']['geo_address_info']['country_code'] = country
    data['registration_availability'] = 'closed'
    return luma_page(data, link=False) + (f'<a href="{href}">Example Builders</a>' if href else '')


class Pages:
    def __init__(self, detail=None, calendar=None):
        self.values={ROOT:category([{'event':{'url':LUMA}}]), LUMA:detail or event_page(),
                     CALENDAR_URL:calendar or raw_document(calendar_document())}
        self.requests=[]
    def public_page(self,url,allowed_hosts=None):
        self.requests.append(url);value=self.values[url]
        if isinstance(value,Exception):raise value
        return value


def test_calendar_id_page_and_directory_have_matching_identity():
    raw=raw_document(calendar_document())
    assert page_data(raw,'calendar')['calendar']['api_id']==CALENDAR_ID
    directory=inspect_directory(raw,CALENDAR_URL)
    assert directory.kind=='calendar' and directory.event_urls==[LUMA]
    with pytest.raises(FetchError):page_data(raw,'event')


@pytest.mark.parametrize('changes', [dict(query_id='cal-other'),dict(route='/user/[username]'),dict(access=False)])
def test_unwrapped_metadata_requires_public_calendar_route_and_matching_query(changes):
    raw=raw_document(calendar_document(**changes))
    with pytest.raises(FetchError):page_data(raw,'calendar')
    with pytest.raises(FetchError):inspect_directory(raw,CALENDAR_URL)


@pytest.mark.parametrize('href', [None,'/calendar/cal-other','/calendar/cal-example-extra',
                                 'https://unrelated.example/calendar/cal-example','https://luma.com:8443/calendar/cal-example'])
def test_calendar_id_is_never_guessed_or_taken_from_another_link(href):
    pages=Pages();ann,_=verify_page(event_page(href),LUMA,SOURCE,pages,NOW)
    assert ann is None and not pages.requests


def test_fetched_calendar_id_must_match_event_and_link():
    pages=Pages(calendar=raw_document(calendar_document('cal-other','cal-other')))
    ann,_=verify_page(event_page(),LUMA,SOURCE,pages,NOW)
    assert ann is None and pages.requests==[CALENDAR_URL]


@pytest.mark.parametrize('failure',[FetchError('Blocked by robots'),FetchError('HTTP 429 cooldown')])
def test_failed_calendar_check_does_not_verify_event(failure):
    with pytest.raises(FetchError):verify_page(event_page(),LUMA,SOURCE,Pages(calendar=failure),NOW)


def test_normal_discovery_lists_ongoing_event_with_closed_signup_and_keeps_publisher_candidate():
    pages=Pages();db=storage.connect(':memory:');report=collect(db,[SOURCE],client=pages,now=NOW)
    assert report['sources'][0]['accepted']==1
    event,=storage.events(db,now=NOW,window_days=45)
    assert event['status']=='live' and event['section']=='upcoming'
    assert event['registration_state']=='closed' and public_listing(event,NOW,scope='philippines')
    assert pages.requests==[ROOT,LUMA,CALENDAR_URL]
    assert event['field_evidence']['organizer']['calendar_url']==CALENDAR_URL
    assert db.execute('SELECT count(*) FROM publisher_candidates').fetchone()[0]>=1
    assert db.execute('SELECT count(*) FROM sources').fetchone()[0]==1
    ended,=storage.events(db,now=NOW+timedelta(hours=2),window_days=45)
    assert ended['status']=='finished' and public_listing(ended,NOW+timedelta(hours=2),scope='philippines')


def test_valid_calendar_does_not_override_foreign_event_location():
    ann,_=verify_page(event_page(country='SG'),LUMA,SOURCE,Pages(),NOW)
    assert ann is None


def test_malformed_calendar_id_directory_is_not_healthy_empty():
    with pytest.raises(FetchError):inspect_directory('<html>Unavailable</html>',CALENDAR_URL)
