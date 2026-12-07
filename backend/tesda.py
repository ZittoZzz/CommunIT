"""Reviewed TESDA Online Program catalogue; no invented session dates."""
import hashlib
import re
from bs4 import BeautifulSoup
from .network import FetchError

ROOT = 'https://e-tesda.gov.ph/course/'
ABOUT = 'https://e-tesda.gov.ph/local/staticpage/view.php?page=TOP'
ICT = 'https://e-tesda.gov.ph/course/index.php?categoryid=21'


def parse(directory, about, ict):
    root = BeautifulSoup(directory, 'html.parser')
    headings = root.select('h1')
    if len(headings) != 1 or headings[0].get_text(' ', strip=True) != 'TESDA Online Program':
        raise FetchError('TESDA catalogue identity changed')
    links = {(a.get_text(' ', strip=True), a.get('href')) for a in root.select('a[href]')}
    if ('About TOP', ABOUT) not in links or ('Information and Communication Technology', ICT) not in links:
        raise FetchError('TESDA programme terms or ICT directory links changed')
    terms = BeautifulSoup(about, 'html.parser').select('[role=main] #about-top')
    if len(terms) != 1:
        raise FetchError('TESDA programme terms are missing or ambiguous')
    text = re.sub(r'\s+', ' ', terms[0].get_text(' ', strip=True))
    free = 'offers free Massive Open Online Courses (MOOCs) for the technical education and skills development of the Filipino workers.'
    pace = "at the learner's own space and time."
    if free not in text or pace not in text:
        raise FetchError('TESDA cost or participation terms changed; review required')
    catalogue = BeautifulSoup(ict, 'html.parser')
    headings = catalogue.select('h1')
    if len(headings) != 1 or headings[0].get_text(' ', strip=True) != 'Information and Communication Technology':
        raise FetchError('TESDA ICT category identity changed')
    subjects = [a.get_text(' ', strip=True) for a in catalogue.select('[role=main] .categoryname a[href]')]
    if not subjects:
        raise FetchError('TESDA ICT category has no readable subjects; not a healthy empty result')
    return {'id': hashlib.sha256(b'tesda:top:ict').hexdigest()[:24], 'publisher': 'TESDA', 'url': ROOT,
            'kind': 'learning_program', 'access': 'remote', 'status': 'self_paced', 'benefit_kind': 'free_training',
            'title': 'Free ICT courses through TESDA Online Program',
            'benefit': 'Free online learning for the Filipino workforce. Current ICT subjects include ' + ', '.join(subjects) + '.',
            'eligibility': 'For the Filipino workforce. Check each course for its requirements; audience level and individual admission are not confirmed.',
            'cost_note': 'Online courses are free. This does not establish free certification assessments or exam vouchers.',
            'availability_note': 'Learn at your own pace. Follow the official course catalogue for account, enrollment and course-specific requirements.',
            'deadline': None, 'deadline_label': 'Self-paced · No published closing date',
            'evidence': {'benefit': {'url': ABOUT, 'quote': free}, 'eligibility': {'url': ABOUT, 'quote': free},
                         'status': {'url': ABOUT, 'quote': pace}, 'subjects': {'url': ICT, 'quote': '; '.join(subjects)}}}


def collect(source, client, known, now):
    from .adapters import Result
    if source.get('url') != ROOT:
        raise FetchError('Unreviewed TESDA program root')
    directory = client.discovered_page(ROOT, allowed_hosts=['e-tesda.gov.ph'])
    links = {a.get('href') for a in BeautifulSoup(directory, 'html.parser').select('a[href]')}
    if not {ABOUT, ICT} <= links:
        raise FetchError('TESDA official program links unavailable')
    about = client.discovered_page(ABOUT, allowed_hosts=['e-tesda.gov.ph'])
    ict = client.discovered_page(ICT, allowed_hosts=['e-tesda.gov.ph'])
    result = Result(); result.opportunities = [parse(directory, about, ict)]; result.discovered = 1
    result.route_checks = [{'route': 'official_program', 'url': url, 'status': 'ok'} for url in [ROOT, ABOUT, ICT]]
    result.message = 'Standing free ICT learning program verified; no event dates, vouchers or individual enrollment inferred.'
    return result
