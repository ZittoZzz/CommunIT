"""Submission-only CAPTCHA, URL policy and trusted proxy configuration."""
from __future__ import annotations

import ipaddress
import os
import re
from datetime import datetime, timezone
from urllib.parse import urlsplit

import requests

DEFAULT_BLOCKED_DOMAINS = 'bit.ly,tinyurl.com,t.co,goo.gl,ow.ly,buff.ly,is.gd,v.gd,cutt.ly,rb.gy,shorturl.at,rebrand.ly'


def configure(app):
    for key, default in (
        ('RECAPTCHA_SITE_KEY', ''), ('RECAPTCHA_PROJECT_ID', ''), ('RECAPTCHA_API_KEY', ''),
        ('SUBMISSION_BLOCKED_DOMAINS', DEFAULT_BLOCKED_DOMAINS),
        ('SUBMISSION_TRUSTED_PROXIES', ''), ('SUBMISSION_WEBHOOK_URL', ''),
        ('SUBMISSION_NOTIFICATION_TRANSPORT', 'webhook'),
        ('SUBMISSION_SMTP_HOST', 'smtp.gmail.com'), ('SUBMISSION_SMTP_PORT', '465'),
        ('SUBMISSION_SMTP_USERNAME', ''), ('SUBMISSION_SMTP_PASSWORD', ''),
        ('SUBMISSION_SMTP_FROM', ''), ('SUBMISSION_SMTP_TO', ''),
    ):
        app.config.setdefault(key, os.environ.get('COMMUNIT_' + key, default))


def captcha_configured(config):
    return bool(config.get('RECAPTCHA_SITE_KEY') and config.get('RECAPTCHA_API_KEY')
                and re.fullmatch(r'[a-z][a-z0-9-]{4,61}[a-z0-9]|[0-9]{6,30}', config.get('RECAPTCHA_PROJECT_ID', '')))


def blocked_domains(config):
    return tuple(value.strip().lower().rstrip('.').encode('idna').decode('ascii')
                 for value in config['SUBMISSION_BLOCKED_DOMAINS'].split(',') if value.strip())


def client_address(request, config):
    """Trust a forwarded chain only behind explicitly configured proxy networks.

    Strip trusted hops from the right. Never select the attacker-controlled
    leftmost address blindly. The edge must append/replace X-Forwarded-For.
    """
    try:
        peer = ipaddress.ip_address(request.remote_addr or '')
    except ValueError:
        return 'unknown'
    networks = [ipaddress.ip_network(value.strip()) for value in
                config['SUBMISSION_TRUSTED_PROXIES'].split(',') if value.strip()]
    trusted = lambda address: any(address in network for network in networks)
    if not trusted(peer):
        return str(peer)
    chain = request.headers.get('X-Forwarded-For', '')
    if not chain or len(chain) > 1024:
        return str(peer)
    try:
        addresses = [ipaddress.ip_address(value.strip()) for value in chain.split(',')]
    except ValueError:
        return str(peer)
    for address in reversed(addresses):
        if not trusted(address):
            return str(address)
    return str(peer)


def verify_captcha(token, config):
    """Provider boundary: verified, unavailable (extra review), or invalid.

    Missing configuration and malformed responses fail closed. Only transport
    failures and provider 5xx fail open.
    Neither the token nor IP is logged or included in notifications.
    """
    if not captcha_configured(config):
        return 'invalid'
    try:
        response = requests.post(
            'https://recaptchaenterprise.googleapis.com/v1/projects/' + config['RECAPTCHA_PROJECT_ID'] + '/assessments',
            headers={'X-Goog-Api-Key': config['RECAPTCHA_API_KEY']},
            json={'event': {'token': token, 'siteKey': config['RECAPTCHA_SITE_KEY']}},
                                 timeout=(3, 5), allow_redirects=False)
        if 500 <= response.status_code < 600:
            return 'unavailable'
        if response.status_code != 200:
            return 'invalid'
        result = response.json()
    except ValueError:
        return 'invalid'
    except (requests.exceptions.InvalidHeader, requests.exceptions.InvalidURL, requests.exceptions.InvalidSchema):
        return 'invalid'
    except (requests.ConnectionError, requests.Timeout):
        return 'unavailable'
    except requests.RequestException:
        return 'invalid'
    if not isinstance(result, dict):
        return 'invalid'
    properties = result.get('tokenProperties')
    if not isinstance(properties, dict) or properties.get('valid') is not True:
        return 'invalid'
    # Explicitly rendered Enterprise checkbox widgets do not support actions.
    # The provider binds this token to the supplied site key; pin its hostname.
    if properties.get('hostname') != urlsplit(config['OWNER_ORIGIN']).hostname:
        return 'invalid'
    try:
        stamp = datetime.fromisoformat(properties['createTime'].replace('Z', '+00:00'))
        age = (datetime.now(timezone.utc) - stamp).total_seconds()
        if not 0 <= age <= 120:
            return 'invalid'
    except (KeyError, TypeError, ValueError, AttributeError):
        return 'invalid'
    return 'verified'
