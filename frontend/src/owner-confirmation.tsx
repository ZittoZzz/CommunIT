import {useEffect, useRef, type ReactNode} from 'react';

export function OwnerConfirmation({title, action, busy, error, children, onCancel, onConfirm}: {
  title: string; action: string; busy: boolean; error: string; children: ReactNode;
  onCancel: () => void; onConfirm: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const element = dialog.current;
    element?.showModal();
    return () => element?.close();
  }, []);
  return <dialog ref={dialog} className="owner-confirmation" aria-labelledby="owner-confirmation-title"
    onCancel={event => { event.preventDefault(); if (!busy) onCancel(); }}>
    <h2 id="owner-confirmation-title">{title}</h2>
    {children}
    {error && <p className="owner-error" role="alert">{error}</p>}
    <div className="owner-confirmation-actions">
      <button type="button" className="owner-review-reject" autoFocus disabled={busy} onClick={onCancel}>Cancel</button>
      <button type="button" className="owner-button" disabled={busy} onClick={onConfirm}>{busy ? 'Saving…' : action}</button>
    </div>
  </dialog>;
}
