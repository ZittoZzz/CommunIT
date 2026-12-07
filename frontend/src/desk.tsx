import {useEffect,useRef,useState} from 'react';
import {deskItems} from './desk-items';

const hintKey = 'communit.desk.hint-dismissed';
export function useDeskSlot() {
  const [index, setIndex] = useState(() => Math.floor(Math.random() * deskItems.length));
  const [hint, setHint] = useState(() => {
    try { return sessionStorage.getItem(hintKey) !== 'yes'; } catch { return true; }
  });
  const [showCaption, setShowCaption] = useState(false);
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  function next() {
    const step = 1 + Math.floor(Math.random() * (deskItems.length - 1));
    setIndex(current => (current + step) % deskItems.length);
    setHint(false);
    try { sessionStorage.setItem(hintKey, 'yes'); } catch { /* Memory state covers restricted previews. */ }
    setShowCaption(true);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setShowCaption(false), 1500);
  }
  return {item:deskItems[index], hint, showCaption, next};
}

export function DeskItem({item, hint, showCaption, next}: ReturnType<typeof useDeskSlot>) {
  const {name, Art, caption} = item;
  return <>
    <button className="desk-item" type="button" aria-label="Show another desk item" title={name} onClick={next}>
      {hint && <span className="desk-hint" aria-hidden="true">click me
        <svg viewBox="0 0 16 10"><path d="M1 2q5 8 13 3m-4-2 4 2-2 4"/></svg>
      </span>}
      <svg className="desk-art" viewBox="0 0 58 38" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><Art/></svg>
    </button>
    <span className={'desk-bubble'+(showCaption?' visible':'')} aria-hidden="true">{caption}</span>
    <span className="sr-only" aria-live="polite" aria-atomic="true">{showCaption ? name+'. '+caption : ''}</span>
  </>;
}
