import logging
from threading import Thread

import pytest
import requests
from werkzeug.serving import make_server

from backend.app import PrivateQueryRequestHandler


@pytest.mark.parametrize('path,status', [('/api/account/google/callback', '303 See Other'),
                                        ('/unknown', '404 Not Found')])
def test_query_reaches_application_but_not_access_log(caplog, path, status):
    received = []

    def app(environ, start_response):
        received.append(environ['QUERY_STRING'])
        start_response(status, [('Content-Type', 'text/plain')])
        return [b'checked']

    with make_server('127.0.0.1', 0, app, request_handler=PrivateQueryRequestHandler) as server:
        thread = Thread(target=server.handle_request, daemon=True)
        with caplog.at_level(logging.INFO, logger='werkzeug'):
            thread.start()
            response = requests.get(f'http://127.0.0.1:{server.server_port}{path}',
                                    params={'code': 'private-code-marker', 'state': 'private-state-marker'},
                                    allow_redirects=False, timeout=5)
            thread.join(timeout=5)
        assert not thread.is_alive()
    assert response.status_code == int(status[:3])
    assert received == ['code=private-code-marker&state=private-state-marker']
    assert path in caplog.text and 'HTTP/1.1' in caplog.text and status[:3] in caplog.text
    assert 'private-code-marker' not in caplog.text
    assert 'private-state-marker' not in caplog.text
    assert '?code=' not in caplog.text


def test_fallback_request_line_redacts_query_and_restores_original():
    handler = object.__new__(PrivateQueryRequestHandler)
    handler.requestline = 'GET /invalid?code=private-code-marker'
    messages = []
    handler.log = lambda kind, template, *args: messages.append(template % args)
    handler.log_request(400)
    assert 'private-code-marker' not in ''.join(messages)
    assert handler.requestline == 'GET /invalid?code=private-code-marker'


def test_path_control_characters_still_escaped():
    handler = object.__new__(PrivateQueryRequestHandler)
    handler.path = '/%1b[31m?code=private-code-marker'
    handler.requestline = 'GET ' + handler.path + ' HTTP/1.1'
    handler.command = 'GET'
    handler.request_version = 'HTTP/1.1'
    messages = []
    handler.log = lambda kind, template, *args: messages.append(template % args)
    handler.log_request(200)
    assert '\x1b' not in ''.join(messages)
    assert 'private-code-marker' not in ''.join(messages)
    assert handler.path == '/%1b[31m?code=private-code-marker'
