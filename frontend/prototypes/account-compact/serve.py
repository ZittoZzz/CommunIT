"""Loopback-only saved public fixtures. No real accounts, backend, mail or writes."""
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from http.cookies import SimpleCookie
from pathlib import Path
from urllib.parse import urlsplit, parse_qs
import json
REPO = Path(__file__).resolve().parents[3]
ROOT = REPO / 'data/account-compact-2026-12-10'
BASE = REPO / 'data/event-depth-live-2026-12-10/candidate/build'
MEDIA_ROOT = REPO / 'data/weekly-home-2026-12-10'
MEDIA = json.loads((MEDIA_ROOT/'media.json').read_text())
SAVED = json.loads((REPO/'data/event-depth-2026-12-10/events.json').read_text())
PORT = 5202

class Handler(SimpleHTTPRequestHandler):
    def __init__(self,*args,**kwargs): super().__init__(*args,directory=str(BASE),**kwargs)
    def end_headers(self):
        self.send_header('Cache-Control','no-store')
        self.send_header('X-Robots-Tag','noindex, nofollow')
        self.send_header('Content-Security-Policy',"connect-src 'self'; img-src 'self' data: blob:; frame-src 'none'; form-action 'none'")
        super().end_headers()
    def do_GET(self):
        url=urlsplit(self.path);query=parse_qs(url.query)
        cookie=SimpleCookie();cookie.load(self.headers.get('Cookie',''))
        chosen=query.get('preview_account',[''])[0]
        state=chosen or (cookie['communit-compact-account'].value if 'communit-compact-account' in cookie else 'pending')
        if state not in ['guest','pending','subscribed','unsubscribed','unavailable','disabled','unconfigured','error','owner']:state='pending'
        authenticated=state in ['pending','subscribed','unsubscribed','unavailable','owner']
        session={'enabled':state!='disabled','configured':state!='unconfigured','authenticated':authenticated,'saved_event_ids':[],
            'preferences':{'weekly_digest':state in ['pending','subscribed','unavailable','owner'],'include_learning':False},
            'email_delivery_available':state!='unavailable','email_confirmed':state=='subscribed'}
        if state=='owner':session.update(owner_access=True,owner_reauth_required=True)
        if authenticated:session.update(user={'id':'preview-only','name':'Alex Rivera','username':'BrightBirch8657','email':'preview@example.invalid'},csrf_token='preview-disabled')
        if url.path.startswith('/api/'):
            if url.path=='/api/account/session' and state=='error':self.send_error(503,'Synthetic preview failure');return
            events=[dict(e,image_url=f'http://127.0.0.1:{PORT}/media/{MEDIA[e["id"]]["file"]}' if e['id'] in MEDIA else None) for e in SAVED['events']]
            value={'/api/events':dict(SAVED,events=events),'/api/opportunities':{'opportunities':[]},
                '/api/public-sources':{'communities':[],'platforms':[]},'/api/account/session':session,
                '/api/owner/session':{'configured':False,'authenticated':False},'/api/analytics/config':{'enabled':False}}.get(url.path)
            if value is None:self.send_error(405,'No backend in this prototype');return
            body,kind=json.dumps(value).encode(),'application/json'
        elif url.path=='/':
            html=(BASE/'index.html').read_text()
            if query.get('layout')!=['before']:html=html.replace('</head>','<link rel="stylesheet" href="/compact.css"></head>')
            setup='''<script>localStorage.setItem('communit:analytics:disabled','1');sessionStorage.setItem('communit:brand-opening-seen:v2','true');
const NativeDate=Date;const began=NativeDate.now();const fixed=NativeDate.parse('2026-12-10T08:49:24Z');
Date=class extends NativeDate {constructor(...args){super(...(args.length?args:[fixed+NativeDate.now()-began]));}static now(){return fixed+NativeDate.now()-began;}};
</script><style>.account-heading>p::after{content:"Local preview · sample account";display:block;color:#51416d;font:11px/1.5 sans-serif;margin-top:2px}@media(forced-colors:active){.account-heading>p::after{color:CanvasText}}</style>'''
            html=html.replace('</head>',setup+'</head>')
            body,kind=html.encode(),'text/html; charset=utf-8'
        elif url.path=='/compact.css':
            body,kind=(Path(__file__).parent/'compact.css').read_bytes(),'text/css; charset=utf-8'
        elif url.path.startswith('/media/'):
            file=MEDIA_ROOT/'media'/Path(url.path).name
            if not file.is_file():self.send_error(404);return
            body,kind=file.read_bytes(),self.guess_type(str(file))
        elif url.path.startswith('/assets/') and not (BASE/url.path.lstrip('/')).is_file():
            file=BASE/'assets'/Path(url.path).name
            if not file.is_file():self.send_error(404);return
            body,kind=file.read_bytes(),self.guess_type(str(file))
        else:return super().do_GET()
        self.send_response(200)
        if url.path=='/' and chosen:self.send_header('Set-Cookie',f'communit-compact-account={state}; Path=/; SameSite=Strict; HttpOnly')
        self.send_header('Content-Type',kind);self.send_header('Content-Length',str(len(body)));self.end_headers();self.wfile.write(body)
    def do_POST(self):self.send_error(405,'Local prototype: account changes, sign-in and email disabled')
    do_PATCH=do_POST;do_PUT=do_POST;do_DELETE=do_POST
    def log_message(self,*_):pass

if __name__=='__main__':
    print(f'Compact account prototype: http://127.0.0.1:{PORT}/?view=account&preview_account=owner',flush=True)
    ThreadingHTTPServer(('127.0.0.1',PORT),Handler).serve_forever()
