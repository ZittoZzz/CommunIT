"""Public permalinks and previews from isolated saved data; no discovery."""
import json
from datetime import datetime, timedelta, timezone
from urllib.parse import urlencode

from bs4 import BeautifulSoup
import pytest

from backend import app as api, db
from backend.app import create_app
from backend.domain import parse_moment
from backend.event_sharing import event_page_html, home_page_html
from test_pilot_listing import sample

TEMPLATE = '<html><head><title>Tech Board | CommunIT</title><meta name="description" content="Directory"/></head><body><div id="root"></div><script src="/assets/app.js"></script></body></html>'


@pytest.fixture
def client(tmp_path, monkeypatch):
    config = tmp_path / 'sources.json'
    config.write_text(json.dumps({'sources': [], 'listing_window_days': 45}))
    monkeypatch.setenv('CTF_SOURCES', str(config))
    monkeypatch.setenv('CTF_ENABLE_MANUAL_FETCH', '0')
    monkeypatch.setattr(api, 'ROOT', tmp_path)
    dist = tmp_path / 'frontend/dist'
    dist.mkdir(parents=True)
    (dist / 'index.html').write_text(TEMPLATE)
    path = tmp_path / 'isolated.sqlite3'
    conn = db.connect(path)
    today = datetime.now(timezone.utc).date()
    sample(conn, name='Saved workshop', organizer='Community builders', start=parse_moment((today-timedelta(days=3)).isoformat()), end=parse_moment((today-timedelta(days=2)).isoformat()), summary='Learn together.')
    conn.close()
    return create_app(path).test_client()


def test_shared_page_has_event_metadata_and_the_normal_application(client):
    event, = client.get('/api/events').json['events']
    assert event['section'] == 'past'
    response = client.get('/?' + urlencode({'event': event['id'], 'unrelated': 'discard'}), base_url='https://communit.example')
    assert response.status_code == 200
    soup = BeautifulSoup(response.text, 'html.parser')
    assert soup.title.text == 'Saved workshop | CommunIT'
    assert soup.select_one('meta[property="og:url"]')['content'] == 'https://communit.example/?' + urlencode({'event': event['id']})
    assert soup.select_one('meta[property="og:description"]')['content'] == 'Organized by Community builders. Learn together.'
    assert len(soup.select('meta[name="description"]')) == 1
    assert soup.select_one('meta[property="og:image"]')['content'] == 'https://communit.example/brand/communit-share.png'
    assert soup.select_one('#root') and soup.select_one('script[src="/assets/app.js"]')
    assert response.headers['Cache-Control'] == 'no-cache'
    assert client.get('/api/events').json['events'] == [event]


@pytest.mark.parametrize('event_id', ['missing', '', '"><script>alert(1)</script>'])
def test_unknown_link_is_404_noindex_with_app_shell(client, event_id):
    response = client.get('/?' + urlencode({'event': event_id}))
    assert response.status_code == 404
    soup = BeautifulSoup(response.text, 'html.parser')
    assert soup.title.text == 'Event unavailable | CommunIT'
    assert soup.select_one('meta[name="robots"]')['content'] == 'noindex'
    assert soup.select_one('#root')
    assert len(soup.select('script')) == 1


def test_homepage_metadata_uses_public_origin_and_preserves_app_shell(client):
    client.application.config['OWNER_ORIGIN'] = 'https://communit-ph-beta.eastasia.cloudapp.azure.com'
    response = client.get('/', base_url='http://127.0.0.1:8000', headers={'X-Forwarded-Host': 'untrusted.example'})
    soup = BeautifulSoup(response.text, 'html.parser')
    origin = client.application.config['OWNER_ORIGIN']
    assert response.status_code == 200 and response.headers['Cache-Control'] == 'no-cache'
    assert soup.select_one('meta[property="og:url"]')['content'] == origin + '/'
    assert soup.select_one('meta[name="twitter:image"]')['content'] == origin + '/brand/communit-share.png'
    assert soup.select_one('meta[property="og:image:width"]')['content'] == '1200'
    assert soup.select_one('#root') and soup.select_one('script[src="/assets/app.js"]')


def test_event_replaces_home_card_and_unknown_event_removes_canonical():
    home = home_page_html(TEMPLATE, 'https://communit.example')
    event = {'id': 'one', 'name': 'Workshop', 'image_url': 'https://images.example.org/poster.jpg'}
    for record in (event, None):
        soup = BeautifulSoup(event_page_html(home, record, 'https://communit.example'), 'html.parser')
        for selector in ('meta[property="og:title"]', 'meta[property="og:image"]', 'meta[name="twitter:title"]'):
            assert len(soup.select(selector)) == 1
        if record:
            assert soup.select_one('meta[name="twitter:image"]')['content'] == event['image_url']
            assert soup.select_one('link[rel="canonical"]')['href'].endswith('/?event=one')
        else:
            assert not soup.select('link[rel="canonical"],meta[property="og:url"]')
            assert soup.select_one('meta[name="robots"]')['content'] == 'noindex'


def test_event_metadata_uses_explicit_public_origin_behind_proxy(client):
    client.application.config['OWNER_ORIGIN'] = 'https://communit-beta.vercel.app'
    event, = client.get('/api/events').json['events']
    response = client.get('/?' + urlencode({'event': event['id']}),
                          base_url='http://127.0.0.1:8000',
                          headers={'X-Forwarded-Host': 'untrusted.example', 'X-Forwarded-Proto': 'http'})
    soup = BeautifulSoup(response.text, 'html.parser')
    assert soup.select_one('meta[property="og:url"]')['content'] == (
        'https://communit-beta.vercel.app/?' + urlencode({'event': event['id']}))


def test_preview_escapes_saved_text_and_uses_only_safe_images():
    title = '</title><script>alert("name")</script>'
    event = {'id': 'id /?&', 'name': title, 'organizer': 'A "team" <script>x</script>', 'summary': '"><script>alert(1)</script>', 'image_url': 'https://images.example.org/poster.jpg'}
    result = BeautifulSoup(event_page_html(TEMPLATE, event, 'https://communit.example/'), 'html.parser')
    assert result.title.text == title + ' | CommunIT'
    assert len(result.select('script')) == 1
    assert result.select_one('meta[property="og:image"]')['content'] == event['image_url']
    assert result.select_one('meta[property="og:url"]')['content'] == 'https://communit.example/?' + urlencode({'event': event['id']})
    for image in ['javascript:alert(1)', 'https://user:password@images.example.org/poster.jpg', 'http://127.0.0.1/poster.jpg', None]:
        soup = BeautifulSoup(event_page_html(TEMPLATE, {**event, 'image_url': image}, 'https://communit.example'), 'html.parser')
        assert soup.select_one('meta[property="og:image"]')['content'] == 'https://communit.example/brand/communit-share.png'


def test_permalink_does_not_bypass_normal_public_projection(client, monkeypatch):
    monkeypatch.setattr(api, 'events', lambda *args, **kwargs: [])
    assert client.get('/?event=hidden').status_code == 404


def test_withdrawn_event_stays_unavailable_on_both_board_and_permalink(client):
    event, = client.get('/api/events').json['events']
    conn = db.connect(client.application.config['DATABASE'])
    conn.execute('UPDATE announcements SET withdrawn=1')
    conn.commit()
    conn.close()
    assert client.get('/api/events').json['events'] == []
    assert client.get('/?' + urlencode({'event': event['id']})).status_code == 404
