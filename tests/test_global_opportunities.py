from datetime import datetime, timedelta, timezone
import json

import pytest

from backend import db
from backend.app import create_app
from backend.collect import collect
from backend.global_opportunities import (ISC2_URL, SKILLS_ROOT, collect_program, collect_watch,
                                         parse_isc2, public_opportunities, save)
from backend.network import FetchError

NOW = datetime(2035, 12, 3, tzinfo=timezone.utc)
SOURCE = {'id': 'test-program', 'name': 'ISC2', 'url': ISC2_URL, 'kind': 'global_program',
          'program': 'isc2_1mcc', 'enabled': True}
WATCH = {'id': 'test-watch', 'name': 'Microsoft', 'url': SKILLS_ROOT, 'kind': 'global_opportunity_watch', 'max_pages': 2}


def page(day='December 31, 2035'):
    return f'''<link rel="canonical" href="{ISC2_URL}"><main>
<h1>1 Million People Provided Cybersecurity Training and Exam</h1>
<p>ISC2 has closed new enrollments in the program.</p>
<p>If you were issued a CC exam code through One Million Certified in Cybersecurity and your code has not yet expired, you may schedule and sit for the exam by {day}.</p></main>
<div hidden id="S:1"><section class="accordion-component"><button>One Million Certified in Cybersecurity Conclusion FAQs</button>
<p>No new free exam seats will be issued once the program has concluded.</p>
<p>At checkout, your total will update to U.S. $0.</p>
<p>Select your testing location and schedule your exam.</p></section></div>'''


class Pages:
    def __init__(self, raw=None): self.raw = page() if raw is None else raw; self.reads = []
    def discovered_page(self, url, allowed_hosts=None):
        self.reads.append(url)
        if isinstance(self.raw, Exception): raise self.raw
        return self.raw


def test_offer_has_no_event_date_or_new_enrollment_claim():
    offer = parse_isc2(page())
    assert offer['deadline'] == '2035-12-31'
    assert offer['status'] == 'existing_holders_only'
    assert offer['benefit_kind'] == 'free_exam'
    assert not {'start', 'end', 'competition_date', 'geography'} & offer.keys()
    assert 'New enrollment is closed' in offer['eligibility']
    assert offer['evidence']['deadline']['url'] == ISC2_URL


@pytest.mark.parametrize('old,new', [
    (ISC2_URL, 'https://example.org/offer'),
    ('<h1>', '<h1>Unrelated '),
    ('ISC2 has closed new enrollments in the program.', 'Enrollment is now open.'),
    ('No new free exam seats will be issued once the program has concluded.', ''),
    ('At checkout, your total will update to U.S. $0.', 'An exam costs $199.'),
    ('One Million Certified in Cybersecurity Conclusion FAQs', 'Other course FAQ'),
])
def test_identity_or_offer_changes_require_review(old, new):
    with pytest.raises(FetchError): parse_isc2(page().replace(old, new))


def test_conflicting_deadlines_and_unrelated_free_footer_rejected():
    extra = '<p>If you were issued a CC exam code through One Million Certified in Cybersecurity and your code has not yet expired, you may schedule and sit for the exam by January 1, 2036.</p>'
    with pytest.raises(FetchError): parse_isc2(page().replace('</main>', extra + '</main>'))
    raw = page().replace('At checkout, your total will update to U.S. $0.', '')
    with pytest.raises(FetchError): parse_isc2(raw + '<footer>At checkout, your total will update to U.S. $0.</footer>')


def test_collection_separate_counts_failure_preserves_last_check_and_revisions():
    connection = db.connect(':memory:')
    first = collect(connection, [SOURCE], client=Pages(), now=NOW)
    assert first['events'] == first['announcements'] == 0
    assert first['sources'][0]['accepted'] == 0
    assert first['sources'][0]['opportunities_saved'] == 1
    first_row = dict(connection.execute('SELECT * FROM global_opportunities').fetchone())
    collect(connection, [SOURCE], client=Pages(), now=NOW + timedelta(days=1))
    row = dict(connection.execute('SELECT * FROM global_opportunities').fetchone())
    assert row['first_seen'] == first_row['first_seen'] and row['checked_at'] != first_row['checked_at']
    assert connection.execute('SELECT count(*) FROM global_opportunity_revisions').fetchone()[0] == 1
    failed = collect(connection, [SOURCE], client=Pages(FetchError('HTTP 403')), now=NOW + timedelta(days=2))
    assert failed['sources'][0]['status'] == 'blocked'
    assert dict(connection.execute('SELECT * FROM global_opportunities').fetchone()) == row
    collect(connection, [SOURCE], client=Pages(page('January 15, 2036')), now=NOW + timedelta(days=3))
    assert connection.execute('SELECT count(*) FROM global_opportunity_revisions').fetchone()[0] == 2
    connection.close()


def test_scope_disabled_stale_future_and_expired_offers_hidden():
    connection = db.connect(':memory:'); db.register_sources(connection, [SOURCE])
    offer = parse_isc2(page()); save(connection, SOURCE['id'], offer, NOW.isoformat()); connection.commit()
    assert len(public_opportunities(connection, [SOURCE], NOW)) == 1
    assert not public_opportunities(connection, [], NOW)
    assert not public_opportunities(connection, [{**SOURCE, 'enabled': False}], NOW)
    assert not public_opportunities(connection, [SOURCE], NOW - timedelta(seconds=1))
    assert not public_opportunities(connection, [SOURCE], NOW + timedelta(days=8))
    checked = datetime(2035, 12, 31, 15, 59, tzinfo=timezone.utc)
    save(connection, SOURCE['id'], offer, checked.isoformat()); connection.commit()
    assert public_opportunities(connection, [SOURCE], checked)
    assert not public_opportunities(connection, [SOURCE], checked + timedelta(minutes=1))
    connection.close()


def test_watch_only_actual_official_article_links_bounded_and_never_publishes():
    root = '''<main>
<a href="/blog/skills-hub-blog/free-training/123">Free training</a>
<a href="/blog/skills-hub-blog/voucher-program/456">Voucher program</a>
<a href="https://evil.example/blog/skills-hub-blog/free/123">Free exam</a>
<a href="/discussions/community/free-exam/123">Free exam</a>
</main>'''
    class WatchPages(Pages):
        def discovered_page(self, url, allowed_hosts=None):
            self.reads.append(url)
            return root if url == SKILLS_ROOT else '<h1>Free training</h1><p>Comments: free vouchers!</p>'
    client = WatchPages(); result = collect_watch(WATCH, client, [], NOW)
    assert len(client.reads) == 2 and len(result.decisions) == 1
    assert result.decisions[0]['decision'] == 'needs_review'
    assert result.announcements == [] and not hasattr(result, 'opportunities')
    assert result.warnings
    with pytest.raises(FetchError): collect_watch(WATCH, Pages('<main>Loading</main>'), [], NOW)
    with pytest.raises(FetchError): collect_program({**SOURCE, 'url': 'https://evil.example'}, Pages(), [], NOW)


def test_api_reads_saved_offers_without_network_and_respects_profile(tmp_path, monkeypatch):
    config = tmp_path / 'sources.json'; config.write_text(json.dumps({'sources': [SOURCE]}))
    monkeypatch.setenv('CTF_SOURCES', str(config)); monkeypatch.setenv('CTF_ENABLE_MANUAL_FETCH', '0')
    path = tmp_path / 'preview.sqlite3'; connection = db.connect(path)
    now = datetime.now(timezone.utc)
    offer = parse_isc2(page((now + timedelta(days=3)).strftime('%B %d, %Y')))
    db.register_sources(connection, [SOURCE]); save(connection, SOURCE['id'], offer, now.isoformat()); connection.commit(); connection.close()
    app = create_app(path); client = app.test_client()
    assert len(client.get('/api/opportunities').json['opportunities']) == 1
    assert client.get('/api/events').json['events'] == []
    config.write_text(json.dumps({'sources': [{**SOURCE, 'enabled': False}]}))
    assert client.get('/api/opportunities').json['opportunities'] == []
