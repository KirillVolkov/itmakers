(() => {
  let theme = 'dark', locale = 'ru';
  try {
    const savedTheme = localStorage.getItem('itmakers-theme');
    if (savedTheme === 'light' || savedTheme === 'dark') theme = savedTheme;
    const savedLocale = localStorage.getItem('itmakers-language');
    if (['ru', 'be', 'en'].includes(savedLocale)) locale = savedLocale;
  } catch {}
  document.documentElement.dataset.theme = theme;
  if ((location.pathname === '/' || location.pathname === '/index.html') && locale !== 'ru') {
    location.replace('/' + locale + '/' + location.search + location.hash);
  }
})();
