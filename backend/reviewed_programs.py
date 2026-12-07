"""Validation for explicitly reviewed submissions, never runtime discovery seeds."""
IGNITE_TERMS = 'https://techcommunity.microsoft.com/blog/skills-hub-blog/heard-it-at-ignite-let%E2%80%99s-get-into-it-/4494135'
IGNITE_HOME = 'https://ignite.microsoft.com/en-US/home'


def valid_ignite(offer):
    fields = ('id', 'title', 'benefit', 'eligibility', 'cost_note', 'deadline_label', 'availability_note')
    evidence = offer.get('evidence') or {}
    return (offer.get('url') == IGNITE_TERMS and offer.get('kind') == 'learning_program'
            and offer.get('access') == 'remote' and offer.get('status') == 'limited_access'
            and offer.get('benefit_kind') == 'free_training' and offer.get('deadline') is None
            and offer.get('review_before') == '2026-12-19'
            and all(isinstance(offer.get(k), str) and offer[k].strip() for k in fields)
            and all(isinstance(evidence.get(k), dict) and evidence[k].get('url') == url
                    and isinstance(evidence[k].get('quote'), str) and evidence[k]['quote'].strip()
                    for k, url in [('benefit', IGNITE_TERMS), ('eligibility', IGNITE_TERMS),
                                   ('status', IGNITE_TERMS), ('event_schedule', IGNITE_HOME)]))
