"""Conservative event-level payment and booking statements, with citations.

Extras, previews and deposits are not the admission price. Missing years are
resolved only within the event's own confirmed year and a short booking window.
"""
import re
from datetime import date

from .domain import manila_day, parse_moment

NUMBER = r'(?:\d{1,3}(?:,\d{3})+|\d+)(?:\.\d{1,2})?'
MONEY = rf'(?:(?:PHP|₱|USD|US\$|\$)\s*{NUMBER}|{NUMBER}\s*(?:PHP\b|USD\b|pesos?\b))'
FEE = r'(?:(?:participation|admission|entrance|attendance|registration|workshop|ticket) (?:fee|price|cost)|regular price|early bird price|black friday price)'


def _payment_clauses(text):
    # A nearby optional gift or negated donation must not hide a mandatory
    # admission fee in a different sentence. Decimal points stay intact.
    for clause in re.split(r'(?<=[.!?;])\s+|\n', text):
        clause = clause.strip()
        if re.search(r'\b(?:preview|demo|last year)\b', clause, re.I):
            continue
        matches = list(re.finditer(r'\b' + FEE + r'\s*(?::|is|of|[-–—])?\s*(' + MONEY + r')', clause, re.I))
        for match in matches:
            before, after = clause[:match.start()], clause[match.end():]
            if (re.search(r'\b(?:no|optional|waived|without)\s*$', before, re.I)
                    or re.match(r'\s*(?:is )?(?:waived|optional|not required)\b', after, re.I)):
                continue
            amount = re.search(NUMBER, match[1])
            if amount and float(amount[0].replace(',', '')) > 0:
                yield clause, match[1]
        if not matches and not re.search(r'\b(?:not required|no payment|optional|donation)\b', clause, re.I) and re.search(r'\b(?:seat|registration|booking)\s+is\s+(?:only\s+)?confirmed\s+(?:once|after)\s+payment', clause, re.I):
            yield clause, None


def payment_statement(text):
    return next((quote for quote, _ in _payment_clauses(text)), None)


def payment_price(text):
    """Only one unconditional, explicit admission amount; no tier guesses."""
    terms = list(_payment_clauses(text))
    if len(terms) != 1 or not terms[0][1]:
        return {'kind': 'paid'}
    quote, money = terms[0]
    if (len(re.findall(MONEY, quote, re.I)) != 1
            or re.search(r'\b(?:early bird|black friday|regular|from|starting|discount|students?|members?|professionals?|per|for|plus|VAT|tax|service charge)\b|[+/@]|\d\s*[-–—]\s*\d', quote, re.I)
            or re.search(r'\b(?:deposit|balance)\b', text, re.I)
            or re.search(r'\b(?:students?|members?|professionals?)\b[^\n.!?]*\bfree\b', text, re.I)):
        return {'kind': 'paid'}
    currency = 'PHP' if re.search(r'PHP|₱|pesos?', money, re.I) else 'USD' if re.search(r'USD|US\$', money, re.I) else None
    if not currency:
        return {'kind': 'paid'}
    return {'kind': 'paid', 'amount': float(re.search(NUMBER, money)[0].replace(',', '')), 'currency': currency}


def free_flag_safe(text):
    """A platform's free RSVP cannot settle contradictory admission prose."""
    return not re.search(r'\bnot (?:a |an )?free\b|\b' + FEE + r'\b|'
                         r'\bpayment (?:is )?required\b|\bpay\b[^\n.]*\b(?:seat|registration|ticket)\b', text, re.I)


def booking_deadline(text, start):
    """Only an unambiguous booking instruction; never a balance-payment date."""
    event_day = manila_day(start)
    if not event_day:
        return None, None
    event_day = date.fromisoformat(event_day) if isinstance(event_day, str) else event_day
    found = []
    for line in re.split(r'(?<=[.!?;])\s+|\n', text):
        if re.search(r'\b(?:preview|demo|last year|previous|previously|cancelled|canceled|not|extended|moved)\b', line, re.I):
            continue
        for m in re.finditer(r'\bBook by\s+([A-Za-z]+\s+\d{1,2}(?:,?\s+20\d{2})?)(?=[.!;\n]|$)', line, re.I):
            raw = m[1]
            explicit = bool(re.search(r'20\d{2}', raw))
            parsed = parse_moment(raw if explicit else f'{raw}, {event_day.year}')
            if parsed.get('precision') != 'date':
                continue
            day = date.fromisoformat(parsed['value'])
            if not 0 <= (event_day - day).days <= 90:
                continue
            quote = m[0] + ('' if explicit else f'; year from this event start: {event_day.isoformat()}')
            found.append((parsed, quote))
    if found and len({p['value'] for p, _ in found}) == 1:
        return found[0]
    return None, None
