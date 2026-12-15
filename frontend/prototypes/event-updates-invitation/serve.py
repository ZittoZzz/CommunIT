"""Local invitation prototype: saved public fixtures, no backend or writes."""
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from http.cookies import SimpleCookie
from pathlib import Path
from urllib.parse import urlsplit, parse_qs
import json

REPO = Path(__file__).resolve().parents[3]
ROOT = REPO / 'data/event-updates-invitation-2026-12-10'
BASE = REPO / 'data/event-poster-live-2026-12-10/candidate/build'
EVENTS = json.loads((ROOT / 'events.json').read_text())
PORT = 5195


class Handler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(ROOT / 'build'), **kwargs)

    def end_headers(self):
        self.send_header('Cache-Control', 'no-store')
        self.send_header('X-Robots-Tag', 'noindex, nofollow')
        self.send_header('Access-Control-Allow-Origin', '*')
        self.send_header('Content-Security-Policy', "connect-src 'self'; img-src 'self' data:; frame-src 'none'; form-action 'none'")
        super().end_headers()

    def do_GET(self):
        url = urlsplit(self.path)
        query = parse_qs(url.query)
        cookie = SimpleCookie()
        cookie.load(self.headers.get('Cookie', ''))
        chosen = query.get('preview_account', [''])[0]
        state = chosen or (cookie['communit-preview-account'].value if 'communit-preview-account' in cookie else 'guest')
        if state not in ('guest', 'subscribed', 'unsubscribed', 'pending'):
            state = 'guest'
        session = {
            'enabled': True, 'configured': True, 'authenticated': state != 'guest',
            'saved_event_ids': [],
            'preferences': {'weekly_digest': state in ('subscribed', 'pending'), 'include_learning': False},
            'email_delivery_available': True, 'email_confirmed': state == 'subscribed',
        }
        if state != 'guest':
            session['user'] = {'id': 'preview-only', 'name': 'Prototype account', 'username': 'Prototype visitor', 'email': 'preview@example.invalid'}
            session['csrf_token'] = 'prototype-disabled'
        if url.path.startswith('/api/'):
            host = self.headers.get('Host')
            if host not in (f'127.0.0.1:{PORT}', f'localhost:{PORT}'):
                host = f'127.0.0.1:{PORT}'
            events = [dict(event, image_url=f'http://{host}/media/{event["id"]}{".jpg" if event["id"].startswith("93ea") else ".png"}') for event in EVENTS]
            value = {
                '/api/events': {'events': events, 'timezone': 'Asia/Manila'},
                '/api/opportunities': {'opportunities': []},
                '/api/public-sources': {'communities': [], 'platforms': []},
                '/api/account/session': session,
                '/api/owner/session': {'configured': False, 'authenticated': False},
                '/api/analytics/config': {'enabled': False},
            }.get(url.path)
            if value is None:
                self.send_error(404, 'No live API in this prototype')
                return
            body, content_type = json.dumps(value).encode(), 'application/json'
        elif url.path == '/':
            before = parse_qs(url.query).get('invitation') == ['before']
            html = ((BASE if before else ROOT / 'build') / 'index.html').read_text()
            setup = '<script>localStorage.setItem("communit:analytics:disabled","1");sessionStorage.setItem("communit:brand-opening-seen:v2","true");</script>'
            body = html.replace('</head>', setup + '</head>').encode()
            content_type = 'text/html'
        elif url.path.startswith('/media/'):
            file = ROOT / 'media' / Path(url.path).name
            if not file.is_file():
                self.send_error(404)
                return
            body, content_type = file.read_bytes(), self.guess_type(str(file))
        elif url.path.startswith('/assets/') and not (ROOT / 'build' / url.path.lstrip('/')).is_file():
            file = BASE / 'assets' / Path(url.path).name
            if not file.is_file():
                self.send_error(404)
                return
            body, content_type = file.read_bytes(), self.guess_type(str(file))
        else:
            return super().do_GET()
        self.send_response(200)
        if url.path == '/' and chosen:
            self.send_header('Set-Cookie', f'communit-preview-account={state}; Path=/; SameSite=Strict; HttpOnly')
        self.send_header('Content-Type', content_type)
        self.send_header('Content-Length', str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def do_POST(self):
        self.send_error(405, 'Prototype has no writes or authentication')

    do_PATCH = do_POST
    do_PUT = do_POST
    do_DELETE = do_POST

    def log_message(self, *_):
        pass


if __name__ == '__main__':
    print(f'Invitation prototype: http://127.0.0.1:{PORT}/?event=93ea4e8cc49a4c650896c916', flush=True)
    ThreadingHTTPServer(('127.0.0.1', PORT), Handler).serve_forever()
