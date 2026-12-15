import {createContext, useContext, type MouseEvent} from 'react';
import {mainNavigation} from './navigation';
import './contact.css';

export const ContactNavigationContext = createContext<((event: MouseEvent<HTMLAnchorElement>) => void) | undefined>(undefined);

export function ContactLink() {
  const open = useContext(ContactNavigationContext);
  return <a className="contact-link" href={mainNavigation.contact} onClick={open}>Contact us</a>;
}

export function EventCorrection({eventId}: {eventId: string}) {
  const open = useContext(ContactNavigationContext);
  const href = `/?${new URLSearchParams({view: 'contact', correction: eventId})}`;
  return <div className="event-correction">
    <a className="contact-link" href={href} onClick={open}>Report a correction</a>
    <p>Changed details, a broken link or a removal request? Send a message with this event attached.</p>
  </div>;
}
