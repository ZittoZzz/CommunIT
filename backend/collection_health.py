"""Read-only collection health, separate from API process liveness."""
from __future__ import annotations

import argparse
from contextlib import closing
from datetime import datetime, timezone
import json
import math
from pathlib import Path
import sqlite3

IGNORED = {'disabled', 'policy_restricted', 'manual_review'}
SUCCESS = {'ok', 'partial'}


def summarize(report):
    rows = report.get('sources') if isinstance(report, dict) else None
    if not isinstance(rows, list) or not all(isinstance(row, dict) for row in rows):
        return {'status': 'failed', 'reason': 'Invalid source report'}
    identifiers = [row.get('id') for row in rows]
    if any(value is not None for value in identifiers):
        if not all(isinstance(value, str) and value for value in identifiers) or len(set(identifiers)) != len(identifiers):
            return {'status': 'failed', 'reason': 'Invalid or duplicate source identifiers'}
    for row in rows:
        reviews = row.get('auto_reviews', [])
        if (not isinstance(row.get('status'), str) or not isinstance(reviews, list)
                or not all(isinstance(review, dict) for review in reviews)):
            return {'status': 'failed', 'reason': 'Invalid source status or review results'}
    expected = report.get('expected_source_ids')
    if expected is not None and (not isinstance(expected, list)
            or not all(isinstance(value, str) for value in expected) or len(set(expected)) != len(expected)):
        return {'status': 'failed', 'reason': 'Invalid expected source identifiers'}
    active = [row for row in rows if row.get('status') not in IGNORED]
    failed = [row for row in active if row.get('status') not in SUCCESS
              or any(review.get('status') not in ('approved', 'not_discovered', 'needs_review')
                     for review in row.get('auto_reviews', []))]
    incomplete = (report.get('expected_source_ids') is not None
                  and set(report['expected_source_ids']) != {row.get('id') for row in rows})
    healthy = (bool(active) and not failed and not incomplete and not report.get('error')
               and report.get('state', 'completed') == 'completed')
    return {'status': 'healthy' if healthy else 'failed', 'active_sources': len(active),
            'failed_sources': len(failed), 'partial_sources': sum(row.get('status') == 'partial' for row in active),
            'ignored_sources': len(rows) - len(active), 'incomplete': incomplete}


def _instant(value):
    stamp = datetime.fromisoformat(value)
    if stamp.tzinfo is None:
        raise ValueError('Timestamp requires a timezone')
    return stamp.astimezone(timezone.utc)


def check(database, *, expected_source_ids=None, now=None, max_age_hours=36):
    """Never initialize/migrate storage or fall back to an older successful run."""
    now = now or datetime.now(timezone.utc)
    failed = lambda reason: {'status': 'failed', 'reason': reason}
    if not math.isfinite(max_age_hours) or max_age_hours <= 0:
        return failed('Maximum age must be a positive finite number')
    try:
        path = Path(database).resolve(strict=True)
        with closing(sqlite3.connect(path.as_uri() + '?mode=ro', uri=True, timeout=2)) as db:
            row = db.execute('SELECT id,started_at,finished_at,report FROM runs ORDER BY id DESC LIMIT 1').fetchone()
        if row is None:
            return failed('No collection run recorded')
        run_id, started, finished, raw = row
        if not finished:
            return {**failed('Latest collection run is unfinished'), 'run_id': run_id}
        start, end = _instant(started), _instant(finished)
        if end < start or end > now or start > now:
            return failed('Latest collection run has invalid timestamps')
        if (now - start).total_seconds() > max_age_hours * 3600:
            return {**failed('Latest collection run is stale'), 'run_id': run_id}
        report = json.loads(raw)
        health = summarize(report)
        if isinstance(report, dict) and report.get('run_id', run_id) != run_id:
            return failed('Latest collection report does not match its run')
        if expected_source_ids is not None:
            successful = {item.get('id') for item in report['sources'] if item.get('status') in SUCCESS}
            if not expected_source_ids or not set(expected_source_ids).issubset(successful):
                return {**failed('Latest run does not cover every active configured source'), 'run_id': run_id}
        return {**health, 'run_id': run_id, 'started_at': started, 'finished_at': finished}
    except (OSError, sqlite3.Error, ValueError, TypeError, KeyError, AttributeError):
        return failed('Collection database or latest report is unavailable or invalid')


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--database', required=True, help='Existing collector database; opened read-only')
    parser.add_argument('--config', required=True, help='Full source profile expected in the latest run')
    parser.add_argument('--max-age-hours', type=float, default=36)
    args = parser.parse_args()
    from .source_index import load_sources
    try:
        sources = load_sources(args.config)
        expected = [source['id'] for source in sources if source.get('enabled') is not False
                    and source['kind'] not in ('restricted', 'reviewed_submission')]
        result = check(args.database, expected_source_ids=expected, max_age_hours=args.max_age_hours)
    except (OSError, ValueError, TypeError, KeyError):
        result = {'status': 'failed', 'reason': 'Source configuration is unavailable or invalid'}
    print(json.dumps(result, indent=2))
    return 0 if result['status'] == 'healthy' else 1


if __name__ == '__main__':
    raise SystemExit(main())
