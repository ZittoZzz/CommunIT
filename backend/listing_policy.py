"""Profile-local exclusions based on saved event facts, without erasing history."""
import re


def paid_training(event):
    from .opportunity_taxonomy import normalize
    taxonomy = normalize(event)
    if taxonomy['subsidized']:
        return False
    title = str(event.get('name') or '')
    description = str(event.get('description') or '')
    training = bool(taxonomy['type'] == 'training' or re.search(r'\b(training|courses?|boot\s?camps?|workshops?|masterclasses?|upskilling)\b', title, re.I)
                    or re.search(r'\b(course description|course fee|training program|learning objectives|'
                                 r'what you (?:will|[’\x27]ll) learn|after the workshop|one-day seminar)\b', description, re.I))
    price = event.get('price') or {}
    # An explicit course fee overrides a conflicting platform "free" label
    # for exclusion only; this does not rewrite or invent a public price.
    fee = re.search(r'(?im)^\s*(?:[^\w\s]*\s*)?(?:course|training|workshop|tuition) fee\s*:\s*'
                    r'(?:₱|PHP\s*|USD\s*|US\$\s*|\$)\s*([\d,]+(?:\.\d+)?)', description)
    explicit_fee = bool(fee and float(fee[1].replace(',', '')) > 0)
    paid = isinstance(price, dict) and (price.get('kind') == 'paid' or
           isinstance(price.get('amount'), (int, float)) and not isinstance(price.get('amount'), bool) and price['amount'] > 0)
    return training and (paid or explicit_fee)
