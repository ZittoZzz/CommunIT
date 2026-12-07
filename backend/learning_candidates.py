"""Durable internal learning leads. Nothing in this module publishes offers."""
import argparse
from datetime import datetime, timedelta, timezone
import hashlib
import json
from pathlib import Path
import sqlite3
from urllib.parse import parse_qsl, urlencode, urlsplit, urlunsplit


def canonical_candidate(url):
    p = urlsplit(url)
    if p.scheme != 'https' or not p.hostname or p.username or p.password or p.port not in (None, 443):
        raise ValueError('Candidate requires a public HTTPS identity')
    query = [(k, v) for k, v in parse_qsl(p.query) if not k.lower().startswith('utm_') and k not in ('ref', 'fbclid')]
    # Fragments can identify individual catalog entries; never discard them.
    return urlunsplit(('https', p.hostname, p.path.rstrip('/') or '/', urlencode(sorted(query)), p.fragment))


def ensure_schema(db):
    db.executescript('''
      CREATE TABLE IF NOT EXISTS learning_candidates (
        id TEXT PRIMARY KEY, url TEXT NOT NULL UNIQUE, title TEXT NOT NULL,
        publisher TEXT NOT NULL, status TEXT NOT NULL DEFAULT 'needs_review',
        first_seen TEXT NOT NULL, last_observed_at TEXT NOT NULL, changed_at TEXT NOT NULL,
        review_note TEXT NOT NULL DEFAULT '', reviewed_at TEXT
      );
      CREATE TABLE IF NOT EXISTS learning_candidate_observations (
        candidate_id TEXT NOT NULL REFERENCES learning_candidates(id),
        source_id TEXT NOT NULL REFERENCES sources(id), payload TEXT NOT NULL,
        fingerprint TEXT NOT NULL, first_seen TEXT NOT NULL, last_observed_at TEXT NOT NULL,
        primary_observed_at TEXT,
        PRIMARY KEY(candidate_id, source_id)
      );
      CREATE TABLE IF NOT EXISTS learning_candidate_revisions (
        id INTEGER PRIMARY KEY, candidate_id TEXT NOT NULL REFERENCES learning_candidates(id),
        source_id TEXT NOT NULL REFERENCES sources(id), observed_at TEXT NOT NULL,
        payload TEXT NOT NULL, fingerprint TEXT NOT NULL
      );
      CREATE TABLE IF NOT EXISTS learning_candidate_reviews (
        id INTEGER PRIMARY KEY, candidate_id TEXT NOT NULL REFERENCES learning_candidates(id),
        reviewed_at TEXT NOT NULL, status TEXT NOT NULL, note TEXT NOT NULL,
        revision INTEGER NOT NULL
      );
    ''')


def save_candidates(db, source, decisions, stamp):
    counts = {'new': 0, 'changed': 0, 'observed': 0}
    for decision in decisions:
        if decision.get('decision') != 'needs_review' or not decision.get('title'):
            continue
        url = canonical_candidate(decision['url'])
        cid = hashlib.sha256(url.encode()).hexdigest()[:24]
        evidence = decision.get('evidence') or {'directory': {'url': source['url'], 'quote': decision['title']}}
        payload = json.dumps({'title': decision['title'], 'url': url,
                              'path': decision.get('path', [source['url'], url]),
                              'evidence': evidence, 'reason': decision.get('reason', ''),
                              'evidence_level': decision.get('evidence_level', 'directory_only')},
                             sort_keys=True, ensure_ascii=False)
        fingerprint = hashlib.sha256(payload.encode()).hexdigest()
        existing = db.execute('SELECT id FROM learning_candidates WHERE id=?', (cid,)).fetchone()
        previous = db.execute('SELECT fingerprint,payload FROM learning_candidate_observations WHERE candidate_id=? AND source_id=?',
                              (cid, source['id'])).fetchone()
        # A directory-only observation must not erase previously read detail
        # evidence when the detail budget rotates or that page fails to load.
        if previous:
            prior = json.loads(previous['payload'])
            current = json.loads(payload)
            if prior['evidence_level'] == 'primary_page' and current['evidence_level'] == 'directory_only':
                current['evidence']['primary_page'] = prior['evidence'].get('primary_page')
                current['evidence_level'] = 'primary_page'
                payload = json.dumps(current, sort_keys=True, ensure_ascii=False)
                fingerprint = hashlib.sha256(payload.encode()).hexdigest()
        changed = previous is None or previous['fingerprint'] != fingerprint
        db.execute('''INSERT INTO learning_candidates(id,url,title,publisher,first_seen,last_observed_at,changed_at)
          VALUES(?,?,?,?,?,?,?) ON CONFLICT(id) DO UPDATE SET
          title=excluded.title,last_observed_at=excluded.last_observed_at,
          changed_at=CASE WHEN ? THEN excluded.changed_at ELSE learning_candidates.changed_at END,
          status=CASE WHEN ? THEN 'needs_review' ELSE learning_candidates.status END''',
                   (cid, url, decision['title'], source.get('publisher_name', source['name']), stamp, stamp, stamp, changed, changed))
        db.execute('''INSERT INTO learning_candidate_observations VALUES(?,?,?,?,?,?,?)
          ON CONFLICT(candidate_id,source_id) DO UPDATE SET payload=excluded.payload,
          fingerprint=excluded.fingerprint,last_observed_at=excluded.last_observed_at,
          primary_observed_at=COALESCE(excluded.primary_observed_at,learning_candidate_observations.primary_observed_at)''',
                   (cid, source['id'], payload, fingerprint, stamp, stamp,
                    stamp if decision.get('evidence_level') == 'primary_page' else None))
        if changed:
            db.execute('INSERT INTO learning_candidate_revisions(candidate_id,source_id,observed_at,payload,fingerprint) VALUES(?,?,?,?,?)',
                       (cid, source['id'], stamp, payload, fingerprint))
        counts['new'] += not bool(existing)
        counts['changed'] += bool(existing) and changed
        counts['observed'] += 1
    return counts


def candidates(db, sources, now=None):
    if not db.execute("SELECT 1 FROM sqlite_master WHERE name='learning_candidates'").fetchone():
        return []  # Read old snapshots without initializing or modifying them.
    now = now or datetime.now(timezone.utc)
    active = {s['id'] for s in sources if s.get('enabled', True) and s['kind'] == 'global_opportunity_watch'}
    has_auto = bool(db.execute("SELECT 1 FROM sqlite_master WHERE name='learning_auto_reviews'").fetchone())
    from .global_opportunities import public_opportunities
    published = {item['id'] for item in public_opportunities(db, sources, now)} if has_auto else set()
    result = []
    for row in db.execute('SELECT * FROM learning_candidates ORDER BY changed_at DESC,id'):
        observations = [dict(o) for o in db.execute('SELECT * FROM learning_candidate_observations WHERE candidate_id=?', (row['id'],))
                        if o['source_id'] in active]
        if not observations:
            continue
        for o in observations:
            o['evidence'] = json.loads(o.pop('payload'))
            primary_time = o['primary_observed_at']
            o['primary_stale'] = (primary_time is None or not timedelta(0) <=
                                  now - datetime.fromisoformat(primary_time) <= timedelta(days=7))
        last_seen = max(o['last_observed_at'] for o in observations)
        age = now - datetime.fromisoformat(last_seen)
        revision = db.execute('SELECT max(id) FROM learning_candidate_revisions WHERE candidate_id=?', (row['id'],)).fetchone()[0]
        automatic = [dict(r) for r in db.execute('SELECT * FROM learning_auto_reviews WHERE candidate_id=?', (row['id'],))
                     if r['source_id'] in active] if has_auto else []
        result.append({**dict(row), 'last_observed_at': last_seen, 'revision': revision,
                       'stale': not timedelta(0) <= age <= timedelta(days=7),
                       'observations': observations, 'automatic_reviews': automatic,
                       'publication': 'published' if any(r['offer_id'] in published for r in automatic) else 'not_published'})
    return result


def review(db, candidate_id, status, note, revision, now=None):
    """Triage only. 'reviewed' still requires a dedicated publication verifier."""
    if status not in ('needs_review', 'dismissed', 'reviewed') or not note.strip():
        raise ValueError('Choose a review state and supply an evidence-backed note')
    latest = db.execute('SELECT max(id) FROM learning_candidate_revisions WHERE candidate_id=?', (candidate_id,)).fetchone()[0]
    if latest is None or latest != revision:
        raise ValueError('Candidate evidence changed or does not exist; read the latest report before reviewing')
    stamp = (now or datetime.now(timezone.utc)).isoformat()
    db.execute('UPDATE learning_candidates SET status=?,review_note=?,reviewed_at=? WHERE id=?',
               (status, note.strip(), stamp, candidate_id))
    db.execute('INSERT INTO learning_candidate_reviews(candidate_id,reviewed_at,status,note,revision) VALUES(?,?,?,?,?)',
               (candidate_id, stamp, status, note.strip(), revision))


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--database', required=True)
    parser.add_argument('--candidate', required=True)
    parser.add_argument('--revision', required=True, type=int)
    parser.add_argument('--status', required=True, choices=['needs_review', 'dismissed', 'reviewed'])
    parser.add_argument('--note', required=True)
    args = parser.parse_args()
    path = Path(args.database).resolve(strict=True)
    with sqlite3.connect(path.as_uri() + '?mode=rw', uri=True, timeout=30) as db:
        # Serialize the revision check with collectors and other reviewers.
        db.execute('BEGIN IMMEDIATE')
        review(db, args.candidate, args.status, args.note, args.revision)
    print('Review recorded. No public listing was created.')


if __name__ == '__main__':
    main()
