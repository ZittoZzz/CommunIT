"""Public source credits use synthetic configuration only, without DB/network."""
from copy import deepcopy
import json

import pytest

from backend.public_sources import public_source_catalogue, validate_public_listing


def listing(**patch):
    return {
        'name': 'Example community', 'context': 'Public community calendar.',
        'url': 'https://community.example.org/events/', 'destination': 'Community calendar',
        'category': 'community', **patch,
    }


def source(**patch):
    return {'id': 'internal-id', 'kind': 'opportunity_calendar', 'public_listing': listing(), **patch}


def test_explicit_metadata_is_normalized_without_mutating_configuration():
    value = listing(name=' Example community ', context=' Public calendar. ',
                    destination=' Calendar ', category=' community ', url=' HTTPS://Community.Example.org:443/events/ ')
    original = deepcopy(value)
    assert validate_public_listing(value) == listing(name='Example community', context='Public calendar.', destination='Calendar')
    assert value == original
    assert validate_public_listing(None) is None


@pytest.mark.parametrize('value', [False, True, 0, '', [], {},
    {key: value for key, value in listing().items() if key != 'context'},
    listing(secret='CANARY-secret'), listing(category='organizer'), listing(category=None),
    listing(name=' '), listing(context=None), listing(destination=[]),
    listing(name='n' * 161), listing(context='c' * 301), listing(destination='d' * 81),
    listing(name='bad\nname'), listing(context='bad\x00text'), listing(destination='tab\t'),
    listing(name='hidden\u202etext'), listing(url='https://example.org/\n'),
])
def test_invalid_metadata_is_rejected(value):
    with pytest.raises(ValueError):
        validate_public_listing(value)


@pytest.mark.parametrize('url', [
    'http://example.org/', 'javascript:alert(1)', '//example.org/events',
    'https://user:CANARY-secret@example.org/events', 'https://@example.org/',
    'https://example.org/#public', 'https://example.org/#',
    'https://example.org/?token=CANARY-secret', 'https://example.org/?',
    'https://luma.com/example?k=c&token=CANARY-secret', 'https://luma.com/example?k=c&k=c',
    'https://luma.com/example?k=%63', 'https://luma.com/example?k=calendar',
    'https://luma.com/?k=c', 'https://luma.com/discover/manila?k=c',
    'https://luma.com.evil.example/example?k=c', 'https://www.luma.com/example?k=c',
    'https://localhost/events', 'https://calendar.localhost/events', 'https://calendar.local/events',
    'https://calendar.internal/events', 'https://calendar.home.arpa/events', 'https://calendar.test/events',
    'https://127.0.0.1/', 'https://10.1.2.3/', 'https://172.16.0.1/', 'https://192.168.1.1/',
    'https://169.254.169.254/', 'https://2130706433/', 'https://127.1/', 'https://0177.0.0.1/',
    'https://0x7f000001/', 'https://[::1]/', 'https://[fc00::1]/', 'https://[::ffff:127.0.0.1]/',
    'https://example.org:abc/', 'https://example.org:8443/', 'https://example.org./events',
    'https://exa mple.org/events', 'https://example.org/white space', 'https://example.org/white%20space',
    'https://example.org\\@127.0.0.1/', 'https://example.org/%5csecret',
    'https://api.luma.com/discover/get-paginated-events', 'https://api2.example.org/events',
    'https://example.org/api/events', 'https://example.org/v1/api/events',
    'https://example.org/%61pi/events', 'https://example.org/%2561pi/events',
    'https://example.org/events.ics', 'https://example.org/calendar.ical',
    'https://example.org/feed/', 'https://feeds.example.org/events', 'https://example.org/events/rss',
    'https://example.org/events.atom', 'https://example.org/events.json', 'https://example.org/events.xml',
    'https://example.org/api;v=1/events', 'https://example.org/events.ics;download',
    'https://example.org/events.json;download', 'https://example.org/%broken',
    'https://example.org/graphql', 'https://example.org/%00events', 'https://example.org/%0aevents',
    'https://example.org/../events', 'https://example.org/%2e%2e/events',
])
def test_urls_reject_internal_secret_bearing_or_machine_destinations(url):
    with pytest.raises(ValueError):
        validate_public_listing(listing(url=url))


@pytest.mark.parametrize('url', [
    'https://luma.com/tutorialsdojo?k=c', 'https://lu.ma/tutorialsdojo?k=c',
    'https://luma.com/manila', 'https://www.meetup.com/find/ph--manila/technology/',
    'https://gdg.community.dev/gdg-cebu/', 'https://www.agora.io/en/events/',
    'https://events.example.org/community', 'https://example.org/%E6%97%A5%E6%9C%AC',
])
def test_public_browser_pages_and_explicit_luma_calendar_selector_are_allowed(url):
    assert validate_public_listing(listing(url=url))['url'] == url


def test_missing_hidden_disabled_restricted_and_invalid_sources_stay_private():
    sources = [
        source(), source(id='disabled', enabled=False, public_listing=listing(name='Disabled')),
        {'id': 'no-credit', 'kind': 'html', 'name': 'CANARY-private-name', 'url': 'https://private.example.org'},
        source(id='hidden', public_listing=None),
        source(id='restricted', kind='restricted', public_listing=listing(name='Restricted')),
        source(id='invalid', public_listing=listing(url='https://example.org/api/events')),
        source(id='invalid-enabled', enabled='true', public_listing=listing(name='Not a boolean')),
        None,
    ]
    assert public_source_catalogue(sources) == {
        'communities': [{key: value for key, value in listing().items() if key != 'category'}],
        'platforms': [],
    }
    assert public_source_catalogue([]) == {'communities': [], 'platforms': []}


def test_output_has_only_public_keys_and_never_copies_runtime_canaries():
    row = source(
        id='CANARY-internal-id', name='CANARY-internal-name', url='https://api.example.org/CANARY-route',
        token='CANARY-token', queries=['CANARY-query'], reason='CANARY-reason',
        index_reason='CANARY-index-reason', expected_calendar_id='CANARY-calendar-id',
        directory_links={'link': 'CANARY-selector'}, candidate='CANARY-candidate',
        search_provider='CANARY-provider', headers={'authorization': 'CANARY-secret'},
    )
    original = deepcopy(row)
    result = public_source_catalogue([row])
    assert set(result) == {'communities', 'platforms'}
    assert set(result['communities'][0]) == {'name', 'context', 'url', 'destination'}
    assert 'CANARY' not in json.dumps(result)
    assert row == original


def test_destinations_are_deduplicated_globally_and_sorted_independent_of_input_order():
    rows = [
        source(public_listing=listing(name='zulu', url='https://example.org/z')),
        source(public_listing=listing(name='Beta', url='https://example.org/b')),
        source(public_listing=listing(name='alpha', url='https://example.org/a')),
        source(public_listing=listing(name='Duplicate', url='https://EXAMPLE.org:443/a/')),
        source(public_listing=listing(name='A platform copy', category='platform', url='https://example.org/a')),
        source(public_listing=listing(name='Platform Z', category='platform', url='https://example.org/platform-z')),
        source(public_listing=listing(name='platform a', category='platform', url='https://example.org/platform-a')),
    ]
    result = public_source_catalogue(rows)
    assert result == public_source_catalogue(reversed(rows))
    assert [row['name'] for row in result['communities']] == ['alpha', 'Beta', 'zulu']
    assert [row['name'] for row in result['platforms']] == ['platform a', 'Platform Z']


def test_same_name_uses_url_order_and_identical_destination_has_stable_metadata():
    rows = [
        source(public_listing=listing(name='Same', context='Z context', url='https://example.org/b')),
        source(public_listing=listing(name='Same', context='A context', url='https://example.org/b')),
        source(public_listing=listing(name='Same', url='https://example.org/a')),
    ]
    result = public_source_catalogue(rows)
    assert result == public_source_catalogue(reversed(rows))
    assert [row['url'] for row in result['communities']] == ['https://example.org/a', 'https://example.org/b']
    assert result['communities'][1]['context'] == 'A context'
