"""Curated global benefits, separate from Philippine event dates and counts.

Only reviewed official program monitors can publish. Discovery watches report
leads for review; a famous publisher or a keyword is never an offer verifier.
"""
from datetime import datetime, timedelta, timezone
import hashlib
import json
import re
from urllib.parse import urljoin, urlsplit

from bs4 import BeautifulSoup

from .domain import MANILA
from .network import FetchError

ISC2_URL = 'https://www.isc2.org/landing/1mcc'
SKILLS_ROOT = 'https://techcommunity.microsoft.com/category/skillshub/blog/skills-hub-blog'
MAX_AGE_DAYS = 7


def ensure_schema(db):
    db.executescript('''
      CREATE TABLE IF NOT EXISTS global_opportunities (
        id TEXT PRIMARY KEY, source_id TEXT NOT NULL REFERENCES sources(id),
        payload TEXT NOT NULL, first_seen TEXT NOT NULL, checked_at TEXT NOT NULL
      );
      CREATE TABLE IF NOT EXISTS global_opportunity_revisions (
        id INTEGER PRIMARY KEY, opportunity_id TEXT NOT NULL REFERENCES global_opportunities(id) ON DELETE CASCADE,
        observed_at TEXT NOT NULL, payload TEXT NOT NULL
      );
    ''')


def save(db, source_id, offer, stamp):
    if not valid_offer(offer):
        raise ValueError('Invalid curated global opportunity')
    payload = json.dumps(offer, sort_keys=True, ensure_ascii=False)
    previous = db.execute('SELECT payload FROM global_opportunities WHERE id=?', (offer['id'],)).fetchone()
    db.execute('''INSERT INTO global_opportunities VALUES(?,?,?,?,?)
      ON CONFLICT(id) DO UPDATE SET source_id=excluded.source_id,payload=excluded.payload,checked_at=excluded.checked_at''',
               (offer['id'], source_id, payload, stamp, stamp))
    if not previous or previous['payload'] != payload:
        db.execute('INSERT INTO global_opportunity_revisions(opportunity_id,observed_at,payload) VALUES(?,?,?)',
                   (offer['id'], stamp, payload))
    return not previous


def valid_offer(offer):
    if isinstance(offer, dict) and 'auto_review_policy' in offer:
        from .learning_auto_review import valid_offer as valid_automatic
        return valid_automatic(offer)
    # Supported reviewed program only; new publishers need a parser/admission.
    if isinstance(offer, dict) and offer.get('publisher') == 'Microsoft':
        from .reviewed_programs import valid_ignite
        return valid_ignite(offer)
    if isinstance(offer, dict) and offer.get('publisher') == 'TESDA':
        from .tesda import ROOT, ABOUT, ICT
        fields = ('id', 'title', 'benefit', 'eligibility', 'cost_note', 'deadline_label', 'availability_note')
        evidence = offer.get('evidence') or {}
        return (offer.get('url') == ROOT and offer.get('kind') == 'learning_program'
                and offer.get('access') == 'remote' and offer.get('status') == 'self_paced'
                and offer.get('benefit_kind') == 'free_training' and offer.get('deadline') is None
                and all(isinstance(offer.get(k), str) and offer[k].strip() for k in fields)
                and all(isinstance(evidence.get(k), dict) and evidence[k].get('url') == url
                        and isinstance(evidence[k].get('quote'), str) and bool(evidence[k]['quote'].strip())
                        for k, url in [('benefit', ABOUT), ('eligibility', ABOUT), ('status', ABOUT), ('subjects', ICT)]))
    if not isinstance(offer, dict) or offer.get('publisher') != 'ISC2' or offer.get('url') != ISC2_URL:
        return False
    if offer.get('kind') != 'certification_offer' or offer.get('access') != 'local_redemption':
        return False
    if offer.get('status') != 'existing_holders_only' or offer.get('benefit_kind') != 'free_exam':
        return False
    fields = ('id', 'title', 'benefit', 'eligibility', 'cost_note', 'deadline', 'deadline_label', 'availability_note')
    if any(not isinstance(offer.get(k), str) or not offer[k].strip() for k in fields):
        return False
    try:
        datetime.strptime(offer['deadline'], '%Y-%m-%d')
    except ValueError:
        return False
    evidence = offer.get('evidence')
    return isinstance(evidence, dict) and all(isinstance(evidence.get(k), dict)
        and evidence[k].get('url') == ISC2_URL and isinstance(evidence[k].get('quote'), str) and bool(evidence[k]['quote'].strip())
        for k in ('benefit', 'eligibility', 'deadline', 'status'))


def public_opportunities(db, sources, now=None):
    now = now or datetime.now(timezone.utc)
    # Membership follows the selected profile; saved global rows never leak
    # into the default CTF profile or through a disabled monitor.
    active = {s['id']: s for s in sources if s.get('enabled', True) and
              (s.get('kind') in ('global_program', 'reviewed_submission') or s.get('auto_review'))}
    result = []
    for row in db.execute('SELECT * FROM global_opportunities ORDER BY first_seen,id'):
        if row['source_id'] not in active:
            continue
        try:
            offer = json.loads(row['payload'])
            checked = datetime.fromisoformat(row['checked_at'])
            if not valid_offer(offer) or not checked.tzinfo or not timedelta(0) <= now - checked <= timedelta(days=MAX_AGE_DAYS):
                continue
            if offer.get('auto_review_policy'):
                from .learning_auto_review import publication_allowed
                if not publication_allowed(db, active[row['source_id']], offer, row['checked_at']):
                    continue
            elif active[row['source_id']]['kind'] == 'global_opportunity_watch':
                continue
            # A date-only redemption cutoff is not an event start or a precise
            # global midnight. Hide after that calendar day in Manila.
            if offer['deadline'] and now.astimezone(MANILA).date().isoformat() > offer['deadline']:
                continue
            # Manual review horizon is a publishing safeguard, not an organizer deadline.
            if offer.get('review_before') and now.astimezone(MANILA).date().isoformat() >= offer['review_before']:
                continue
        except (ValueError, TypeError):
            continue
        result.append({**offer, 'checked_at': row['checked_at'], 'source_credit': offer['publisher'],
                       'taxonomy': {'version': 1, 'type': 'training' if offer['kind'] == 'learning_program' else 'cert_perk',
                           'cost': 'free', 'subsidized': False, 'cost_conflict': False,
                           'mode': 'online' if offer['access'] == 'remote' else 'onsite',
                           'region': 'Philippines' if offer['publisher'] == 'TESDA' else None, 'evidence': offer['evidence']}})
    return sort_opportunities(result)


def sort_opportunities(result):
    priority = {'aws_student_rewards': 0, 'microsoft_azure_tasks': 1}
    return sorted(result, key=lambda item: (priority.get(item.get('auto_review_policy'), 2), item['deadline'] or '9999-12-31', item['id']))


def parse_isc2(raw):
    soup = BeautifulSoup(raw, 'html.parser')
    headings = soup.select('h1')
    if len(headings) != 1 or headings[0].get_text(' ', strip=True) != '1 Million People Provided Cybersecurity Training and Exam':
        raise FetchError('ISC2 program identity changed; review required')
    canonicals = soup.select('link[rel="canonical"]')
    if len(canonicals) != 1 or canonicals[0].get('href', '').rstrip('/') != ISC2_URL:
        raise FetchError('ISC2 program canonical identity is unconfirmed')
    main = soup.select_one('main')
    if not main:
        raise FetchError('ISC2 program content is unavailable')
    faqs = [section for section in soup.select('section.accordion-component')
            if section.select_one('button') and section.select_one('button').get_text(' ', strip=True)
            == 'One Million Certified in Cybersecurity Conclusion FAQs']
    if len(faqs) != 1:
        raise FetchError('ISC2 program FAQ terms are missing or ambiguous')
    # Next streams this named FAQ outside main before moving it into place.
    # Read only that matched program section, never recommendations/footer.
    text = re.sub(r'\s+', ' ', main.get_text(' ', strip=True) + ' ' + faqs[0].get_text(' ', strip=True))
    closed = 'ISC2 has closed new enrollments in the program.'
    pattern = r'If you were issued a CC exam code through One Million Certified in Cybersecurity and your code has not yet expired, you may schedule and sit for the exam by ([A-Z][a-z]+ \d{1,2}, \d{4})\.'
    matches = list(re.finditer(pattern, text))
    dates = {m[1] for m in matches}
    if closed not in text or len(dates) != 1 or 'No new free exam seats will be issued once the program has concluded.' not in text:
        raise FetchError('ISC2 offer state or redemption terms changed; review required')
    benefit = 'At checkout, your total will update to U.S. $0.'
    if benefit not in text or 'Select your testing location and schedule your exam.' not in text:
        raise FetchError('ISC2 exam benefit or local redemption instructions are unconfirmed')
    deadline = datetime.strptime(next(iter(dates)), '%B %d, %Y').date().isoformat()
    return {
        'id': hashlib.sha256(b'isc2:1mcc:existing').hexdigest()[:24],
        'kind': 'certification_offer', 'publisher': 'ISC2', 'url': ISC2_URL,
        'title': 'Use your existing free ISC2 CC exam code',
        'access': 'local_redemption', 'benefit_kind': 'free_exam',
        'benefit': 'A free Certified in Cybersecurity (CC) exam for holders of an unexpired program code.',
        'status': 'existing_holders_only',
        'eligibility': 'Only people already issued a valid One Million Certified in Cybersecurity exam code. New enrollment is closed.',
        'cost_note': 'This offer confirms the exam cost only. Check any certification or membership charges with ISC2.',
        'deadline': deadline, 'deadline_label': 'Book and take the exam by',
        'availability_note': 'Choose a local Pearson VUE testing location when scheduling. Philippine appointment availability and your individual code expiry must be checked in your account.',
        'evidence': {key: {'url': ISC2_URL, 'quote': quote} for key, quote in {
            'benefit': benefit, 'status': closed, 'eligibility': matches[0][0], 'deadline': matches[0][0],
        }.items()},
    }


def collect_program(source, client, known, now):
    from .adapters import Result
    if source.get('program') == 'tesda_top':
        from .tesda import collect
        return collect(source, client, known, now)
    if source.get('url') != ISC2_URL or source.get('program') != 'isc2_1mcc':
        raise FetchError('Unreviewed global program monitor')
    result = Result()
    raw = client.discovered_page(ISC2_URL, allowed_hosts=['www.isc2.org'])
    offer = parse_isc2(raw)
    result.discovered = 1
    result.opportunities = [offer]
    result.route_checks = [{'route': 'official_program', 'url': ISC2_URL, 'status': 'ok'}]
    result.message = 'Official existing-holder redemption terms verified; no event dates or new enrollment inferred.'
    return result


def collect_watch(source, client, known, now):
    """Bounded recurring official blog, not generic global event ingestion."""
    if source.get('watch'):
        from .learning_discovery import collect_catalog
        return collect_catalog(source, client, known, now)
    from .adapters import Result
    if source.get('url') != SKILLS_ROOT:
        raise FetchError('Unreviewed global opportunity discovery root')
    result = Result()
    raw = client.discovered_page(SKILLS_ROOT, allowed_hosts=['techcommunity.microsoft.com'])
    soup = BeautifulSoup(raw, 'html.parser')
    links = {}
    for anchor in soup.select('a[href]'):
        url = urljoin(SKILLS_ROOT, anchor['href'])
        path = urlsplit(url)
        if path.hostname == 'techcommunity.microsoft.com' and re.fullmatch(r'/blog/skills-hub-blog/[^/]+/\d+', path.path):
            label = anchor.get_text(' ', strip=True)
            if label and label != 'Read more' and len(label) > len(links.get(url, '')):
                links[url] = label
    if not links:
        raise FetchError('Microsoft Skills Hub has no readable article links; not a healthy empty result')
    candidates = [(url, title) for url, title in links.items() if re.search(
        r'\b(?:free|voucher|scholarship|challenge|skills fest|data days|ignite|build)\b', title, re.I)]
    maximum = min(4, max(1, int(source.get('max_pages', 5)) - 1))
    result.discovered = len(links)
    result.route_checks = [{'route': 'official_blog', 'url': SKILLS_ROOT, 'status': 'ok', 'article_links': len(links)}]
    for url, title in candidates[:maximum]:
        try:
            body = client.discovered_page(url, allowed_hosts=['techcommunity.microsoft.com'])
            page = BeautifulSoup(body, 'html.parser')
            # Discovery only. Comments, speaker bios and page keywords cannot
            # turn a possible offer into verified benefits or eligibility.
            heading = page.select('h1')
            state = 'needs_review' if len(heading) == 1 else 'unreadable'
            main = page.select_one('main')
            evidence = {'directory': {'url': SKILLS_ROOT, 'quote': title}}
            if main and state == 'needs_review':
                for node in main.select('script,style,nav,footer,[hidden],[aria-hidden="true"]'):
                    node.decompose()
                evidence['primary_page'] = {'url': url, 'heading': heading[0].get_text(' ', strip=True),
                                           'quote': re.sub(r'\s+', ' ', main.get_text(' ', strip=True))[:6000]}
            result.decisions.append({'url': url, 'title': title, 'decision': state,
                'path': [SKILLS_ROOT, url], 'accepted': False,
                'evidence': evidence, 'evidence_level': 'primary_page' if 'primary_page' in evidence else 'directory_only',
                'reason': 'Official article lead; benefit terms, dates and Philippine eligibility require program verification.'})
            result.route_checks.append({'route': 'official_article', 'url': url, 'status': 'ok'})
        except FetchError as exc:
            result.warnings.append(str(exc))
            result.decisions.append({'url': url, 'decision': 'error', 'accepted': False, 'reason': str(exc)})
    if len(candidates) > maximum:
        result.warnings.append('Official article budget reached; remaining leads were not read')
    result.message = 'Official global learning leads only; no unverified offer published. Recurring root is a bounded current slice.'
    return result
