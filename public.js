'use strict';
document.addEventListener('DOMContentLoaded', () => {
  const themeToggle = document.getElementById('public-theme-toggle');
  if (themeToggle) {
    const applyTheme = dark => {
      document.documentElement.dataset.theme = dark ? 'dark' : 'light';
      themeToggle.setAttribute('aria-pressed', String(dark));
      themeToggle.setAttribute('title', dark ? 'Turn off dark theme' : 'Turn on dark theme');
    };
    applyTheme(document.documentElement.dataset.theme === 'dark');
    themeToggle.addEventListener('click', () => {
      const dark = document.documentElement.dataset.theme !== 'dark';
      applyTheme(dark);
      try { localStorage.setItem('dhebe-theme', dark ? 'dark' : 'light'); } catch { /* The visible theme still works without storage. */ }
    });
  }
  const toggle = document.getElementById('menu-toggle');
  const navigation = document.getElementById('public-navigation');
  if (toggle && navigation) {
    toggle.addEventListener('click', () => {
      const expanded = toggle.getAttribute('aria-expanded') !== 'true';
      toggle.setAttribute('aria-expanded', String(expanded));
      navigation.classList.toggle('is-open', expanded);
    });
    navigation.addEventListener('click', event => {
      if (event.target.closest('a')) {
        toggle.setAttribute('aria-expanded', 'false');
        navigation.classList.remove('is-open');
      }
    });
    document.addEventListener('keydown', event => {
      if (event.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
        toggle.setAttribute('aria-expanded', 'false');
        navigation.classList.remove('is-open');
        toggle.focus();
      }
    });
  }
});
