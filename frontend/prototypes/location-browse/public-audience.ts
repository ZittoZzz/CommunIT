// Conservative discovery rule: organizer affiliation and intended audience are
// not evidence of exclusive access. Unknown access remains visible.
type AudienceEvent = {eligibility?: string | null; ticket_options?: {access: string}[]};
export function hasRestrictedAudience(event: AudienceEvent): boolean {
  const tickets = event.ticket_options || [];
  if (tickets.some(ticket => ticket.access === 'public')) return false;
  if (tickets.length && tickets.every(ticket => ticket.access === 'restricted')) return true;
  const text = (event.eligibility || '').replace(/[*_]/g, '').replace(/\s+/g, ' ');
  return text.split(/[.!?\n]+/).some(sentence => {
    // Negation and explicit public alternatives must not become exclusions.
    if (/\b(?:not|isn't|aren't|no longer)\b|\b(?:everyone|general public|non-members|non-students)\b/i.test(sentence)) return false;
    return /\b(?:students?|members?|alumni|employees?|staff|invitees?)\s+only\b|\bonly\s+(?:open\s+to\s+)?(?:[a-z&'-]+\s+){0,6}(?:students?|members?|alumni|employees?|staff|invitees?)\b|\b(?:restricted to|limited to|exclusively for|exclusive to)\s+(?:[a-z&'-]+\s+){0,6}(?:students?|members?|alumni|employees?|staff|invitees?)\b|\binvitation[- ]only\b/i.test(sentence);
  });
}
