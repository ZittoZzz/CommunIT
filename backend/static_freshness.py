"""Read-only release freshness report; capture never renews verification.

Usage: python -m backend.static_freshness SNAPSHOT [--now ISO] [--artifact DIR]
Emits JSON and exits nonzero for expired/future/undated course evidence or a
future capture or capture older than 24 hours. The separate daily operator review
is not tracked here. Does not collect or deploy.
"""
import argparse
from datetime import datetime, timedelta, timezone
import hashlib
import json
from pathlib import Path
from zoneinfo import ZoneInfo

MANILA = ZoneInfo('Asia/Manila')


def instant(value):
    if not isinstance(value, str):
        raise ValueError('Missing timestamp')
    result = datetime.fromisoformat(value.replace('Z', '+00:00'))
    if result.tzinfo is None:
        raise ValueError('Timestamp needs a timezone')
    return result


def report(snapshot, now, artifact=None):
    manifest = json.loads((snapshot / 'manifest.json').read_text())
    captured = instant(manifest['captured_at'])
    values = {}
    for name in ('events', 'opportunities', 'public-sources'):
        raw = (snapshot / f'{name}.json').read_bytes()
        if hashlib.sha256(raw).hexdigest() != manifest['files'][name]['sha256']:
            raise ValueError('Public snapshot integrity mismatch: ' + name)
        values[name] = json.loads(raw)
    courses = []
    for row in values['opportunities']['opportunities']:
        checked = instant(row['checked_at'])
        # Match inclusive seven-day evidence, end-of-Manila-day deadline and
        # exclusive review-before rules in global-opportunities.tsx.
        boundaries = [checked + timedelta(days=7, milliseconds=1)]
        if row.get('deadline'):
            boundaries.append(datetime.fromisoformat(row['deadline']).replace(tzinfo=MANILA) + timedelta(days=1))
        if row.get('review_before'):
            boundaries.append(datetime.fromisoformat(row['review_before']).replace(tzinfo=MANILA))
        expiry = min(boundaries)
        courses.append({'id': row['id'], 'checked_at': row['checked_at'], 'expires_at': expiry.astimezone(MANILA).isoformat(),
                        'status': 'future_evidence' if checked > now else 'expired' if now >= expiry else 'due_within_72_hours' if expiry <= now + timedelta(hours=72) else 'current'})
    checks = [e.get('verification', {}).get('last_event_page_checked_at') for e in values['events']['events']]
    known = [instant(value) for value in checks if value]
    files = {}
    if artifact:
        if not artifact.is_dir() or not (artifact / 'index.html').is_file():
            raise ValueError('Artifact must be a built public directory')
        for file in sorted(artifact.rglob('*')):
            if file.is_symlink():
                raise ValueError('Artifact cannot contain links')
            if file.is_file():
                files[str(file.relative_to(artifact))] = hashlib.sha256(file.read_bytes()).hexdigest()
    needs_review = now < captured or now - captured > timedelta(days=1) or any(c['status'] in ('expired', 'future_evidence') for c in courses)
    return {'evaluated_at': now.isoformat(), 'captured_at': manifest['captured_at'], 'capture_is_verification': False,
            'release_review_required': needs_review, 'publish_authorized': False,
            'review_indicator_basis': 'Future capture, capture age over 24 hours, or expired/future course evidence; this indicator does not track completion of the daily operator review.',
            'cadence': 'Separately review the static release daily at 09:00 Asia/Manila and before every publication; recheck terms before the earliest expiry.',
            'event_count': len(checks), 'events_without_primary_check': sum(not value for value in checks),
            'earliest_individual_event_check': min(known).isoformat() if known else None,
            'latest_individual_event_check': max(known).isoformat() if known else None,
            'courses': courses, 'artifact_sha256': files}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('snapshot', type=Path)
    parser.add_argument('--now')
    parser.add_argument('--artifact', type=Path)
    args = parser.parse_args()
    try:
        result = report(args.snapshot, instant(args.now) if args.now else datetime.now(timezone.utc), args.artifact)
    except (OSError, ValueError, KeyError, TypeError) as exc:
        parser.exit(2, 'Freshness report unavailable: ' + str(exc) + '\n')
    print(json.dumps(result, indent=2))
    return int(result['release_review_required'])


if __name__ == '__main__':
    raise SystemExit(main())
