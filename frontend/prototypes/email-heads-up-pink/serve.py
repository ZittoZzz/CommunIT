"""Pink invitation prototype over the saved deployed build, with public fixtures."""
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from http.cookies import SimpleCookie
from pathlib import Path
from urllib.parse import urlsplit, parse_qs
import json
from html import escape

HERE = Path(__file__).resolve().parent
REPO = HERE.parents[2]
ROOT = REPO / 'data/email-heads-up-pink-2026-12-10'
BUILD = REPO / 'data/event-updates-live-2026-12-10/candidate/build'
EVENTS = json.loads((ROOT / 'events.json').read_text())
PORT = 5196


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
        query = parse_qs(url.query)
        cookie = SimpleCookie()
        cookie.load(self.headers.get('Cookie', ''))
        chosen = query.get('preview_account', [''])[0]
        state = chosen or (cookie['communit-pink-account'].value if 'communit-pink-account' in cookie else 'guest')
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
                self.send_error(404, 'Local visual prototype: sign-in, email and account changes are unavailable')
                return
            body, content_type = json.dumps(value).encode(), 'application/json'
        elif url.path == '/':
            html = (BUILD / 'index.html').read_text()
            color = query.get('email_color', ['pink'])[0]
            if color not in ('pink', 'peach', 'butter', 'lilac', 'sky', 'before'):
                color = 'pink'
            html = html.replace('<html ', f'<html data-email-color="{color}" ', 1)
            html = html.replace('</head>', '<link rel="stylesheet" href="/pink.css"><link rel="stylesheet" href="/picker.css"><script src="/picker.js" defer></script></head>')
            options = ''.join(f'<option value="{escape(event["id"], quote=True)}">{escape(event["name"])}</option>' for event in EVENTS)
            picker = (HERE / 'picker.html').read_text().replace('{{EVENT_OPTIONS}}', options)
            html = html.replace('</body>', picker + '</body>')
            body, content_type = html.encode(), 'text/html; charset=utf-8'
        elif url.path in ('/pink.css', '/picker.css', '/picker.js'):
            content_type = 'text/javascript; charset=utf-8' if url.path.endswith('.js') else 'text/css; charset=utf-8'
            body = (HERE / url.path.lstrip('/')).read_bytes()
        elif url.path.startswith('/media/'):
            file = ROOT / 'media' / Path(url.path).name
            if not file.is_file():
                self.send_error(404)
                return
            body, content_type = file.read_bytes(), self.guess_type(str(file))
        else:
            return super().do_GET()
        self.send_response(200)
        if url.path == '/' and chosen:
            self.send_header('Set-Cookie', f'communit-pink-account={state}; Path=/; SameSite=Strict; HttpOnly')
        self.send_header('Content-Type', content_type)
        self.send_header('Content-Length', str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def do_POST(self):
        self.send_error(405, 'Local visual prototype: writes, sign-in and email are unavailable')

    do_PATCH = do_POST
    do_PUT = do_POST
    do_DELETE = do_POST

    def log_message(self, *_):
        pass


if __name__ == '__main__':
    print(f'Pink email invitation: http://127.0.0.1:{PORT}/?event=64271d19bd21d4ea0ad81412', flush=True)
    ThreadingHTTPServer(('127.0.0.1', PORT), Handler).serve_forever()
