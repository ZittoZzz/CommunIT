"""Initial HTML metadata for public event links, using the normal saved projection."""
from html import escape
import re
from urllib.parse import urlencode

from .event_images import image_url


def sharing_html(template, title, description, origin, *, url=None, poster=None, unavailable=False):
    """Replace card metadata while retaining the application's exact shell/assets."""
    def keep_meta(match):
        key = re.search(r'\b(?:name|property)\s*=\s*["\']([^"\']+)["\']', match.group(), re.I)
        name = key.group(1).lower() if key else ''
        return '' if name in ('description', 'robots') or name.startswith(('og:', 'twitter:')) else match.group()
    template = re.sub(r'<meta\b[^>]*>', keep_meta, template, flags=re.I)
    template = re.sub(r'<link\b[^>]*\brel\s*=\s*["\']canonical["\'][^>]*>', '', template, flags=re.I)
    template = re.sub(r'<title\b[^>]*>.*?</title>', lambda _: f'<title>{escape(title)}</title>', template, flags=re.I | re.S)
    image = poster or origin.rstrip('/') + '/brand/communit-share.png'
    fields = [('name', 'description', description), ('property', 'og:title', title),
              ('property', 'og:description', description), ('property', 'og:type', 'website'),
              ('property', 'og:site_name', 'CommunIT'), ('property', 'og:image', image),
              ('name', 'twitter:card', 'summary_large_image'), ('name', 'twitter:title', title),
              ('name', 'twitter:description', description), ('name', 'twitter:image', image)]
    if not poster:
        fields.extend([('property', 'og:image:width', '1200'), ('property', 'og:image:height', '630')])
    if url:
        fields.append(('property', 'og:url', url))
    if unavailable:
        fields.append(('name', 'robots', 'noindex'))
    metadata = ''.join(f'<meta {kind}="{name}" content="{escape(value, quote=True)}"/>' for kind, name, value in fields)
    if url:
        metadata += f'<link rel="canonical" href="{escape(url, quote=True)}"/>'
    return re.sub(r'</head\s*>', lambda _: metadata + '</head>', template, count=1, flags=re.I)


def home_page_html(template, origin):
    return sharing_html(template, 'CommunIT',
                        'Explore tech meetups, competitions, and conferences in the Philippines, plus online events you can join from here.',
                        origin, url=origin.rstrip('/') + '/')


def event_page_html(template, event, origin):
    title = f"{event['name']} | CommunIT" if event else 'Event unavailable | CommunIT'
    description = 'This event is no longer available on CommunIT.'
    if event:
        organizer = event.get('organizer')
        attribution = f'Organized by {organizer}. ' if organizer and organizer.lower() not in ('unknown', 'unconfirmed') else ''
        text = event.get('summary') or event.get('description') or ''
        text = ' '.join(text.split())
        if len(text) > 220:
            text = text[:221].rsplit(' ', 1)[0] + '…'
        description = attribution + (text or 'View the saved event details on CommunIT.')
    return sharing_html(template, title, description, origin,
                        url=origin.rstrip('/') + '/?' + urlencode({'event': event['id']}) if event else None,
                        poster=image_url(event.get('image_url')) if event else None, unavailable=not event)
