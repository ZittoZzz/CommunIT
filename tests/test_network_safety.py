"""Transport regressions use synthetic DNS, sockets and streamed HTTP responses."""
import socket
import ssl

import pytest
import requests
import urllib3.connection
from urllib3.connectionpool import HTTPConnectionPool
from urllib3.exceptions import ConnectTimeoutError

from backend import network
from backend.public_transport import (PublicAddressError, PublicAdapter, PublicHTTPConnection,
                                      PublicHTTPSConnection, PublicSession)


def address(ip, port=443):
    family = socket.AF_INET6 if ':' in ip else socket.AF_INET
    sockaddr = (ip, port, 0, 0) if family == socket.AF_INET6 else (ip, port)
    return (family, socket.SOCK_STREAM, socket.IPPROTO_TCP, '', sockaddr)


class Socket:
    def __init__(self, error=None):
        self.error, self.closed, self.sent, self.options = error, False, [], []
    def setsockopt(self, *args): self.options.append(args)
    def settimeout(self, timeout): self.timeout = timeout
    def bind(self, source): self.source = source
    def connect(self, target):
        self.target = target
        if self.error:
            raise self.error
    def close(self): self.closed = True
    def sendall(self, data): self.sent.append(data)


def test_connection_uses_checked_address_without_resolving_hostname_again(monkeypatch):
    calls, sock = [], Socket()
    def resolve(*args):
        calls.append(args)
        return [address('8.8.8.8' if len(calls) == 1 else '127.0.0.1', 80)]
    monkeypatch.setattr(socket, 'getaddrinfo', resolve)
    monkeypatch.setattr(socket, 'socket', lambda *args: sock)
    conn = PublicHTTPConnection('publisher.example', timeout=5, source_address=('0.0.0.0', 0))
    assert conn._new_conn() is sock
    assert sock.target == ('8.8.8.8', 80)
    assert len(calls) == 1 and sock.timeout == 5 and sock.source == ('0.0.0.0', 0)
    assert sock.options


@pytest.mark.parametrize('ip', ['127.0.0.1', '10.0.0.1', '169.254.169.254', '100.64.0.1',
    '224.0.0.1', '0.0.0.0', '192.0.2.1', '::1', 'fd00::1', 'fe80::1', 'ff0e::1',
    '::ffff:127.0.0.1', '::127.0.0.1', '::ffff:0:127.0.0.1', '2002:7f00:1::',
    '64:ff9b::7f00:1', '64:ff9b:1::7f00:1'])
def test_any_nonpublic_answer_rejects_entire_lookup_before_socket_creation(monkeypatch, ip):
    monkeypatch.setattr(socket, 'getaddrinfo', lambda *args: [address('8.8.8.8'), address(ip)])
    monkeypatch.setattr(socket, 'socket', lambda *args: pytest.fail('socket created'))
    with pytest.raises(PublicAddressError, match='public addresses'):
        PublicHTTPSConnection('publisher.example')._new_conn()


def test_discovery_precheck_cannot_authorize_a_rebound_socket(monkeypatch):
    calls = []
    def resolve(*args):
        calls.append(args)
        return [address('8.8.8.8' if len(calls) == 1 else '127.0.0.1')]
    monkeypatch.setattr(socket, 'getaddrinfo', resolve)
    monkeypatch.setattr(socket, 'socket', lambda *args: pytest.fail('private socket created'))
    with pytest.raises(network.FetchError, match='public addresses'):
        network.Client().discovered_page('https://publisher.example/event')
    assert len(calls) == 2


def test_address_fallback_closes_failed_socket_and_preserves_ipv6_sockaddr(monkeypatch):
    sockets = [Socket(OSError('unreachable')), Socket()]
    monkeypatch.setattr(socket, 'getaddrinfo', lambda *args: [address('8.8.8.8'), address('2606:4700:4700::1111')])
    created = iter(sockets)
    monkeypatch.setattr(socket, 'socket', lambda *args: next(created))
    assert PublicHTTPSConnection('publisher.example')._new_conn() is sockets[1]
    assert sockets[0].closed and sockets[1].target == ('2606:4700:4700::1111', 443, 0, 0)


def test_timeout_closes_socket_and_uses_urllib3_error(monkeypatch):
    sock = Socket(socket.timeout('private diagnostic'))
    monkeypatch.setattr(socket, 'getaddrinfo', lambda *args: [address('8.8.8.8')])
    monkeypatch.setattr(socket, 'socket', lambda *args: sock)
    with pytest.raises(ConnectTimeoutError, match='Public connection timed out') as exc:
        PublicHTTPSConnection('publisher.example')._new_conn()
    assert sock.closed and 'private diagnostic' not in str(exc.value)


def test_https_keeps_host_sni_and_certificate_verification(monkeypatch):
    sock, tls = Socket(), []
    monkeypatch.setattr(socket, 'getaddrinfo', lambda *args: [address('8.8.8.8')])
    monkeypatch.setattr(socket, 'socket', lambda *args: sock)
    def wrap(**kwargs):
        tls.append(kwargs)
        return sock, True
    monkeypatch.setattr(urllib3.connection, '_ssl_wrap_socket_and_match_hostname', wrap)
    conn = PublicHTTPSConnection('publisher.example', cert_reqs=ssl.CERT_REQUIRED)
    conn.connect()
    conn.request('GET', '/event')
    assert tls[0]['server_hostname'] == 'publisher.example'
    assert tls[0]['cert_reqs'] == ssl.CERT_REQUIRED and tls[0]['assert_hostname'] is not False
    assert conn.is_verified and b'Host: publisher.example\r\n' in b''.join(sock.sent)
    conn.close()


def test_transport_is_instance_local_and_refuses_proxies():
    ordinary = requests.adapters.HTTPAdapter()
    public = PublicAdapter()
    assert ordinary.poolmanager.pool_classes_by_scheme['http'] is HTTPConnectionPool
    assert public.poolmanager.pool_classes_by_scheme is not ordinary.poolmanager.pool_classes_by_scheme
    assert not PublicSession().trust_env
    with pytest.raises(PublicAddressError, match='proxies are disabled'):
        public.proxy_manager_for('http://proxy.example')


class Body:
    def __init__(self, data):
        self.data, self.consumed, self.closed = data, 0, False
    def stream(self, chunk_size, decode_content=True):
        assert decode_content
        for offset in range(0, len(self.data), chunk_size):
            chunk = self.data[offset:offset + chunk_size]
            self.consumed += len(chunk)
            yield chunk
    def read(self, *args, **kwargs): pytest.fail('Unbounded body read')
    def close(self): self.closed = True
    def release_conn(self): self.closed = True


def pages(monkeypatch, routes):
    calls, bodies = [], []
    class Adapter(requests.adapters.BaseAdapter):
        def send(self, request, **kwargs):
            assert kwargs['stream']
            calls.append(request.url)
            status, headers, data = routes[request.url]
            response = requests.Response()
            response.status_code, response.url, response.request = status, request.url, request
            response.headers.update(headers)
            response.raw = Body(data)
            bodies.append(response.raw)
            return response
        def close(self): pass
    client = network.Client()
    client.session.mount('https://', Adapter())
    client.session.mount('http://', Adapter())
    monkeypatch.setattr(network.time, 'sleep', lambda seconds: None)
    return client, calls, bodies


def test_redirect_bodies_are_not_buffered_and_final_body_is_bounded(monkeypatch):
    client, calls, bodies = pages(monkeypatch, {
        'https://publisher.example/start': (302, {'Location': '/final'}, b'x' * 8_000_000),
        'https://publisher.example/final': (200, {}, b'y' * 8_000_000)})
    with pytest.raises(network.FetchError, match='4 MB'):
        client.read('https://publisher.example/start')
    assert len(calls) == 2 and bodies[0].consumed == 0
    assert 4_000_000 < bodies[1].consumed <= 4_000_000 + 65536
    assert all(body.closed for body in bodies)


def test_redirect_to_disallowed_path_is_not_fetched(monkeypatch):
    client, calls, bodies = pages(monkeypatch, {
        'https://publisher.example/robots.txt': (200, {}, b'User-agent: *\nDisallow: /private'),
        'https://publisher.example/start': (302, {'Location': '/private'}, b'skipped')})
    with pytest.raises(network.FetchError, match='robots.txt disallows'):
        client.public_page('https://publisher.example/start')
    assert calls[-1].endswith('/start') and len(calls) == 2
    assert bodies[-1].closed and bodies[-1].consumed == 0


def test_redirect_checks_new_origin_robots_and_closes_first_response(monkeypatch):
    client, calls, bodies = pages(monkeypatch, {
        'http://publisher.example/robots.txt': (200, {}, b'User-agent: *\nAllow: /'),
        'http://publisher.example/start': (302, {'Location': 'https://publisher.example/final'}, b''),
        'https://publisher.example/robots.txt': (200, {}, b'User-agent: *\nDisallow: /final')})
    with pytest.raises(network.FetchError, match='robots.txt disallows'):
        client.public_page('http://publisher.example/start')
    assert len(calls) == 3 and len(client.robots) == 2 and bodies[1].closed


def test_cached_excessive_crawl_delay_stays_blocked(monkeypatch):
    client, calls, _ = pages(monkeypatch, {
        'https://publisher.example/robots.txt': (200, {}, b'User-agent: *\nCrawl-delay: 60')})
    for _ in range(2):
        with pytest.raises(network.FetchError, match='Crawl delay exceeds'):
            client.public_page('https://publisher.example/page')
    assert len(calls) == 1


@pytest.mark.parametrize('target', ['https://other.example/page', 'http://publisher.example/page',
    'https://user:pass@publisher.example/page', 'https://publisher.example:99999/page',
    'https://publisher.example:8443/page', 'file:///private', 'https://[fe80::1%25eth0]/'])
def test_unsafe_redirect_is_rejected_before_destination_robots(monkeypatch, target):
    client, calls, bodies = pages(monkeypatch, {
        'https://publisher.example/robots.txt': (200, {}, b''),
        'https://publisher.example/start': (302, {'Location': target}, b'')})
    with pytest.raises(network.FetchError):
        client.public_page('https://publisher.example/start')
    assert len(calls) == 2 and bodies[-1].closed


@pytest.mark.parametrize('header,expected', [('9' * 5000, network.MAX_RETRY_SECONDS),
    ('0' * 5000 + '5', 5), ('999999999999999', network.MAX_RETRY_SECONDS),
    ('Fri, 31 Dec 9999 23:59:59 GMT', network.MAX_RETRY_SECONDS),
    ('-1', None), ('NaN', None), ('Infinity', None), ('١٢', None), ('1.2', None), ('', None)])
def test_retry_headers_are_bounded_without_integer_or_date_overflow(header, expected):
    assert network.retry_seconds(header) == expected


@pytest.mark.parametrize('value,expected', [(True, None), (False, None), (float('inf'), None),
    (float('nan'), None), (-1, None), ('500', None), (10**5000, network.MAX_RETRY_SECONDS), (0.5, 1)],
    ids=['true', 'false', 'infinity', 'nan', 'negative', 'string', 'huge-integer', 'fraction'])
def test_adapter_retry_values_are_normalized(value, expected):
    assert network.RateLimited(value).retry_after == expected
