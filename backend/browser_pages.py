"""Bounded rendering after the normal public client's robots/access checks."""
import json
import time
from urllib.parse import parse_qs, urlsplit
from .network import FetchError
from .aws_builder import event_url

from .browser_transport import render_isolated


def allowed_aws_url(url):
    if not isinstance(url, str):
        return False
    if event_url(url) == url:
        return True
    p = urlsplit(url)
    query = parse_qs(p.query, keep_blank_values=True)
    return (p.scheme == 'https' and p.hostname == 'builder.aws.com' and p.port in (None, 443)
            and not p.username and not p.password and not p.fragment and p.path == '/connect/events'
            and query == {'country': ['PH']})


def render_aws_page(url, timeout=60):
    if not allowed_aws_url(url):
        raise FetchError('Unreviewed AWS browser URL')
    stdout = render_isolated('read-aws-public.cjs', url, timeout)
    try:
        result = json.loads(stdout)
        if result['url'] != url or not isinstance(result['html'], str) or len(result['html'].encode()) > 4_000_000:
            raise ValueError('Invalid rendered identity/content')
        return result
    except (ValueError, KeyError, TypeError) as exc:
        raise FetchError('AWS browser returned unreadable content') from exc


class AWSBrowserPages:
    def __init__(self, client, warnings):
        self.client, self.warnings = client, warnings
        self.started = time.monotonic()

    def __getattr__(self, name):
        return getattr(self.client, name)

    def discovered_page(self, url, allowed_hosts=None):
        if not allowed_aws_url(url):
            raise FetchError('AWS browser source cannot follow unreviewed routes')
        remaining = 150 - (time.monotonic() - self.started)
        if remaining < 1:
            raise FetchError('AWS source browser time budget exhausted')
        # A 403, robots disallow, DNS error or cooldown stops here. Rendering
        # is for readable JavaScript shells, never an access-control fallback.
        self.client.discovered_page(url, allowed_hosts=['builder.aws.com'])
        remaining = 150 - (time.monotonic() - self.started)
        if remaining < 1:
            raise FetchError('AWS source browser time budget exhausted')
        render = getattr(self.client, 'render_public_page', render_aws_page)
        result = render(url, timeout=min(60, remaining))
        self.warnings.extend(result.get('warnings', []))
        return result['html'].encode()

    public_page = discovered_page
