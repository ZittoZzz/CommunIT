"""Bounded geographic search plans; dates come from the current Manila window."""
from collections import deque
from datetime import timedelta
from string import Formatter

from .domain import MANILA


def _templates(values, *, regional=False):
    if not isinstance(values, list) or not values:
        raise ValueError('Search templates must be a nonempty list')
    result = []
    for value in values:
        value = {'query': value} if isinstance(value, str) else value
        if not isinstance(value, dict) or not isinstance(value.get('query'), str) or not value['query'].strip():
            raise ValueError('Search templates require nonempty query text')
        domains = value.get('include_domains', [])
        if not isinstance(domains, list) or any(not isinstance(d, str) or not d.strip() for d in domains):
            raise ValueError('Search templates require an optional include_domains list')
        fields = set()
        for _, field, spec, conversion in Formatter().parse(value['query']):
            if field is not None:
                if spec or conversion or field not in ({'months', 'location'} if regional else {'months'}):
                    raise ValueError('Unsupported search template placeholder')
                fields.add(field)
        if regional and 'location' not in fields:
            raise ValueError('Regional templates must contain {location}')
        result.append(dict(value))
    return result


def validate_query_groups(source):
    groups = source.get('query_groups')
    if groups is None:
        return
    if source.get('queries') or source.get('query_templates'):
        raise ValueError('query_groups cannot be combined with queries or query_templates')
    if not isinstance(groups, list) or not 1 <= len(groups) <= 6:
        raise ValueError('Search requires between one and six query groups')
    ids, total = set(), 0
    for group in groups:
        if not isinstance(group, dict) or not isinstance(group.get('id'), str) or not group['id'].strip():
            raise ValueError('Each query group requires an id')
        if group['id'] in ids:
            raise ValueError('Query group ids must be unique')
        ids.add(group['id'])
        count = group.get('queries_per_run', 2)
        if type(count) is not int or not 1 <= count <= 6:
            raise ValueError('queries_per_run must be an integer from one to six')
        total += count
        locations = group.get('locations')
        if locations is not None and (not isinstance(locations, list) or not 1 <= len(locations) <= 30
                or any(not isinstance(p, str) or not p.strip() for p in locations)
                or len(set(locations)) != len(locations)):
            raise ValueError('Query locations must be a nonempty, unique list of at most 30 names')
        templates = _templates(group.get('templates'), regional=locations is not None)
        if len(templates) > 12:
            raise ValueError('A query group supports at most twelve templates')
    if total > 12:
        raise ValueError('Search plan exceeds twelve queries per run')


def build_queries(source, now):
    """Interleave regions, nationwide and online searches without multiplying quota.

    Group pools rotate by the Manila calendar day. Date-free templates still
    go through the same event-page verification and listing-window checks.
    """
    start = now.astimezone(MANILA).date()
    days = source.get('window_days', 45)
    if type(days) is not int or not 1 <= days <= 366:
        raise ValueError('Search window_days must be between one and 366')
    months = ' '.join(dict.fromkeys((start + timedelta(days=i)).strftime('%B %Y') for i in range(days + 1)))
    ordinal = start.toordinal()
    if source.get('query_groups') is not None:
        validate_query_groups(source)
        queues = []
        for group in source['query_groups']:
            pool = [{**template, 'query': template['query'].format(months=months, location=place),
                     'query_group': group['id']}
                    for place in group.get('locations', [''])
                    for template in _templates(group['templates'], regional='locations' in group)]
            count = min(group.get('queries_per_run', 2), len(pool))
            offset = (ordinal * count) % len(pool)
            queues.append(deque((pool[offset:] + pool[:offset])[:count]))
        # Also rotate which scope gets the first request when quota is short.
        offset = ordinal % len(queues)
        queues = queues[offset:] + queues[:offset]
        result = []
        while any(queues):
            for queue in queues:
                if queue:
                    result.append(queue.popleft())
        return result
    queries = source.get('queries')
    if source.get('query_templates'):
        queries = [{**t, 'query': t['query'].format(months=months)}
                   for t in _templates(source['query_templates'])]
    if source.get('rotate_queries') and queries:
        offset = ordinal % len(queries)
        queries = queries[offset:] + queries[:offset]
    return queries
