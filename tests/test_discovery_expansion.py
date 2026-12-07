"""Synthetic discovery/qualification regressions; no known-reference event seeds."""
from copy import deepcopy
from datetime import timedelta
import json

import pytest

from backend import db as storage
from backend.collect import collect
from backend.discovery_trial import comparison_key, publisher_source, run_trial
from backend.event_location import philippine_location
from backend.luma_discovery import inspect_directory
from backend.network import FetchError, RateLimited
from backend.opportunity_search import opportunity_search, supported_url
from backend.publishers import publisher_summaries
from test_opportunity_pages import NOW, LUMA, CALENDAR, luma_data, luma_page

ROOT = 'https://luma.com/discover/manila/tech'
SOURCE = {'id': 'test-directory', 'name': 'Public technology calendar', 'kind': 'opportunity_calendar',
          'url': ROOT, 'window_days': 45, 'max_pages': 12}


def category(entries, **extra):
    return '<script id="__NEXT_DATA__">' + json.dumps({'props': {'pageProps': {
        'place': {'slug': 'manila'}, 'categoryPage': {'category': {'name': 'Tech'}},
        'initialEvents': entries, **extra}}}) + '</script>'


def calendar(*urls, more=False):
    return luma_page({'calendar': {'api_id': 'cal-example', 'name': 'Example Builders'},
        'upcoming': {'entries': [{'event': {'url': u}} for u in urls], 'has_more': more}}, 'calendar')


class Pages:
    def __init__(self, detail=None, root=None):
        self.values = {ROOT: root or category([{'event': {'url': LUMA}}]),
                       LUMA: luma_page(detail or luma_data()), CALENDAR: calendar(LUMA)}
        self.requests = []

    def public_page(self, url, allowed_hosts=None):
        self.requests.append(url)
        value = self.values[url]
        if isinstance(value, Exception):
            raise value
        return value


def hidden(title='Manila AI Workshop', description='Explore artificial intelligence.'):
    data = luma_data()
    data['event'].update(name=title, geo_address_info={'mode': 'obfuscated'}, geo_address_visibility='guests-only')
    data['description_mirror'] = description
    return data


@pytest.mark.parametrize('entries', [[{'event': {'url': LUMA}}], {'entries': [{'event': {'url': LUMA}}], 'has_more': True}])
def test_live_category_shapes_and_partial_reporting(entries):
    pages = Pages(root=category(entries))
    result = opportunity_search(SOURCE, pages, [], NOW)
    assert len(result.announcements) == 1
    assert pages.requests.count(LUMA) == 1
    directory = result.route_checks[0]['directory']
    assert directory['kind'] == 'city_category' and directory['visible_events'] == 1
    assert directory['incomplete'] == isinstance(entries, dict)
    assert bool(result.warnings) == isinstance(entries, dict)


@pytest.mark.parametrize('bad', [None, {'entries': None}, [{'event': []}], [{'event': {'url': 'https://other.example/a'}}], {'entries': [], 'has_more': 'yes'}])
def test_broken_category_is_not_a_successful_empty_check(bad):
    with pytest.raises(FetchError):
        inspect_directory(category(bad), ROOT)


def test_missing_category_metadata_is_a_failed_check():
    result = opportunity_search(SOURCE, Pages(root='<html>Temporarily unavailable</html>'), [], NOW)
    assert result.failed and result.warnings and not result.announcements


def test_empty_category_and_event_recommendations_are_distinct():
    directory = inspect_directory(category([]), ROOT)
    assert directory.event_urls == []
    assert inspect_directory(luma_page(luma_data()) + '<a href="/another-event">Other</a>', LUMA) is None
    result = opportunity_search(SOURCE, Pages(root=category([])), [], NOW)
    assert not result.failed and not result.warnings and result.decisions[0]['reason'].endswith('no visible event links')


def test_supported_links_survive_mixed_external_directory_entries():
    raw = category({'entries': [{'event': {'url': LUMA}}, {'event': {'url': 'https://conference.example/'}}]})
    result = opportunity_search(SOURCE, Pages(root=raw), [], NOW)
    assert len(result.announcements) == 1 and result.warnings
    assert result.discovery_metrics['incomplete_directories'] == 1


def test_calendar_and_topic_navigation_queries_are_preserved():
    for kind in ('c', 't'):
        assert supported_url('https://luma.com/example?k=' + kind) == 'https://luma.com/example?k=' + kind


def test_harvest_rejected_event_calendar_without_admission_or_recommendation_crawl():
    data = luma_data(); data['event']['geo_address_info'] = {'country_code': 'SG'}
    pages = Pages(detail=data)
    pages.values[LUMA] += '<a href="/recommendation">Recommended event</a>'
    db = storage.connect(':memory:')
    report = collect(db, [SOURCE], client=pages, now=NOW)
    assert report['sources'][0]['accepted'] == 0
    publisher, = publisher_summaries(db)
    assert publisher['status'] == 'candidate' and publisher['monitor_source_id'] is None
    assert publisher['account_id'] == 'luma:cal-example'
    assert publisher['relationships'][0]['evidence']['event_id'] == data['event']['api_id']
    assert publisher['relationships'][0]['evidence']['event_accepted_by_parser'] is False
    assert pages.requests == [ROOT, LUMA, CALENDAR]
    assert db.execute('SELECT count(*) FROM events').fetchone()[0] == 0
    assert publisher_source(publisher)['enabled'] is False


def test_mismatched_calendar_never_becomes_a_publisher_candidate():
    pages = Pages(); pages.values[CALENDAR] = pages.values[CALENDAR].replace('cal-example', 'cal-other')
    result = opportunity_search(SOURCE, pages, [], NOW)
    assert result.announcements == result.publisher_leads == []


@pytest.mark.parametrize('title,description,expected', [
    ('AI Workshop', 'Join us in Cebu City, Philippines.', 'confirmed'),
    ('AI Workshop', 'Location: Metro Manila, Philippines; exact address after registration.', 'confirmed'),
    ('Manila AI Workshop', 'Explore artificial intelligence.', 'title'),
    ('AI Workshop', 'Our organizer is based in Manila, Philippines.', None),
    ('AI Workshop', 'Explore AI.\nAbout the organizer\nLocation: Manila, Philippines.', None),
    ('AI Workshop', 'Last year: Join us in Manila, Philippines.', None),
    ('AI Workshop', 'Join us in Singapore with guests from the Philippines.', None),
    ('Manila, Arkansas AI Workshop', 'Explore artificial intelligence.', None),
    ('Manila AI Workshop in Singapore', 'Explore artificial intelligence.', None),
    ('Manila AI Workshop in singapore', 'Explore artificial intelligence.', None),
    ('Manila AI Workshop', 'Join us in Singapore.', None),
    ('Manila AI Workshop', 'This workshop is in Singapore.', None),
    ('Manila AI Workshop', 'This will not be held in the Philippines.', None),
    ('Manila AI Research Group: Global Livestream', 'Explore artificial intelligence.', None),
    ('AI Workshop', 'Originally planned in the Philippines, now held in Singapore.', None),
    ('AI Workshop', 'Venue: Cebu, Philippines.\nLocation: Manila, Philippines.', None),
    ('Manila AI Workshop', 'AI workshop for all levels. Experience is not required.', 'title'),
    ('Example Manila: Build Night', 'Build artificial intelligence tools.', 'title'),
    ('Davao Software Development Workshop', 'Build software.', 'title'),
    ('Manilaverse AI Workshop', 'Build software.', None),
])
def test_location_evidence_is_event_specific(title, description, expected):
    data = hidden(title, description)
    status, quote = philippine_location(data['event'], title, description)
    assert status == expected
    if status:
        assert quote in title + '\n' + description


def test_structured_foreign_country_and_online_mode_override_text_hints():
    data = hidden(); event = data['event']
    for patch in ({'geo_address_info': {'country_code': 'US'}}, {'location_type': 'online'}):
        assert philippine_location({**event, **patch}, event['name'], 'Join us in Manila, Philippines.')[0] is None


def test_city_title_does_not_require_platform_hidden_address_flag():
    event = hidden()['event']
    event.pop('geo_address_visibility')
    event['geo_address_info'] = {}
    assert philippine_location(event, event['name'], 'Learn AI.')[0] == 'title'
    event['geo_address_info'] = {'city': 'Singapore'}
    assert philippine_location(event, event['name'], 'Learn AI.')[0] is None


def test_fresh_title_verification_upgrades_legacy_location_lead_without_duplicate():
    from backend.opportunity_pages import verify_page
    pages = Pages(detail=hidden())
    ann, _ = verify_page(pages.values[LUMA], LUMA, SOURCE, pages, NOW)
    legacy = deepcopy(ann)
    legacy['facts'].update(location_needs_confirmation=True, region='Unspecified')
    legacy['facts'].pop('venue_needs_confirmation')
    db = storage.connect(':memory:')
    storage.register_sources(db, [SOURCE])
    storage.ingest(db, SOURCE['id'], legacy, NOW.isoformat()); db.commit()
    before, = storage.events(db, NOW, window_days=45)
    assert before['section'] == 'unconfirmed'
    storage.ingest(db, SOURCE['id'], ann, (NOW + timedelta(hours=1)).isoformat()); db.commit()
    after, = storage.events(db, NOW + timedelta(hours=1), window_days=45)
    assert after['id'] == before['id'] and after['section'] == 'upcoming'
    assert after['geography'] == 'PH' and after['venue_needs_confirmation'] is True
    assert after['location_needs_confirmation'] is False
    assert 'does not confirm the country' not in ' '.join(after['review']['reasons'])
    db.close()


def test_title_location_stays_upcoming_and_venue_review_clears_on_revision(tmp_path, monkeypatch):
    import backend.app as app
    path = tmp_path / 'events.sqlite3'
    config = tmp_path / 'sources.json'; config.write_text(json.dumps({'sources': [SOURCE]}))
    monkeypatch.setenv('CTF_SOURCES', str(config))
    monkeypatch.setenv('CTF_ENABLE_MANUAL_FETCH', '0')
    monkeypatch.setattr(app, 'events', lambda db, window_days=None: storage.events(db, NOW, window_days=45))
    db = storage.connect(path)
    pages = Pages(detail=hidden())
    collect(db, [SOURCE], client=pages, now=NOW)
    client = app.create_app(path).test_client()
    record, = client.get('/api/events').json['events']
    assert record['section'] == 'upcoming' and record['review']['required']
    assert record['region'] == 'Philippines'
    assert 'venue_needs_confirmation' not in record
    assert 'location_needs_confirmation' not in record  # Public notes, not private collector switches.
    assert record['geography'] == 'PH'
    assert 'exact venue is unconfirmed' in ' '.join(record['review']['reasons'])
    original_id = record['id']
    data = hidden(); data['event']['geo_address_info'] = {'country_code': 'PH', 'city': 'Manila'}
    pages.values[LUMA] = luma_page(data)
    collect(db, [SOURCE], client=pages, now=NOW + timedelta(hours=1))
    record, = client.get('/api/events').json['events']
    assert record['id'] == original_id and record['section'] == 'upcoming'
    assert not record['review']['required'] and record['region'] == 'Philippines'
    pages.values[LUMA] = luma_page(hidden())
    collect(db, [SOURCE], client=pages, now=NOW + timedelta(hours=2))
    record, = client.get('/api/events').json['events']
    assert record['section'] == 'upcoming' and record['region'] == 'Philippines'
    assert db.execute('SELECT count(*) FROM revisions').fetchone()[0] >= 3
    pages.values[LUMA] = FetchError('HTTP 503')
    collect(db, [SOURCE], client=pages, now=NOW + timedelta(hours=3))
    record, = client.get('/api/events').json['events']
    assert record['section'] == 'upcoming' and record['review']['required']
    assert record['region'] == 'Philippines'


def test_trial_reconciles_full_profile_and_preserves_baseline(tmp_path):
    baseline = tmp_path / 'saved.sqlite3'
    db = storage.connect(baseline)
    collect(db, [SOURCE], client=Pages(), now=NOW)
    candidate, = publisher_summaries(db); db.close()
    before = baseline.read_bytes()
    config = tmp_path / 'config.json'
    config.write_text(json.dumps({'sources': [SOURCE, {**SOURCE, 'id': 'other', 'enabled': False}]}))
    output = tmp_path / 'trial'
    summary = run_trial(config, output, baseline=baseline, publisher_ids=[candidate['id']], client=Pages(), now=NOW)
    metric, = summary['metrics']
    assert metric['verified_upcoming'] == 1 and metric['new_verified_upcoming_vs_baseline'] == 0
    proposal, = summary['monitor_proposals']
    assert proposal['enabled'] is False and proposal['expected_calendar_id'] == 'cal-example'
    assert baseline.read_bytes() == before
    trial = storage.connect(output / 'events.sqlite3')
    assert len(storage.source_states(trial, profile=str(output / 'sources.json'))) == 3
    assert len(storage.source_states(trial, profile=str(output / 'sources.json'), active_only=True)) == 2
    with pytest.raises(FileExistsError):
        run_trial(config, output, source_ids=[SOURCE['id']], client=Pages(), now=NOW)


def test_structured_templates_restrict_search_and_honor_quota():
    from test_opportunity_search import Client
    source = {**SOURCE, 'kind': 'opportunity_search', 'url': 'https://api.tavily.com/search',
              'max_results': 8, 'query_templates': [
                  {'query': 'Manila AI events {months}', 'include_domains': ['luma.com']},
                  {'query': 'Cebu tech events {months}', 'include_domains': ['luma.com']}]}
    client = Client(responses=[RateLimited(120)])
    result = opportunity_search(source, client, [], NOW)
    assert len(client.calls) == 1 and result.failed and result.failure_status == 'rate_limited'
    payload = client.calls[0][1]
    assert payload['include_domains'] == ['luma.com'] and payload['max_results'] == 8
    assert '{months}' not in payload['query']
    assert result.searches[1]['status'] == 'skipped'


def test_daily_rotation_gives_other_regions_first_quota_slot():
    from test_opportunity_search import Client
    source = {**SOURCE, 'kind': 'opportunity_search', 'url': 'https://api.tavily.com/search',
              'rotate_queries': True, 'query_templates': ['Manila {months}', 'Cebu {months}', 'Davao {months}']}
    firsts = []
    for days in range(3):
        client = Client(responses=[RateLimited(120)])
        opportunity_search(source, client, [], NOW + timedelta(days=days))
        firsts.append(client.calls[0][1]['query'].split()[0])
    assert set(firsts) == {'Manila', 'Cebu', 'Davao'}


def test_confirmed_ongoing_event_is_eligible_without_future_cutoff():
    data = luma_data()
    data['event'].update(start_at=(NOW - timedelta(days=2)).isoformat(), end_at=(NOW + timedelta(days=1)).isoformat())
    result = opportunity_search(SOURCE, Pages(detail=data), [], NOW)
    assert len(result.announcements) == 1


def test_qualification_compares_stable_platform_identity_not_alias_or_row_id():
    a = {'id': 'old', 'announcement_url': 'https://www.meetup.com/old-group/events/1234567/'}
    b = {'id': 'new', 'announcement_url': 'https://www.meetup.com/new-group/events/1234567/'}
    assert comparison_key(a) == comparison_key(b) == 'meetup:1234567'
    assert comparison_key({'id': 'row', 'organizer_key': 'luma:cal-example', 'edition': 'evt-example'}) == 'luma:evt-example'


def test_trial_copies_cooldown_without_touching_baseline_or_fetching(tmp_path):
    baseline = tmp_path / 'saved.sqlite3'
    db = storage.connect(baseline); storage.register_sources(db, [SOURCE])
    until = (NOW + timedelta(hours=1)).isoformat()
    db.execute('UPDATE sources SET next_retry_at=? WHERE id=?', (until, SOURCE['id']))
    db.commit(); db.close(); before = baseline.read_bytes()
    config = tmp_path / 'config.json'; config.write_text(json.dumps({'sources': [SOURCE]}))
    pages = Pages()
    result = run_trial(config, tmp_path / 'trial', source_ids=[SOURCE['id']], baseline=baseline, client=pages, now=NOW)
    assert not pages.requests and result['metrics'][0]['status'] == 'rate_limited'
    assert baseline.read_bytes() == before
