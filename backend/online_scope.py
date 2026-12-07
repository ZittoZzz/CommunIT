"""Public online discovery is not a promise of worldwide admission."""
import re

PARTICIPATION_NOTE = 'Online attendance is stated, but geographic eligibility is not confirmed. Check the organizer’s entry requirements.'


def geographic_restriction(text):
    """Return explicit audience limits, excluding incidental speaker locations."""
    patterns = (
        r'\b(?:not|isn.t|is not)\s+(?:open|available|accessible)\s+(?:worldwide|globally|to everyone)',
        r'\b(?:worldwide|all countries|anywhere)\b[^.!?\n]{0,60}\b(?:except|excluding|restricted|limited)\b',
        r'\b(?:restricted|limited|only open|only available)\s+to\s+(?:\w+\s+){0,5}(?:residents?|citizens?|countries|territories)\b',
        r'\b(?:residents?|citizens?)\b[^.!?\n]{0,70}\bonly\b',
        r'\bonly\s+(?:\w+\s+){0,5}(?:residents?|citizens?|countries|territories)\b',
        r'\b(?:participants?|applicants?|entrants?|attendees?)\s+(?:must|have to|are required to)\s+(?:reside|live|be based|be residents?|be citizens?)\b',
        r'\b(?:Philippines|Filipinos?)\b[^.!?\n]{0,50}\b(?:excluded|ineligible|not eligible|not permitted)\b',
        r'\b(?:not open to|excludes?)\b[^.!?\n]{0,50}\b(?:Philippines|Filipinos?)\b',
        r'\b(?:for|open to)\s+[^.!?\n]{0,50}\bstudents?\b[^.!?\n]{0,30}\b(?:studying|residing|living|based)\s+in\b',
        r'\b(?:open|available|offered|accessible)\s+(?:only\s+(?:in|from)|(?:in|from)\s+[^.!?\n]{1,50}\s+only)\b',
    )
    for sentence in re.split(r'(?<=[.!?])\s+|\n', text or ''):
        for pattern in patterns:
            for match in re.finditer(pattern, sentence, re.I):
                if re.search(r'\b(?:not|never)\s+$', sentence[:match.start()], re.I):
                    continue
                return sentence.strip()
    return None
