import pytest
from backend.public_origin import public_origin


@pytest.mark.parametrize('value', ['', 'https://communit.example', 'http://127.0.0.1:5173', 'http://[::1]:5173'])
def test_valid_browser_origins(value):
    assert public_origin(value) == value


def test_one_trailing_slash_is_normalized():
    assert public_origin('https://communit.example/') == 'https://communit.example'


@pytest.mark.parametrize('value', ['//communit.example', 'javascript:alert(1)',
    'https://user:password@communit.example', 'https://communit.example/path',
    'https://communit.example?x=y', 'https://communit.example#fragment',
    'https://communit.example?', 'https://communit.example#',
    'https://communit.example:bad', 'https://communit.example:0',
    'https://communit.example:65536', 'https://communit.example\n',
    'https://communit.example\\@other.example', 'https://'])
def test_invalid_configured_origin_is_rejected(value):
    with pytest.raises(ValueError, match='COMMUNIT_PUBLIC_ORIGIN'):
        public_origin(value)
