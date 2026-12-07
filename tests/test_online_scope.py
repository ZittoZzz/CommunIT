"""Community opt-in broadens online discovery, never venue or entry claims."""
from datetime import timedelta
import json

import pytest

from backend import db as storage
from backend.collect import collect
from backend.devpost import parse_event as devpost
from backend.luma import parse_community_event
from backend.mlh import parse_registration
from backend.online_scope import geographic_restriction, PARTICIPATION_NOTE
from backend.opportunity_pages import verify_page
from backend.source_index import load_sources, SourceConfigurationError
from test_opportunity_pages import NOW, LUMA, CALENDAR, MEETUP, schema, page, luma_data, luma_page

PUBLIC = {'url': CALENDAR, 'online_scope': 'public'}


def luma_online(description='Build artificial intelligence applications.'):
    data = luma_data()
    data['event'].update(location_type='online', geo_address_info={'country_code': 'US', 'city': 'Boston'})
    data['description_mirror'] = description
    return data


def parse_luma(data, public=True):
    source = {**PUBLIC, '_calendar_id': 'cal-example', 'topic': 'community', 'event_scope': 'community'}
    if not public:
        source.pop('online_scope')
    return parse_community_event(luma_page(data), data, LUMA, source, NOW)


def luma_zoom_without_venue():
    data = luma_online()
    data['event'].update(location_type='zoom', geo_address_info=None)
    return data


def test_luma_declared_manila_timezone_groups_online_event_without_inventing_location_or_entry():
    data = luma_zoom_without_venue()
    ann, reason = parse_luma(data)
    assert ann, reason
    assert ann['facts']['geography'] == 'PH'
    assert ann['facts']['region'] == 'Philippines'
    assert ann['facts']['format'] == 'online'
    assert ann['facts']['participation_needs_confirmation'] is True
    assert ann['facts']['price']['kind'] == 'unknown'
    assert ann['facts']['deadline'] is None
    assert not ann['facts']['attendance_options']
    for field in ('geography', 'region'):
        assert ann['field_evidence'][field]['url'] == LUMA
        assert 'event.timezone=Asia/Manila' in ann['field_evidence'][field]['quote']
    # The display group must not create a second stored event for an old record.
    data['event'].pop('timezone')
    previous, _ = parse_luma(data)
    assert ann['identity'] == previous['identity']
    assert ann['identity']['region'] == 'International online'


@pytest.mark.parametrize('declared_timezone', [None, '', 'Asia/Singapore', 'UTC', '+08:00', 'UTC+08:00', 'invalid/timezone'])
def test_luma_display_timezone_or_offset_is_not_a_ph_grouping_signal(declared_timezone):
    data = luma_zoom_without_venue()
    data['event'].pop('timezone')
    if declared_timezone is not None:
        data['event']['timezone'] = declared_timezone
    data['event']['start_at'] = '2035-11-29T12:00:00+08:00'
    data['calendar']['timezone'] = 'Asia/Manila'
    data['hosts'] = [{'name': 'Example host', 'timezone': 'Asia/Manila'}]
    ann, reason = parse_luma(data)
    assert ann, reason
    assert ann['facts']['start']['timezone'] == 'Asia/Manila'  # All displayed schedules are normalized.
    assert ann['facts']['geography'] == 'international_online'
    assert ann['facts']['region'] == 'International online'


@pytest.mark.parametrize('physical_metadata', [
    {'geo_address_info': {'country_code': 'US', 'city': 'Boston'}},
    {'geo_address_info': {'city': 'Venue location unconfirmed'}},
    {'coordinate': {'latitude': 42.36, 'longitude': -71.06}},
    {'coordinate': {'latitude': 14.60, 'longitude': 120.98}},
])
def test_manila_timezone_does_not_replace_physical_location_metadata(physical_metadata):
    data = luma_zoom_without_venue()
    data['event'].update(physical_metadata)
    ann, reason = parse_luma(data)
    assert ann, reason
    assert ann['facts']['geography'] == 'international_online'
    assert ann['facts']['format'] == 'online'
    assert ann['facts']['participation_needs_confirmation'] is True


def test_manila_timezone_does_not_bypass_scope_or_turn_onsite_tickets_into_ph_venues():
    data = luma_zoom_without_venue()
    assert parse_luma(data, public=False)[0] is None
    data['description_mirror'] += ' Participation is restricted to residents of Canada.'
    assert parse_luma(data)[0] is None
    data = luma_zoom_without_venue()
    data['event']['location_type'] = 'offline'
    assert parse_luma(data)[0] is None
    data['event']['location_type'] = 'zoom'
    data['ticket_types'][0]['name'] = 'Public onsite ticket'
    ann, reason = parse_luma(data)
    assert ann, reason
    assert ann['facts']['geography'] == 'international_online'


def test_luma_timezone_grouping_revises_saved_event_and_api_without_duplicates(tmp_path, monkeypatch):
    from test_discovery_expansion import Pages, calendar
    from backend.network import FetchError
    import backend.app as app
    source = {'id': 'timezone-calendar', 'name': 'Example public calendar', 'kind': 'opportunity_calendar',
              'url': CALENDAR, 'expected_calendar_id': 'cal-example', 'online_scope': 'public',
              'max_pages': 4, 'window_days': 45}
    config = tmp_path / 'sources.json'
    config.write_text(json.dumps({'sources': [source], 'listing_window_days': 45}))
    path = tmp_path / 'events.sqlite3'
    monkeypatch.setenv('CTF_DATABASE', str(path))
    monkeypatch.setenv('CTF_SOURCES', str(config))
    monkeypatch.setenv('CTF_ENABLE_MANUAL_FETCH', '0')
    monkeypatch.setattr(app, 'events', lambda db, window_days=None: storage.events(db, NOW, window_days=45))
    db = storage.connect(path)
    data = luma_zoom_without_venue()
    data['event'].pop('timezone')
    pages = Pages(detail=data)
    pages.values[CALENDAR] = calendar(LUMA)
    collect(db, [source], client=pages, now=NOW)
    client = app.create_app(path).test_client()
    previous, = client.get('/api/events').json['events']
    assert previous['geography'] == 'international_online'
    identity = previous['id']
    first_seen = db.execute('SELECT first_seen FROM events').fetchone()[0]

    data['event']['timezone'] = 'Asia/Manila'
    pages.values[LUMA] = luma_page(data)
    collect(db, [source], client=pages, now=NOW + timedelta(hours=1))
    grouped, = client.get('/api/events').json['events']
    assert grouped['id'] == identity and grouped['geography'] == 'PH'
    assert grouped['region'] == 'Philippines' and grouped['format'] == 'online'
    assert grouped['section'] == 'upcoming'
    assert PARTICIPATION_NOTE in grouped['review']['reasons']
    retained, = storage.events(db, NOW, window_days=45)
    assert 'event.timezone=Asia/Manila' in retained['field_evidence']['geography']['quote']
    assert db.execute('SELECT count(*) FROM events').fetchone()[0] == 1
    assert db.execute('SELECT first_seen FROM events').fetchone()[0] == first_seen
    assert db.execute('SELECT count(*) FROM announcements').fetchone()[0] == 1
    assert db.execute('SELECT count(*) FROM revisions').fetchone()[0] == 2

    pages.values[LUMA] = FetchError('Synthetic event-page failure')
    collect(db, [source], client=pages, now=NOW + timedelta(hours=2))
    failed, = client.get('/api/events').json['events']
    assert failed['id'] == identity and failed['geography'] == 'PH'
    assert db.execute('SELECT count(*) FROM revisions').fetchone()[0] == 2

    data['event'].pop('timezone')
    pages.values[LUMA] = luma_page(data)
    collect(db, [source], client=pages, now=NOW + timedelta(hours=3))
    cleared, = client.get('/api/events').json['events']
    assert cleared['id'] == identity and cleared['geography'] == 'international_online'
    assert PARTICIPATION_NOTE in cleared['review']['reasons']
    assert db.execute('SELECT count(*) FROM events').fetchone()[0] == 1
    assert db.execute('SELECT first_seen FROM events').fetchone()[0] == first_seen
    assert db.execute('SELECT count(*) FROM announcements').fetchone()[0] == 1
    assert db.execute('SELECT count(*) FROM revisions').fetchone()[0] == 3
    db.close()


@pytest.mark.parametrize('location_type', ['online', 'virtual', 'meet', 'zoom'])
def test_luma_online_admitted_without_worldwide_claim_but_not_in_strict_default(location_type):
    data = luma_online()
    data['event']['location_type'] = location_type
    assert parse_luma(data, public=False)[0] is None
    ann, _ = parse_luma(data)
    assert ann['facts']['geography'] == 'international_online'
    assert ann['facts']['participation_needs_confirmation'] is True
    assert ann['facts']['format'] == 'online'
    assert 'worldwide' not in ann['field_evidence']['geography']['quote'].lower()
    assert ann['facts']['price']['kind'] == 'unknown'


def test_zoom_does_not_override_country_restrictions_or_infer_from_text():
    data = luma_online('Build artificial intelligence applications. Only US citizens may participate.')
    data['event']['location_type'] = 'zoom'
    assert parse_luma(data)[0] is None
    data = luma_online('Build artificial intelligence applications over Zoom.')
    data['event']['location_type'] = 'unrecognized'
    assert parse_luma(data)[0] is None


def test_zoom_calendar_discovers_live_event_and_moves_it_to_past_after_end():
    from test_discovery_expansion import Pages, calendar
    data = luma_online()
    data['event'].update(location_type='zoom', geo_address_info=None,
                         start_at=(NOW - timedelta(minutes=15)).isoformat(),
                         end_at=(NOW + timedelta(minutes=45)).isoformat())
    source = {'id': 'zoom-calendar', 'name': 'Example public calendar', 'kind': 'opportunity_calendar',
              'url': CALENDAR, 'expected_calendar_id': 'cal-example', 'online_scope': 'public',
              'max_pages': 4, 'window_days': 45}
    pages = Pages(detail=data)
    pages.values[CALENDAR] = calendar(LUMA)
    conn = storage.connect(':memory:')
    report = collect(conn, [source], client=pages, now=NOW)
    assert report['sources'][0]['accepted'] == 1
    record, = storage.events(conn, NOW, window_days=45)
    assert record['format'] == 'online' and record['status'] == 'live'
    assert record['section'] == 'upcoming' and record['review']['required']
    assert 'location_type=zoom' in record['field_evidence']['format']['quote']
    assert record['price']['kind'] == 'unknown' and record['deadline'] is None
    later, = storage.events(conn, NOW + timedelta(hours=1), window_days=45)
    assert later['section'] == 'finished' and later['id'] == record['id']  # Public Past tab.
    conn.close()


@pytest.mark.parametrize('text', [
    'Participation is restricted to residents of Canada.',
    'Only US citizens may participate.',
    'Applicants must reside in Singapore.',
    'This event is not available worldwide.',
    'Participants from the Philippines are excluded.',
    'This workshop is available only in the United States.',
    'Open to students studying in Example Country.',
])
def test_explicit_geographic_restrictions_are_not_bypassed(text):
    assert geographic_restriction(text)
    assert parse_luma(luma_online('Explore artificial intelligence. ' + text))[0] is None
    node = schema(); node.update(location={'@type': 'VirtualLocation'}, eventAttendanceMode='https://schema.org/OnlineEventAttendanceMode')
    assert verify_page(page(node, body=text), MEETUP, PUBLIC, None, NOW)[0] is None


@pytest.mark.parametrize('text', ['Speakers join us from the United States.', 'Students only. Ages 18 and above.',
                                'Participation is not restricted to residents of Canada.'])
def test_speaker_locations_age_and_negated_residency_are_not_country_exclusions(text):
    assert geographic_restriction(text) is None


@pytest.mark.parametrize('mode', ['OfflineEventAttendanceMode', 'MixedEventAttendanceMode'])
def test_foreign_in_person_and_hybrid_events_stay_excluded(mode):
    node = schema(); node['location']['address']['addressCountry'] = 'SG'
    node['eventAttendanceMode'] = 'https://schema.org/' + mode
    assert verify_page(page(node), MEETUP, PUBLIC, None, NOW)[0] is None
    data = luma_online(); data['event']['location_type'] = 'offline'
    assert parse_luma(data)[0] is None


def test_structured_online_metadata_is_required_and_group_remains_international():
    node = schema(); node['location'] = {'@type': 'VirtualLocation', 'url': 'https://example.org/watch'}
    node['eventAttendanceMode'] = 'https://schema.org/OnlineEventAttendanceMode'
    ann, _ = verify_page(page(node), MEETUP, PUBLIC, None, NOW)
    assert ann['facts']['geography'] == 'international_online'
    assert ann['facts']['participation_needs_confirmation'] is True
    node['eventAttendanceMode'] = ''; node['location'] = []
    assert verify_page(page(node, body='Our organizer has an online community.'), MEETUP, PUBLIC, None, NOW)[0] is None


@pytest.mark.parametrize('location_type', ['online', 'zoom'])
def test_unknown_online_eligibility_reaches_api_and_clears_on_evidence(tmp_path, monkeypatch, location_type):
    from test_discovery_expansion import Pages, SOURCE, ROOT
    import backend.app as app
    source = {**SOURCE, 'online_scope': 'public'}
    config = tmp_path / 'sources.json'; config.write_text(json.dumps({'sources': [source], 'listing_window_days': 45}))
    monkeypatch.setenv('CTF_SOURCES', str(config)); monkeypatch.setenv('CTF_ENABLE_MANUAL_FETCH', '0')
    monkeypatch.setattr(app, 'events', lambda db, window_days=None: storage.events(db, NOW, window_days=45))
    path = tmp_path / 'events.sqlite3'; db = storage.connect(path)
    data = luma_online(); pages = Pages(detail=data)
    data['event']['location_type'] = location_type
    pages.values[LUMA] = luma_page(data)
    collect(db, [source], client=pages, now=NOW)
    client = app.create_app(path).test_client()
    record, = client.get('/api/events').json['events']
    assert record['section'] == 'upcoming' and record['geography'] == 'international_online'
    assert PARTICIPATION_NOTE in record['review']['reasons']
    assert 'participation_needs_confirmation' not in record
    identity = record['id']
    data['description_mirror'] += ' Participants from anywhere in the world are welcome.'
    pages.values[LUMA] = luma_page(data)
    collect(db, [source], client=pages, now=NOW + timedelta(hours=1))
    record, = client.get('/api/events').json['events']
    assert record['id'] == identity and not record['review']['required']


def test_devpost_unstated_country_is_reviewed_but_explicit_exclusions_stay_rejected():
    from test_devpost import page as dp_page, URL, NOW as AT, ELIGIBILITY
    missing_country = '<ul id="eligibility-list"><li>Ages 18+ only</li></ul>'
    ann, _ = devpost(dp_page(eligibility=missing_country), URL, PUBLIC, AT)
    assert ann['facts']['participation_needs_confirmation'] is True
    assert '18+' in ann['facts']['eligibility']
    assert devpost(dp_page(eligibility=missing_country), URL, {}, AT)[0] is None
    assert devpost(dp_page(eligibility=ELIGIBILITY.replace('Cuba, Iran', 'Philippines, Iran')), URL, PUBLIC, AT)[0] is None
    specific = ELIGIBILITY.replace('All countries/territories, excluding', 'Only specific countries/territories included')
    assert devpost(dp_page(eligibility=specific), URL, PUBLIC, AT)[0] is None


def test_mlh_online_without_worldwide_copy_does_not_invent_worldwide_eligibility():
    from test_mlh import REGISTRATION, SIGNUP, EDITION, EDITION_PAGE, SOURCE
    edition = EDITION_PAGE.replace('for anyone, anywhere!', 'for developers.')
    assert parse_registration(REGISTRATION, SIGNUP, edition, EDITION, SOURCE)[0] is None
    ann, _ = parse_registration(REGISTRATION, SIGNUP, edition, EDITION, {**SOURCE, 'online_scope': 'public'})
    assert ann['facts']['participation_needs_confirmation'] is True
    assert 'Worldwide' not in ann['facts']['eligibility']
    assert ann['facts']['region'] == 'International online'
    assert parse_registration(REGISTRATION, SIGNUP, edition + '<p>US residents only.</p>', EDITION, {**SOURCE, 'online_scope': 'public'})[0] is None


def test_community_profile_scope_does_not_change_ctf_or_deployment_defaults(tmp_path):
    configured = load_sources('sources.community.json')
    for source in configured:
        if source['kind'] in ('opportunity_calendar', 'opportunity_search', 'mlh') or (source['kind'] == 'luma' and source.get('event_scope') == 'community'):
            assert source['online_scope'] == 'public'
        else:
            assert 'online_scope' not in source
    assert all('online_scope' not in s for s in load_sources('sources.json'))
    bad = tmp_path / 'bad.json'; bad.write_text(json.dumps({'sources': [], 'online_scope': 'anything'}))
    with pytest.raises(SourceConfigurationError):
        load_sources(bad)
