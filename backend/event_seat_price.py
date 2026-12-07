"""Visible admission prices in a standalone event's own labelled fact list.

Do not treat optional tools, sponsor amounts, promotions or a sales cutoff as
the event's current checkout price or registration deadline.
"""
import re
from .domain import canonical_url, norm


def labelled_seat_price(soup, url, title):
    canonical = soup.select_one('link[rel="canonical"]')
    if not canonical or canonical_url(canonical.get('href', '')) != url:
        return None
    headings = soup.select('h1')
    if len(headings) != 1 or norm(headings[0].get_text(' ', strip=True)) != norm(title):
        return None
    # The title and fact list must share the event hero/section, not the whole
    # site or a recommendation card elsewhere on the page.
    section = headings[0].find_parent(['section', 'article', 'header'])
    if not section:
        return None
    offers = []
    for dl in section.select('dl'):
        labels = {dt.get_text(' ', strip=True).casefold() for dt in dl.select('dt')}
        if not (labels & {'when', 'date'} and labels & {'where', 'venue'}):
            continue
        for dt in dl.select('dt'):
            if dt.get_text(' ', strip=True).casefold() not in {'your seat', 'ticket price', 'admission fee', 'registration fee', 'course fee'}:
                continue
            parts = []
            for dd in dt.find_next_siblings():
                if dd.name != 'dd':
                    break
                parts.append(dd.get_text(' ', strip=True))
            text = '\n'.join(parts)
            if re.search(r'\b(?:optional|donation|suggested|software|subscription|membership|refundable deposit)\b', text, re.I):
                continue
            amounts = re.findall(r'(?:₱|PHP)\s*([\d,]+(?:\.\d{1,2})?)', text, re.I)
            if amounts and all(float(a.replace(',', '')) > 0 for a in amounts):
                offers.append(dt.get_text(' ', strip=True) + ': ' + text)
    if len(offers) != 1:
        return None
    return {'kind': 'paid'}, offers[0]
