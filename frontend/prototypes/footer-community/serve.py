"""Loopback-only saved public fixtures. No real accounts, backend, mail or writes."""
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from http.cookies import SimpleCookie
from pathlib import Path
from urllib.parse import urlsplit, parse_qs
import json
REPO = Path(__file__).resolve().parents[3]
ROOT = REPO / 'data/footer-community-2026-12-10'
BASE = REPO / 'data/event-depth-live-2026-12-10/candidate/build'
MEDIA_ROOT = REPO / 'data/weekly-home-2026-12-10'
MEDIA = json.loads((MEDIA_ROOT/'media.json').read_text())
SAVED = json.loads((ROOT/'events.json').read_text())
PORT = 5203

class Handler(SimpleHTTPRequestHandler):
    def __init__(self,*args,**kwargs): super().__init__(*args,directory=str(ROOT/'build'),**kwargs)
    def end_headers(self):
        self.send_header('Cache-Control','no-store')
        self.send_header('X-Robots-Tag','noindex, nofollow')
        self.send_header('Content-Security-Policy',"connect-src 'self'; img-src 'self' data: blob:; frame-src 'none'; form-action 'none'")
        super().end_headers()
    def do_GET(self):
        url=urlsplit(self.path);query=parse_qs(url.query)
        cookie=SimpleCookie();cookie.load(self.headers.get('Cookie',''))
        chosen=query.get('preview_account',[''])[0]
        state=chosen or (cookie['communit-footer-account'].value if 'communit-footer-account' in cookie else 'guest')
        if state not in ['guest','pending','subscribed','unsubscribed','unavailable','disabled','unconfigured','error']:state='guest'
        authenticated=state in ['pending','subscribed','unsubscribed','unavailable']
        session={'enabled':state!='disabled','configured':state!='unconfigured','authenticated':authenticated,'saved_event_ids':[],
            'preferences':{'weekly_digest':state in ['pending','subscribed','unavailable'],'include_learning':False},
            'email_delivery_available':state!='unavailable','email_confirmed':state=='subscribed'}
        if authenticated:session.update(user={'id':'preview-only','name':'Prototype visitor','username':'Prototype visitor','email':'preview@example.invalid'},csrf_token='preview-disabled')
        if url.path.startswith('/api/'):
            if url.path=='/api/account/session' and state=='error':self.send_error(503,'Synthetic preview failure');return
            events=[dict(e,image_url=f'http://127.0.0.1:{PORT}/media/{MEDIA[e["id"]]["file"]}' if e['id'] in MEDIA else None) for e in SAVED['events']]
            value={'/api/events':dict(SAVED,events=events),'/api/opportunities':{'opportunities':[]},
                '/api/public-sources':{'communities':[],'platforms':[]},'/api/account/session':session,
                '/api/owner/session':{'configured':False,'authenticated':False},'/api/analytics/config':{'enabled':False}}.get(url.path)
            if value is None:self.send_error(405,'No backend in this prototype');return
            body,kind=json.dumps(value).encode(),'application/json'
        elif url.path=='/':
            html=((BASE if query.get('footer')==['before'] else ROOT/'build')/'index.html').read_text()
            setup='''<script>localStorage.setItem('communit:analytics:disabled','1');sessionStorage.setItem('communit:brand-opening-seen:v2','true');
const NativeDate=Date;const began=NativeDate.now();const fixed=NativeDate.parse('2026-12-10T08:49:24Z');
Date=class extends NativeDate {constructor(...args){super(...(args.length?args:[fixed+NativeDate.now()-began]));}static now(){return fixed+NativeDate.now()-began;}};
if(new URLSearchParams(location.search).get('preview')==='footer'){
let tries=0;const timer=setInterval(()=>{const footer=document.querySelector('.warm-footer-main');if(footer&&document.querySelector('.warm-card-frame')){footer.scrollIntoView({block:'start',behavior:'instant'});clearInterval(timer);}else if(++tries>100)clearInterval(timer);},100);}
</script><style>.depth-preview-note{position:fixed;z-index:1000;bottom:8px;left:8px;padding:5px 9px;border-radius:6px;background:#faf9f6;color:#51416d;font:11px/1.4 sans-serif;box-shadow:0 2px 8px #0002;pointer-events:none}@media(forced-colors:active){.depth-preview-note{background:Canvas;color:CanvasText}}</style>'''
            html=html.replace('</head>',setup+'</head>').replace('</body>','<div class="depth-preview-note">Local prototype · Dec 10 saved events · synthetic account</div></body>')
            body,kind=html.encode(),'text/html; charset=utf-8'
        elif url.path.startswith('/media/'):
            file=MEDIA_ROOT/'media'/Path(url.path).name
            if not file.is_file():self.send_error(404);return
            body,kind=file.read_bytes(),self.guess_type(str(file))
        elif url.path.startswith('/assets/') and not (ROOT/'build'/url.path.lstrip('/')).is_file():
            file=BASE/'assets'/Path(url.path).name
            if not file.is_file():self.send_error(404);return
            body,kind=file.read_bytes(),self.guess_type(str(file))
        else:return super().do_GET()
        self.send_response(200)
        if url.path=='/' and chosen:self.send_header('Set-Cookie',f'communit-footer-account={state}; Path=/; SameSite=Strict; HttpOnly')
        self.send_header('Content-Type',kind);self.send_header('Content-Length',str(len(body)));self.end_headers();self.wfile.write(body)
    def do_POST(self):self.send_error(405,'Local prototype: account changes, sign-in and email disabled')
    do_PATCH=do_POST;do_PUT=do_POST;do_DELETE=do_POST
    def log_message(self,*_):pass

if __name__=='__main__':
    print(f'Footer prototype: http://127.0.0.1:{PORT}/?preview=footer#footer',flush=True)
    ThreadingHTTPServer(('127.0.0.1',PORT),Handler).serve_forever()
