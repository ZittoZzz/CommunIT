"""Read-only taxonomy backfill, source mix and internal confirmation queue.

python -m backend.opportunity_report --database SNAPSHOT --config PROFILE --output REPORT
No collection, public diagnostics, automatic promotion or source mutation.
"""
import argparse
import json
import sqlite3
from datetime import datetime, timezone
from pathlib import Path
from .db import events
from .global_opportunities import public_opportunities
from .listing_policy import paid_training
from .public_directory import public_event, public_listing
from .source_index import load_sources, load_listing_scope, load_exclude_paid_training
from .opportunity_taxonomy import source_mix
from .learning_candidates import candidates


def report(database, config):
    sources = load_sources(config)
    hidden = {s['id'] for s in sources if s.get('hide_saved_events')}
    scope = load_listing_scope(config)
    exclude_paid = load_exclude_paid_training(config)
    # The selected local profile supplies the board's explicit listing window.
    window = json.loads(Path(config).read_text()).get('listing_window_days')
    with sqlite3.connect(Path(database).resolve().as_uri() + '?mode=ro', uri=True) as db:
        db.row_factory = sqlite3.Row
        records = [e for e in events(db, window_days=window) if public_listing(e, scope=scope)
                   and not hidden.intersection(e.get('_source_ids', [])) and not (exclude_paid and paid_training(e))]
        programs = public_opportunities(db, sources)
        active = {s['id'] for s in sources if s.get('enabled', True)}
        seen, queue = set(), []
        learning = candidates(db, sources)
        persisted = {(o['source_id'], c['url']) for c in learning for o in c['observations']}
        for candidate in learning:
            if candidate['status'] == 'needs_review' and candidate['publication'] != 'published':
                queue.append({**candidate, 'status': 'needs_confirmation', 'candidate_status': 'needs_review'})
        for row in db.execute('SELECT report,finished_at FROM runs WHERE report IS NOT NULL AND finished_at IS NOT NULL ORDER BY id DESC LIMIT 100'):
            run = json.loads(row['report'])
            for source in run.get('sources', []):
                sid = source.get('id')
                if sid not in active or sid in seen: continue
                seen.add(sid)
                for decision in source.get('decisions', []):
                    if decision.get('decision') == 'needs_review':
                        from .learning_candidates import canonical_candidate
                        try:
                            if (sid, canonical_candidate(decision['url'])) in persisted:
                                continue
                        except (ValueError, TypeError, KeyError):
                            pass  # Preserve older, non-learning review decisions.
                        queue.append({'source_id': sid, 'status': 'needs_confirmation', 'observed_at': row['finished_at'],
                                      'url': decision.get('url'), 'title': decision.get('title'), 'reason': decision.get('reason')})
    upcoming = [e for e in records if e.get('section') == 'upcoming']
    return {'generated_at': datetime.now(timezone.utc).isoformat(), 'taxonomy_version': 1,
            'events': [public_event(e) for e in records], 'programs': programs,
            'mix': {'upcoming_events': source_mix(upcoming), 'all_retained_events': source_mix(records),
                    'standing_programs': {'count': len(programs), 'publishers': [p['publisher'] for p in programs]},
                    'note': 'Standing programs are separate; they do not inflate the dated-event diversity percentage.'},
            'needs_confirmation': queue,
            'learning_candidates': learning,
            'source_tiers': [{'id': s['id'], 'enabled': s.get('enabled', True), 'tier': s.get('collection_tier') or
                ('manual' if s['kind'] == 'restricted' else 'semi_automated' if s['kind'] in ('global_program', 'global_opportunity_watch') else 'automated')}
                for s in sources],
            'manual_sources': [{'id': s['id'], 'url': s['url'], 'reason': s.get('reason')} for s in sources if s.get('collection_tier') == 'manual']}


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--database', required=True); parser.add_argument('--config', required=True); parser.add_argument('--output', required=True)
    args = parser.parse_args()
    Path(args.output).write_text(json.dumps(report(args.database, args.config), ensure_ascii=False, indent=2) + '\n')
