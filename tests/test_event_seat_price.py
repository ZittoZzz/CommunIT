import json
import pytest
from bs4 import BeautifulSoup
from backend.event_seat_price import labelled_seat_price
from backend.listing_policy import paid_training
from backend.opportunity_pages import verify_page
from test_opportunity_pages import schema, NOW, luma_data, luma_page, CalendarPages, LUMA
from backend import db

URL = 'https://organizer.example/city-edition'
TITLE = 'AI Build Afternoon'


def page(price='₱850 until Nov 25', extra='<dd>Then ₱1,700</dd>'):
    node = schema(URL)
    node.update(name=TITLE, description='Hands-on afternoon workshop: build software with AI.')
    node['organizer']['url'] = 'https://organizer.example/'
    return f'''<link rel="canonical" href="{URL}"><main><header><h1>{TITLE}</h1>
    <dl><div><dt>When</dt><dd>November 29, 2035</dd></div>
    <div><dt>Where</dt><dd>Public Technology Hall</dd></div>
    <div><dt>Your seat</dt><dd>{price}</dd>{extra}</div></dl></header>
    <aside>Recommended: another course for ₱9,000</aside></main>
    <script type="application/ld+json">{json.dumps(node)}</script>'''


def test_visible_seat_fee_establishes_paid_training_without_inventing_checkout_or_deadline():
    ann, _ = verify_page(page(), URL, {'allow_external_pages': True, 'listing_scope': 'philippines'}, None, NOW)
    f = ann['facts']
    assert f['price'] == {'kind': 'paid'} and paid_training(f)
    assert f['deadline'] is None and f['registration_state'] == 'unknown'
    assert 'Nov 25' in ann['field_evidence']['price']['quote']
    assert '1,700' in ann['field_evidence']['price']['quote']


@pytest.mark.parametrize('raw', [page().replace(URL, 'https://other.example/event', 1),
    page().replace('Your seat', 'Optional software'), page('Optional membership: ₱850'),
    page().replace('<h1>', '<h1>Another event</h1><h1>'),
    page().replace('Where', 'Sponsor'), page('₱0', ''), page('Contact us', ''),
    page().replace('<dl>', '</header><aside><dl>').replace('</dl></header>', '</dl></aside>')])
def test_unrelated_optional_free_or_ambiguous_prices_do_not_become_admission(raw):
    assert labelled_seat_price(BeautifulSoup(raw, 'html.parser'), URL, TITLE) is None


def test_paid_conference_with_optional_workshop_is_not_excluded():
    assert not paid_training({'name': 'Cloud conference', 'description': 'Includes optional workshops.', 'price': {'kind': 'paid'}})
    assert paid_training({'name': TITLE, 'description': 'Hands-on afternoon workshop', 'price': {'kind': 'paid'}})
    assert not paid_training({'name': TITLE, 'description': 'Hands-on afternoon workshop', 'price': {'kind': 'unknown'}})


def test_luma_rename_and_calendar_change_refresh_same_event_without_duplicate():
    data = luma_data(); data['event']['name'] = 'Year end AI build afternoon'
    source = {'id': 'calendar', 'name': 'Calendar', 'url': 'https://luma.com/example-builders?k=c', 'kind': 'opportunity_calendar'}
    connection = db.connect(':memory:'); db.register_sources(connection, [source])
    first = verify_page(luma_page(data), LUMA, source, CalendarPages(), NOW)[0]
    eid, _ = db.ingest(connection, source['id'], first, NOW.isoformat())
    data['event']['name'] = 'AI community build lab'
    data['calendar']['name'] = 'Renamed builders'
    second = verify_page(luma_page(data), LUMA, source, CalendarPages(), NOW)[0]
    new_id, added = db.ingest(connection, source['id'], second, NOW.isoformat())
    assert new_id == eid and not added
    assert connection.execute('SELECT COUNT(*) FROM events').fetchone()[0] == 1
    assert db.events(connection, NOW)[0]['name'] == 'AI community build lab'


def test_trial_keeps_detection_but_does_not_count_excluded_training_as_public_contribution(tmp_path):
    from backend.discovery_trial import run_trial
    root = 'https://organizer.example/'
    source = {'id': 'editions', 'name': 'City editions', 'kind': 'opportunity_calendar',
              'url': root, 'allow_external_pages': True,
              'directory_links': {'container': 'main', 'card': 'article', 'link': 'a'}}
    config = tmp_path / 'sources.json'
    config.write_text(json.dumps({'sources': [source], 'listing_scope': 'philippines', 'exclude_paid_training': True}))
    class Pages:
        def discovered_page(self, url, **kwargs):
            return f'<main><article><a href="{URL}">City edition</a></article></main>' if url == root else page()
    result = run_trial(config, tmp_path / 'trial', source_ids=['editions'], client=Pages(), now=NOW)
    metric = result['metrics'][0]
    assert metric['accepted_events'] == 1 and metric['verified_upcoming'] == 0
    assert metric['qualification'] == 'not_established'
    assert json.loads((tmp_path / 'trial/sources.json').read_text())['exclude_paid_training'] is True
