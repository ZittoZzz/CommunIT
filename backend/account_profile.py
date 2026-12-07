"""Public contribution labels, always separate from verified Google identity.

Moderation is a bounded local English/Filipino denylist, not a claim to detect
every language or evasion. Match words and separator-obfuscated whole labels,
not arbitrary substrings of people's names (e.g. Dickinson or Scunthorpe).
"""
import re
import secrets
import unicodedata

ADJECTIVES = ('Bright', 'Calm', 'Clever', 'Curious', 'Gentle', 'Happy', 'Kind',
              'Lively', 'Merry', 'Nimble', 'Quiet', 'Sunny', 'Swift', 'Warm')
NOUNS = ('Badger', 'Birch', 'Cedar', 'Finch', 'Fox', 'Heron', 'Koala', 'Maple',
         'Otter', 'Panda', 'Robin', 'Sparrow', 'Turtle', 'Willow')
_BLOCKED = frozenset('''fuck fucking fucker fuckyou fuckoff motherfucker shit shitty shithead
bullshit bitch bastard ass asshat asshole arsehole cunt dick dickhead cock pussy porn porno
pornhub sex nigger nigga faggot retard retarded nazi puta putangina putanginamo
tangina tanginamo punyeta gago gaga bobo tanga ulol tarantado pakyu kantot
kupal burat titi pekpek puke putaena'''.split())
_RESERVED = frozenset(('admin', 'administrator', 'moderator', 'support', 'staff',
                       'communit', 'communitofficial', 'officialcommunit',
                       'communitsupport', 'communitadmin', 'communitstaff',
                       'communitmoderator', 'communitteam', 'teamcommunit'))
_LEET = str.maketrans({'0': 'o', '1': 'i', '3': 'e', '4': 'a', '5': 's', '7': 't', '8': 'b'})
# A small explicit set of common visual substitutions; never transliterate the
# stored display label or exclude non-Latin scripts from otherwise valid names.
_LOOKALIKE = str.maketrans({'а': 'a', 'е': 'e', 'і': 'i', 'о': 'o', 'с': 'c',
                            'р': 'p', 'у': 'y', 'х': 'x', 'ѕ': 's', 'ο': 'o'})
_LINK = re.compile(r'(?:www\.|[a-z0-9-]+\.(?:com|org|net|io|ph|co|app|dev|edu|gov|xyz|me)(?:\b|_))', re.I)


def _inappropriate(value):
    folded = ''.join(char for char in unicodedata.normalize('NFKD', value.casefold())
                     if not unicodedata.combining(char)).translate(_LOOKALIKE)
    tokens = re.findall(r'[^\W_]+', folded)
    # Names have at most 30 code points. Bounded contiguous joins also catch
    # "f.u.c.k you" without matching those letters inside an innocent word.
    candidates = [''.join(tokens[start:end]) for start in range(len(tokens))
                  for end in range(start + 1, len(tokens) + 1)]
    for token in candidates:
        for variant in (token.translate(_LEET), token.strip('0123456789').translate(_LEET)):
            if variant in _BLOCKED or variant in _RESERVED:
                return True
            # Catch stretched profanity, including fuuuck; keep the vocabulary
            # comparison equally folded so repeated letters in the word match.
            squeezed = re.sub(r'(.)\1+', r'\1', variant)
            if squeezed in _SQUEEZED_BLOCKED:
                return True
    return False


_SQUEEZED_BLOCKED = frozenset(re.sub(r'(.)\1+', r'\1', word) for word in _BLOCKED)


def random_username():
    """A neutral label, not an identity-derived name or a unique handle."""
    return username(f'{secrets.choice(ADJECTIVES)}{secrets.choice(NOUNS)}{secrets.randbelow(10000):04d}')


def username(value):
    if not isinstance(value, str) or len(value) > 120:
        raise ValueError('Use a username of 3–30 characters, or leave it blank.')
    # Reject invisible/control characters before normalization or trimming.
    if any(unicodedata.category(char).startswith('C') or (char.isspace() and char != ' ') for char in value):
        raise ValueError('Use letters, numbers, spaces, periods, underscores or hyphens.')
    value = re.sub(' +', ' ', unicodedata.normalize('NFKC', value).strip())
    if not value:
        return ''
    if not 3 <= len(value) <= 30:
        raise ValueError('Use a username of 3–30 characters, or leave it blank.')
    if (not any(char.isalnum() for char in value)
            or any(not (unicodedata.category(char)[0] in 'LNM' or char in ' ._-') for char in value)):
        raise ValueError('Use letters, numbers, spaces, periods, underscores or hyphens.')
    if _LINK.search(value):
        raise ValueError('Choose a nickname without a website or contact address.')
    if _inappropriate(value):
        raise ValueError('Choose another nickname without profanity, slurs or staff impersonation.')
    return value
