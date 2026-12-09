/**
 * @file Ранний выбор темы и языка до отрисовки страницы.
 *
 * Подключается синхронно в head, без defer. Сначала применяет сохранённую тему или тему
 * устройства. Язык нейтрального URL выбирается через /_country с тайм-аутом; прямые /be/ и
 * /en/ не перенаправляются.
 */
(() => {
  'use strict';
  const validLocale = (value) => ['ru', 'be', 'en'].includes(value);
  const read = (key) => {
    try {
      return localStorage.getItem(key);
    } catch {
      return null;
    }
  };
  const save = (key, value) => {
    try {
      localStorage.setItem(key, value);
    } catch {}
  };
  const storedTheme = read('itmakers-theme');
  let theme = storedTheme;
  if (theme !== 'light' && theme !== 'dark') {
    theme = window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    save('itmakers-theme', theme);
  }
  document.documentElement.dataset.theme = theme;
  // Embedded cases inherit their parent's language and never change its preference.
  if (window.parent !== window) return;
  const explicit = location.pathname.match(/^\/(be|en)(?=\/|$)/)?.[1];
  const savedLocale = read('itmakers-language');
  if (explicit) {
    if (!validLocale(savedLocale)) save('itmakers-language', explicit);
    return;
  }
  /** Перенаправляет только на непустой языковой префикс, сохраняя страницу и раздел. */
  function openLocale(locale) {
    if (locale === 'ru') return;
    const path = location.pathname === '/index.html' ? '/' : location.pathname;
    location.replace('/' + locale + path + location.search + location.hash);
  }
  if (validLocale(savedLocale)) {
    openLocale(savedLocale);
    return;
  }
  const browserLocale =
    [...(navigator.languages || []), navigator.language]
      .map((value) => String(value).toLowerCase().split('-')[0])
      .find(validLocale) || 'en';
  window.ITMAKERS_LANGUAGE_CHANGED = false;
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 1500);
  window.ITMAKERS_LANGUAGE_READY = (async () => {
    let locale = browserLocale;
    try {
      const response = await fetch('/_country', {
        signal: controller.signal,
        cache: 'no-store',
        credentials: 'omit',
      });
      if (response.ok && (await response.json()).country === 'BY') locale = 'be';
    } catch {
    } finally {
      clearTimeout(timeout);
    }
    // A choice made while country detection was pending always wins.
    if (window.ITMAKERS_LANGUAGE_CHANGED || validLocale(read('itmakers-language'))) return;
    save('itmakers-language', locale);
    openLocale(locale);
  })();
})();
