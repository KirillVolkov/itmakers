/**
 * @file Переключатели темы и языка после создания DOM.
 *
 * Работает вместе с theme-init.js: здесь находятся подписи кнопок, ссылки локалей,
 * синхронизация темы между окнами и форматирование белорусских дат. Доступ к localStorage
 * может быть запрещён браузером.
 */
(() => {
  'use strict';
  const root = document.documentElement;
  const language = ['ru', 'be', 'en'].includes(root.lang) ? root.lang : 'ru';
  // Keep Belarusian dates readable in browsers with incomplete Intl locale data.
  /** Форматирует дату в языке страницы; для be использует собственные названия месяцев и дней. */
  window.ITMAKERS_DATE = (date, options) => {
    if (language !== 'be')
      return date.toLocaleDateString(language === 'en' ? 'en-GB' : 'ru-BY', options);
    if (options.weekday) return ['нд', 'пн', 'аў', 'ср', 'чц', 'пт', 'сб'][date.getDay()];
    const months =
      options.month === 'short'
        ? [
            'студз.',
            'лют.',
            'сак.',
            'крас.',
            'мая',
            'чэрв.',
            'ліп.',
            'жн.',
            'вер.',
            'кастр.',
            'ліст.',
            'снеж.',
          ]
        : [
            'студзеня',
            'лютага',
            'сакавіка',
            'красавіка',
            'мая',
            'чэрвеня',
            'ліпеня',
            'жніўня',
            'верасня',
            'кастрычніка',
            'лістапада',
            'снежня',
          ];
    return date.getDate() + ' ' + months[date.getMonth()];
  };
  const labels = {
    ru: { light: 'Включить светлую тему', dark: 'Включить тёмную тему' },
    be: { light: 'Уключыць светлую тэму', dark: 'Уключыць цёмную тэму' },
    en: { light: 'Switch to light theme', dark: 'Switch to dark theme' },
  };
  const sun =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="3.5"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>';
  const moon =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" aria-hidden="true"><path d="M20.5 14A8.8 8.8 0 0 1 10 3.5 8.8 8.8 0 1 0 20.5 14Z"/></svg>';
  /** Применяет CSS-тему, доступные подписи переключателей и цвет браузерной панели. */
  function applyTheme(theme) {
    root.dataset.theme = theme;
    document.querySelectorAll('[data-theme-toggle]').forEach((button) => {
      const target = theme === 'dark' ? 'light' : 'dark';
      button.innerHTML = theme === 'dark' ? sun : moon;
      button.setAttribute('aria-label', labels[language][target]);
      button.setAttribute('title', labels[language][target]);
      button.setAttribute('aria-pressed', String(theme === 'dark'));
    });
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute('content', theme === 'dark' ? '#111713' : '#f8f9fa');
  }
  /** Меняет только префикс локали, сохраняя путь, query и hash. */
  function localePath(locale) {
    let path = location.pathname.replace(/^\/(?:be|en)(?=\/|$)/, '');
    if (!path || path === '/index.html') path = '/';
    return (locale === 'ru' ? '' : '/' + locale) + path + location.search + location.hash;
  }
  /** Обновляет ссылки после смены раздела и отмечает текущий язык. */
  function updateLanguageLinks() {
    document.querySelectorAll('[data-language]').forEach((link) => {
      link.href = localePath(link.dataset.language);
      if (link.dataset.language === language) link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
    });
  }
  if (window.parent !== window) document.body.classList.add('is-embedded');
  applyTheme(root.dataset.theme === 'light' ? 'light' : 'dark');
  updateLanguageLinks();
  window.addEventListener('hashchange', updateLanguageLinks);
  document.addEventListener('click', (event) => {
    const toggle = event.target.closest('[data-theme-toggle]');
    if (toggle) {
      const theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
      applyTheme(theme);
      try {
        localStorage.setItem('itmakers-theme', theme);
      } catch {}
    }
    const link = event.target.closest('[data-language]');
    if (link) {
      window.ITMAKERS_LANGUAGE_CHANGED = true;
      link.href = localePath(link.dataset.language);
      try {
        localStorage.setItem('itmakers-language', link.dataset.language);
      } catch {}
    }
  });
  // storage приходит в другие окна и same-origin iframe после изменения сохранённой темы.
  window.addEventListener('storage', (event) => {
    if (event.key === 'itmakers-theme' && ['light', 'dark'].includes(event.newValue))
      applyTheme(event.newValue);
  });
})();
