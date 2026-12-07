"""Bounded automatic review of discovered offers against versioned official terms.

Policies are admitted in code review, never learned from a fetched page. Unknown
or changed terms require review. Network failures never refresh a saved offer.
"""
from datetime import datetime, timedelta, timezone
from functools import lru_cache
import hashlib
import json
from pathlib import Path
import re
import sqlite3
from urllib.parse import urlsplit

from bs4 import BeautifulSoup

from .learning_candidates import canonical_candidate
from .network import FetchError, RateLimited


@lru_cache(maxsize=1)
def policies():
    return json.loads(Path(__file__).with_name('learning_review_policies.json').read_text())


def configured(source):
    keys = source.get('auto_review', [])
    if not isinstance(keys, list) or len(set(keys)) != len(keys):
        raise ValueError('auto_review requires unique supported policy names')
    for key in keys:
        rule = policies().get(key)
        if (not rule or source.get('kind') != 'global_opportunity_watch'
                or source.get('watch') != rule['watch'] or source.get('url') != rule['directory']):
            raise ValueError('Automatic review policy does not match its admitted directory')
    return keys


def ensure_schema(db):
    db.executescript('''
      CREATE TABLE IF NOT EXISTS learning_auto_reviews (
        candidate_id TEXT NOT NULL, source_id TEXT NOT NULL, policy TEXT NOT NULL,
        version INTEGER NOT NULL, status TEXT NOT NULL, reason TEXT NOT NULL,
        attempted_at TEXT NOT NULL, verified_at TEXT, offer_id TEXT,
        PRIMARY KEY(candidate_id,source_id,policy)
      );
      CREATE TABLE IF NOT EXISTS learning_auto_review_history (
        id INTEGER PRIMARY KEY, candidate_id TEXT NOT NULL, source_id TEXT NOT NULL,
        policy TEXT NOT NULL, version INTEGER NOT NULL, status TEXT NOT NULL,
        reason TEXT NOT NULL, attempted_at TEXT NOT NULL, evidence TEXT NOT NULL
      );
    ''')


def digest(text):
    return hashlib.sha256(text.encode()).hexdigest()


def extract(raw, proof):
    """Require canonical identity, a unique heading and the reviewed content scope."""
    soup = BeautifulSoup(raw, 'html.parser')
    canonical = soup.select('link[rel="canonical"]')
    if len(canonical) != 1 or canonical_candidate(canonical[0].get('href', '')) != canonical_candidate(proof['url']):
        raise ValueError('Official canonical identity changed')
    for node in soup.select('script,style,nav,footer'):
        node.decompose()
    for node in soup.select('[hidden],[aria-hidden="true"]'):
        # AWS publishes the student FAQ answers in collapsed disclosure panels.
        # Retain answers only inside this explicitly admitted public FAQ scope.
        if '#student-rewards' in proof.get('selectors', []) and node.find_parent(id='student-rewards'):
            continue
        node.decompose()
    headings = soup.select('h1')
    if len(headings) != 1 or headings[0].get_text(' ', strip=True) != proof['heading']:
        raise ValueError('Official program heading changed')
    if proof.get('card'):
        matches = [h.parent for h in soup.select('main h3') if h.get_text(' ', strip=True) == proof['card']]
        if len(matches) != 1:
            raise ValueError('Credential card missing or ambiguous')
        nodes = matches
        links = [a.get('href') for a in matches[0].select('a[href]') if a.get('aria-label') == proof['card']]
        if links != [proof['target']]:
            raise ValueError('Credential destination changed')
    else:
        nodes = []
        for selector in proof['selectors']:
            matches = soup.select(selector)
            if len(matches) != 1:
                raise ValueError('Official terms section missing or ambiguous')
            nodes.extend(matches)
    text = re.sub(r'\s+', ' ', ' '.join(node.get_text(' ', strip=True) for node in nodes)).strip()
    if len(text) < 80:
        raise ValueError('Official terms unreadable')
    return text


def offer_from(rule, evidence):
    return {**rule['offer'], 'id': hashlib.sha256(('learning:' + rule['key']).encode()).hexdigest()[:24],
            'auto_review_policy': rule['key'], 'auto_review_version': rule['version'], 'evidence': evidence}


def valid_offer(offer):
    if not isinstance(offer, dict):
        return False
    rule = policies().get(offer.get('auto_review_policy'))
    if not rule or offer.get('auto_review_version') != rule['version']:
        return False
    evidence = offer.get('evidence')
    if not isinstance(evidence, dict) or set(evidence) != set(rule['proofs']):
        return False
    for key, proof in rule['proofs'].items():
        item = evidence[key]
        if (not isinstance(item, dict) or item.get('url') != proof['url']
                or not isinstance(item.get('quote'), str) or digest(item['quote']) != proof['sha256']):
            return False
    return offer == offer_from(rule, evidence)


def publication_allowed(db, source, offer, checked_at):
    key = offer.get('auto_review_policy')
    if key not in configured(source):
        return False
    # Older read-only snapshots do not need a schema migration to answer reads.
    if not db.execute("SELECT 1 FROM sqlite_master WHERE name='learning_auto_reviews'").fetchone():
        return False
    state = db.execute('SELECT * FROM learning_auto_reviews WHERE source_id=? AND policy=? AND offer_id=?',
                       (source['id'], key, offer['id'])).fetchone()
    if not state or state['status'] not in ('approved', 'fetch_failed') or state['verified_at'] != checked_at or state['version'] != policies()[key]['version']:
        return False
    manual = db.execute('SELECT status FROM learning_candidate_reviews WHERE candidate_id=? ORDER BY id DESC LIMIT 1',
                        (state['candidate_id'],)).fetchone()
    return not manual or manual['status'] != 'dismissed'


def merge_scheduled_reviews(base, path, sources, now=None):
    """Read only automatic learning results from the explicitly selected job DB.

    Before its first attempt a policy uses the preview's verified snapshot. Once
    attempted, the scheduled state is authoritative, including holds/expiry.
    Unreadable storage hides automatic offers rather than reviving a snapshot.
    Events and manually reviewed programs never cross this boundary.
    """
    from .global_opportunities import public_opportunities, sort_opportunities
    if not path:
        return base
    active = {s['id'] for s in sources if s.get('enabled', True) and s.get('auto_review')}
    try:
        with sqlite3.connect(Path(path).resolve().as_uri() + '?mode=ro', uri=True, timeout=2) as db:
            db.row_factory = sqlite3.Row
            if not db.execute("SELECT 1 FROM sqlite_master WHERE name='learning_auto_reviews'").fetchone():
                return base
            attempted = {(r['source_id'], r['policy']) for r in db.execute('SELECT source_id,policy FROM learning_auto_reviews')
                         if r['source_id'] in active}
            overridden = {key for _, key in attempted}
            latest = [item for item in public_opportunities(db, sources, now) if item.get('auto_review_policy') in overridden]
    except (sqlite3.Error, OSError, ValueError, TypeError):
        return [item for item in base if not item.get('auto_review_policy')]
    return sort_opportunities([item for item in base if item.get('auto_review_policy') not in overridden] + latest)


def review_source(db, source, client, now=None):
    """At most one discovered candidate per admitted policy; never fetch a seed.

    Fetches run outside database transactions. Each result and its history commit
    atomically. Existing approvals retain their seven-day TTL on transport errors;
    a readable terms mismatch immediately suspends publication.
    """
    from .global_opportunities import save
    keys = configured(source)
    if not source.get('enabled', True):
        return []
    results = []
    for key in keys:
        rule = policies()[key]
        candidate = db.execute('''SELECT c.*,o.last_observed_at AS route_seen FROM learning_candidates c
          JOIN learning_candidate_observations o ON o.candidate_id=c.id
          WHERE c.url=? AND o.source_id=?''', (rule['candidate_url'], source['id'])).fetchone()
        if not candidate:
            results.append({'policy': key, 'status': 'not_discovered', 'reason': 'Waiting for discovery from the admitted directory'})
            continue
        clock = lambda: now or datetime.now(timezone.utc)
        evidence, status, reason, offer, retry_after = {}, 'needs_review', '', None, None
        last = db.execute('SELECT * FROM learning_auto_reviews WHERE candidate_id=? AND source_id=? AND policy=?',
                          (candidate['id'], source['id'], key)).fetchone()
        manual = db.execute('SELECT status FROM learning_candidate_reviews WHERE candidate_id=? ORDER BY id DESC LIMIT 1',
                            (candidate['id'],)).fetchone()
        try:
            if manual and manual['status'] == 'dismissed':
                raise ValueError('Manually dismissed; automatic review cannot override this decision')
            if not timedelta(0) <= clock() - datetime.fromisoformat(candidate['route_seen']) <= timedelta(days=7):
                raise ValueError('Discovery evidence is stale; awaiting a fresh directory observation')
            pages = {}
            for name, proof in rule['proofs'].items():
                if proof['url'] not in pages:
                    pages[proof['url']] = client.discovered_page(proof['url'], allowed_hosts=[urlsplit(proof['url']).hostname])
                raw = pages[proof['url']]
                text = extract(raw, proof)
                evidence[name] = {'url': proof['url'], 'quote': text}
                if digest(text) != proof['sha256']:
                    raise ValueError(f'{name}: official terms changed; policy review required')
            offer = offer_from(rule, evidence)
            status, reason = 'approved', 'Official identity, benefit, cost, access and eligibility match the admitted terms'
        except ValueError as exc:
            reason = str(exc)
        except FetchError as exc:
            status, reason = 'fetch_failed', str(exc)[:300]
            if isinstance(exc, RateLimited):
                reason = 'Rate limited; retry on the next scheduled collection'
                retry_after = exc.retry_after
        stamp = clock().isoformat()
        verified = stamp if status == 'approved' else last['verified_at'] if last else None
        # Once suspended, a later network failure must not restore publication.
        if status == 'fetch_failed' and last and last['status'] not in ('approved', 'fetch_failed'):
            verified = None
        oid = offer['id'] if offer else last['offer_id'] if last else None
        with db:
            if offer:
                save(db, source['id'], offer, stamp)
            db.execute('''INSERT INTO learning_auto_reviews VALUES(?,?,?,?,?,?,?,?,?)
              ON CONFLICT(candidate_id,source_id,policy) DO UPDATE SET version=excluded.version,
              status=excluded.status,reason=excluded.reason,attempted_at=excluded.attempted_at,
              verified_at=excluded.verified_at,offer_id=excluded.offer_id''',
              (candidate['id'], source['id'], key, rule['version'], status, reason, stamp, verified, oid))
            db.execute('''INSERT INTO learning_auto_review_history
              (candidate_id,source_id,policy,version,status,reason,attempted_at,evidence) VALUES(?,?,?,?,?,?,?,?)''',
              (candidate['id'], source['id'], key, rule['version'], status, reason, stamp, json.dumps(evidence)))
        results.append({'candidate_id': candidate['id'], 'policy': key, 'status': status, 'reason': reason,
                        'verified_at': verified, 'offer_id': oid, 'retry_after': retry_after})
    return results
