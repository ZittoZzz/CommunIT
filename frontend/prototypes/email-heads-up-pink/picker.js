/* Local review UI. Never included in the application build. */
(() => {
  const root = document.documentElement;
  const panel = document.querySelector('#email-prototype-options');
  const trigger = document.querySelector('.email-prototype-trigger');
  const form = document.querySelector('.email-prototype-form');
  const eventSelect = document.querySelector('#email-prototype-event');
  const names = {pink: 'Pink', peach: 'Peach', butter: 'Butter', lilac: 'Lilac', sky: 'Sky', before: 'Original'};
  const storageKey = 'communit:prototype:email-color';
  let saved;
  try { saved = sessionStorage.getItem(storageKey); } catch { /* Storage is optional. */ }
  const requested = new URL(location.href).searchParams.get('email_color');
  let selected = Object.hasOwn(names, requested) ? requested : Object.hasOwn(names, saved) ? saved : 'pink';

  function apply(color, updateUrl = true) {
    if (!Object.hasOwn(names, color)) return;
    selected = color;
    root.dataset.emailColor = color;
    document.querySelector('[data-color-name]').textContent = names[color];
    form.elements['email-color'].value = color;
    try { sessionStorage.setItem(storageKey, color); } catch { /* Storage is optional. */ }
    if (updateUrl) {
      const url = new URL(location.href);
      url.searchParams.set('email_color', color);
      history.replaceState(history.state, '', url);
    }
  }
  apply(selected, false);

  form.addEventListener('change', event => {
    if (event.target.name === 'email-color') apply(event.target.value);
  });
  panel.addEventListener('toggle', event => {
    if (event.newState !== 'open') return;
    const current = new URL(location.href).searchParams.get('event');
    if ([...eventSelect.options].some(option => option.value === current)) eventSelect.value = current;
  });
  document.addEventListener('keydown', event => {
    if (event.key !== 'Escape' || !panel.matches(':popover-open')) return;
    // The underlying reading page also uses Escape for Back.
    event.preventDefault();
    event.stopPropagation();
    panel.hidePopover();
    trigger.focus({preventScroll: true});
  }, true);
  document.querySelector('.email-prototype-close').addEventListener('click', () => {
    trigger.focus({preventScroll: true});
  });

  function revealInvitation() {
    const invitation = document.querySelector('.event-updates-invitation');
    if (!invitation) return false;
    invitation.scrollIntoView({block: 'center', behavior: 'instant'});
    return true;
  }

  form.addEventListener('submit', event => {
    event.preventDefault();
    const url = new URL(location.href);
    panel.hidePopover();
    trigger.focus({preventScroll: true});
    if (url.searchParams.get('event') === eventSelect.value && !url.searchParams.has('view')) {
      revealInvitation();
      return;
    }
    const next = new URL('/', location.origin);
    next.searchParams.set('event', eventSelect.value);
    next.searchParams.set('email_color', selected);
    next.searchParams.set('email_preview', 'invitation');
    location.assign(next.href);
  });

  if (new URL(location.href).searchParams.get('email_preview') === 'invitation') {
    // Reveal only for explicit prototype event comparisons, once React mounts it.
    let pending = true;
    const revealOnce = () => {
      const url = new URL(location.href);
      if (!revealInvitation()) return false;
      url.searchParams.delete('email_preview');
      history.replaceState(history.state, '', url);
      return true;
    };
    const observer = new MutationObserver(() => {
      if (!pending || !document.querySelector('.event-updates-invitation')) return;
      pending = false;
      observer.disconnect();
      requestAnimationFrame(revealOnce);
    });
    observer.observe(document.querySelector('#root'), {childList: true, subtree: true});
    if (revealOnce()) { pending = false; observer.disconnect(); }
    window.addEventListener('pagehide', () => observer.disconnect(), {once: true});
  }
})();
