"""Offline broker policy and a real Chromium/netns boundary, no public fetches."""
import base64
from contextlib import contextmanager
import json
from pathlib import Path
import shutil
import socket
import time
import subprocess
import sys
from unittest.mock import Mock, patch

import pytest
from requests.structures import CaseInsensitiveDict

from backend.browser_transport import BrowserResources, MAX_BODY, MAX_TOTAL, ROOT, render_isolated
from backend.browser_pages import render_aws_page
from backend.network import Client, FetchError
from backend.public_transport import PublicAddressError

URL = 'https://builder.aws.com/connect/events?country=PH'


class Response:
    status_code = 200
    headers = CaseInsensitiveDict({'Content-Type': 'text/html', 'Set-Cookie': 'private=never-forward',
                                   'Content-Encoding': 'gzip', 'Content-Length': '999'})
    def __init__(self, body=b'public body', status=200, headers=None):
        self.body, self.status_code = body, status
        if headers is not None:
            self.headers = CaseInsensitiveDict(headers)
    def __enter__(self): return self
    def __exit__(self, *_): pass
    def iter_content(self, _size): yield self.body


def resources():
    client = Client()
    client._check_robots = Mock()
    client._wait = Mock()
    client.session = Mock()
    client.session.request.return_value = Response()
    return BrowserResources(URL, 10, client)


@pytest.mark.parametrize('url', ['http://builder.aws.com/file', 'https://builder.aws.com:8443/file',
    'https://builder.aws.com.evil.example/file', 'https://127.0.0.1/file', 'https://[::1]/file',
    'https://user:pass@builder.aws.com/file', 'file:///etc/passwd', 'https://builder.aws.com/file#x'])
def test_resource_policy_rejects_before_request(url):
    value = resources()
    with pytest.raises(FetchError): value.fetch({'url': url, 'method': 'GET'})
    value.client.session.request.assert_not_called()


@pytest.mark.parametrize('method', ['POST', 'PUT', 'DELETE', 'OPTIONS', '', None])
def test_no_browser_mutation_or_preflight(method):
    value = resources()
    with pytest.raises(FetchError): value.fetch({'url': URL, 'method': method})
    value.client.session.request.assert_not_called()


def test_anonymous_public_transport_preserves_content_not_cookie_or_encoding():
    value = resources()
    response = value.fetch({'url': URL, 'method': 'GET', 'headers': {'Authorization': 'ignored'}})
    assert base64.b64decode(response['body']) == b'public body'
    assert response['headers'] == {'content-type': 'text/html', 'cache-control': 'no-store'}
    value.client._check_robots.assert_called_once_with(URL, ['builder.aws.com'])
    value.client.session.cookies.clear.assert_called_once()
    args, kwargs = value.client.session.request.call_args
    assert args == ('GET', URL)
    assert not kwargs['allow_redirects'] and kwargs['stream'] and 'headers' not in kwargs


def test_socket_validation_and_robots_refusals_never_fall_back():
    value = resources()
    value.client.session.request.side_effect = PublicAddressError('rebinding refused')
    with pytest.raises(FetchError): value.fetch({'url': URL, 'method': 'GET'})
    value = resources()
    value.client._check_robots.side_effect = FetchError('robots denied')
    with pytest.raises(FetchError): value.fetch({'url': URL, 'method': 'GET'})
    value.client.session.request.assert_not_called()


def test_redirect_is_validated_and_body_not_consumed():
    value = resources()
    response = Response(status=302, headers={'Location': 'https://169.254.169.254/latest'})
    response.iter_content = Mock(side_effect=AssertionError('redirect body must not be read'))
    value.client.session.request.return_value = response
    with pytest.raises(FetchError): value.fetch({'url': URL, 'method': 'GET'})
    response.headers['Location'] = '/public'
    assert value.fetch({'url': URL, 'method': 'GET'})['headers']['location'] == 'https://builder.aws.com/public'
    response.iter_content.assert_not_called()


@pytest.mark.parametrize('budget', ['body', 'total', 'request', 'deadline'])
def test_all_response_budgets_are_enforced(budget):
    value = resources()
    if budget == 'body': value.client.session.request.return_value = Response(b'x' * (MAX_BODY + 1))
    if budget == 'total': value.total = MAX_TOTAL
    if budget == 'request': value.requests = 1000
    if budget == 'deadline': value.deadline = 0
    with pytest.raises(FetchError): value.fetch({'url': URL, 'method': 'GET'})


def test_catalog_host_policies_are_independent():
    value = BrowserResources('https://learn.microsoft.com/en-us/credentials/browse/', 5)
    assert value.validate('https://wcpstatic.microsoft.com/script.js').hostname == 'wcpstatic.microsoft.com'
    for url in ('https://builder.aws.com/x', 'https://www.netacad.com/x', 'https://evil.learn.microsoft.com/x'):
        with pytest.raises(FetchError): value.validate(url)


def test_missing_isolation_never_launches_normal_browser():
    with patch('backend.browser_transport.shutil.which', return_value=None), patch('subprocess.Popen') as launch:
        with pytest.raises(FetchError): render_aws_page(URL)
        launch.assert_not_called()


def test_real_isolated_chromium_uses_broker_and_has_no_direct_network():
    node = ROOT / '.tools/node/bin/node'
    if not node.exists() or not shutil.which('unshare'):
        pytest.skip('Linux Node/Playwright integration dependency unavailable')
    probe = subprocess.run(['unshare', '--user', '--map-root-user', '--net', 'true'], capture_output=True)
    if probe.returncode:
        with pytest.raises(FetchError): render_aws_page(URL, timeout=10)
        return
    # Javascript must finish allowed broker traffic and private-network refusals
    # before the normal renderer's content-ready condition can pass.
    html = b'''<main><h1>Fixture</h1><script>
    Promise.all([fetch('/fixture.json').then(r=>r.json()),
      fetch('http://127.0.0.1:9/').then(()=>false,()=>true),
      fetch('https://169.254.169.254/latest').then(()=>false,()=>true)])
      .then(([v,a,b])=>{if(v.ok&&a&&b)document.querySelector('main').innerHTML+=
      '<p>Philippines</p><a href="/connect/event/00000000-0000-0000-0000-000000000000">Bounded fixture</a>'});
    </script></main>'''
    def fake_fetch(self, value):
        self.validate(value['url'])
        body = b'{"ok":true}' if value['url'].endswith('/fixture.json') else html
        return {'status': 200, 'headers': {'content-type': 'application/json' if body.startswith(b'{') else 'text/html'},
                'body': base64.b64encode(body).decode()}
    with patch.object(BrowserResources, 'fetch', fake_fetch):
        result = render_aws_page(URL, timeout=20)
    assert 'Bounded fixture' in result['html'] and result['url'] == URL
    # Node's raw TCP stack is outside Playwright routing. A fresh namespace has
    # no route even to loopback; test that boundary independently of interception.
    with socket.socket() as listener:
        listener.bind(('127.0.0.1', 0)); listener.listen()
        code = f"const n=require('node:net');const s=n.connect({listener.getsockname()[1]},'127.0.0.1');s.on('connect',()=>process.exit(1));s.on('error',()=>process.exit(0));setTimeout(()=>process.exit(2),1000);"
        check = subprocess.run(['unshare', '--user', '--map-root-user', '--net', '--', str(node), '-e', code], timeout=5)
        assert check.returncode == 0
        listener.settimeout(.1)
        with pytest.raises(TimeoutError): listener.accept()


def test_timeout_removes_detached_browser_descendants(tmp_path):
    if not (ROOT / '.tools/node/bin/node').exists() or not shutil.which('unshare'):
        pytest.skip('Linux Node/Playwright integration dependency unavailable')
    marker = tmp_path / 'children.json'
    script = tmp_path / 'hang.cjs'
    script.write_text('''const fs=require('node:fs'),cp=require('node:child_process');
    const {chromium}=require(''' + json.dumps(str(ROOT / 'frontend/node_modules/playwright')) + ''');
    (async()=>{await chromium.launch();
      cp.spawn(process.execPath,['-e','setInterval(()=>{},1000)'],{detached:true,stdio:'ignore'}).unref();
      fs.writeFileSync(''' + json.dumps(str(marker)) + ''',JSON.stringify(fs.readFileSync('/proc/thread-self/children','utf8').trim().split(/\\s+/)));
      setInterval(()=>{},1000);
    })();''')
    with pytest.raises(FetchError): render_isolated(str(script), URL, 6)
    assert marker.exists(), 'The test must actually launch Chromium and a detached child before timeout'
    children = json.loads(marker.read_text())
    assert len(children) >= 2
    def alive(pid):
        try: return (Path('/proc') / pid / 'stat').read_text().split(') ')[1][0] != 'Z'
        except FileNotFoundError: return False
    for _ in range(20):
        if not any(alive(pid) for pid in children): break
        time.sleep(.1)
    assert not any(alive(pid) for pid in children)


def test_abrupt_parent_death_also_removes_namespace_and_broker(tmp_path):
    if not (ROOT / '.tools/node/bin/node').exists() or not shutil.which('unshare'):
        pytest.skip('Linux Node integration dependency unavailable')
    marker = tmp_path / 'started'
    script = tmp_path / 'wait.cjs'
    script.write_text("require('node:fs').writeFileSync(" + json.dumps(str(marker)) + ", 'ready');setInterval(()=>{},1000);")
    code = 'from backend.browser_transport import render_isolated;render_isolated(' + repr(str(script)) + ',' + repr(URL) + ',60)'
    parent = subprocess.Popen([sys.executable, '-c', code], cwd=ROOT, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    children = []
    try:
        for _ in range(150):
            if marker.exists(): break
            if parent.poll() is not None: pytest.fail('Isolation failed before the parent-death check')
            time.sleep(.1)
        assert marker.exists()
        children = (Path(f'/proc/{parent.pid}/task/{parent.pid}/children').read_text()).split()
        assert len(children) >= 2  # Broker plus namespace launcher.
        parent.kill(); parent.wait(timeout=3)
        def alive(pid):
            try: return Path(f'/proc/{pid}/stat').read_text().split(') ')[1][0] != 'Z'
            except FileNotFoundError: return False
        for _ in range(30):
            if not any(alive(pid) for pid in children): break
            time.sleep(.1)
        assert not any(alive(pid) for pid in children)
    finally:
        if parent.poll() is None: parent.kill(); parent.wait()
