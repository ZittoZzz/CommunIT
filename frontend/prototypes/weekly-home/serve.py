"""Loopback-only prototype: saved public JSON/artwork; no live backend."""
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlsplit, parse_qs
import json

HERE = Path(__file__).resolve().parent
REPO = HERE.parents[2]
ROOT = REPO / 'data/weekly-home-2026-12-10'
BUILD = ROOT / 'build'
BEFORE = REPO / 'data/event-updates-live-2026-12-10/candidate/build'
SAVED = json.loads((ROOT / 'events.json').read_text())
MEDIA = json.loads((ROOT / 'media.json').read_text())
PORT = 5197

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
            events = [dict(e, image_url=f'http://127.0.0.1:{PORT}/media/{MEDIA[e["id"]]["file"]}' if e['id'] in MEDIA else None) for e in SAVED['events']]
            value = {
                '/api/events': dict(SAVED, events=events),
                '/api/opportunities': json.loads((ROOT / 'opportunities.json').read_text()),
                '/api/public-sources': {'communities': [], 'platforms': []},
                '/api/account/session': {'enabled': True, 'configured': True, 'authenticated': False, 'saved_event_ids': [], 'preferences': {'weekly_digest': False, 'include_learning': False}, 'email_delivery_available': False, 'email_confirmed': False},
                '/api/owner/session': {'configured': False, 'authenticated': False},
                '/api/analytics/config': {'enabled': False},
            }.get(url.path)
            if value is None:
                self.send_error(404, 'This prototype has no live API')
                return
            body, kind = json.dumps(value).encode(), 'application/json'
        elif url.path == '/':
            before = parse_qs(url.query).get('homepage') == ['before']
            html = ((BEFORE if before else BUILD) / 'index.html').read_text()
            setup = '''<script>
localStorage.setItem('communit:analytics:disabled','1');
const introMode=new URLSearchParams(location.search).get('intro');
if(introMode==='preview') sessionStorage.removeItem('communit:brand-opening-seen:v2');
if(introMode==='skip'||new URLSearchParams(location.search).has('homepage')) sessionStorage.setItem('communit:brand-opening-seen:v2','true');
const SnapshotDate=Date;
const snapshotNow=SnapshotDate.parse('2026-12-10T04:52:59.433618+00:00');
const snapshotStarted=SnapshotDate.now();
const previewNow=()=>snapshotNow+SnapshotDate.now()-snapshotStarted;
Date=class extends SnapshotDate {constructor(...args){super(...(args.length?args:[previewNow()]));}static now(){return previewNow();}};
</script>'''
            html = html.replace('</head>', setup + '</head>')
            if parse_qs(url.query).get('review') == ['still']:
                html = html.replace('</head>', '<style>.warm-card-frame,.learning-program-frame{opacity:1!important}</style></head>')
            html = html.replace('<div id="root">', '<aside class="weekly-prototype-note" aria-label="Prototype context">Local prototype · Dec 10 saved listings</aside><div id="root">')
            body, kind = html.encode(), 'text/html; charset=utf-8'
        elif url.path.startswith('/media/'):
            file = ROOT / 'media' / Path(url.path).name
            if not file.is_file():
                self.send_error(404)
                return
            body, kind = file.read_bytes(), self.guess_type(str(file))
        elif url.path.startswith('/assets/') and not (BUILD / url.path.lstrip('/')).is_file():
            file = BEFORE / 'assets' / Path(url.path).name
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
    print(f'Weekly homepage: http://127.0.0.1:{PORT}/', flush=True)
    ThreadingHTTPServer(('127.0.0.1', PORT), Handler).serve_forever()
