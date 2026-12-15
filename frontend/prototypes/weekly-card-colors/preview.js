// The review link lands on the two cards after their saved data has rendered.
// Ordinary navigation and Back continue to use the application's own handling.
if (new URLSearchParams(location.search).get('preview') === 'cards' && !location.hash) {
  const observer = new MutationObserver(async () => {
    const cards = document.querySelector('.weekly-home');
    if (!cards || !cards.querySelector('.weekly-closing-surface')) return;
    observer.disconnect();
    await document.fonts.ready;
    requestAnimationFrame(() => requestAnimationFrame(() => {
      const nav = document.querySelector('.warm-masthead');
      const offset = nav ? nav.getBoundingClientRect().bottom : 100;
      window.scrollTo({top: window.scrollY + cards.getBoundingClientRect().top - offset - 24, behavior: 'instant'});
    }));
  });
  observer.observe(document.documentElement, {childList: true, subtree: true});
  setTimeout(() => observer.disconnect(), 10000);
}
