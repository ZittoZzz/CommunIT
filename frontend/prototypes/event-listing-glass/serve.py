"""Local color study over a copied saved frontend; public fixtures only."""
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlsplit, parse_qs
import json

HERE = Path(__file__).resolve().parent
REPO = HERE.parents[2]
ROOT = REPO / 'data/event-listing-glass-2026-12-10'
BUILD = ROOT / 'build'
MEDIA_ROOT = REPO / 'data/weekly-home-2026-12-10/media'
SAVED = json.loads((ROOT / 'events.json').read_text())
MEDIA = json.loads((ROOT / 'media.json').read_text())
PORT = 5200


class Handler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(BUILD), **kwargs)

    def end_headers(self):
        self.send_header('Cache-Control', 'no-store')
        self.send_header('X-Robots-Tag', 'noindex, nofollow')
        self.send_header('Content-Security-Policy', "connect-src 'self'; img-src 'self' data: blob:; frame-src 'none'; form-action 'none'")
        super().end_headers()

    def do_GET(self):
        url = urlsplit(self.path)
        if url.path.startswith('/api/'):
            state = parse_qs(urlsplit(self.headers.get('Referer', '')).query).get('preview_account', ['guest'])[0]
            account = {'enabled': state != 'disabled', 'configured': state != 'unconfigured', 'authenticated': state in ('subscribed', 'unsubscribed', 'pending'), 'saved_event_ids': [], 'preferences': {'weekly_digest': state in ('subscribed', 'pending'), 'include_learning': False}, 'email_delivery_available': state != 'unavailable', 'email_confirmed': state == 'subscribed'}
            if account['authenticated']:
                account['user'] = {'id': 'prototype-user', 'name': 'Preview visitor', 'email': 'preview@example.invalid', 'username': 'preview-visitor'}
                account['csrf_token'] = 'preview-only'
            if url.path == '/api/account/session' and state == 'error':
                self.send_error(503, 'Synthetic account read failure')
                return
            events = [dict(e, image_url=f'http://127.0.0.1:{PORT}/media/{MEDIA[e["id"]]["file"]}' if e['id'] in MEDIA else None) for e in SAVED['events']]
            value = {
                '/api/events': dict(SAVED, events=events),
                '/api/opportunities': json.loads((ROOT / 'opportunities.json').read_text()),
                '/api/public-sources': {'communities': [], 'platforms': []},
                '/api/account/session': account,
                '/api/owner/session': {'configured': False, 'authenticated': False},
                '/api/analytics/config': {'enabled': False},
            }.get(url.path)
            if value is None:
                self.send_error(404, 'This prototype has no live API')
                return
            body, kind = json.dumps(value).encode(), 'application/json'
        elif url.path == '/':
            palette = parse_qs(url.query).get('palette', ['glass'])[0]
            before = palette == 'before'
            html = (BUILD / 'index.html').read_text()
            setup = '''<script>
localStorage.setItem('communit:analytics:disabled','1');
sessionStorage.setItem('communit:brand-opening-seen:v2','true');
const SnapshotDate=Date;
const snapshotNow=SnapshotDate.parse('2026-12-10T08:49:24+00:00');
const snapshotStarted=SnapshotDate.now();
const previewNow=()=>snapshotNow+SnapshotDate.now()-snapshotStarted;
Date=class extends SnapshotDate {constructor(...args){super(...(args.length?args:[previewNow()]));}static now(){return previewNow();}};
</script>'''
            css = '' if before else '<link rel="stylesheet" href="/flat.css">' if palette == 'flat' else '<link rel="stylesheet" href="/palette.css">'
            listing_css = '' if parse_qs(url.query).get('listing') == ['before'] else '<link rel="stylesheet" href="/listing-glass.css">'
            html = html.replace('</head>', setup + css + listing_css + '<link rel="stylesheet" href="/preview.css"><script src="/preview.js" defer></script></head>')
            if parse_qs(url.query).get('review') == ['still']:
                html = html.replace('</head>', '<style>.warm-card-frame,.learning-program-frame{opacity:1!important}</style></head>')
            label = 'original colors' if before else 'blue + coral' if palette == 'flat' else '3D glass event listing'
            html = html.replace('<div id="root">', f'<aside class="palette-preview-note" aria-label="Prototype context">Local prototype · {label} · Dec 10 saved listings</aside><div id="root">')
            body, kind = html.encode(), 'text/html; charset=utf-8'
        elif url.path in ('/palette.css', '/flat.css', '/listing-glass.css', '/preview.js'):
            body = (HERE / url.path.lstrip('/')).read_bytes()
            kind = 'text/javascript; charset=utf-8' if url.path.endswith('.js') else 'text/css; charset=utf-8'
        elif url.path == '/preview.css':
            body, kind = b'.palette-preview-note{position:fixed;bottom:6px;left:8px;z-index:50;max-width:calc(100vw - 16px);padding:3px 7px;border-radius:4px;background:#faf9f6;color:#40526f;font:10px/1.4 sans-serif;pointer-events:none}@media(forced-colors:active){.palette-preview-note{background:Canvas;color:CanvasText}}', 'text/css'
        elif url.path.startswith('/media/'):
            file = MEDIA_ROOT / Path(url.path).name
            if not file.is_file():
                self.send_error(404)
                return
            body, kind = file.read_bytes(), self.guess_type(str(file))
        else:
            return super().do_GET()
        self.send_response(200)
        self.send_header('Content-Type', kind)
        self.send_header('Content-Length', str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def do_POST(self):
        self.send_error(405, 'Local prototype: writes, authentication and email are disabled')
    do_PATCH = do_POST
    do_PUT = do_POST
    do_DELETE = do_POST

    def log_message(self, *_):
        pass


if __name__ == '__main__':
    print(f'3D glass event listing: http://127.0.0.1:{PORT}/#events', flush=True)
    ThreadingHTTPServer(('127.0.0.1', PORT), Handler).serve_forever()
