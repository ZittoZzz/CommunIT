"""Render two reviewed catalog shells; never bypass failed public reads."""
import json
from .network import FetchError

from .browser_transport import render_isolated
ROOTS = {'https://learn.microsoft.com/en-us/credentials/browse/',
         'https://www.netacad.com/catalogs/learn'}


def render_catalog(url):
    if url not in ROOTS:
        raise FetchError('Unreviewed learning catalog browser root')
    stdout = render_isolated('read-learning-catalog.cjs', url, 65)
    try:
        result = json.loads(stdout)
        if result['url'] != url or not isinstance(result['html'], str) or len(result['html'].encode()) > 4_000_000:
            raise ValueError()
        return result['html']
    except (ValueError, KeyError, TypeError):
        raise FetchError('Unreadable learning catalog browser response') from None
