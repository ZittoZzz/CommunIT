"""Public-only browser requests over a private Unix socket, outside its netns.

Chromium has no direct IP network. The broker alone can fetch, through the same
numeric-address-pinned TLS transport as the collector. No browser cookies, auth,
request bodies or arbitrary headers cross this boundary. Linux isolation is
mandatory; an unavailable namespace never falls back to normal browser access.
"""
from __future__ import annotations

import base64
from contextlib import contextmanager
from http.server import BaseHTTPRequestHandler
import json
import multiprocessing
import os
from pathlib import Path
import shutil
import signal
import socketserver
import subprocess
import sys
import tempfile
import time
from urllib.parse import urljoin, urlsplit

import requests

from .network import Client, FetchError
from .public_transport import PublicAddressError
from .browser_isolation import arm_parent_death

ROOT = Path(__file__).resolve().parents[1]
MAX_BODY = 4_000_000
MAX_TOTAL = 24_000_000
AWS_HOSTS = ('builder.aws.com', 'amazonaws.com', 'cloudfront.net', 'aws.dev',
             'awsstatic.com', 'aws.com', 'aws.amazon.com')
CATALOG_HOSTS = {
    'learn.microsoft.com': ('learn.microsoft.com', 'wcpstatic.microsoft.com'),
    'www.netacad.com': ('www.netacad.com', 'netacad.com'),
}


class BrowserClient(Client):
    def __init__(self, budget):
        super().__init__()
        self.budget = budget

    def read(self, url, **kwargs):
        # Include robots and its redirect in the same resource budget.
        self.budget.reserve()
        return super().read(url, **kwargs)

    def _body(self, response):
        return self.budget.read_body(response)


class BrowserResources:
    def __init__(self, root, timeout, client=None):
        self.host = urlsplit(root).hostname
        if self.host not in ('builder.aws.com', *CATALOG_HOSTS):
            raise FetchError('Unreviewed browser origin')
        self.client = client if client is not None else BrowserClient(self)
        self.deadline = time.monotonic() + timeout
        self.requests = 0
        self.total = 0

    def reserve(self):
        self.requests += 1
        limit = 1000 if self.host == 'builder.aws.com' else 250
        if self.requests > limit or time.monotonic() >= self.deadline or self.total >= MAX_TOTAL:
            raise FetchError('Browser resource budget exhausted')

    def read_body(self, response):
        body = bytearray()
        for block in response.iter_content(65536):
            body.extend(block)
            self.total += len(block)
            if len(body) > MAX_BODY or self.total > MAX_TOTAL or time.monotonic() >= self.deadline:
                raise FetchError('Browser response budget exhausted')
        return bytes(body)

    def validate(self, url):
        parsed = self.client._validate_url(url)
        host = parsed.hostname
        allowed = (any(host == item or host.endswith('.' + item) for item in AWS_HOSTS)
                   or host == 'us-east-1.signin.aws') if self.host == 'builder.aws.com' else host in CATALOG_HOSTS[self.host]
        if (not allowed or parsed.scheme != 'https' or parsed.port not in (None, 443)
                or parsed.fragment or len(url) > 16384):
            raise FetchError('Unreviewed browser resource')
        return parsed

    def fetch(self, value):
        if not isinstance(value, dict) or value.get('method') not in ('GET', 'HEAD'):
            raise FetchError('Browser transport accepts anonymous GET/HEAD only')
        url = value.get('url')
        parsed = self.validate(url)
        self.reserve()
        # Robots applies to every resource and redirect destination. Redirects
        # stay visible to Chromium; the next request gets the same validation.
        self.client._check_robots(url, [parsed.hostname])
        self.client._wait(parsed.hostname)
        remaining = self.deadline - time.monotonic()
        if remaining <= 0:
            raise FetchError('Browser resource time budget exhausted')
        self.client.session.cookies.clear()
        try:
            with self.client.session.request(value['method'], url, allow_redirects=False,
                    stream=True, timeout=(min(5, remaining), min(15, remaining))) as response:
                self.client._check_rate_limit(response, parsed.hostname)
                if 300 <= response.status_code < 400:
                    target = urljoin(url, response.headers.get('Location', ''))
                    self.validate(target)
                    if target == url:
                        raise FetchError('Invalid browser redirect')
                    # No redirect body is downloaded, and no Set-Cookie is sent.
                    return {'status': response.status_code, 'headers': {'location': target}, 'body': ''}
                if not 200 <= response.status_code < 300:
                    raise FetchError('Browser resource is not publicly readable')
                body = self.read_body(response) if value['method'] != 'HEAD' else b''
                # Preserve content/security semantics, never cookies, credentials,
                # transfer/content encoding, or stale lengths after decompression.
                names = ('content-type', 'content-security-policy', 'x-content-type-options',
                         'access-control-allow-origin', 'access-control-allow-methods',
                         'access-control-allow-headers', 'cross-origin-resource-policy')
                headers = {name: response.headers[name] for name in names if name in response.headers}
                headers['cache-control'] = 'no-store'
                return {'status': response.status_code, 'headers': headers,
                        'body': base64.b64encode(body).decode('ascii')}
        except (requests.RequestException, PublicAddressError) as exc:
            raise FetchError('Public browser transport refused the resource') from exc


def _serve(socket_path, root, timeout, ready, parent):
    arm_parent_death(parent)
    resources = BrowserResources(root, timeout)

    class Handler(BaseHTTPRequestHandler):
        def log_message(self, *_args):
            pass

        def do_POST(self):
            try:
                size = int(self.headers.get('Content-Length', '0'))
                if self.path != '/resource' or not 0 < size <= 20000:
                    raise ValueError()
                self.connection.settimeout(5)
                value = json.loads(self.rfile.read(size))
                result = resources.fetch(value)
                status = 200
            except (FetchError, ValueError, TypeError, KeyError, OSError):
                status, result = 403, {'error': 'Resource refused by public browser policy'}
            data = json.dumps(result).encode()
            try:
                self.send_response(status)
                self.send_header('Content-Type', 'application/json')
                self.send_header('Content-Length', str(len(data)))
                self.end_headers()
                self.wfile.write(data)
            except (BrokenPipeError, ConnectionResetError):
                pass

    with socketserver.UnixStreamServer(socket_path, Handler) as server:
        os.chmod(socket_path, 0o600)
        ready.send(True)
        ready.close()
        server.timeout = .1
        while time.monotonic() < resources.deadline:
            server.handle_request()


@contextmanager
def broker(root, timeout):
    if os.name != 'posix' or not Path('/proc/self/ns/net').exists():
        raise FetchError('Public browser rendering requires Linux network isolation')
    # The child owns its own session and robots/cooldown cache. Terminating it at
    # the end also bounds stalled DNS/streaming independently of socket timeouts.
    context = multiprocessing.get_context('fork')
    with tempfile.TemporaryDirectory(prefix='communit-browser-') as directory:
        socket_path = str(Path(directory) / 'broker.sock')
        receiver, sender = context.Pipe(duplex=False)
        process = context.Process(target=_serve, args=(socket_path, root, timeout, sender, os.getpid()), daemon=True)
        process.start()
        sender.close()
        try:
            if not receiver.poll(5) or not receiver.recv():
                raise FetchError('Public browser broker unavailable')
            yield socket_path
        except EOFError:
            raise FetchError('Public browser broker unavailable') from None
        finally:
            receiver.close()
            process.terminate()
            process.join(2)
            if process.is_alive():
                process.kill()
                process.join()


def render_isolated(script, url, timeout):
    local = ROOT / '.tools/node/bin/node'
    node = str(local) if local.exists() else shutil.which('node')
    unshare = shutil.which('unshare')
    if not node or not unshare or not (ROOT / 'frontend/node_modules/playwright').exists():
        raise FetchError('Public renderer needs Linux unshare, Node and Playwright Chromium')
    with broker(url, timeout) as socket_path:
        payload = {'url': url, 'brokerSocket': socket_path, 'parentNetwork': os.readlink('/proc/self/ns/net')}
        # Namespace creation is part of exec, never an optional probe/fallback.
        # Only inherited stdio pipes and the filesystem Unix socket cross it.
        # A PID namespace also owns detached Chromium process groups. When its
        # init (Node) exits, Linux kills every remaining process in that namespace.
        command = [sys.executable, str(ROOT / 'backend/browser_isolation.py'), str(os.getpid()),
                   unshare, node, str(ROOT / 'scripts' / script)]
        run = None
        try:
            environment = {key: value for key, value in os.environ.items() if key in
                           ('PATH', 'HOME', 'LANG', 'LC_ALL', 'TZ', 'TMPDIR', 'PLAYWRIGHT_BROWSERS_PATH')}
            run = subprocess.Popen(command, stdin=subprocess.PIPE, stdout=subprocess.PIPE,
                                   stderr=subprocess.PIPE, text=True, cwd=ROOT, start_new_session=True,
                                   close_fds=True, env=environment)
            stdout, _stderr = run.communicate(json.dumps(payload), timeout=timeout)
            if run.returncode:
                raise FetchError('Isolated public browser failed; direct network fallback is disabled')
            return stdout
        except (OSError, subprocess.TimeoutExpired):
            raise FetchError('Isolated public browser unavailable or time budget exhausted') from None
        finally:
            if run is not None:
                # Close all Chromium descendants even if Node exits before them.
                try:
                    os.killpg(run.pid, signal.SIGKILL)
                except ProcessLookupError:
                    pass
                run.communicate()
