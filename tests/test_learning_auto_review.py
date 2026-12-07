from datetime import datetime, timedelta, timezone
import json
from pathlib import Path

import pytest

from backend import db as storage
from backend.adapters import Result
from backend.collect import collect
from backend.global_opportunities import public_opportunities, valid_offer
from backend.learning_auto_review import configured, policies, review_source
from backend.learning_candidates import candidates, review, save_candidates
from backend.network import FetchError, RateLimited

NOW = datetime(2035, 12, 3, tzinfo=timezone.utc)
FIXTURES = Path(__file__).parent / 'fixtures' / 'learning_review'


def source(key):
    rule = policies()[key]
    return dict(id=rule['watch'], name=key, kind='global_opportunity_watch', watch=rule['watch'],
                url=rule['directory'], enabled=True, auto_review=[key])


class Pages:
    def __init__(self, key):
        self.pages = {}
        self.reads = []
        for name, proof in policies()[key]['proofs'].items():
            raw = (FIXTURES / f'{key}-{name}.txt').read_text()
            # IBM's two scoped proofs come from the same fetched page.
            if proof['url'] in self.pages:
                from bs4 import BeautifulSoup
                soup = BeautifulSoup(raw, 'html.parser')
                soup.select_one('h1').decompose()
                raw = self.pages[proof['url']].replace('</main>', str(soup.select_one('main').decode_contents()) + '</main>')
            self.pages[proof['url']] = raw

    def discovered_page(self, url, allowed_hosts=None):
        self.reads.append(url)
        raw = self.pages[url]
        if isinstance(raw, Exception):
            raise raw
        return raw


def discovered(db, s, now=NOW):
    rule = policies()[s['auto_review'][0]]
    decision = dict(decision='needs_review', title=rule['offer']['title'], url=rule['candidate_url'],
                    evidence={'directory': {'url': s['url'], 'quote': rule['offer']['title']}})
    save_candidates(db, s, [decision], now.isoformat())
    db.commit()
    return decision


@pytest.fixture
def database():
    db = storage.connect(':memory:')
    yield db
    db.close()


@pytest.mark.parametrize('key', list(policies()))
def test_supported_discovered_offer_is_automatically_published_and_audited(database, key):
    s, client = source(key), Pages(key)
    storage.register_sources(database, [s])
    discovered(database, s)
    result = review_source(database, s, client, NOW)
    assert result[0]['status'] == 'approved'
    offers = public_opportunities(database, [s], NOW)
    assert len(offers) == 1 and offers[0]['benefit_kind'] == policies()[key]['offer']['benefit_kind']
    assert offers[0]['checked_at'] == NOW.isoformat()
    assert candidates(database, [s], NOW)[0]['publication'] == 'published'
    assert database.execute('SELECT count(*) FROM learning_auto_review_history').fetchone()[0] == 1
    review_source(database, s, client, NOW + timedelta(days=1))
    assert database.execute('SELECT count(*) FROM global_opportunities').fetchone()[0] == 1
    assert database.execute('SELECT count(*) FROM global_opportunity_revisions').fetchone()[0] == 1
    assert database.execute('SELECT count(*) FROM learning_auto_review_history').fetchone()[0] == 2


def test_never_fetches_undiscovered_policy_urls_or_disabled_sources(database):
    s, client = source('aws_student_rewards'), Pages('aws_student_rewards')
    storage.register_sources(database, [s])
    assert review_source(database, s, client, NOW)[0]['status'] == 'not_discovered'
    discovered(database, s)
    assert review_source(database, {**s, 'enabled': False}, client, NOW) == []
    assert not client.reads


@pytest.mark.parametrize('change', ['price', 'age', 'region', 'closed', 'identity'])
def test_terms_change_suspends_previously_published_offer_immediately(database, change):
    key = 'aws_student_rewards'
    s, client = source(key), Pages(key)
    storage.register_sources(database, [s]); discovered(database, s)
    review_source(database, s, client, NOW)
    url = policies()[key]['proofs']['terms']['url']
    changes = {'price': ('There is no cost.', 'There is a $50 fee.'),
               'age': ('at least 18', 'at least 25'),
               'region': ('China, Cuba', 'Philippines, China, Cuba'),
               'closed': ('ongoing program', 'closed program'),
               'identity': ('<h1>FAQs</h1>', '<h1>Unrelated FAQ</h1>')}
    before, after = changes[change]
    assert before in client.pages[url]
    client.pages[url] = client.pages[url].replace(before, after)
    assert review_source(database, s, client, NOW + timedelta(hours=1))[0]['status'] == 'needs_review'
    assert not public_opportunities(database, [s], NOW + timedelta(hours=1))
    # A subsequent fetch failure must not revive the suspended approval.
    client.pages[url] = FetchError('HTTP 403')
    review_source(database, s, client, NOW + timedelta(hours=2))
    assert not public_opportunities(database, [s], NOW + timedelta(hours=2))
    assert database.execute('SELECT checked_at FROM global_opportunities').fetchone()[0] == NOW.isoformat()


def test_transport_failure_keeps_original_timestamp_and_expires_normally(database):
    key = 'microsoft_azure_tasks'
    s, client = source(key), Pages(key)
    storage.register_sources(database, [s]); discovered(database, s)
    review_source(database, s, client, NOW)
    client.pages[policies()[key]['proofs']['benefit']['url']] = RateLimited(400)
    result = review_source(database, s, client, NOW + timedelta(days=1))
    assert result[0]['status'] == 'fetch_failed' and result[0]['retry_after'] == 400
    assert public_opportunities(database, [s], NOW + timedelta(days=1))[0]['checked_at'] == NOW.isoformat()
    assert not public_opportunities(database, [s], NOW + timedelta(days=7, seconds=1))


def test_manual_dismissal_survives_changed_discovery_and_hides_immediately(database):
    key = 'ibm_genai'
    s, client = source(key), Pages(key)
    storage.register_sources(database, [s]); discovered(database, s)
    review_source(database, s, client, NOW)
    candidate = candidates(database, [s], NOW)[0]
    review(database, candidate['id'], 'dismissed', 'Editorial exclusion', candidate['revision'], NOW)
    assert not public_opportunities(database, [s], NOW)
    decision = discovered(database, s)
    save_candidates(database, s, [{**decision, 'title': 'Changed label'}], NOW.isoformat())
    client.reads.clear()
    assert review_source(database, s, client, NOW)[0]['status'] == 'needs_review'
    assert not client.reads and not public_opportunities(database, [s], NOW)


def test_stale_directory_and_unconfigured_policy_cannot_publish(database):
    key = 'aws_student_rewards'
    s, client = source(key), Pages(key)
    storage.register_sources(database, [s]); discovered(database, s, NOW - timedelta(days=8))
    assert review_source(database, s, client, NOW)[0]['status'] == 'needs_review'
    assert not client.reads
    discovered(database, s)
    review_source(database, s, client, NOW)
    assert not public_opportunities(database, [{**s, 'auto_review': []}], NOW)
    with pytest.raises(ValueError):
        configured({**s, 'watch': 'github_education'})


def test_cannot_forge_offer_fields_or_evidence(database):
    key = 'aws_student_rewards'
    s, client = source(key), Pages(key)
    storage.register_sources(database, [s]); discovered(database, s)
    review_source(database, s, client, NOW)
    offer = json.loads(database.execute('SELECT payload FROM global_opportunities').fetchone()[0])
    assert valid_offer(offer)
    assert not valid_offer({**offer, 'benefit': 'Automatic free exam'})
    assert not valid_offer({**offer, 'evidence': {}})
    assert not valid_offer({**offer, 'auto_review_version': 999})


def test_collector_runs_independent_review_and_preserves_watch_publish_guard(database):
    key = 'aws_student_rewards'
    s, client = source(key), Pages(key)
    def adapter(*args):
        result = Result()
        result.decisions = [dict(decision='needs_review', title='AWS Student Rewards', url=policies()[key]['candidate_url'])]
        return result
    result = collect(database, [s], client=client, adapters={'global_opportunity_watch': adapter}, now=NOW)
    assert result['sources'][0]['auto_reviews'][0]['status'] == 'approved'
    assert len(public_opportunities(database, [s], NOW)) == 1


def test_scheduled_learning_overlay_is_read_only_and_holds_override_preview(database, tmp_path):
    from backend.learning_auto_review import merge_scheduled_reviews
    key = 'aws_student_rewards'
    s, client = source(key), Pages(key)
    storage.register_sources(database, [s]); discovered(database, s)
    review_source(database, s, client, NOW)
    base = public_opportunities(database, [s], NOW)
    manual = {'id': 'manual-example', 'deadline': None}
    path = tmp_path / 'scheduled.sqlite3'
    scheduled = storage.connect(path)
    storage.register_sources(scheduled, [s]); scheduled.commit()
    assert merge_scheduled_reviews(base + [manual], path, [s], NOW) == base + [manual]
    discovered(scheduled, s)
    review_source(scheduled, s, client, NOW + timedelta(hours=1))
    scheduled.close()
    before = path.read_bytes()
    merged = merge_scheduled_reviews(base + [manual], path, [s], NOW + timedelta(hours=1))
    assert len(merged) == 2 and merged[0]['checked_at'] != base[0]['checked_at'] and manual in merged
    assert path.read_bytes() == before
    scheduled = storage.connect(path)
    candidate = candidates(scheduled, [s], NOW + timedelta(hours=1))[0]
    review(scheduled, candidate['id'], 'dismissed', 'No longer eligible', candidate['revision'], NOW)
    scheduled.commit(); scheduled.close()
    assert merge_scheduled_reviews(base + [manual], path, [s], NOW + timedelta(hours=1)) == [manual]
    assert merge_scheduled_reviews(base + [manual], tmp_path / 'missing.sqlite3', [s], NOW) == [manual]
    assert not (tmp_path / 'missing.sqlite3').exists()


def test_old_scheduled_snapshot_needs_no_migration(database, tmp_path):
    import sqlite3
    from backend.learning_auto_review import merge_scheduled_reviews
    path = tmp_path / 'old.sqlite3'
    with sqlite3.connect(path) as db:
        db.execute('CREATE TABLE old_snapshot (id TEXT)')
    before = path.read_bytes()
    base = [{'id': 'snapshot', 'auto_review_policy': 'aws_student_rewards'}]
    assert merge_scheduled_reviews(base, path, [source('aws_student_rewards')], NOW) == base
    assert path.read_bytes() == before
