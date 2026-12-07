"""Bounded source/publisher qualification in a new isolated database.

No source is enabled by this command. Reports and disabled monitor proposals
are review artifacts; admission into the community profile is a separate edit.
"""
from __future__ import annotations

import argparse
from copy import deepcopy
from contextlib import closing
from datetime import datetime, timezone
import json
from pathlib import Path
import re
import sqlite3
from urllib.parse import urlsplit

from . import db as storage
from .collect import collect
from .domain import canonical_url
from .publishers import publisher_summaries
from .source_index import load_sources, load_exclude_paid_training, load_listing_scope
from .verification import meetup_id, aws_builder_id

ROOT = Path(__file__).resolve().parent.parent


def comparison_key(event):
    """Compare stable platform identities even when a public slug/group changes."""
    if platform_id := meetup_id(event.get('announcement_url')):
        return platform_id
    if platform_id := aws_builder_id(event.get('organizer_event_url') or event.get('announcement_url')):
        return platform_id
    if str(event.get('organizer_key', '')).startswith('luma:') and re.fullmatch(r'evt-[A-Za-z0-9_-]+', str(event.get('edition', ''))):
        return 'luma:' + event['edition']
    return event['id']


def read_baseline(path):
    """Read saved identities/candidates/cooldowns without initializing a schema."""
    if path is None:
        return set(), [], {}
    path = Path(path).resolve(strict=True)
    with closing(sqlite3.connect(path.as_uri() + '?mode=ro', uri=True)) as db:
        db.row_factory = sqlite3.Row
        ids = {comparison_key({'id': row['id'], **json.loads(row['identity_json']), 'announcement_url': row['url']})
               for row in db.execute('SELECT e.id,e.identity_json,a.url FROM events e LEFT JOIN announcements a ON a.event_id=e.id')}
        publishers = publisher_summaries(db)
        cooldowns = {row['id']: row['next_retry_at'] for row in db.execute('SELECT id,next_retry_at FROM sources')
                     if row['next_retry_at']}
    return ids, publishers, cooldowns


def publisher_source(publisher):
    """Only saved, matched public calendar evidence can become a trial input."""
    account = publisher.get('account_id') or ''
    if not re.fullmatch(r'luma:cal-[A-Za-z0-9_-]+', account):
        raise ValueError('Publisher has no verified Luma calendar account')
    for relationship in reversed(publisher.get('relationships', [])):
        proof = relationship.get('evidence') or {}
        if proof.get('public_calendar_confirmed') is not True or proof.get('calendar_id') != account[5:]:
            continue
        url = canonical_url(proof.get('recurring_url') or '')
        if not url:
            continue
        parsed = urlsplit(url)
        if (parsed.hostname not in ('luma.com', 'lu.ma') or parsed.port not in (None, 80, 443)
                or not re.fullmatch(r'/[A-Za-z0-9_-]+/?', parsed.path)):
            continue
        return {'id': 'luma-publisher-' + publisher['id'], 'name': 'Luma · ' + publisher['name'],
                'kind': 'opportunity_calendar', 'url': url, 'expected_calendar_id': account[5:],
                'window_days': 45, 'max_pages': 24, 'enabled': False,
                'publisher_account_ids': [account], 'publisher_identity_urls': [url],
                'publisher_role': 'publisher', 'publisher_name': publisher['name']}
    raise ValueError('Publisher lacks retained matching public calendar evidence')


def trial_metrics(report, listings, baseline_ids):
    by_id = {event['id']: event for event in listings}
    output = []
    for source in report['sources']:
        ids = {d['event_id'] for d in source.get('discoveries', [])}
        verified = {eid for eid in ids if eid in by_id and by_id[eid]['section'] == 'upcoming'
                    and not by_id[eid].get('review', {}).get('required')
                    and by_id[eid].get('verification', {}).get('basis') == 'event_page'}
        pending = {eid for eid in ids if eid in by_id and by_id[eid].get('review', {}).get('required')}
        novel = {eid for eid in verified if comparison_key(by_id[eid]) not in baseline_ids}
        decisions = source.get('decisions', [])
        routes = source.get('route_checks', [])
        good = source['status'] in ('ok', 'partial') and bool(verified)
        output.append({'source_id': source['id'], 'status': source['status'],
                       'accepted_events': len(ids), 'verified_upcoming': len(verified),
                       'needs_confirmation': len(pending),
                       'new_verified_upcoming_vs_baseline': len(novel),
                       'public_page_checks': source.get('discovery_metrics', {}).get('public_page_checks',
                           len({r['url'] for r in routes if r['route'] in ('public_page', 'verification_link', 'verification')})),
                       'deferred': sum(d.get('decision') == 'deferred' for d in decisions),
                       'incomplete_directories': sum(bool(r.get('directory', {}).get('incomplete')) for r in routes),
                       'searches_ok': sum(q['status'] == 'ok' for q in source.get('searches', []) if q.get('mode') != 'public_calendar'),
                       'next_retry_at': source.get('next_retry_at'),
                       'qualification': 'useful_observed' if good else 'not_established',
                       'reason': ('Verified current events through this recurring/search route; coverage is bounded.' if good else
                                  'No verified Upcoming contribution demonstrated; blocked, empty and unconfirmed results remain distinct in the report.')})
    return output


def run_trial(config, output_dir, *, source_ids=(), publisher_ids=(), baseline=None,
              max_pages=24, client=None, now=None):
    if not source_ids and not publisher_ids:
        raise ValueError('Select at least one source or saved publisher')
    if len(set(source_ids)) + len(set(publisher_ids)) > 6:
        raise ValueError('A trial is limited to six selected routes')
    if not isinstance(max_pages, int) or not 1 <= max_pages <= 80:
        raise ValueError('max_pages must be between 1 and 80')
    config = Path(config).resolve(strict=True)
    full = load_sources(config)
    baseline_ids, publishers, cooldowns = read_baseline(baseline)
    selected = []
    for sid in dict.fromkeys(source_ids):
        source = next((s for s in full if s['id'] == sid), None)
        if not source or source['kind'] not in ('opportunity_search', 'opportunity_calendar'):
            raise ValueError('Trial source must be a configured public opportunity search/calendar: ' + sid)
        selected.append(deepcopy(source))
    proposals = []
    for pid in dict.fromkeys(publisher_ids):
        publisher = next((p for p in publishers if p['id'] == pid), None)
        if publisher is None:
            raise ValueError('Unknown saved publisher: ' + pid)
        proposal = publisher_source(publisher)
        scopes = {s.get('online_scope', 'verified') for s in full if s['kind'] == 'opportunity_calendar'}
        if scopes == {'public'}:
            proposal['online_scope'] = 'public'
        if proposal['id'] in {s['id'] for s in full}:
            raise ValueError('Publisher already has this configured monitor; select its source instead')
        proposals.append(proposal)
        full.append(deepcopy(proposal))
        selected.append(deepcopy(proposal))
    for source in selected:
        source.update(enabled=True, max_pages=min(max_pages, source.get('max_pages', 40)))
    selected_by_id = {s['id']: s for s in selected}
    full = [selected_by_id.get(s['id'], s) for s in full]
    output = Path(output_dir).resolve()
    protected = (ROOT / 'data/ctfinder.sqlite3').resolve()
    if output == protected or protected in output.parents:
        raise ValueError('The main database path cannot be used as trial output')
    # Exclusive creation prevents overwriting snapshots/reports, including symlinks.
    output.mkdir(parents=True, exist_ok=False)
    trial_config = output / 'sources.json'
    scope = load_listing_scope(config)
    exclude_paid = load_exclude_paid_training(config)
    trial_config.write_text(json.dumps({'listing_window_days': 45, 'listing_scope': scope,
                                       'exclude_paid_training': exclude_paid, 'sources': full}, indent=2) + '\n')
    database = output / 'events.sqlite3'
    db = storage.connect(database)
    try:
        storage.reconcile_sources(db, full, str(trial_config))
        for sid, until in cooldowns.items():
            db.execute('UPDATE sources SET next_retry_at=? WHERE id=?', (until, sid))
        db.commit()
        report = collect(db, selected, client=client, now=now)
        at = now or datetime.now(timezone.utc)
        from .listing_policy import paid_training
        from .public_directory import public_listing
        hidden = {s['id'] for s in full if s.get('hide_saved_events')}
        listings = [event for event in storage.events(db, at, window_days=45)
                    if public_listing(event, at, scope=scope)
                    and not hidden.intersection(event.get('_source_ids', []))
                    and not (exclude_paid and paid_training(event))]
        metrics = trial_metrics(report, listings, baseline_ids)
    finally:
        db.close()
    useful = {m['source_id'] for m in metrics if m['qualification'] == 'useful_observed'}
    proposals = [{**p, 'reason': 'Isolated trial demonstrated current event coverage; review metrics before admission.'}
                 for p in proposals if p['id'] in useful]
    summary = {'baseline': str(Path(baseline).resolve()) if baseline else None,
               'baseline_event_count': len(baseline_ids), 'database': str(database),
               'metrics': metrics, 'monitor_proposals': proposals,
               'limitations': ['Bounded current observation, not a blind benchmark or completeness claim.',
                              'Proposals remain disabled; no runtime configuration, baseline or service was changed.']}
    (output / 'report.json').write_text(json.dumps(report, indent=2, ensure_ascii=False) + '\n')
    (output / 'qualification.json').write_text(json.dumps(summary, indent=2, ensure_ascii=False) + '\n')
    return summary


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--config', default=str(ROOT / 'sources.community.json'))
    parser.add_argument('--output-dir', required=True, help='New directory for the isolated database and reports')
    parser.add_argument('--baseline', help='Read-only saved database for candidates, comparison and cooldowns')
    parser.add_argument('--source', action='append', default=[])
    parser.add_argument('--publisher', action='append', default=[], help='Saved publisher candidate ID; requires --baseline')
    parser.add_argument('--max-pages', type=int, default=24)
    args = parser.parse_args()
    try:
        result = run_trial(args.config, args.output_dir, source_ids=args.source, publisher_ids=args.publisher,
                           baseline=args.baseline, max_pages=args.max_pages)
    except (ValueError, OSError, sqlite3.Error) as exc:
        parser.error(str(exc))
    print(json.dumps(result, indent=2, ensure_ascii=False))
    return 0


if __name__ == '__main__':
    raise SystemExit(main())
