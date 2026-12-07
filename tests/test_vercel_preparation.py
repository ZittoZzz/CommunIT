import json
import os
from pathlib import Path
import shutil
import subprocess

import pytest

ROOT = Path(__file__).resolve().parents[1]
NODE = str(ROOT / '.tools/node/bin/node') if (ROOT / '.tools/node/bin/node').exists() else shutil.which('node')


@pytest.mark.skipif(not NODE, reason='Node is required for the Vercel build guard.')
@pytest.mark.parametrize('changes,accepted', [
    ({}, True),
    ({'COMMUNIT_BACKEND_ORIGIN': ''}, False),
    ({'COMMUNIT_PUBLIC_ORIGIN': ''}, False),
    ({'COMMUNIT_BACKEND_ORIGIN': 'http://api.example.org'}, False),
    ({'COMMUNIT_BACKEND_ORIGIN': 'https://127.0.0.1'}, False),
    ({'COMMUNIT_BACKEND_ORIGIN': 'https://placeholder.invalid'}, False),
    ({'COMMUNIT_BACKEND_ORIGIN': 'https://user:private-password@api.example.org'}, False),
    ({'COMMUNIT_BACKEND_ORIGIN': 'https://api.example.org/api'}, False),
    ({'COMMUNIT_BACKEND_ORIGIN': 'https://api.example.org/'}, False),
    ({'COMMUNIT_BACKEND_ORIGIN': 'https://communit-beta.vercel.app'}, False),
])
def test_vercel_build_requires_two_distinct_https_origins(changes, accepted):
    env = {**os.environ, 'COMMUNIT_BACKEND_ORIGIN': 'https://api.example.org',
           'COMMUNIT_PUBLIC_ORIGIN': 'https://communit-beta.vercel.app', **changes}
    result = subprocess.run([NODE, str(ROOT / 'frontend/scripts/vercel-build.mjs'), '--check'],
                            env=env, capture_output=True, text=True, timeout=10)
    assert (result.returncode == 0) is accepted
    assert 'private-password' not in result.stdout + result.stderr


def test_api_and_event_queries_are_routed_before_static_resolution():
    routes = json.loads((ROOT / 'frontend/vercel.json').read_text())['routes']
    filesystem = next(i for i, route in enumerate(routes) if route.get('handle') == 'filesystem')
    api = next(i for i, route in enumerate(routes) if route.get('src') == '/api/(.*)')
    event = next(i for i, route in enumerate(routes) if route.get('has') == [{'type': 'query', 'key': 'event'}])
    assert api < filesystem and event < filesystem
    assert routes[api]['dest'] == '${COMMUNIT_BACKEND_ORIGIN}/api/$1'
    assert routes[event]['dest'] == '${COMMUNIT_BACKEND_ORIGIN}/'
    assert routes[api]['env'] == routes[event]['env'] == ['COMMUNIT_BACKEND_ORIGIN']
    assert routes[api]['headers']['Referrer-Policy'] == 'no-referrer'
    assert routes[api]['headers']['Cache-Control'] == 'no-store'
    assert not any('x-vercel-enable-rewrite-caching' in route.get('headers', {}) for route in routes)
