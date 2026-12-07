"""Offline lifecycle, scheduler and health regressions on disposable databases."""
from datetime import datetime, timedelta, timezone
import hashlib
import json
from pathlib import Path
import sqlite3
import sys

import pytest

from backend import collect as collector, collection_health as health, db as storage
from backend.adapters import Result
from backend.extract import extract
from backend.network import MAX_RETRY_SECONDS, RateLimited

NOW = datetime(2027, 1, 20, tzinfo=timezone.utc)
SOURCE = {'id': 'fixture', 'name': 'Fixture', 'kind': 'rss', 'url': 'https://publisher.example/',
          'organizer': 'DICT Region VII', 'organizer_key': 'dict'}


@pytest.fixture
def db():
    database = storage.connect(':memory:')
    yield database
    database.close()


def good(*args):
    result = Result()
    item = json.loads((Path(__file__).parent / 'fixtures/announcements.json').read_text())[1]
    result.announcements = [extract(item['title'], item['text'], item['url'], SOURCE)]
    result.discovered = 1
    return result


def test_huge_cooldown_cannot_abort_run_or_slide_on_repeated_skips(db):
    calls = []
    def limited(*args):
        calls.append(True)
        raise RateLimited(10**1000)
    sources = [SOURCE, {**SOURCE, 'id': 'second', 'kind': 'html'}]
    adapters = {'rss': limited, 'html': good}
    first = collector.collect(db, sources, adapters=adapters, now=NOW)
    deadline = (NOW + timedelta(seconds=MAX_RETRY_SECONDS)).isoformat()
    assert [row['status'] for row in first['sources']] == ['rate_limited', 'ok']
    assert first['sources'][0]['next_retry_at'] == deadline
    assert first['health']['status'] == 'failed'
    for days in (1, 2):
        report = collector.collect(db, sources, adapters=adapters, now=NOW + timedelta(days=days))
        assert report['sources'][0]['next_retry_at'] == deadline
        assert report['sources'][0]['cooldown_skipped']
        assert report['sources'][1]['status'] == 'ok'
    assert len(calls) == 1
    row = db.execute('SELECT last_attempt,next_retry_at FROM sources WHERE id=?', (SOURCE['id'],)).fetchone()
    assert tuple(row) == (NOW.isoformat(), deadline)
    assert db.execute('SELECT count(*) FROM runs WHERE finished_at IS NULL').fetchone()[0] == 0


@pytest.mark.parametrize('delay', [10**1000, float('inf'), float('nan'), True, 'bad', -10])
def test_adapter_and_search_delays_cannot_interrupt_later_sources(db, delay):
    def adapter(*args):
        result = good()
        result.retry_after = delay
        result.searches = [{'status': 'error', 'attempts': [{'status': 'rate_limited', 'retry_after': delay}]}]
        return result
    report = collector.collect(db, [SOURCE, {**SOURCE, 'id': 'second', 'kind': 'html'}],
                               adapters={'rss': adapter, 'html': good}, now=NOW)
    assert report['state'] == 'completed'
    assert [row['status'] for row in report['sources']] == ['ok', 'ok']
    assert report['finished_at']


def test_review_exception_preserves_committed_ingestion_and_continues(db, monkeypatch):
    def fail(*args, **kwargs):
        raise ValueError('secret provider detail')
    monkeypatch.setattr('backend.learning_auto_review.review_source', fail)
    sources = [{**SOURCE, 'auto_review': ['fixture']}, {**SOURCE, 'id': 'second'}]
    report = collector.collect(db, sources, adapters={'rss': good}, now=NOW)
    first, second = report['sources']
    assert first['status'] == 'error' and first['accepted'] == 1 and first['new_announcements'] == 1
    assert first['auto_reviews'] == [{'status': 'error', 'stage': 'learning_review'}]
    assert second['status'] == 'ok' and report['health']['status'] == 'failed'
    assert db.execute('SELECT count(*) FROM announcements').fetchone()[0] == 1
    assert 'secret provider detail' not in json.dumps(report)
    assert db.execute('SELECT finished_at FROM runs').fetchone()[0]


def test_fatal_postprocessing_finishes_failed_report_without_losing_saved_data(db, monkeypatch):
    def fail(*args, **kwargs): raise RuntimeError('secret metric detail')
    monkeypatch.setattr(collector, 'registration_observations', fail)
    report = collector.collect(db, [SOURCE], adapters={'rss': good}, now=NOW)
    assert report['state'] == 'failed' and report['stage'] == 'registration_metrics'
    assert report['sources'][0]['accepted'] == 1 and report['health']['status'] == 'failed'
    assert 'secret metric detail' not in json.dumps(report)
    finished, saved = db.execute('SELECT finished_at,report FROM runs').fetchone()
    assert finished == NOW.isoformat() and json.loads(saved) == report
    assert db.execute('SELECT count(*) FROM announcements').fetchone()[0] == 1


@pytest.mark.parametrize('statuses,expected', [
    (['ok'], 0), (['ok', 'partial', 'disabled', 'policy_restricted', 'manual_review'], 0),
    (['ok', 'error'], 1), (['ok'] + ['error'] * 27, 1), (['ok', 'rate_limited'], 1),
    (['ok', 'blocked'], 1), (['ok', 'needs_credentials'], 1), (['ok', 'unknown'], 1),
    (['disabled', 'manual_review'], 1), ([], 1)])
def test_cli_exit_code_requires_all_active_sources_to_succeed(tmp_path, monkeypatch, statuses, expected, capsys):
    config = tmp_path / 'sources.json'
    config.write_text(json.dumps({'sources': [SOURCE]}))
    report_path = tmp_path / 'report.json'
    monkeypatch.setattr(collector, 'collect', lambda *args: {'sources': [{'status': s} for s in statuses]})
    monkeypatch.setattr(sys, 'argv', ['collect', '--database', str(tmp_path / 'db.sqlite3'),
                                    '--config', str(config), '--report', str(report_path)])
    assert collector.main() == expected
    assert json.loads(report_path.read_text())['sources'] == [{'status': s} for s in statuses]
    capsys.readouterr()


def save_run(path, *, age=1, finished=True, report=None, end=None):
    start = (NOW - timedelta(hours=age)).isoformat()
    report = report if report is not None else {'state': 'completed', 'sources': [{'id': 'fixture', 'status': 'ok'}]}
    with sqlite3.connect(path) as connection:
        connection.execute('CREATE TABLE IF NOT EXISTS runs(id INTEGER PRIMARY KEY,started_at TEXT,finished_at TEXT,report TEXT)')
        connection.execute('INSERT INTO runs(started_at,finished_at,report) VALUES(?,?,?)',
                           (start, (end or NOW.isoformat()) if finished else None, json.dumps(report)))


def test_health_is_read_only_and_checks_the_full_profile(tmp_path, monkeypatch, capsys):
    path, config = tmp_path / 'db.sqlite3', tmp_path / 'sources.json'
    save_run(path)
    config.write_text(json.dumps({'sources': [SOURCE]}))
    before = hashlib.sha256(path.read_bytes()).hexdigest()
    assert health.check(path, expected_source_ids=['fixture'], now=NOW)['status'] == 'healthy'
    monkeypatch.setattr(health, 'datetime', type('Clock', (), {'now': lambda tz: NOW, 'fromisoformat': datetime.fromisoformat}))
    monkeypatch.setattr(sys, 'argv', ['health', '--database', str(path), '--config', str(config)])
    assert health.main() == 0
    assert json.loads(capsys.readouterr().out)['status'] == 'healthy'
    assert health.check(path, expected_source_ids=['fixture', 'missing'], now=NOW)['status'] == 'failed'
    assert hashlib.sha256(path.read_bytes()).hexdigest() == before
    assert sorted(p.name for p in tmp_path.iterdir()) == ['db.sqlite3', 'sources.json']


def test_newest_unfinished_or_failed_run_is_not_hidden_by_old_success(tmp_path):
    path = tmp_path / 'db.sqlite3'
    save_run(path)
    save_run(path, finished=False)
    result = health.check(path, now=NOW)
    assert result['status'] == 'failed' and result['run_id'] == 2 and 'unfinished' in result['reason']
    save_run(path, report={'state': 'failed', 'sources': [{'id': 'fixture', 'status': 'ok'}]})
    result = health.check(path, now=NOW)
    assert result['status'] == 'failed' and result['run_id'] == 3


@pytest.mark.parametrize('kwargs', [
    {'age': 37}, {'age': -1}, {'end': 'invalid'}, {'end': '2027-01-20T00:00:00'},
    {'end': '2027-01-18T00:00:00+00:00'}, {'end': '2027-01-21T00:00:00+00:00'},
    {'report': {}}, {'report': []}, {'report': {'sources': 'bad'}},
    {'report': {'sources': [{'id': 'fixture', 'status': 'error'}]}},
    {'report': {'sources': [{'id': 'fixture', 'status': 'partial', 'auto_reviews': [{'status': 'fetch_failed'}]}]}},
    {'report': {'sources': [{'id': 'fixture', 'status': 'ok'}, {'id': 'fixture', 'status': 'ok'}]}},
    {'report': {'state': 'running', 'sources': [{'id': 'fixture', 'status': 'ok'}]}},
    {'report': {'run_id': 999, 'sources': [{'id': 'fixture', 'status': 'ok'}]}},
    {'report': {'sources': [{'id': 'fixture', 'status': 'ok', 'auto_reviews': [None]}]}},
    {'report': {'expected_source_ids': ['fixture', 'missing'], 'sources': [{'id': 'fixture', 'status': 'ok'}]}}])
def test_stale_invalid_incomplete_and_failed_runs_are_unhealthy(tmp_path, kwargs):
    path = tmp_path / 'db.sqlite3'
    save_run(path, **kwargs)
    assert health.check(path, now=NOW)['status'] == 'failed'


def test_missing_health_database_is_not_created(tmp_path):
    path = tmp_path / 'missing.sqlite3'
    assert health.check(path, now=NOW)['status'] == 'failed'
    assert not path.exists() and list(tmp_path.iterdir()) == []
