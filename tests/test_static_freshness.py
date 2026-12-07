import hashlib
import json
from datetime import datetime, timedelta, timezone
from pathlib import Path
import pytest
from backend.static_freshness import report


def snapshot(path, checked='2026-12-05T04:00:00Z', **course):
    manifest = {'captured_at': '2026-12-06T00:00:00Z', 'files': {}}
    payloads = {'events': {'events': [{'verification': {'last_event_page_checked_at': '2026-12-01T00:00:00Z'}}]},
                'opportunities': {'opportunities': [{'id': 'course', 'checked_at': checked, **course}]},
                'public-sources': {'communities': [], 'platforms': []}}
    for name, value in payloads.items():
        raw = json.dumps(value).encode(); (path / f'{name}.json').write_bytes(raw)
        manifest['files'][name] = {'sha256': hashlib.sha256(raw).hexdigest()}
    (path / 'manifest.json').write_text(json.dumps(manifest))


def test_capture_does_not_renew_checks_and_report_is_read_only(tmp_path):
    snapshot(tmp_path)
    before = {p.name: p.read_bytes() for p in tmp_path.iterdir()}
    result = report(tmp_path, datetime(2026, 12, 6, tzinfo=timezone.utc))
    assert not result['release_review_required']
    assert result['latest_individual_event_check'] == '2026-12-01T00:00:00+00:00'
    assert datetime.fromisoformat(result['courses'][0]['expires_at']) == datetime.fromisoformat('2026-12-12T04:00:00.001+00:00')
    assert before == {p.name: p.read_bytes() for p in tmp_path.iterdir()}


@pytest.mark.parametrize('age,required', [
    (timedelta(seconds=-1), True),
    (timedelta(hours=24, microseconds=-1), False),
    (timedelta(hours=24), False),
    (timedelta(hours=24, microseconds=1), True),
])
def test_review_indicator_uses_capture_age_not_an_operator_deadline(tmp_path, age, required):
    snapshot(tmp_path)
    before = {p.name: p.read_bytes() for p in tmp_path.iterdir()}
    result = report(tmp_path, datetime(2026, 12, 6, tzinfo=timezone.utc) + age)
    assert result['release_review_required'] is required
    assert 'capture age over 24 hours' in result['review_indicator_basis']
    assert 'does not track completion of the daily operator review' in result['review_indicator_basis']
    assert 'daily at 09:00 Asia/Manila' in result['cadence']
    assert not result['capture_is_verification'] and not result['publish_authorized']
    assert before == {p.name: p.read_bytes() for p in tmp_path.iterdir()}


@pytest.mark.parametrize('time', ['08:59:59', '09:00:00', '09:00:01'])
def test_daily_review_remains_separate_from_the_age_indicator(tmp_path, time):
    snapshot(tmp_path)
    result = report(tmp_path, datetime.fromisoformat(f'2026-12-06T{time}+08:00'))
    assert not result['release_review_required']
    assert result['courses'][0]['checked_at'] == '2026-12-05T04:00:00Z'
    assert result['latest_individual_event_check'] == '2026-12-01T00:00:00+00:00'


def test_future_course_evidence_still_requires_review(tmp_path):
    snapshot(tmp_path, checked='2026-12-07T00:00:00Z')
    result = report(tmp_path, datetime(2026, 12, 6, tzinfo=timezone.utc))
    assert result['release_review_required']
    assert result['courses'][0]['status'] == 'future_evidence'


@pytest.mark.parametrize('course,expiry', [({'deadline': '2026-12-06'}, '2026-12-07T00:00:00+08:00'),
                                         ({'review_before': '2026-12-06'}, '2026-12-06T00:00:00+08:00')])
def test_manila_day_limits(tmp_path, course, expiry):
    snapshot(tmp_path, **course)
    result = report(tmp_path, datetime(2026, 12, 6, tzinfo=timezone.utc))
    assert result['courses'][0]['expires_at'] == expiry


def test_expired_evidence_fails_even_in_fresh_capture(tmp_path):
    snapshot(tmp_path, checked='2026-11-01T00:00:00Z')
    assert report(tmp_path, datetime(2026,12,6,tzinfo=timezone.utc))['release_review_required']


def test_tampering_and_naive_checks_fail(tmp_path):
    snapshot(tmp_path, checked='2026-12-05T00:00:00')
    with pytest.raises(ValueError): report(tmp_path, datetime.now(timezone.utc))
    (tmp_path/'events.json').write_text('{}')
    with pytest.raises(ValueError, match='integrity'): report(tmp_path, datetime.now(timezone.utc))
