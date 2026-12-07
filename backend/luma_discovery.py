"""Read bounded public Luma directory slices; never invent pagination endpoints."""
from __future__ import annotations

import json
import re
from dataclasses import dataclass
from urllib.parse import parse_qs, urlsplit

from bs4 import BeautifulSoup

from .luma import LUMA_HOSTS, event_url, page_data
from .network import FetchError


@dataclass
class Directory:
    kind: str
    event_urls: list[str]
    incomplete: bool = False
    calendar: dict | None = None


def inspect_directory(raw, url):
    """None means not a supported directory, [] means a verified empty slice."""
    if urlsplit(url).hostname not in LUMA_HOSTS:
        return None
    parsed = urlsplit(url)
    calendar_path = bool(re.fullmatch(r'/calendar/cal-[A-Za-z0-9_-]+/?', parsed.path))
    expected_hub = calendar_path or parsed.path.startswith('/discover/') or parse_qs(parsed.query).get('k') in (['c'], ['t'])
    script = BeautifulSoup(raw, 'html.parser').select_one('script#__NEXT_DATA__')
    try:
        props = json.loads(script.string or script.get_text())['props']['pageProps']
    except (AttributeError, ValueError, KeyError, TypeError):
        if expected_hub:
            raise FetchError('Public Luma directory metadata is unreadable')
        return None
    if not isinstance(props, dict):
        if expected_hub:
            raise FetchError('Public Luma directory metadata is unreadable')
        return None
    initial = props.get('initialData') or {}
    kind = initial.get('kind') if isinstance(initial, dict) else None
    if kind == 'event':
        return None
    calendar = None
    if calendar_path and kind is None:
        data = page_data(raw, 'calendar')
        calendar, container, kind = data['calendar'], data.get('upcoming'), 'calendar'
        if parsed.path.rstrip('/') != '/calendar/' + calendar['api_id']:
            raise FetchError('Public Luma calendar route identity does not match its URL')
    elif 'categoryPage' in props and 'place' in props:
        kind, container = 'city_category', props.get('initialEvents')
        if isinstance(container, list):
            container = {'entries': container}
    elif kind in ('calendar', 'discover-place'):
        data = initial.get('data')
        if not isinstance(data, dict):
            raise FetchError('Public Luma directory data has an unreadable schema')
        if kind == 'calendar':
            calendar, container = data.get('calendar'), data.get('upcoming')
        else:
            container = {'entries': data.get('events'), 'has_more': data.get('has_more', False)}
    else:
        if expected_hub:
            raise FetchError('Public Luma directory schema is unsupported')
        return None
    if not isinstance(container, dict) or not isinstance(container.get('entries'), list):
        raise FetchError('Public Luma directory event links have an unreadable schema')
    entries = container['entries']
    if any(not isinstance(e, dict) or not isinstance(e.get('event'), dict) for e in entries):
        raise FetchError('Public Luma directory event links have an unreadable schema')
    urls = [event_url(e['event'].get('url')) for e in entries]
    if urls and not any(urls):
        raise FetchError('Public Luma directory contains an invalid event link')
    more = container.get('has_more', False)
    if not isinstance(more, bool):
        raise FetchError('Public Luma directory pagination has an unreadable schema')
    more = more or bool(container.get('next_cursor')) or any(not u for u in urls)
    if (not isinstance(calendar, dict) or not isinstance(calendar.get('name'), str) or not calendar['name']
            or not isinstance(calendar.get('api_id'), str)
            or not re.fullmatch(r'cal-[A-Za-z0-9_-]+', calendar['api_id'])):
        calendar = None  # Links remain useful; incomplete publisher identity is not harvested.
    return Directory(kind, list(dict.fromkeys(u for u in urls if u)), more, calendar)


def calendar_lead(calendar, calendar_url, evidence_url, *, event_id=None, visible_events=None):
    """A verified recurring page is a candidate, never automatic admission."""
    return {'name': calendar['name'], 'url': calendar_url,
            'account_id': 'luma:' + calendar['api_id'], 'role': 'publisher',
            'relationship_status': 'public_calendar_confirmed',
            'evidence': {'url': evidence_url,
                         'quote': f"Public linked Luma calendar: {calendar['name']} ({calendar['api_id']})",
                         'recurring_url': calendar_url, 'calendar_id': calendar['api_id'],
                         'public_calendar_confirmed': True, 'event_id': event_id,
                         'visible_event_count': visible_events}}
