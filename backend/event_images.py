"""Event artwork from already fetched event pages; no extra requests or discovery."""
import ipaddress
import json
from urllib.parse import urljoin, urlsplit, urlunsplit

from bs4 import BeautifulSoup


def image_url(value, base=None):
    """Allow public HTTP(S) image references, not local/data/script URLs."""
    if not isinstance(value, str) or not value.strip() or any(ord(c) < 32 for c in value):
        return None
    try:
        url = urljoin(base, value.strip()) if base else value.strip()
        parts = urlsplit(url)
        host = parts.hostname
        if parts.scheme not in ('http', 'https') or not host or parts.username or parts.password:
            return None
        if host == 'localhost' or host.endswith(('.localhost', '.local', '.internal')) or '.' not in host:
            return None
        try:
            if not ipaddress.ip_address(host).is_global:
                return None
        except ValueError:
            pass
        if parts.port is not None and not 0 < parts.port < 65536:
            return None
        return url
    except ValueError:
        return None


def _page(value):
    try:
        p = urlsplit(value)
        return urlunsplit((p.scheme, p.netloc.lower(), p.path.rstrip('/'), p.query, ''))
    except (ValueError, TypeError):
        return None


def _image(value, base):
    if isinstance(value, list):
        return next((url for item in value if (url := _image(item, base))), None)
    if isinstance(value, dict):
        return _image(value.get('contentUrl') or value.get('url'), base)
    return image_url(value, base)


def _events(value):
    if isinstance(value, list):
        for item in value:
            yield from _events(item)
    elif isinstance(value, dict):
        types = value.get('@type', [])
        types = [types] if isinstance(types, str) else types
        if isinstance(types, list) and any(isinstance(t, str) and t.rsplit('/', 1)[-1].endswith('Event') for t in types):
            yield value
        # Never traverse organizer/logo objects or related events as this event.
        yield from _events(value.get('@graph', []))


def retain_event_image(raw, url, facts, proof, *, event_node=None, explicit_image=None):
    """Call only after the adapter has accepted this as a full event page.

    Prefer the matching Event's image (including ImageObject/arrays), then
    event-specific platform cover metadata, then OG image tied to this URL.
    An explicit absence clears a stale image on the next saved revision.
    """
    soup = BeautifulSoup(raw, 'html.parser')
    node = event_node
    if node is None:
        nodes = []
        for script in soup.select('script[type="application/ld+json"]'):
            try:
                nodes.extend(_events(json.loads(script.string or script.get_text())))
            except (ValueError, TypeError):
                continue
        matching = [n for n in nodes if _page(n.get('url')) == _page(url)
                    or not n.get('url') and n.get('name') == facts.get('name')]
        node = matching[0] if len(matching) == 1 else None
    found = _image(node.get('image'), url) if isinstance(node, dict) else None
    origin = 'Schema.org Event.image'
    if not found and explicit_image:
        found = _image(explicit_image, url)
        origin = 'Event cover metadata'
    if not found:
        canonical = soup.select_one('link[rel="canonical"][href]')
        og_url = soup.select_one('meta[property="og:url"][content]')
        identities = [tag.get(attr) for tag, attr in ((canonical, 'href'), (og_url, 'content')) if tag]
        if any(_page(urljoin(url, identity)) == _page(url) for identity in identities):
            for tag in soup.select('meta[property="og:image:secure_url"][content], meta[property="og:image"][content]'):
                found = image_url(tag.get('content'), url)
                if found:
                    origin = tag['property']
                    break
    facts['image_url'] = found
    facts['image_source_url'] = url if found else None
    for field in ('image_url', 'image_source_url'):
        if found:
            proof[field] = {'url': url, 'quote': f'{origin}={found}'}
        else:
            proof.pop(field, None)
