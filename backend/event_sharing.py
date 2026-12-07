"""Initial HTML metadata for public event links, using the normal saved projection."""
from html import escape
import re
from urllib.parse import urlencode

from .event_images import image_url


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
    # This is the trusted build template. All source-supplied values are escaped.
    template = re.sub(r'<title\b[^>]*>.*?</title>', lambda _: f'<title>{escape(title)}</title>', template, flags=re.I | re.S)
    template = re.sub(r'<meta\b[^>]*name=["\']description["\'][^>]*>', '', template, flags=re.I)
    fields = [('name', 'description', description), ('property', 'og:title', title),
              ('property', 'og:description', description), ('property', 'og:type', 'website'),
              ('property', 'og:site_name', 'CommunIT')]
    if event:
        url = origin.rstrip('/') + '/?' + urlencode({'event': event['id']})
        fields.append(('property', 'og:url', url))
        if poster := image_url(event.get('image_url')):
            fields.append(('property', 'og:image', poster))
    else:
        fields.append(('name', 'robots', 'noindex'))
    metadata = ''.join(f'<meta {kind}="{name}" content="{escape(value, quote=True)}"/>' for kind, name, value in fields)
    return re.sub(r'</head\s*>', lambda _: metadata + '</head>', template, count=1, flags=re.I)
