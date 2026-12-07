"""Run the same collection job interactively or from the daily systemd/cron task."""
from __future__ import annotations

import argparse
import fcntl
import json
import os
from datetime import datetime, timedelta, timezone
from pathlib import Path

from . import db as storage
from .adapters import ADAPTERS, CredentialsRequired
from .network import Client, FetchError, RateLimited, bounded_retry
from .collection_health import summarize
from .source_index import load_sources
from .metrics import registration_observations
from .event_retention import prune_expired
from .listing_scope import in_listing_scope
from .publishers import ensure_schema, harvest, publisher_summaries, sync_configured_publishers

ROOT = Path(__file__).resolve().parent.parent


def pending_discovery(db, source, now):
    """Resume only saved, recent deferred decisions from this source's real runs."""
    cutoff = (now - timedelta(days=source.get('window_days', 45))).isoformat()
    for row in db.execute('SELECT report FROM runs WHERE finished_at>=? AND report IS NOT NULL ORDER BY id DESC LIMIT 100', (cutoff,)):
        report = json.loads(row['report'])
        previous = next((s for s in report.get('sources', []) if s.get('id') == source['id'] and 'decisions' in s), None)
        if previous is None:
            continue
        # A narrowed profile must not resume worldwide hints from older runs.
        if previous.get('listing_scope', 'all') != source.get('listing_scope', 'all'):
            return []
        pending = []
        for decision in previous['decisions']:
            if decision.get('decision') != 'deferred':
                continue
            queries = decision.get('queries') or [q['query'] for q in previous.get('searches', [])
                if any(hit.get('url') == decision.get('url') for hit in q.get('results', []))]
            pending.append({**decision, 'queries': queries})
        return pending[:80]
    return []


def collect(db, sources, *, client=None, adapters=None, now=None):
    client = client or Client()
    adapters = adapters or ADAPTERS
    # An injected time makes offline tests deterministic. Live observations must
    # be timestamped after the source returns, not at the beginning of a job that
    # may spend minutes waiting on earlier sources or provider rate limits.
    def clock():
        return now if now is not None else datetime.now(timezone.utc)
    stamp = clock().isoformat()
    ensure_schema(db)
    storage.register_sources(db, sources)
    retention = prune_expired(db, clock())
    run_id = db.execute('INSERT INTO runs(started_at) VALUES(?)', (stamp,)).lastrowid
    db.commit()
    report = {'run_id': run_id, 'started_at': stamp, 'sources': [], 'state': 'running',
              'expected_source_ids': [source['id'] for source in sources], 'stage': 'sources'}
    try:
        _collect_sources(db, sources, client, adapters, now, clock, report, retention, run_id)
        report['state'] = 'completed'
        report['stage'] = 'complete'
    except Exception as exc:
        db.rollback()
        report['state'] = 'failed'
        report['error'] = f'{type(exc).__name__}: collection could not finish; committed source updates remain saved.'
    # Interruptions or process termination deliberately leave an unfinished run;
    # the read-only health check must not hide it behind an older success.
    report['finished_at'] = clock().isoformat()
    report['health'] = summarize(report)
    db.execute('UPDATE runs SET finished_at=?,report=? WHERE id=?',
               (report['finished_at'], json.dumps(report), run_id))
    db.commit()
    return report


def _collect_sources(db, sources, client, adapters, now, clock, report, retention, run_id):
    for source in sources:
        attempted = clock()
        attempt_stamp = attempted.isoformat()
        observed_stamp = None
        sid = source['id']
        count, accepted, added = 0, 0, 0
        opportunities_saved = 0
        learning_candidates = {'new': 0, 'changed': 0, 'observed': 0}
        auto_reviews = []
        status, message = 'error', ''
        discoveries = []
        search_audit = {}
        publisher_counts = {'new_candidates': 0, 'new_relationships': 0, 'accepted': 0, 'rejected': 0}
        retry_after = None
        next_retry_at = None
        try:
            if source.get('enabled') is False:
                status, message = 'disabled', source.get('index_reason') or source.get('reason') or 'Disabled in source configuration; no request made.'
            elif source['kind'] == 'restricted':
                status, message = 'policy_restricted', source['reason']
            elif source['kind'] == 'reviewed_submission':
                status, message = 'manual_review', 'Reviewed submission only; no automated fetch or verification timestamp refresh.'
            else:
                previous = db.execute('SELECT next_retry_at,last_attempt FROM sources WHERE id=?', (sid,)).fetchone()
                previous_retry = previous['next_retry_at']
                if previous_retry and datetime.fromisoformat(previous_retry) > attempted:
                    next_retry_at = previous_retry
                    remaining = (datetime.fromisoformat(previous_retry) - attempted).total_seconds()
                    raise RateLimited(max(1, int(remaining + 0.999)))
                known = db.execute('SELECT * FROM announcements WHERE source_id=? AND withdrawn=0', (sid,)).fetchall()
                if source['kind'] == 'opportunity_search' and source.get('resume_deferred') is True:
                    source = {**source, '_pending_discovery': pending_discovery(db, source, attempted)}
                result = adapters[source['kind']](source, client, known, attempted)
                observed_stamp = clock().isoformat()
                count = result.discovered
                if hasattr(result, 'searches'):
                    search_audit['searches'] = result.searches
                if hasattr(result, 'decisions'):
                    search_audit['decisions'] = result.decisions
                if hasattr(result, 'route_checks'):
                    search_audit['route_checks'] = result.route_checks
                if hasattr(result, 'discovery_metrics'):
                    search_audit['discovery_metrics'] = result.discovery_metrics
                retry_after = bounded_retry(getattr(result, 'retry_after', None))
                if retry_after is None:
                    delays = [delay for q in getattr(result, 'searches', [])
                              if q.get('status') in ('error', 'rate_limited') for a in q.get('attempts', [])
                              if a.get('status') == 'rate_limited'
                              and (delay := bounded_retry(a.get('retry_after'))) is not None]
                    retry_after = max(delays) if delays else None
                # Atomic per-source ingestion. A parsing/DB failure cannot leave a
                # half-updated source or erase listings from the previous run.
                with db:
                    if source['kind'] == 'global_opportunity_watch':
                        if result.announcements or getattr(result, 'opportunities', []) or result.deleted:
                            raise ValueError('Discovery watches cannot publish or withdraw listings')
                        from .learning_candidates import save_candidates
                        learning_candidates = save_candidates(db, source, result.decisions, observed_stamp)
                    for opportunity in getattr(result, 'opportunities', []):
                        if source['kind'] != 'global_program':
                            raise ValueError('Only reviewed global program monitors may save opportunities')
                        from .global_opportunities import save as save_opportunity
                        save_opportunity(db, sid, opportunity, observed_stamp)
                        opportunities_saved += 1
                    for announcement in result.announcements:
                        if not announcement.get('url'):
                            continue
                        if not in_listing_scope(announcement.get('facts', {}), source.get('listing_scope', 'all')):
                            continue
                        announcement = dict(announcement)
                        announcement.setdefault('publisher', source.get('publisher_name', source['name']))
                        announcement.setdefault('publisher_role', source.get('publisher_role'))
                        announcement.setdefault('index_id', source.get('index_id'))
                        event_id, created = storage.ingest(db, sid, announcement, observed_stamp)
                        if event_id is None:
                            continue  # Retired identities cannot recreate deleted events.
                        leads = [{**lead, 'evidence': {**lead.get('evidence', {}),
                                  'discovery_path': announcement.get('discovery_path', [source['url'], announcement['url']])}}
                                 for lead in announcement.get('publisher_leads', [])]
                        harvested = harvest(db, sid, leads,
                                            event_id=event_id, announcement_url=announcement['url'], now=observed_stamp)
                        for field in publisher_counts:
                            publisher_counts[field] += harvested.get(field, 0)
                        accepted += 1
                        added += int(created)
                        discoveries.append({'event_id': event_id, 'url': announcement['url'],
                                            'path': announcement.get('discovery_path', [source['url'], announcement['url']]),
                                            'paths': announcement.get('discovery_paths', [announcement.get('discovery_path', [source['url'], announcement['url']])]),
                                            'related_links': announcement.get('related_links', []),
                                            'parsed_fields': announcement.get('facts', {}),
                                            'field_evidence': announcement.get('field_evidence', {})})
                    for external_id in result.deleted:
                        storage.withdraw(db, sid, external_id, observed_stamp)
                    leads = [{**lead, 'evidence': {**lead.get('evidence', {}),
                              'discovery_path': [source['url'], lead.get('evidence', {}).get('url')]}}
                             for lead in getattr(result, 'publisher_leads', [])]
                    harvested = harvest(db, sid, leads, now=observed_stamp)
                    for field in publisher_counts:
                        publisher_counts[field] += harvested.get(field, 0)
                status = 'error' if getattr(result, 'failed', False) else 'partial' if result.warnings else 'ok'
                if getattr(result, 'failed', False) and getattr(result, 'failure_status', None):
                    status = result.failure_status
                message = result.message + (' ' + '; '.join(result.warnings) if result.warnings else '')
        except CredentialsRequired as exc:
            status, message = 'needs_credentials', str(exc)
        except RateLimited as exc:
            status, message, retry_after = 'rate_limited', str(exc), exc.retry_after
        except FetchError as exc:
            status = 'blocked' if 'HTTP 403' in str(exc) or 'disallows automated access' in str(exc) else 'error'
            message = str(exc)[:400]
        except Exception as exc:
            db.rollback()
            # Report a useful but bounded/sanitized error. Request exceptions never
            # carry credentials from the HTTP wrapper.
            status = 'error'
            message = str(exc)[:400] if exc.__class__.__name__ == 'FetchError' else f'{type(exc).__name__}: source could not be processed; previous listings preserved.'
            accepted = added = 0
            opportunities_saved = 0
            learning_candidates = {'new': 0, 'changed': 0, 'observed': 0}
            discoveries = []
            publisher_counts = {field: 0 for field in publisher_counts}
        if source.get('enabled', True) and source.get('auto_review') and status != 'rate_limited':
            # Discovery remains unable to publish. A separate bounded verifier
            # independently fetches terms for supported, already-discovered leads.
            try:
                from .learning_auto_review import review_source
                auto_reviews = review_source(db, source, client, now=now)
                opportunities_saved += sum(r['status'] == 'approved' for r in auto_reviews)
                message += f' Automatic review: {sum(r["status"] == "approved" for r in auto_reviews)} approved, {sum(r["status"] != "approved" for r in auto_reviews)} held.'
                if status == 'ok' and any(r['status'] not in ('approved', 'not_discovered') for r in auto_reviews):
                    status = 'partial'
                review_delays = [delay for r in auto_reviews
                                 if (delay := bounded_retry(r.get('retry_after'))) is not None]
                if review_delays:
                    retry_after = max([retry_after or 0, *review_delays])
            except Exception as exc:
                db.rollback()
                status = 'error'
                message += f' {type(exc).__name__}: automatic review failed; committed ingestion remains saved.'
                auto_reviews.append({'status': 'error', 'stage': 'learning_review'})
        finished_stamp = clock().isoformat()
        retry_after = bounded_retry(retry_after)
        cooldown_skipped = next_retry_at is not None
        if retry_after is not None and not cooldown_skipped:
            finished = datetime.fromisoformat(finished_stamp)
            seconds = min(retry_after, (datetime.max.replace(tzinfo=timezone.utc) - finished).total_seconds())
            next_retry_at = (finished + timedelta(seconds=seconds)).isoformat()
        db.execute('''UPDATE sources SET status=?,last_attempt=?,
          last_success=CASE WHEN ?='ok' THEN ? ELSE last_success END,
          message=?,discovered=?,accepted=?,next_retry_at=? WHERE id=?''',
                   (status, previous['last_attempt'] if cooldown_skipped else attempt_stamp,
                    status, observed_stamp or finished_stamp, message, count, accepted, next_retry_at, sid))
        report['sources'].append({'id': sid, 'name': source['name'], 'status': status,
                                  'listing_scope': source.get('listing_scope', 'all'),
                                  'publisher': source.get('publisher_name', source['name']),
                                  'publisher_role': source.get('publisher_role'),
                                  'coverage': source.get('coverage', []),
                                  'index_id': source.get('index_id'),
                                  'enabled': source.get('enabled', True),
                                  'attempted_at': attempt_stamp, 'observed_at': observed_stamp,
                                  'finished_at': finished_stamp,
                                  'discovered': count, 'accepted': accepted, 'new_announcements': added,
                                  'opportunities_saved': opportunities_saved,
                                  'learning_candidates': learning_candidates,
                                  'auto_reviews': auto_reviews,
                                  'discoveries': discoveries, 'message': message, **search_audit})
        report['sources'][-1].update(publisher_candidates=publisher_counts, retry_after=retry_after,
                                    next_retry_at=next_retry_at, cooldown_skipped=cooldown_skipped)
        db.execute('UPDATE runs SET report=? WHERE id=?', (json.dumps(report), run_id))
        db.commit()
    report['stage'] = 'retention'
    final_retention = prune_expired(db, clock())
    report['retention'] = {key: retention[key] + final_retention[key] for key in retention}
    report['finished_at'] = clock().isoformat()
    report['events'] = db.execute('SELECT count(DISTINCT event_id) FROM announcements WHERE withdrawn=0').fetchone()[0]
    report['announcements'] = db.execute('SELECT count(*) FROM announcements WHERE withdrawn=0').fetchone()[0]
    report['stage'] = 'publisher_metrics'
    sync_configured_publishers(db, sources, now=report['finished_at'])
    report['publisher_candidates'] = publisher_summaries(db)
    report['stage'] = 'registration_metrics'
    report['registration_observations'] = registration_observations(db)
    report['verified_timely_count'] = sum(item['status'] == 'verified_timely'
                                         for item in report['registration_observations'])
    report['live_open_observation_count'] = sum(item['live_open_observation'] is not None
                                               for item in report['registration_observations'])
    report['first_seen_live_open_count'] = sum(item['first_seen_while_live_open']
                                              for item in report['registration_observations'])


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--database', default=os.environ.get('CTF_DATABASE', str(ROOT / 'data/ctfinder.sqlite3')))
    parser.add_argument('--config', default=os.environ.get('CTF_SOURCES', str(ROOT / 'sources.json')))
    parser.add_argument('--source', action='append', help='Source ID to run; repeat for multiple sources')
    parser.add_argument('--report', help='Also write the JSON run report here')
    args = parser.parse_args()
    try:
        sources = load_sources(args.config)
    except (OSError, ValueError, TypeError, KeyError) as exc:
        parser.error(f'Invalid source configuration: {exc}')
    configured_sources = sources
    if args.source:
        missing = set(args.source) - {s['id'] for s in sources}
        if missing:
            parser.error('Unknown source IDs: ' + ', '.join(sorted(missing)))
        sources = [s for s in sources if s['id'] in args.source]
    # Manual collection passes the resolved preview path. CLI invocations using
    # a symlink must acquire that same lock before opening the same database.
    if args.database != ':memory:':
        args.database = str(Path(args.database).resolve())
    Path(args.database).parent.mkdir(parents=True, exist_ok=True)
    # Scheduling and manual invocation share a lock; overlapping jobs do not run.
    with open(args.database + '.lock', 'w') as lock:
        try:
            fcntl.flock(lock, fcntl.LOCK_EX | fcntl.LOCK_NB)
        except BlockingIOError:
            parser.exit(1, 'Another collector is already running.\n')
        db = storage.connect(args.database)
        try:
            storage.reconcile_sources(db, configured_sources, str(Path(args.config).resolve()))
            report = collect(db, sources)
        except Exception as exc:
            parser.exit(1, f'{type(exc).__name__}: collector could not finish or persist its report. Check collection health.\n')
        finally:
            db.close()
    rendered = json.dumps(report, indent=2, ensure_ascii=False)
    print(rendered)
    if args.report:
        target = Path(args.report)
        target.parent.mkdir(parents=True, exist_ok=True)
        temp = target.with_suffix('.tmp')
        temp.write_text(rendered + '\n')
        temp.replace(target)
    return 0 if summarize(report)['status'] == 'healthy' else 1


if __name__ == '__main__':
    raise SystemExit(main())
