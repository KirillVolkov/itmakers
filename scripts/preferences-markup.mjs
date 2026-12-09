/**
 * @file Генератор HTML переключателей темы и языка для сборки.
 *
 * Возвращает только разметку; поведение добавляет src/preferences.js. Названия Русский /
 * Беларуская / English вставляются после перевода страницы, чтобы сохранять родное
 * написание.
 */
const languageNames = { ru: 'Русский', be: 'Беларуская', en: 'English' };
const labels = {
  ru: { group: 'Настройки сайта', language: 'Язык сайта', theme: 'Включить светлую тему' },
  be: { group: 'Налады сайта', language: 'Мова сайта', theme: 'Уключыць светлую тэму' },
  en: {
    group: 'Website preferences',
    language: 'Website language',
    theme: 'Switch to light theme',
  },
};
/** Возвращает переключатели для заданного пути; theme=false скрывает кнопку темы на страницах кейсов. */
export function preferencesMarkup(path = '', locale = 'ru', theme = true) {
  const words = labels[locale];
  const links = Object.entries(languageNames)
    .map(
      ([code, name]) =>
        '<a href="/' +
        (code === 'ru' ? '' : code + '/') +
        path +
        '" data-language="' +
        code +
        '" lang="' +
        code +
        '" hreflang="' +
        code +
        '" aria-label="' +
        name +
        '" title="' +
        name +
        '"' +
        (code === locale ? ' aria-current="page"' : '') +
        '>' +
        code.toUpperCase() +
        '</a>',
    )
    .join('');
  return (
    '<div class="site-preferences" role="group" aria-label="' +
    words.group +
    '"><nav class="language-switch" aria-label="' +
    words.language +
    '">' +
    links +
    '</nav>' +
    (theme
      ? '<button class="theme-toggle" type="button" data-theme-toggle aria-label="' +
        words.theme +
        '" title="' +
        words.theme +
        '" aria-pressed="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="3.5"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg></button>'
      : '') +
    '</div>'
  );
}
