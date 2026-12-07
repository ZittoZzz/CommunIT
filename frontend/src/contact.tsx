import './contact.css';
import {useState, type FormEvent} from 'react';

// This is a public inbox, compiled into the frontend. Never use a private address
// or a credential here. An explicit blank override hides the contact actions.
const configuredEmail = String(import.meta.env.VITE_CONTACT_EMAIL ?? 'communit.philippines@gmail.com').trim();
const contactEmail = /^[A-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[A-Z0-9-]+(?:\.[A-Z0-9-]+)+$/i.test(configuredEmail) ? configuredEmail : null;

function emailLink(subject: string, body?: string) {
  return `mailto:${encodeURIComponent(contactEmail!)}?subject=${encodeURIComponent(subject.replace(/[\r\n]+/g, ' '))}${body ? `&body=${encodeURIComponent(body)}` : ''}`;
}

export function ContactLink() {
  if (!contactEmail) return null;
  return <a className="contact-link" href={emailLink('CommunIT enquiry')}>Contact us<span className="sr-only"> by email</span></a>;
}

export function OpportunitySubmission({hidden}: {hidden: boolean}) {
  const [draft, setDraft] = useState('');
  if (!contactEmail || hidden) return null;
  const prepare = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    const title = String(fields.get('title') || '').trim();
    const body = ['Opportunity: ' + title, 'Official page: ' + fields.get('url'), 'Type: ' + fields.get('type'),
      'Cost: ' + fields.get('cost'), '', 'Dates, mode, location, eligibility and benefits:', String(fields.get('details') || ''),
      '', 'Please review this suggestion before publishing.'].join('\r\n');
    setDraft(emailLink('Opportunity suggestion: ' + title, body));
  };
  return <details className="opportunity-submission">
    <summary>Submit an opportunity</summary>
    <p>Know a free or subsidized IT program, meetup, competition or career event? Share the organizer’s public page and who can join. Suggestions are reviewed before publication.</p>
    <form onSubmit={prepare} onChange={() => setDraft('')}>
      <label>Opportunity name<input name="title" required maxLength={160}/></label>
      <label>Organizer’s public page<input name="url" type="url" required maxLength={1000} placeholder="https://" pattern="https?://.*"/></label>
      <label>Type<select name="type"><option>Meetup</option><option>Training</option><option>Competition</option><option>Certification perk</option><option>Job or internship fair</option><option>Conference</option><option>Unconfirmed</option></select></label>
      <label>Cost<select name="cost"><option>Unknown</option><option>Free</option><option>Subsidized</option><option>Paid</option></select></label>
      <label>Dates, attendance, eligibility and benefits<textarea name="details" required rows={4} maxLength={2000}/></label>
      <p>This prepares an email to CommunIT. Nothing is sent or saved here; you review and send it in your email app.</p>
      <button type="submit" className="button secondary">Prepare email</button>
      {draft && <p role="status"><a className="contact-link" href={draft} data-analytics-event="submission_open">Open email draft</a></p>}
    </form>
  </details>;
}

export function EventCorrection({eventName, eventUrl}: {eventName: string; eventUrl: string}) {
  if (!contactEmail) return null;
  const name = eventName.replace(/[\r\n]+/g, ' ');
  const body = [
    `Event: ${name}`,
    `CommunIT link: ${eventUrl}`,
    '',
    'What needs to change (details, venue, signup link, or removal):',
    '',
    '',
    'Updated organizer link or supporting details, if available:',
    '',
  ].join('\r\n');
  return <div className="event-correction">
    <a className="contact-link" href={emailLink(`Correction: ${name}`, body)}>Report a correction</a>
    <p>Changed details, a broken link or a removal request? Opens your email app with this event’s link.</p>
  </div>;
}
