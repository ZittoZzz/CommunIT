"""Anonymous public category search observed in Luma's ordinary web UI.

This is a bounded discovery surface, not a documented completeness API.
Only URLs/titles are discovery hints; existing event-page verifiers supply facts.
"""
import json
from urllib.parse import urlencode

from .luma import event_url
from .network import FetchError, RateLimited

ENDPOINT = 'https://api.luma.com/discover/get-paginated-events'
PROVIDER = 'Luma public search'


def search_queries(source, client):
    if source.get('url') != ENDPOINT:
        raise FetchError('Luma public search requires the fixed public discovery endpoint')
    queries = source.get('queries')
    if not isinstance(queries, list) or not 1 <= len(queries) <= 12:
        raise FetchError('Luma public search requires one to twelve queries')
    for query in queries:
        if (not isinstance(query, dict) or not isinstance(query.get('query'), str)
                or not query['query'].strip() or len(query['query']) > 200
                or query.get('category') not in ('tech', 'ai')):
            raise FetchError('Luma public search requires short query text and a supported category')
    hits, audits, warnings = [], [], []
    stopped = None
    for query in queries:
        params = {'discover_category_api_id': 'cat-' + query['category'],
                  'pagination_limit': 20, 'query': query['query']}
        url = ENDPOINT + '?' + urlencode(params)
        audit = {'query': query['query'], 'query_group': query.get('query_group'),
                 'category': query['category'], 'provider': PROVIDER, 'mode': 'public_luma_search',
                 'url': url, 'status': 'error', 'attempts': [], 'results': []}
        audits.append(audit)
        if stopped:
            audit.update(status='skipped', message='Public search unavailable: ' + stopped)
            continue
        try:
            raw = client.public_page(url, allowed_hosts=['api.luma.com'])
            try:
                data = json.loads(raw)
            except (ValueError, TypeError, UnicodeError) as exc:
                raise FetchError('Luma public search response is not valid JSON') from exc
            if (not isinstance(data, dict) or not isinstance(data.get('entries'), list)
                    or type(data.get('has_more')) is not bool):
                raise FetchError('Luma public search response has an unreadable schema')
            results = []
            for entry in data['entries']:
                event = entry.get('event') if isinstance(entry, dict) else None
                target = event_url(event.get('url')) if isinstance(event, dict) else None
                if not target or not isinstance(event.get('name'), str):
                    raise FetchError('Luma public search contains an invalid event entry')
                results.append({'url': target, 'title': event['name'][:500]})
            # A full page remains a bounded slice even if has_more says false.
            incomplete = data['has_more'] or bool(data.get('next_cursor')) or len(results) >= 20
            audit.update(status='ok', results=results, incomplete=incomplete)
            audit['attempts'].append({'status': 'ok'})
            hits.extend((hit, query['query']) for hit in results)
            if incomplete:
                warnings.append(f"{query['query']}: Luma public search returned a bounded result slice; more events may exist")
        except RateLimited as exc:
            audit['attempts'].append({'status': 'rate_limited', 'retry_after': exc.retry_after})
            audit.update(status='rate_limited', message=str(exc))
            warnings.append(str(exc)); stopped = str(exc)
        except FetchError as exc:
            blocked = '403' in str(exc) or 'robots' in str(exc)
            status = 'blocked' if blocked else 'error'
            audit['attempts'].append({'status': status})
            audit.update(status=status, message=str(exc))
            warnings.append(str(exc))
            if blocked:
                stopped = str(exc)
    return hits, audits, warnings
