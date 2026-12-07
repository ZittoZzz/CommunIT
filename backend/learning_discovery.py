"""Bounded official learning directories -> internal, unverified candidates.

Directory links establish provenance, not free price, PH eligibility, reward
availability, or a credential. Only dedicated reviewed program parsers publish.
"""
import re
from urllib.parse import urljoin, urlsplit
from bs4 import BeautifulSoup
from .domain import MANILA
from .learning_candidates import canonical_candidate
from .network import FetchError, RateLimited

ROOTS = {
    'aws_students': ('AWS', 'https://builder.aws.com/learn/students'),
    'ibm_credentials': ('IBM', 'https://skillsbuild.org/digital-credentials'),
    'github_education': ('GitHub', 'https://education.github.com/pack'),
    'microsoft_credentials': ('Microsoft', 'https://learn.microsoft.com/en-us/credentials/browse/'),
    'cisco_learning': ('Cisco', 'https://www.netacad.com/catalogs/learn'),
}
REASON = ('Official directory lead only. Review the exact benefit, earning requirements, costs, '
          'availability, deadline and Philippine access before publication. A badge/course does not establish a free certification exam.')


def validate(source):
    key = source.get('watch')
    if key not in ROOTS or source.get('url') != ROOTS[key][1]:
        raise ValueError('Unreviewed learning discovery root')
    for field, default, upper in [('max_pages', 5, 8), ('max_candidates', 80, 120)]:
        value = source.get(field, default)
        if type(value) is not int or not 1 <= value <= upper:
            raise ValueError(f'{field} must be between 1 and {upper}')
    if key == 'microsoft_credentials' and source.get('max_pages', 5) < 3:
        raise ValueError('Microsoft catalog reserves three pages for bounded directory rendering')


def text(node):
    return re.sub(r'\s+', ' ', node.get_text(' ', strip=True)).strip()


def parse_directory(raw, key):
    publisher, root = ROOTS[key]
    soup = BeautifulSoup(raw, 'html.parser')
    for node in soup.select('script,style,nav,header,footer,[hidden],[aria-hidden="true"]'):
        node.decompose()
    mains = soup.select('main')
    if not mains or not any(main.select_one('h1') for main in mains):
        raise FetchError('Official catalog is unreadable; not a healthy empty result')
    identities = {'aws_students': 'Your learning journey starts here',
                  'ibm_credentials': 'Explore IBM SkillsBuild digital credentials',
                  'github_education': 'GitHub Student Developer Pack',
                  'microsoft_credentials': 'Browse Credentials'}
    if key in identities and not any(text(h) == identities[key] for main in mains for h in main.select('h1')):
        raise FetchError('Official learning directory identity changed; review required')
    entries = {}

    def add(url, title, quote):
        try:
            url = canonical_candidate(urljoin(root, url))
        except ValueError:
            return
        item = {'url': url, 'title': title[:300], 'evidence': {'directory': {'url': root, 'quote': quote[:2400]}},
                'evidence_level': 'directory_only'}
        if title and (url not in entries or len(quote) > len(entries[url]['evidence']['directory']['quote'])):
            entries[url] = item

    for main in mains:
        if key == 'ibm_credentials':
            for heading in main.select('h3'):
                card = heading.parent
                quote = text(card)
                if not card.select_one('ul') or 'Audience' not in quote or 'Duration' not in quote:
                    continue
                # Keep individual catalog entries even if enrollment has no
                # public link. A synthetic fragment is not a fetched page.
                links = [a for a in card.select('a[href]') if a.get('aria-label') == text(heading)]
                target = links[0]['href'] if len(links) == 1 else root + '#credential-' + re.sub(r'[^a-z0-9]+', '-', text(heading).lower()).strip('-')
                if urlsplit(target).hostname not in ('ibm.biz', 'skillsbuild.org', 'skills.yourlearning.ibm.com'):
                    continue
                add(target, text(heading), quote)
            continue
        for anchor in main.select('a[href]'):
            url = urljoin(root, anchor['href'])
            p = urlsplit(url)
            title = text(anchor)
            allowed = False
            if key == 'aws_students':
                allowed = p.hostname in ('builder.aws.com', 'skillbuilder.aws', 'aws.amazon.com') and bool(re.search(
                    r'(reward|/category/exam-prep/|/learn/|/learning|/training|/course)', p.path))
                if allowed and title.lower() in ('learn more', 'start learning', 'access labs on skill builder'):
                    for parent in list(anchor.parents)[:4]:
                        heading = parent.select_one('h2,h3')
                        if heading:
                            title = text(heading)
                            break
            elif key == 'github_education':
                allowed = p.hostname == 'education.github.com' and bool(re.fullmatch(r'/experiences/[a-z0-9_-]+/?', p.path))
                title = re.sub(r'^Learn more about ', '', title)
                allowed = allowed and bool(re.search(r'certificat|course|learning|skills|career', title, re.I))
            elif key == 'microsoft_credentials':
                allowed = p.hostname == 'learn.microsoft.com' and bool(re.fullmatch(r'/en-us/credentials/applied-skills/[^/]+/?', p.path))
            elif key == 'cisco_learning':
                allowed = p.hostname in ('www.netacad.com', 'netacad.com') and bool(re.fullmatch(r'/trainings/[^/]+/?', p.path))
            if allowed and title:
                add(url, title, title)
    if not entries:
        raise FetchError('No readable supported catalog entries; schema/access review required, not a healthy empty result')
    return sorted(entries.values(), key=lambda item: item['url'])


def collect_catalog(source, client, known, now):
    from .adapters import Result
    validate(source)
    key = source['watch']
    publisher, root = ROOTS[key]
    host = urlsplit(root).hostname
    # Public Client enforces robots, redirects, DNS and cooldown before any
    # rendering. A denied preflight never invokes a browser.
    raw = client.discovered_page(root, allowed_hosts=[host])
    try:
        entries = parse_directory(raw, key)
    except FetchError:
        if key not in ('microsoft_credentials', 'cisco_learning'):
            raise
        from .learning_catalog_browser import render_catalog
        render = getattr(client, 'render_learning_catalog', render_catalog)
        entries = parse_directory(render(root), key)
    result = Result()
    result.discovered = len(entries)
    result.route_checks = [{'route': 'official_learning_directory', 'url': root, 'status': 'ok', 'entries': len(entries)}]
    limit = source.get('max_candidates', 80)
    # Rotate bounded slices by Manila day so entries already found in this
    # directory slice are not permanently starved by the candidate budget.
    if len(entries) > limit:
        start = (now.astimezone(MANILA).date().toordinal() * limit) % len(entries)
        entries = (entries + entries)[start:start + limit]
        result.warnings.append('Candidate budget reached; catalog coverage is incomplete')
    detail_limit = max(0, source.get('max_pages', 5) - (3 if key == 'microsoft_credentials' else 1))
    # IBM supplies each credential's own descriptive catalog block in one
    # document. Do not crawl its external short links or imply enrollment.
    readable = [] if key == 'ibm_credentials' else [e for e in entries if urlsplit(e['url']).hostname == host]
    if readable and detail_limit:
        start = (now.astimezone(MANILA).date().toordinal() * detail_limit) % len(readable)
        selected = (readable + readable)[start:start + min(detail_limit, len(readable))]
    else:
        selected = []
    for entry in selected:
        try:
            body = client.discovered_page(entry['url'], allowed_hosts=[host])
            page = BeautifulSoup(body, 'html.parser')
            # A page's own <header> can contain its credential H1 (GitHub).
            # Main-scoped reading excludes the site masthead without deleting it.
            for node in page.select('script,style,nav,footer,[hidden],[aria-hidden="true"]'):
                node.decompose()
            main = page.select_one('main')
            heading = main.select('h1') if main else []
            if len(heading) != 1 or len(text(main)) < 80:
                raise FetchError('Linked learning page lacks readable primary content')
            canonical = page.select('link[rel="canonical"]')
            if canonical:
                try:
                    matches = len(canonical) == 1 and canonical_candidate(urljoin(entry['url'], canonical[0].get('href', ''))) == entry['url']
                except ValueError:
                    matches = False
                if not matches:
                    raise FetchError('Linked learning page canonical identity differs; review required')
            entry['evidence']['primary_page'] = {'url': entry['url'], 'heading': text(heading[0]), 'quote': text(main)[:6000]}
            entry['evidence_level'] = 'primary_page'
            result.route_checks.append({'route': 'learning_candidate_detail', 'url': entry['url'], 'status': 'ok'})
        except FetchError as exc:
            state = 'rate_limited' if isinstance(exc, RateLimited) else 'blocked' if '403' in str(exc) or 'disallows' in str(exc) else 'error'
            result.warnings.append(f"Candidate detail {state}: {entry['url']}: {exc}")
            result.route_checks.append({'route': 'learning_candidate_detail', 'url': entry['url'], 'status': state})
            if isinstance(exc, RateLimited):
                result.retry_after = exc.retry_after
                break
    if len(readable) > len(selected):
        result.warnings.append('Primary-page budget reached; remaining entries have directory evidence only')
    if key in ('microsoft_credentials', 'cisco_learning'):
        result.warnings.append('Rendered catalog is a bounded public slice; additional pages/filters may contain more entries')
    result.decisions = [{**e, 'decision': 'needs_review', 'accepted': False,
                         'path': [root, e['url']], 'reason': REASON} for e in entries]
    result.message = f'{publisher} official learning leads saved. Discovery itself does not publish or infer availability.'
    return result
