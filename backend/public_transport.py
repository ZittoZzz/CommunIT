"""Requests transport that connects only to the public DNS answers it checked.

Keep the original hostname in urllib3 for Host, TLS SNI and certificate checks.
Only socket creation is specialized; no URL rewriting or global DNS patching.
"""
import ipaddress
import socket
import sys

import requests
from urllib3.connection import HTTPConnection, HTTPSConnection
from urllib3.connectionpool import HTTPConnectionPool, HTTPSConnectionPool
from urllib3.exceptions import ConnectTimeoutError, NewConnectionError
from urllib3.util import Timeout


class PublicAddressError(Exception):
    """Terminal policy failure, outside urllib3's retryable socket errors.

    Safe fixed diagnostics never include a URL or resolver exception.
    """


def public_addresses(host, port):
    try:
        addresses = socket.getaddrinfo(host, port, socket.AF_UNSPEC, socket.SOCK_STREAM)
    except (OSError, UnicodeError):
        raise PublicAddressError('Public target DNS lookup failed') from None
    if not addresses:
        raise PublicAddressError('Public target DNS lookup failed')
    for family, _, _, _, address in addresses:
        try:
            ip = ipaddress.ip_address(address[0])
            public = ip.is_global and not ip.is_multicast and not ip.is_reserved
            if isinstance(ip, ipaddress.IPv6Address):
                # Transition addresses can encode a different IPv4 destination.
                public = public and not (ip.ipv4_mapped or ip.sixtofour or ip.teredo or ip.scope_id)
                public = public and ip not in ipaddress.ip_network('64:ff9b::/96')
                public = public and ip not in ipaddress.ip_network('64:ff9b:1::/48')
        except ValueError:
            public = False
        if family not in (socket.AF_INET, socket.AF_INET6) or not public:
            raise PublicAddressError('Discovered URL must resolve only to public addresses')
    return addresses


class _PublicConnection:
    def _new_conn(self):
        # Validate the complete answer before creating any socket. Connect to
        # these numeric sockaddr values, never resolve the hostname a second time.
        addresses = public_addresses(self._dns_host, self.port)
        error = None
        for family, kind, protocol, _, address in addresses:
            sock = None
            try:
                sock = socket.socket(family, kind, protocol)
                for option in self.socket_options or ():
                    sock.setsockopt(*option)
                if self.timeout is not Timeout.DEFAULT_TIMEOUT:
                    sock.settimeout(self.timeout)
                if self.source_address:
                    sock.bind(self.source_address)
                sock.connect(address)
                sys.audit('http.client.connect', self, self.host, self.port)
                return sock
            except OSError as exc:
                error = exc
                if sock is not None:
                    sock.close()
        if isinstance(error, socket.timeout):
            raise ConnectTimeoutError(self, 'Public connection timed out') from None
        raise NewConnectionError(self, 'Public connection failed') from None


class PublicHTTPConnection(_PublicConnection, HTTPConnection):
    pass


class PublicHTTPSConnection(_PublicConnection, HTTPSConnection):
    pass


class _HTTPPool(HTTPConnectionPool):
    ConnectionCls = PublicHTTPConnection


class _HTTPSPool(HTTPSConnectionPool):
    ConnectionCls = PublicHTTPSConnection


class PublicAdapter(requests.adapters.HTTPAdapter):
    def init_poolmanager(self, *args, **kwargs):
        super().init_poolmanager(*args, **kwargs)
        # The default mapping is shared by urllib3: replace it, never mutate it.
        self.poolmanager.pool_classes_by_scheme = {'http': _HTTPPool, 'https': _HTTPSPool}

    def proxy_manager_for(self, *args, **kwargs):
        raise PublicAddressError('Public collector proxies are disabled')


class PublicSession(requests.Session):
    def __init__(self):
        super().__init__()
        self.trust_env = False
        self.mount('http://', PublicAdapter())
        self.mount('https://', PublicAdapter())

    def resolve_redirects(self, *args, **kwargs):
        # Requests otherwise consumes a 3xx body just to prepare Response.next,
        # even with allow_redirects=False. The collector handles every hop itself.
        return iter(())
