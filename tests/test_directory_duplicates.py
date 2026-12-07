"""Cross-site mirror reconciliation uses synthetic saved primary-page evidence."""
from copy import deepcopy
from datetime import timedelta
import json

import pytest

from backend import db
from backend.domain import parse_moment
from backend.public_directory import public_event
from test_opportunity_pages import NOW, MEETUP, schema, page, verify

DIRECTORY = 'https://directory.example/events/practical-cloud-lab'
SOURCE = {'id': 'mirror-test', 'name': 'Mirror test', 'kind': 'opportunity_calendar',
          'url': 'https://directory.example/events'}


def pair():
    node = schema()
    node['description'] = ('Build a working cloud service together during this practical workshop. '
                           'Bring a laptop for guided exercises with the Example Builders community.')
    platform, _ = verify(page(node))
    mirror = deepcopy(platform)
    mirror.update(url=DIRECTORY, external_id='web:' + DIRECTORY)
    mirror['identity'] = {'organizer_key': 'web:https://directory.example/', 'series': 'web event',
                          'edition': DIRECTORY, 'region': 'Philippines', 'stage': 'main'}
    mirror['facts']['organizer_event_url'] = DIRECTORY
    mirror['facts']['start'] = parse_moment('2035-11-29T12:00:00+08:00')
    mirror['facts']['end'] = parse_moment('2035-11-29T16:00:00+08:00')
    for proof in mirror['field_evidence'].values():
        proof['url'] = DIRECTORY
    mirror['field_evidence']['format']['quote'] = mirror['field_evidence']['format']['quote'].replace(
        'Public Technology Hall', 'Public Technology Hall, Example Street')
    return platform, mirror


def stored(*payloads):
    conn = db.connect(':memory:')
    db.register_sources(conn, [SOURCE])
    for i, payload in enumerate(payloads):
        db.ingest(conn, SOURCE['id'], payload, (NOW + timedelta(minutes=i)).isoformat())
    return conn


@pytest.mark.parametrize('mirror_first', [False, True])
def test_verified_directory_copy_displays_once_with_history_and_primary_link(mirror_first):
    platform, mirror = pair()
    payloads = (mirror, platform) if mirror_first else (platform, mirror)
    conn = stored(*payloads)
    before = list(conn.iterdump())
    event, = db.events(conn, NOW, window_days=45)
    public = public_event(event)
    assert public['name'] == platform['facts']['name']
    assert public['organizer_event_url'] == MEETUP
    assert public['section'] == 'upcoming'
    assert public['first_seen'] == NOW.isoformat()
    assert len(public['announcements']) == 2
    assert {a['url'] for a in public['announcements']} == {MEETUP, DIRECTORY}
    assert list(conn.iterdump()) == before  # No deletion, merge migration or timestamp changes.
    assert conn.execute('SELECT count(*) FROM events').fetchone()[0] == 2
    conn.close()


@pytest.mark.parametrize('change', ['name', 'organizer', 'description', 'start', 'end', 'date_only',
                                  'venue', 'city', 'street', 'search_only', 'uncited', 'conflict', 'ctf',
                                  'short_description', 'invalid_location', 'online'])
def test_similar_or_unverified_events_stay_separate(change):
    platform, mirror = pair()
    if change in ('name', 'organizer', 'description'):
        mirror['facts'][change] += ' different'
    elif change in ('start', 'end'):
        mirror['facts'][change] = parse_moment('2035-11-30T12:00:00+08:00')
    elif change == 'date_only':
        mirror['facts']['start'] = parse_moment('2035-11-29')
    elif change in ('venue', 'city', 'street'):
        for payload, street in ((platform, 'First Street'), (mirror, 'Second Street')):
            prefix, raw = payload['field_evidence']['format']['quote'].split('; location=')
            location = json.loads(raw)
            if change == 'street':
                location['address']['streetAddress'] = street
            elif payload is mirror:
                if change == 'venue': location['name'] = 'Different Hall'
                else: location['address']['addressLocality'] = 'Cebu City'
            payload['field_evidence']['format']['quote'] = prefix + '; location=' + json.dumps(location)
    elif change == 'search_only':
        mirror['access'] = 'search_only'
    elif change == 'uncited':
        mirror['field_evidence']['description']['url'] = 'https://unrelated.example/'
    elif change == 'conflict':
        mirror['facts']['date_conflicts'] = [{'date': parse_moment('2035-11-30')}]
    elif change == 'short_description':
        platform['facts']['description'] = mirror['facts']['description'] = 'A technology meetup.'
    elif change == 'invalid_location':
        mirror['field_evidence']['format']['quote'] += ' truncated'
    elif change == 'online':
        platform['facts']['format'] = mirror['facts']['format'] = 'online'
    else:
        mirror['identity']['series'] = 'CTF track'
    conn = stored(platform, mirror)
    assert len(db.events(conn, NOW)) == 2
    conn.close()


def test_normal_api_projects_one_card_without_deleting_stored_records(tmp_path, monkeypatch):
    import sqlite3
    from backend.app import create_app
    platform, mirror = pair()
    conn = stored(platform, mirror)
    path = tmp_path / 'saved.sqlite3'
    conn.commit()
    with sqlite3.connect(path) as saved:
        conn.backup(saved)
    conn.close()
    monkeypatch.setenv('CTF_SOURCES', str(tmp_path / 'no-config.json'))
    monkeypatch.setenv('CTF_ENABLE_MANUAL_FETCH', '0')
    response = create_app(path).test_client().get('/api/events')
    assert response.status_code == 200
    event, = response.json['events']
    assert event['organizer_event_url'] == MEETUP and len(event['announcements']) == 2
    with sqlite3.connect(path) as saved:
        assert saved.execute('SELECT count(*) FROM events').fetchone()[0] == 2


def test_two_platform_ids_make_a_matching_mirror_ambiguous():
    platform, mirror = pair()
    other = deepcopy(platform)
    other['url'] = MEETUP.replace('1234567', '7654321')
    other['identity']['edition'] = '7654321'
    for proof in other['field_evidence'].values(): proof['url'] = other['url']
    conn = stored(platform, other, mirror)
    assert len(db.events(conn, NOW)) == 3
    conn.close()


def test_later_primary_revision_breaks_old_copy_match_without_losing_evidence():
    platform, mirror = pair()
    conn = stored(platform, mirror)
    assert len(db.events(conn, NOW)) == 1
    platform['facts']['start'] = parse_moment('2035-12-01T04:00:00Z')
    platform['facts']['end'] = parse_moment('2035-12-01T08:00:00Z')
    db.ingest(conn, SOURCE['id'], platform, (NOW + timedelta(hours=1)).isoformat())
    assert len(db.events(conn, NOW)) == 2
    assert conn.execute('SELECT count(*) FROM revisions').fetchone()[0] == 3
    conn.close()
