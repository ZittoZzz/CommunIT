"""Bounded, identified public reads. Never solve access challenges or scrape Facebook."""
import json
import math
import time
from datetime import datetime, timezone
from email.utils import parsedate_to_datetime
from urllib.parse import urljoin, urlsplit
from urllib.robotparser import RobotFileParser
import requests
from .public_transport import PublicAddressError, PublicSession, public_addresses

USER_AGENT = 'CTFFinderPH/1.0 (Philippine CTF announcement index; daily collection)'
MAX_RETRY_SECONDS = 7 * 24 * 60 * 60
MAX_RESPONSE_BYTES = 4_000_000


class FetchError(Exception):
    pass


class RateLimited(FetchError):
    """An unsuccessful request; the caller decides whether to retry later."""
    def __init__(self, retry_after=None):
        self.retry_after = bounded_retry(retry_after)
        super().__init__('HTTP 429' + (f'; retry after {self.retry_after} seconds' if self.retry_after is not None else ''))


def bounded_retry(value):
    """Normalize provider/adapter delays before arithmetic or persistence."""
    if isinstance(value, bool) or not isinstance(value, (int, float)):
        return None
    if value < 0 or (isinstance(value, float) and not math.isfinite(value)):
        return None
    return min(MAX_RETRY_SECONDS, math.ceil(value))


def retry_seconds(value):
    """Accept seconds or an HTTP date, with a maximum seven-day cooldown."""
    if not isinstance(value, str) or not value.strip():
        return None
    value = value.strip()
    if value.isascii() and value.isdecimal():
        # Avoid Python's huge-integer parsing limit and unreasonable deadlines.
        digits = value.lstrip('0') or '0'
        return MAX_RETRY_SECONDS if len(digits) > 6 else bounded_retry(int(digits))
    try:
        date = parsedate_to_datetime(value)
        if date.tzinfo:
            return bounded_retry(max(0, (date - datetime.now(timezone.utc)).total_seconds()))
    except (TypeError, ValueError, OverflowError):
        pass
    return None


class Client:
    def __init__(self):
        self.session = PublicSession()
        self.session.trust_env = False
        self.session.headers.update({'User-Agent': USER_AGENT})
        self.robots = {}
        self.last_request = {}
        self.delays = {}
        self.rate_limits = {}

    def discovered_page(self, url, allowed_hosts=None):
        """Public search/directory targets cannot address private services."""
        parsed = self._validate_url(url, allowed_hosts)
        if parsed.hostname in ('rootcon.org', 'www.rootcon.org'):
            raise FetchError('Publisher policy excludes automated page reads')
        try:
            public_addresses(parsed.hostname, parsed.port or (443 if parsed.scheme == 'https' else 80))
        except PublicAddressError as exc:
            raise FetchError(str(exc)) from None
        return self.public_page(url, allowed_hosts=allowed_hosts)

    def _check_cooldown(self, host):
        remaining = self.rate_limits.get(host, 0) - time.monotonic()
        if remaining > 0:
            raise RateLimited(math.ceil(remaining))

    def _check_rate_limit(self, response, host):
        if response.status_code == 429:
            delay = retry_seconds(response.headers.get('Retry-After'))
            if delay is not None:
                self.rate_limits[host] = time.monotonic() + delay
            response.close()
            raise RateLimited(delay)

    def post_json(self, url, payload, *, headers=None):
        """Bounded anonymous API POST; never inherit credentials or follow redirects."""
        parsed = self._validate_url(url)
        host = parsed.hostname
        if host in ('facebook.com', 'www.facebook.com', 'm.facebook.com', 'mbasic.facebook.com'):
            raise FetchError('Direct Facebook requests are disabled')
        supplied = headers or {}
        if any(key.lower() in ('authorization', 'proxy-authorization', 'cookie') for key in supplied):
            raise FetchError('Anonymous API requests cannot include credentials')
        wait = self.delays.get(host, 0.3) - (time.monotonic() - self.last_request.get(host, 0))
        if wait > 0:
            time.sleep(min(wait, 30))
        self.last_request[host] = time.monotonic()
        try:
            # A separate session avoids existing auth/cookies; trust_env=False
            # also prevents requests from reading .netrc or proxy credentials.
            with PublicSession() as session:
                session.trust_env = False
                session.headers.update({'User-Agent': USER_AGENT, 'Accept': 'application/json'})
                with session.post(url, json=payload, headers=supplied, timeout=(5, 15),
                                  allow_redirects=False, stream=True) as response:
                    if response.status_code == 429:
                        raise RateLimited(retry_seconds(response.headers.get('Retry-After')))
                    if 300 <= response.status_code < 400:
                        raise FetchError('API redirects are disabled')
                    if response.status_code >= 400:
                        raise FetchError(f'HTTP {response.status_code}')
                    data = self._body(response)
            try:
                parsed = json.loads(data)
            except (ValueError, UnicodeDecodeError):
                raise FetchError('API response is not valid JSON') from None
            if not isinstance(parsed, dict):
                raise FetchError('API response is not a JSON object')
            return parsed
        except PublicAddressError as exc:
            raise FetchError(str(exc)) from None
        except requests.RequestException as exc:
            raise FetchError(type(exc).__name__) from None

    @staticmethod
    def _validate_url(url, allowed_hosts=None):
        try:
            parsed = urlsplit(url)
            valid = (parsed.scheme in ('http', 'https') and parsed.hostname
                     and parsed.username is None and parsed.password is None
                     and '%' not in parsed.hostname
                     and parsed.port in (None, 80, 443))
        except (TypeError, ValueError):
            valid = False
        if not valid:
            raise FetchError('Unsupported public URL')
        if parsed.hostname in ('facebook.com', 'www.facebook.com', 'm.facebook.com', 'mbasic.facebook.com'):
            raise FetchError('Direct Facebook requests are disabled')
        if allowed_hosts is not None and parsed.hostname not in allowed_hosts:
            raise FetchError('URL is outside the configured organizer hosts')
        return parsed

    @staticmethod
    def _body(response):
        data = bytearray()
        for block in response.iter_content(65536):
            data.extend(block)
            if len(data) > MAX_RESPONSE_BYTES:
                raise FetchError('Response exceeds 4 MB limit')
        return bytes(data)

    def _wait(self, host):
        self._check_cooldown(host)
        wait = self.delays.get(host, 0.3) - (time.monotonic() - self.last_request.get(host, 0))
        if wait > 0:
            time.sleep(min(wait, 30))
        self.last_request[host] = time.monotonic()

    def read(self, url, *, params=None, headers=None, allowed_hosts=None,
             _redirect=False, _respect_robots=False):
        parsed = self._validate_url(url, allowed_hosts)
        host = parsed.hostname
        self._wait(host)
        target = None
        try:
            self.session.cookies.clear()
            with self.session.get(url, params=params, headers=headers, timeout=(5, 15),
                                  allow_redirects=False, stream=True) as response:
                self._check_rate_limit(response, host)
                if 300 <= response.status_code < 400:
                    if _redirect:
                        raise FetchError(f'HTTP {response.status_code} after redirect')
                    target = urljoin(url, response.headers.get('Location', ''))
                    target_url = self._validate_url(target, allowed_hosts or [host])
                    if target == url or (parsed.scheme == 'https' and target_url.scheme != 'https'):
                        raise FetchError('Unsupported public redirect')
                elif response.status_code >= 400 or (_redirect and response.status_code != 200):
                    suffix = ' after redirect' if _redirect else ''
                    raise FetchError(f'HTTP {response.status_code}{suffix}')
                else:
                    return self._body(response)
            # Close the original response before robots checks or another read.
            if _respect_robots:
                self._check_robots(target, allowed_hosts or [host])
            return self.read_redirect(target, headers=headers, allowed_hosts=allowed_hosts or [host])
        except PublicAddressError as exc:
            raise FetchError(str(exc)) from None
        except requests.RequestException as exc:
            raise FetchError(type(exc).__name__) from None

    def read_redirect(self, url, **kwargs):
        return self.read(url, _redirect=True, **kwargs)

    def _check_robots(self, url, allowed_hosts=None):
        parsed = self._validate_url(url, allowed_hosts)
        host = parsed.hostname
        origin = (parsed.scheme, host, parsed.port or (443 if parsed.scheme == 'https' else 80))
        if origin not in self.robots:
            root = f'{parsed.scheme}://{parsed.netloc}/robots.txt'
            try:
                raw = self.read(root, allowed_hosts=allowed_hosts).decode('utf-8', errors='replace')
            except RateLimited:
                raise
            except FetchError as exc:
                if str(exc) not in ('HTTP 404', 'HTTP 410'):
                    raise FetchError(f'Cannot verify robots.txt: {exc}') from None
                raw = ''
            robot = RobotFileParser()
            robot.parse(raw.splitlines())
            self.robots[origin] = robot
        robot = self.robots[origin]
        delay = robot.crawl_delay(USER_AGENT) or robot.crawl_delay('*') or 0.3
        # Recheck cached refusals; a failed first page must not unlock the host.
        if delay > 30:
            raise FetchError('Crawl delay exceeds job budget; source needs a slower adapter')
        self.delays[host] = delay
        if not robot.can_fetch(USER_AGENT, url):
            raise FetchError('robots.txt disallows automated access')

    def public_page(self, url, allowed_hosts=None):
        self._check_robots(url, allowed_hosts)
        return self.read(url, allowed_hosts=allowed_hosts, _respect_robots=True)
