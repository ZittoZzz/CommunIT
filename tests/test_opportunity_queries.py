"""Geographic rotation and timeless search planning, with synthetic transport."""
from copy import deepcopy
from datetime import datetime, timedelta, timezone
import json

import pytest

from backend.opportunity_queries import build_queries, validate_query_groups
from backend.opportunity_search import opportunity_search
from backend.source_index import load_sources, SourceConfigurationError
from backend.network import RateLimited
from test_opportunity_search import Client


def configured():
    return next(s for s in load_sources('sources.community.json') if s['id'] == 'community-opportunity-search')


AT = datetime(2035, 12, 20, 0, tzinfo=timezone.utc)


def test_every_daily_batch_contains_only_regional_and_nationwide_queries():
    source = configured()
    cities, first_groups = set(), set()
    for day in range(7):
        queries = build_queries(source, AT + timedelta(days=day))
        assert len(queries) == 4
        assert {q['query_group'] for q in queries} == {'regional-ph', 'nationwide-ph'}
        first_groups.add(queries[0]['query_group'])
        for group in source['query_groups']:
            selected = [q['query'] for q in queries if q['query_group'] == group['id']]
            assert len(selected) == 2
            assert sum('2035' in q for q in selected) == 1  # The other query has no dates.
            if group['id'] == 'regional-ph':
                city, = [city for city in group['locations'] if all(city in q for q in selected)]
                cities.add(city)
        assert all(q['include_domains'] for q in queries)
    assert cities == set(source['query_groups'][0]['locations'])
    assert len(first_groups) == 2


def test_dates_roll_over_in_manila_and_preserve_date_free_templates():
    source = configured()
    before = datetime(2035, 12, 31, 15, 59, tzinfo=timezone.utc)
    after = before + timedelta(minutes=1)  # January 1 in Manila, still December 31 UTC.
    old = build_queries(source, before)
    new = build_queries(source, after)
    assert any('December 2035 January 2036 February 2036' in q['query'] for q in old)
    assert all('2035' not in q['query'] for q in new)
    assert sum('January 2036 February 2036' in q['query'] for q in new) == 2
    later = build_queries(source, datetime(2037, 3, 1, tzinfo=timezone.utc))
    assert any('March 2037 April 2037' in q['query'] for q in later)
    assert all('{' not in q['query'] for q in old + new + later)


def test_grouped_queries_use_existing_transport_budget_and_cooldown():
    source = configured()
    client = Client(responses=[RateLimited(120)])
    result = opportunity_search(source, client, [], AT)
    assert len(client.calls) == 1 and len(result.searches) == 4
    assert result.failed and result.failure_status == 'rate_limited'
    assert all(a['status'] == 'skipped' for a in result.searches[1:])
    payload = client.calls[0][1]
    assert payload['max_results'] == 8 and payload['include_domains_mode'] == 'restrict'
    assert payload['query'] == build_queries(source, AT)[0]['query']


@pytest.mark.parametrize('patch', [
    {'locations': []}, {'locations': ['Cebu', 'Cebu']}, {'locations': 'Cebu'},
    {'queries_per_run': 0}, {'queries_per_run': True}, {'queries_per_run': 7},
    {'templates': ['{location.__class__} events']}, {'templates': ['{location!r} events']},
    {'templates': ['{location} {year} events']}, {'templates': ['{months} events']},
])
def test_invalid_group_config_fails_before_collection(tmp_path, patch):
    source = deepcopy(configured())
    source['query_groups'][0].update(patch)
    path = tmp_path / 'sources.json'
    path.write_text(json.dumps({'sources': [source]}))
    with pytest.raises(SourceConfigurationError):
        load_sources(path)


def test_reject_conflicting_configuration_and_unbounded_budget():
    source = configured()
    with pytest.raises(ValueError):
        validate_query_groups({**source, 'query_templates': ['legacy']})
    source['query_groups'] *= 2
    with pytest.raises(ValueError):
        validate_query_groups(source)


def test_default_ctf_profile_does_not_inherit_community_query_groups():
    assert all('query_groups' not in source for source in load_sources('sources.json'))
