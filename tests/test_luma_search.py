"""Public Luma search feeds primary verification, never trusted search facts."""
from copy import deepcopy
from datetime import timedelta
import json

import pytest

from backend import db as storage
from backend.collect import collect
from backend.luma_search import ENDPOINT, search_queries
from backend.network import FetchError, RateLimited
from backend.opportunity_search import opportunity_search
from backend.public_directory import public_event
from test_opportunity_pages import NOW, CALENDAR, luma_data, luma_page

SOURCE = {'id': 'native-search', 'name': 'Public native search', 'kind': 'opportunity_search',
          'url': ENDPOINT, 'search_provider': 'luma_public', 'online_scope': 'public',
          'window_days': 45, 'max_pages': 8,
          'queries': [{'query': 'Philippines', 'category': 'tech'}, {'query': 'online', 'category': 'ai'}]}


def response(*slugs, more=False):
    return {'entries': [{'event': {'url': slug, 'name': 'Untrusted search title'}} for slug in slugs], 'has_more': more}


class Native:
    def __init__(self, replies, pages=None):
        self.replies = list(replies)
        self.pages = pages or {}
        self.requests = []

    def public_page(self, url, allowed_hosts=None):
        self.requests.append((url, allowed_hosts))
        if url.startswith(ENDPOINT + '?'):
            assert allowed_hosts == ['api.luma.com']
            result = self.replies.pop(0)
            if isinstance(result, Exception):
                raise result
            return json.dumps(result)
        return self.pages[url]


@pytest.mark.parametrize('timezone,online_group', [('UTC', 'international_online'), ('Asia/Manila', 'PH')])
def test_native_search_verifies_ph_outside_manila_and_online_timezone_groups_in_normal_storage(timezone, online_group):
    local, online, foreign = (deepcopy(luma_data()) for _ in range(3))
    for data, slug in ((local, 'local'), (online, 'online'), (foreign, 'foreign')):
        data['event']['api_id'] = 'evt-' + slug
    local['event']['name'] = 'Davao AI Workshop'
    online['event'].update(name='Online AI Workshop', location_type='online', geo_address_info={}, timezone=timezone)
    foreign['event'].update(name='Singapore AI Workshop', geo_address_info={'country_code': 'SG'})
    pages = {f'https://luma.com/{slug}': luma_page(data) for slug, data in
             (('local', local), ('online', online), ('foreign', foreign))}
    pages[CALENDAR] = luma_page({'calendar': {'api_id': 'cal-example', 'name': 'Example Builders'}}, 'calendar')
    client = Native([response('local', 'foreign'), response('online', 'local')], pages)
    db = storage.connect(':memory:')
    report = collect(db, [SOURCE], client=client, now=NOW)
    records = [public_event(e) for e in storage.events(db, NOW, window_days=45)]
    assert len(records) == 2
    assert {e['geography'] for e in records} == {'PH', online_group}
    online_record, = [e for e in records if e['edition'] == 'evt-online']
    assert online_record['geography'] == online_group and online_record['format'] == 'online'
    assert online_record['review']['required']
    assert all(e['section'] == 'upcoming' and e['verification']['basis'] == 'event_page' for e in records)
    assert 'Untrusted search title' not in json.dumps(records)
    assert ENDPOINT not in json.dumps(records)
    assert sum(url == 'https://luma.com/local' for url, _ in client.requests) == 1
    assert report['sources'][0]['discovery_metrics']['search_page_checks'] == 2
    db.close()


@pytest.mark.parametrize('bad', [{}, {'entries': [], 'has_more': 'false'},
    {'entries': [{'event': None}], 'has_more': False},
    {'entries': [{'event': {'url': 'https://attacker.example/a', 'name': 'AI'}}], 'has_more': False}])
def test_malformed_search_is_not_a_healthy_empty_result(bad):
    result = opportunity_search(SOURCE, Native([bad, bad]), [], NOW)
    assert result.failed and result.warnings and not result.announcements


def test_empty_search_is_successful_but_full_slice_is_reported_incomplete():
    hits, audits, warnings = search_queries(SOURCE, Native([response(), response()]))
    assert not hits and not warnings and all(a['status'] == 'ok' for a in audits)
    _, audits, warnings = search_queries(SOURCE, Native([response(*['event-' + str(i) for i in range(20)]), response()]))
    assert audits[0]['incomplete'] is True and warnings


@pytest.mark.parametrize('failure,status', [(RateLimited(600), 'rate_limited'),
                                          (FetchError('robots.txt disallows automated access'), 'blocked')])
def test_provider_block_stops_remaining_queries(failure, status):
    client = Native([failure])
    result = opportunity_search(SOURCE, client, [], NOW)
    assert len(client.requests) == 1 and result.failed
    assert result.failure_status == status and result.searches[1]['status'] == 'skipped'


def test_partial_search_persists_cooldown_and_next_run_makes_no_requests():
    db = storage.connect(':memory:')
    client = Native([response(), RateLimited(600)])
    first = collect(db, [SOURCE], client=client, now=NOW)
    assert first['sources'][0]['status'] == 'partial'
    assert first['sources'][0]['next_retry_at'] == (NOW + timedelta(seconds=600)).isoformat()
    second_client = Native([])
    second = collect(db, [SOURCE], client=second_client, now=NOW + timedelta(seconds=5))
    assert second['sources'][0]['status'] == 'rate_limited' and not second_client.requests
    db.close()


def test_invalid_provider_config_never_fetches():
    client = Native([])
    with pytest.raises(FetchError):
        search_queries({**SOURCE, 'url': 'https://other.example/'}, client)
    with pytest.raises(FetchError):
        search_queries({**SOURCE, 'queries': [{'query': 'AI', 'category': 'unconfigured'}]}, client)
    assert not client.requests


def test_deferred_pages_resume_with_original_query_and_correct_provider(tmp_path, monkeypatch):
    from test_opportunity_search import verify
    from backend.opportunity_search import opportunity_search as adapter
    verify(monkeypatch)
    source = {**SOURCE, 'max_pages': 1, 'resume_deferred': True}
    first_url, later_url = 'https://luma.com/first', 'https://luma.com/later'
    db = storage.connect(tmp_path / 'events.sqlite3')
    first = collect(db, [source], client=Native([response('first', 'later'), response()],
                    {first_url: b'primary page'}), now=NOW)
    assert any(d['url'] == later_url and d['decision'] == 'deferred' for d in first['sources'][0]['decisions'])
    second_client = Native([response(), response()], {later_url: b'primary page'})
    second = collect(db, [source], client=second_client, now=NOW + timedelta(hours=1))
    result = second['sources'][0]
    assert result['discovery_metrics']['resumed_deferred'] == 1
    assert second_client.requests[-1][0] == later_url
    item, = result['discoveries']
    assert item['url'] == later_url and item['path'][0] == ENDPOINT
    payload = json.loads(db.execute('SELECT payload FROM announcements WHERE url=?', (later_url,)).fetchone()[0])
    assert payload['discovery_queries'] == ['Philippines']
    assert payload['discovery_provider'] == 'Luma public search'
    db.close()


def test_old_deferred_pages_expire_and_never_supply_verified_facts(monkeypatch):
    from backend.collect import pending_discovery
    db = storage.connect(':memory:')
    report = {'sources': [{'id': SOURCE['id'], 'decisions': [
        {'url': 'https://luma.com/later', 'decision': 'deferred', 'path': ['https://luma.com/later']}]}]}
    old = (NOW - timedelta(days=46)).isoformat()
    db.execute('INSERT INTO runs(started_at,finished_at,report) VALUES(?,?,?)', (old, old, json.dumps(report)))
    assert pending_discovery(db, SOURCE, NOW) == []
    db.close()


def test_pending_queue_cannot_bypass_supported_hosts():
    source = {**SOURCE, '_pending_discovery': [{'url': 'http://127.0.0.1/admin',
              'path': ['http://127.0.0.1/admin'], 'queries': ['Philippines']}]}
    client = Native([response(), response()])
    result = opportunity_search(source, client, [], NOW)
    assert not result.announcements and len(client.requests) == 2
