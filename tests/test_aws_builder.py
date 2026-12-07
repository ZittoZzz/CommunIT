"""Synthetic public-page contracts; reference event URLs are not runtime seeds."""
from copy import deepcopy
from datetime import datetime, timedelta, timezone
import json
import pytest

from backend import db
from backend.aws_builder import event_url, inspect_directory, parse_event
from backend.browser_pages import AWSBrowserPages
from backend.collect import collect
from backend.event_retention import retirement_keys
from backend.network import FetchError, RateLimited
from backend.opportunity_search import opportunity_search

NOW = datetime(2035, 12, 1, tzinfo=timezone.utc)
URL = 'https://builder.aws.com/connect/event/11111111-2222-3333-4444-555555555555'
ROOT = 'https://builder.aws.com/connect/events?country=PH'
SOURCE = {'id': 'test-aws', 'name': 'Public AWS events', 'kind': 'opportunity_calendar',
          'url': ROOT, 'browser_transport': 'aws_builder', 'allow_external_pages': True,
          'listing_scope': 'philippines', 'max_pages': 4, 'window_days': 45}


def event(title='AWS cloud community lab', location='Example Hall, Example City, Central Visayas, 6000', extra=''):
    return f'''<link rel="canonical" href="{URL}"><main><div><h1>{title}</h1>
    <div><span class="icon-name-calendar"></span>December 3, 2035 · 9:00 AM - 5:00 PM GMT+8</div>
    <div><span class="icon-name-location-pin"></span>Example City, Central Visayas</div>
    <div>Public</div><button>Registration closed<span>This event is at capacity.</span></button></div>
    <section role="tabpanel" id="event-about-panel"><p>Build cloud software at this free event.</p>
    <p>Organized by Example <b>Cloud</b> Community and Campus Builders</p><p>{extra}</p></section>
    <div><h3>Hosts</h3><div>examplebuilder</div><span>Host</span></div>
    <div><h3>Location</h3><div>{location}</div></div></main>'''


def directory(body=None):
    body = f'<a href="{URL}">Event</a>' if body is None else body
    return f'<main><h1>Events</h1><button>Philippines</button>{body}</main>'


def test_visible_event_fields_and_closed_control_override_invitation():
    raw = event(extra='Register now to save your seat!').replace('Campus Builders</p>', 'Campus Builders with support from Regional Sponsors</p>')
    ann, _ = parse_event(raw, URL, SOURCE, NOW)
    f = ann['facts']
    assert f['registration_state'] == 'closed' and f['price']['kind'] == 'free'
    assert f['organizer'] == 'Example Cloud Community and Campus Builders'
    assert f['start']['value'] == '2035-12-03T09:00:00+08:00'
    assert f['venue']['name'] == 'Example Hall' and f['geography'] == 'PH'
    assert not any('Schema.org' in e['quote'] for e in ann['field_evidence'].values())


def test_hidden_address_and_unknown_price_stay_unknown():
    raw = event(location='Example City, Central Visayas, 6000\nOnly attendees can view event location details.')
    raw = raw.replace('this free event', 'this event').replace('Registration closed', 'Register')
    f = parse_event(raw, URL, SOURCE, NOW)[0]['facts']
    assert f['venue'] is None and f['venue_needs_confirmation']
    assert f['price']['kind'] == 'unknown' and f['registration_state'] == 'unknown'


@pytest.mark.parametrize('raw', [
    event().replace(URL, URL[:-1] + '6'), event().replace('event-about-panel', 'event-discussion-panel'),
    event().replace('GMT+8', ''), event().replace('9:00 AM - 5:00 PM', '9:00 PM - 5:00 PM'),
    event().replace('<h1>', '<h1>Other</h1><h1>'), '<main>Loading event...</main>',
])
def test_ambiguous_identity_or_schedule_fails_closed(raw):
    with pytest.raises(FetchError): parse_event(raw, URL, SOURCE, NOW)


@pytest.mark.parametrize('raw', [event().replace('Central Visayas', 'California'),
                                event().replace('<div>Public</div>', '<div>Private</div>'),
                                event(location='Singapore'), event(title='Cybersecurity capture the flag')])
def test_foreign_private_or_ctf_pages_do_not_pass(raw):
    assert parse_event(raw, URL, SOURCE, NOW)[0] is None


def test_directory_empty_failure_and_pagination_are_distinct():
    assert inspect_directory(directory(), ROOT).event_urls == [URL]
    assert inspect_directory(directory('<p>No events found</p>'), ROOT).event_urls == []
    assert inspect_directory(directory(f'<a href="{URL}">Event</a><button>Load more</button>'), ROOT).incomplete
    for raw in (directory(''), directory().replace('Philippines', 'Singapore'), '<main>Loading</main>'):
        with pytest.raises(FetchError): inspect_directory(raw, ROOT)


class Pages:
    def __init__(self, raw=None, error=None):
        self.raw, self.error, self.rendered = raw or {ROOT: directory(), URL: event()}, error, []
    def discovered_page(self, url, **kwargs):
        if self.error: raise self.error
        return b'<main>Loading...</main>'
    def render_public_page(self, url, **kwargs):
        self.rendered.append(url)
        return {'html': self.raw[url], 'warnings': [], 'url': url}


@pytest.mark.parametrize('failure', [FetchError('robots.txt disallows automated access'), RateLimited(60), FetchError('HTTP 403')])
def test_browser_never_bypasses_normal_access_failures(failure):
    client = Pages(error=failure)
    with pytest.raises(FetchError): AWSBrowserPages(client, []).discovered_page(ROOT)
    assert client.rendered == []


def test_normal_collection_discovers_verifies_refreshes_and_keeps_closed_upcoming():
    connection = db.connect(':memory:'); client = Pages()
    first = collect(connection, [SOURCE], client=client, now=NOW)
    assert first['sources'][0]['accepted'] == 1
    record = db.events(connection, NOW, window_days=45)[0]
    assert record['section'] == 'upcoming'
    assert first['sources'][0]['discoveries'][0]['path'] == [ROOT, URL]
    before = dict(connection.execute('SELECT * FROM announcements').fetchone())
    client.raw[URL] = event(title='AWS cloud renamed lab')
    collect(connection, [SOURCE], client=client, now=NOW + timedelta(hours=1))
    after = dict(connection.execute('SELECT * FROM announcements').fetchone())
    assert connection.execute('SELECT COUNT(*) FROM events').fetchone()[0] == 1
    assert before['first_seen'] == after['first_seen'] and before['event_id'] == after['event_id']
    assert after['revision_count'] == before['revision_count'] + 1
    collect(connection, [SOURCE], client=Pages(error=FetchError('HTTP 403')), now=NOW + timedelta(hours=2))
    assert dict(connection.execute('SELECT * FROM announcements').fetchone()) == after


def test_existing_manual_aws_record_keeps_id_history_and_gains_automated_provenance():
    connection = db.connect(':memory:'); manual = {**SOURCE, 'id': 'manual', 'kind': 'reviewed_submission', 'collection_tier': 'manual'}
    db.register_sources(connection, [SOURCE, manual])
    ann = parse_event(event(), URL, SOURCE, NOW)[0]
    old = deepcopy(ann); old['identity'] = {'organizer_key': 'reviewed-host', 'series': 'Reviewed title', 'edition': '2035', 'region': 'Visayas', 'stage': 'community-event'}
    old['facts']['name'] = 'Earlier reviewed title'
    eid, _ = db.ingest(connection, 'manual', old, NOW.isoformat()); connection.commit()
    new_id, added = db.ingest(connection, SOURCE['id'], ann, (NOW + timedelta(hours=1)).isoformat())
    assert not added and new_id == eid
    assert connection.execute('SELECT COUNT(*) FROM events').fetchone()[0] == 1
    assert {r[0] for r in connection.execute('SELECT source_id FROM revisions')} == {'manual', SOURCE['id']}
    assert retirement_keys(old) & retirement_keys(ann)
    other = deepcopy(ann); other['url'] = URL[:-1] + '6'; other['identity']['edition'] += '-other'
    assert not (retirement_keys(old) & retirement_keys(other))
    from backend.discovery_trial import comparison_key
    assert comparison_key({'id': 'manual', 'announcement_url': URL}) == comparison_key({'id': 'automatic', 'organizer_event_url': URL})


def test_past_events_are_diagnosed_without_becoming_upcoming_and_live_is_allowed():
    client = Pages()
    past = opportunity_search(SOURCE, client, [], NOW + timedelta(days=4))
    assert not past.announcements
    assert any(d.get('parsed_fields') and d['parsed_fields']['registration_state'] == 'closed' for d in past.decisions)
    live = opportunity_search(SOURCE, Pages(), [], datetime(2035, 12, 3, 4, tzinfo=timezone.utc))
    assert len(live.announcements) == 1


def test_aws_url_contract_does_not_accept_other_hosts_or_non_event_paths():
    assert event_url(URL + '?tracking=x') == URL
    assert event_url(URL.replace('builder.aws.com', 'evil.example')) is None
    assert event_url('https://builder.aws.com/connect/events') is None


def test_browser_config_rejects_individual_event_seeds_and_unreviewed_hosts(tmp_path):
    from backend.source_index import load_sources, SourceConfigurationError
    config = tmp_path / 'sources.json'
    for patch in ({'url': URL}, {'url': 'https://other.example/events'}, {'browser_transport': 'arbitrary'},
                  {'allow_external_pages': False}, {'calendar_urls': [ROOT], 'url': URL}):
        config.write_text(json.dumps({'sources': [{**SOURCE, **patch}]}))
        with pytest.raises(SourceConfigurationError): load_sources(config)
    config.write_text(json.dumps({'sources': [SOURCE]}))
    assert load_sources(config)[0]['browser_transport'] == 'aws_builder'
