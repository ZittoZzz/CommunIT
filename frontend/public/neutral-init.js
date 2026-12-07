// Adopted neutral canvas; preserve earlier appearance preferences for historical views.
(() => {
  const root = document.documentElement;
  root.dataset.theme = 'neutral';
  root.style.backgroundColor = root.hasAttribute('data-no-filters') ? '#dfe1df' : '#f1f0eb';
  root.style.colorScheme = 'light';
})();
