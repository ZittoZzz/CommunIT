"""Synthetic HTML directory regressions, never live event seeds."""
from copy import deepcopy
import json

import pytest

from backend.network import FetchError
from backend.opportunity_pages import configured_directory_links
from backend.opportunity_search import opportunity_search
from backend.source_index import load_sources, SourceConfigurationError
from test_opportunity_pages import NOW, LUMA, CALENDAR, luma_data, luma_page

ROOT = 'https://publisher.example/events/'
DETAIL = ROOT + 'example-session/'
SELECTORS = {'container': 'main #upcoming', 'card': 'article', 'link': 'a.event-action'}
SOURCE = {'id': 'example-directory', 'name': 'Example directory',
          'kind': 'opportunity_calendar', 'url': ROOT, 'allow_external_pages': True,
          'directory_links': SELECTORS, 'max_pages': 8, 'window_days': 45}
CARD = '<article><time datetime="1999-01-01">Old directory date</time><a class="event-action" href="example-session/">Scaling AI</a></article>'


def directory(cards=CARD):
    return '<main><section id="upcoming">' + cards + '</section><section id="past"><article><a class="event-action" href="old-session/">Past hackathon</a></article></section></main>'


class Pages:
    def __init__(self):
        self.requests = []
        self.values = {ROOT: directory(), DETAIL: '<main><a href="' + LUMA + '">View event on Luma</a></main>',
                       LUMA: luma_page(luma_data()) + '<a href="/unrelated-session">Recommended event</a>',
                       CALENDAR: luma_page({'calendar': {'api_id': 'cal-example', 'name': 'Example Builders'}}, 'calendar')}

    def discovered_page(self, url, allowed_hosts=None):
        assert allowed_hosts
        self.requests.append(url)
        value = self.values[url]
        if isinstance(value, Exception):
            raise value
        return value


def test_configured_root_follows_detail_and_luma_without_archive_or_title_keyword():
    pages = Pages()
    result = opportunity_search(SOURCE, pages, [], NOW)
    ann, = result.announcements
    assert pages.requests == [ROOT, DETAIL, LUMA, CALENDAR]
    assert ann['discovery_path'][:3] == [ROOT, DETAIL, LUMA]
    assert ann['facts']['name'] == 'Community AI Workshop'
    assert ann['facts']['start']['value'].startswith('2035-11-29')
    assert ann['field_evidence']['start']['url'] == LUMA
    assert not result.failed and not result.warnings


@pytest.mark.parametrize('raw', ['<main>Unavailable</main>', directory(''), directory('<article>Changed layout</article>'),
                               directory(CARD.replace('href="example-session/"', 'href="javascript:alert(1)"')),
                               directory(CARD.replace('</article>', '<a class="event-action" href="other/">Other</a></article>'))])
def test_unreadable_directory_is_not_a_healthy_empty_check(raw):
    pages = Pages(); pages.values[ROOT] = raw
    result = opportunity_search(SOURCE, pages, [], NOW)
    assert result.failed and result.failure_status == 'error'
    assert result.warnings and not result.announcements
    assert not any(r['status'] == 'ok' for r in result.route_checks)


@pytest.mark.parametrize('selectors', [{}, {'container': '[', 'card': 'article', 'link': 'a'}])
def test_invalid_selectors_are_explained(selectors):
    with pytest.raises(FetchError):
        configured_directory_links(directory(), ROOT, selectors)


def test_scoped_links_deduplicate_without_importing_card_facts():
    assert configured_directory_links(directory(CARD * 2), ROOT, SELECTORS) == [DETAIL]


def test_budget_defers_primary_page_and_does_not_accept_directory_facts():
    pages = Pages()
    result = opportunity_search({**SOURCE, 'max_pages': 2}, pages, [], NOW)
    assert pages.requests == [ROOT, DETAIL]
    assert not result.announcements and result.discovery_metrics['deferred'] == 1
    assert any(d['url'] == LUMA and d['decision'] == 'deferred' for d in result.decisions)


@pytest.mark.parametrize('country', ['MY', 'US'])
def test_directory_membership_cannot_override_foreign_physical_venue(country):
    pages = Pages(); data = deepcopy(luma_data())
    data['event']['geo_address_info'] = {'country_code': country}
    pages.values[LUMA] = luma_page(data)
    result = opportunity_search(SOURCE, pages, [], NOW)
    assert not result.announcements
    assert any(d['url'] == LUMA and d['decision'] == 'rejected' for d in result.decisions)


def test_primary_page_failure_remains_visible_without_directory_fallback():
    pages = Pages(); pages.values[LUMA] = FetchError('HTTP 403')
    result = opportunity_search(SOURCE, pages, [], NOW)
    assert not result.announcements and result.warnings
    assert any(d['url'] == LUMA and d['decision'] == 'blocked' for d in result.decisions)


@pytest.mark.parametrize('patch', [{'directory_links': {}}, {'allow_external_pages': False},
                                 {'directory_links': {**SELECTORS, 'link': None}},
                                 {'kind': 'opportunity_search'}])
def test_selector_configuration_cannot_silently_fall_back(tmp_path, patch):
    config = tmp_path / 'sources.json'
    config.write_text(json.dumps({'sources': [{**SOURCE, **patch}]}))
    with pytest.raises(SourceConfigurationError, match='directory_links'):
        load_sources(config)
