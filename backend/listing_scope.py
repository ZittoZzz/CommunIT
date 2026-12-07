"""Profile-local visibility; never change saved geography or erase history."""


def in_listing_scope(event, scope='all'):
    # Legacy CTF records may omit geography; their existing PH admission gates
    # remain authoritative. Do not invent geography from a publisher or URL.
    return scope != 'philippines' or event.get('geography') != 'international_online'
