from datetime import datetime, timedelta, timezone
import json

import pytest

from backend import db
from backend.adapters import Result
from backend.collect import collect
from backend.global_opportunities import public_opportunities
from backend.learning_candidates import candidates, review
from backend.learning_discovery import ROOTS, collect_catalog, parse_directory, validate
from backend.network import FetchError, RateLimited
from backend.opportunity_report import report
from backend.source_index import load_sources, SourceConfigurationError

NOW = datetime(2035, 12, 3, tzinfo=timezone.utc)


def source(key='github_education', **changes):
    publisher, root = ROOTS[key]
    return {'id': key, 'name': publisher, 'publisher_name': publisher, 'kind': 'global_opportunity_watch',
            'watch': key, 'url': root, 'max_pages': 5, 'enabled': True, **changes}


def directory(title='Example Certification', extra=''):
    return f'<main><h1>GitHub Student Developer Pack</h1><a href="/experiences/example_certificate">Learn more about {title}</a>{extra}</main>'


def detail(terms='Limited vouchers while supplies last. Check eligibility in your verified student account.'):
    return f'<main><h1>Example Certification</h1><p>{terms}</p></main><footer>Unrelated free exam</footer>'


class Pages:
    def __init__(self, root=None, body=None, rendered=None):
        self.root = directory() if root is None else root
        self.body = detail() if body is None else body
        self.rendered = rendered
        self.reads = []
        self.renders = []

    def discovered_page(self, url, allowed_hosts=None):
        self.reads.append(url)
        value = self.root if url in [r for _, r in ROOTS.values()] else self.body
        if isinstance(value, Exception):
            raise value
        return value

    def render_learning_catalog(self, url):
        self.renders.append(url)
        if isinstance(self.rendered, Exception):
            raise self.rendered
        return self.rendered


def test_catalog_links_are_candidates_not_offers_or_guarantees():
    client = Pages()
    result = collect_catalog(source(), client, [], NOW)
    assert result.announcements == [] and not hasattr(result, 'opportunities')
    assert len(result.decisions) == 1
    item = result.decisions[0]
    assert item['decision'] == 'needs_review' and item['accepted'] is False
    assert item['path'][0] == ROOTS['github_education'][1]
    assert 'while supplies last' in item['evidence']['primary_page']['quote']
    assert 'Unrelated free exam' not in item['evidence']['primary_page']['quote']
    assert not {'cost', 'eligibility', 'benefit_kind', 'deadline', 'status'} & item.keys()


def test_primary_identity_in_own_header_is_retained():
    body = detail().replace('<h1>', '<header><h1>').replace('</h1>', '</h1></header>')
    result = collect_catalog(source(), Pages(body=body), [], NOW)
    assert result.decisions[0]['evidence_level'] == 'primary_page'


@pytest.mark.parametrize('canonical', ['https://education.github.com/experiences/different', 'javascript:invalid'])
def test_redirected_identity_is_not_primary_evidence(canonical):
    body = f'<link rel="canonical" href="{canonical}">' + detail()
    result = collect_catalog(source(), Pages(body=body), [], NOW)
    assert result.decisions[0]['evidence_level'] == 'directory_only'
    assert result.warnings


def test_mixed_catalog_pages_do_not_require_applied_skills_on_every_page():
    first = '<main><h1>Browse Credentials</h1><a href="/en-us/credentials/applied-skills/sample/">Sample credential</a></main>'
    second = '<main><h1>Browse Credentials</h1><a href="/en-us/credentials/certifications/sample/">Paid certification</a></main>'
    assert len(parse_directory(first + second, 'microsoft_credentials')) == 1


def test_external_navigation_tracking_duplicates_and_unrelated_links():
    root = directory(extra='''<a href="/experiences/example_certificate?utm_source=x">Example Certification</a>
<a href="https://evil.example/experiences/voucher">Free certification</a>
<a href="https://education.github.com@evil.example/experiences/voucher">Certification</a>
<a href="/login">Free exam</a><a href="/experiences/editor">Developer tools</a>''')
    root += '<footer><a href="/experiences/footer_certificate">Free Certification</a></footer>'
    result = collect_catalog(source(), Pages(root), [], NOW)
    assert len(result.decisions) == 1


def test_ibm_extracts_owned_cards_separately_without_following_short_links():
    root = '''<main><h1>Explore IBM SkillsBuild digital credentials</h1>
<div><h3>Sample AI Badge</h3><ul><li>Audience: All learners</li><li>Duration: 3 hours</li></ul>
<p>Earn this badge after completing the learning activity.</p><a aria-label="Sample AI Badge" href="https://ibm.biz/sample">Start learning</a></div>
<div><h3>Second Badge</h3><ul><li>Audience: Learners working with an NPO</li><li>Duration: 5 hours</li></ul></div></main>'''
    client = Pages(root)
    result = collect_catalog(source('ibm_credentials'), client, [], NOW)
    assert len(result.decisions) == 2 and len(client.reads) == 1
    first = next(d for d in result.decisions if d['title'] == 'Sample AI Badge')
    assert 'All learners' in first['evidence']['directory']['quote']
    assert 'NPO' not in first['evidence']['directory']['quote']
    second = next(d for d in result.decisions if d['title'] == 'Second Badge')
    assert second['url'].endswith('#credential-second-badge')


def test_readable_shell_can_render_but_access_failure_cannot():
    rendered = '<main><h1>Browse Credentials</h1><a href="/en-us/credentials/applied-skills/example/">Example credential</a></main>'
    client = Pages('<main><h1>Browse Credentials</h1>Loading</main>', rendered=rendered)
    result = collect_catalog(source('microsoft_credentials'), client, [], NOW)
    assert len(client.renders) == 1 and len(result.decisions) == 1
    client = Pages(FetchError('HTTP 403'), rendered=rendered)
    with pytest.raises(FetchError):
        collect_catalog(source('microsoft_credentials'), client, [], NOW)
    assert not client.renders
    client = Pages('<div>Enable JavaScript</div>', rendered='<main>Still loading</main>')
    with pytest.raises(FetchError):
        collect_catalog(source('cisco_learning'), client, [], NOW)


def test_budget_rotates_details_and_preserves_directory_leads_on_failure():
    extra = ''.join(f'<a href="/experiences/course_{i}">Course {i}</a>' for i in range(10))
    a, b = Pages(directory(extra=extra)), Pages(directory(extra=extra))
    first = collect_catalog(source(max_pages=3), a, [], NOW)
    collect_catalog(source(max_pages=3), b, [], NOW + timedelta(days=1))
    assert len(a.reads) == len(b.reads) == 3
    assert set(a.reads[1:]) != set(b.reads[1:])
    assert len(first.decisions) == 11 and first.warnings
    client = Pages(directory(extra=extra), RateLimited(120))
    failed = collect_catalog(source(), client, [], NOW)
    assert failed.retry_after == 120 and len(client.reads) == 2
    assert len(failed.decisions) == 11
    assert failed.route_checks[-1]['status'] == 'rate_limited'


@pytest.mark.parametrize('patch', [{'url': 'https://evil.example'}, {'max_pages': 99}, {'max_pages': True}, {'max_candidates': 0}, {'watch': 'unreviewed'}])
def test_config_is_bounded_to_reviewed_roots(patch, tmp_path):
    config = tmp_path / 'sources.json'
    config.write_text(json.dumps({'sources': [source(**patch)]}))
    with pytest.raises(SourceConfigurationError):
        load_sources(config)


def test_candidates_durable_deduplicated_and_never_public():
    connection = db.connect(':memory:')
    s = source()
    first = collect(connection, [s], client=Pages(), now=NOW)
    assert first['sources'][0]['learning_candidates'] == {'new': 1, 'changed': 0, 'observed': 1}
    item = candidates(connection, [s], NOW)[0]
    assert item['publication'] == 'not_published'
    assert not public_opportunities(connection, [s], NOW)
    assert first['events'] == first['announcements'] == 0
    second = collect(connection, [s], client=Pages(), now=NOW + timedelta(days=1))
    assert second['sources'][0]['learning_candidates'] == {'new': 0, 'changed': 0, 'observed': 1}
    assert connection.execute('SELECT count(*) FROM learning_candidate_revisions').fetchone()[0] == 1
    before = candidates(connection, [s], NOW + timedelta(days=1))[0]
    failed = collect(connection, [s], client=Pages(FetchError('HTTP 403')), now=NOW + timedelta(days=2))
    assert failed['sources'][0]['status'] == 'blocked'
    after = candidates(connection, [s], NOW + timedelta(days=2))[0]
    assert after['last_observed_at'] == before['last_observed_at']
    assert candidates(connection, [s], NOW + timedelta(days=9))[0]['stale']
    assert not candidates(connection, [{**s, 'enabled': False}], NOW)
    assert not candidates(connection, [], NOW)


def test_review_is_preserved_until_evidence_changes_and_never_publishes():
    connection = db.connect(':memory:'); s = source()
    collect(connection, [s], client=Pages(), now=NOW)
    c = candidates(connection, [s], NOW)[0]
    review(connection, c['id'], 'dismissed', 'Offer requires more eligibility review.', c['revision'], NOW)
    connection.commit()
    collect(connection, [s], client=Pages(), now=NOW + timedelta(days=1))
    assert candidates(connection, [s], NOW)[0]['status'] == 'dismissed'
    collect(connection, [s], client=Pages(body=detail('This reward has ended. Existing valid code holders may redeem their code only.')), now=NOW + timedelta(days=2))
    changed = candidates(connection, [s], NOW + timedelta(days=2))[0]
    assert changed['status'] == 'needs_review' and changed['revision'] > c['revision']
    with pytest.raises(ValueError):
        review(connection, c['id'], 'reviewed', 'Old evidence', c['revision'], NOW)
    review(connection, c['id'], 'reviewed', 'Reviewed terms; publication still requires a verifier.', changed['revision'], NOW)
    assert not public_opportunities(connection, [s], NOW)


def test_failed_detail_does_not_refresh_or_erase_previous_primary_evidence():
    connection = db.connect(':memory:'); s = source()
    collect(connection, [s], client=Pages(), now=NOW)
    before = candidates(connection, [s], NOW)[0]
    collect(connection, [s], client=Pages(body=FetchError('HTTP 403')), now=NOW + timedelta(days=1))
    after = candidates(connection, [s], NOW + timedelta(days=1))[0]
    assert after['revision'] == before['revision']
    assert after['observations'][0]['primary_observed_at'] == NOW.isoformat()
    assert after['last_observed_at'] != before['last_observed_at']
    collect(connection, [s], client=Pages(body=FetchError('HTTP 403')), now=NOW + timedelta(days=9))
    stale = candidates(connection, [s], NOW + timedelta(days=9))[0]
    assert not stale['stale'] and stale['observations'][0]['primary_stale']


def test_watch_cannot_publish_even_if_an_adapter_returns_an_offer():
    connection = db.connect(':memory:'); result = Result()
    result.opportunities = [{'title': 'Fake free exam'}]
    report = collect(connection, [source()], adapters={'global_opportunity_watch': lambda *args: result}, now=NOW)
    assert report['sources'][0]['status'] == 'error'
    assert connection.execute('SELECT count(*) FROM global_opportunities').fetchone()[0] == 0
    assert connection.execute('SELECT count(*) FROM learning_candidates').fetchone()[0] == 0


def test_report_keeps_queue_after_failure_and_does_not_resurface_dismissed(tmp_path):
    path = tmp_path / 'preview.sqlite3'; config = tmp_path / 'sources.json'
    s = source(); config.write_text(json.dumps({'sources': [s]}))
    connection = db.connect(path)
    collect(connection, [s], client=Pages(), now=NOW)
    collect(connection, [s], client=Pages(FetchError('HTTP 403')), now=NOW + timedelta(days=1))
    assert len(report(path, config)['needs_confirmation']) == 1
    c = candidates(connection, [s], NOW)[0]
    review(connection, c['id'], 'dismissed', 'Not eligible', c['revision'], NOW); connection.commit()
    # A later successful scan must not put the unchanged dismissed item back
    # in the fallback run-report queue.
    collect(connection, [s], client=Pages(), now=NOW + timedelta(days=2))
    assert not report(path, config)['needs_confirmation']
    connection.close()


def test_candidate_identity_deduplicates_acquisition_routes():
    connection = db.connect(':memory:')
    s1, s2 = source(id='route-one'), source(id='route-two')
    collect(connection, [s1, s2], client=Pages(), now=NOW)
    queue = candidates(connection, [s1, s2], NOW)
    assert len(queue) == 1 and len(queue[0]['observations']) == 2


def test_invalid_candidate_rolls_back_the_whole_source():
    connection = db.connect(':memory:')
    result = Result()
    result.decisions = [{'url': 'https://education.github.com/experiences/example', 'title': 'Example', 'decision': 'needs_review'},
                        {'url': 'file:///tmp/not-public', 'title': 'Bad', 'decision': 'needs_review'}]
    run = collect(connection, [source()], adapters={'global_opportunity_watch': lambda *args: result}, now=NOW)
    assert run['sources'][0]['status'] == 'error'
    assert run['sources'][0]['learning_candidates']['new'] == 0
    assert connection.execute('SELECT count(*) FROM learning_candidates').fetchone()[0] == 0
