/**
 * @file Статическая сборка: три локали, главная и пятнадцать кейсов.
 *
 * src — исходники; dist/assets — постоянные ресурсы; остальные файлы dist создаются здесь.
 * Старый i18n-каталог заменяет строки в исходном коде за один проход. data/cases-*.json
 * сериализуются напрямую. Подробности и ограничения: docs/CONTENT.md.
 */
import fs from 'node:fs/promises';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';
import { preferencesMarkup } from './preferences-markup.mjs';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const source = path.join(root, 'src');
const output = path.join(root, 'dist');
const locales = ['ru', 'be', 'en'];
// Эти файлы получают отдельную копию для ru/be/en. Общие файлы ниже переводов не содержат.
const translatedFiles = [
  'style.css',
  'demo.css',
  'projects.js',
  'app.js',
  'demo.js',
  'byday-config.js',
  'byday.js',
  'mobile-demo.js',
  'business-apps.js',
];
const sharedFiles = [
  'theme-init.js',
  'preferences.js',
  'appearance.css',
  'case-design.js',
  'case-design.css',
];
const localizedAssets = [...translatedFiles, 'cases.js'];
const catalog = JSON.parse(await fs.readFile(path.join(root, 'i18n/source.json'), 'utf8'));
// Длинные ключи имеют приоритет: короткая фраза не должна разрезать длинную перед переводом.
const keys = Object.keys(catalog).sort((a, b) => b.length - a.length);
const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const pattern = new RegExp(keys.map(escapeRegex).join('|'), 'gu');
const dictionaries = {};
for (const locale of ['be', 'en']) {
  const dictionary = JSON.parse(
    await fs.readFile(path.join(root, 'i18n', locale + '.json'), 'utf8'),
  );
  const missing = keys.filter((key) => typeof dictionary[key] !== 'string' || !dictionary[key]);
  const unexpected = Object.keys(dictionary).filter((key) => !(key in catalog));
  if (missing.length || unexpected.length)
    throw Error(locale + ' dictionary mismatch: ' + JSON.stringify({ missing, unexpected }));
  for (const [key, value] of Object.entries(dictionary)) {
    // Значения встраиваются в исходные JS-строки: кавычки и переводы строки здесь запрещены.
    if (/["'`\r\n]/.test(value)) throw Error(locale + ' has source-unsafe characters: ' + key);
  }
  dictionaries[locale] = dictionary;
}
/** Заменяет исходные фразы за один проход: результат перевода не обрабатывается повторно. */
function translate(value, locale) {
  return locale === 'ru' ? value : value.replace(pattern, (match) => dictionaries[locale][match]);
}
/** Возвращает абсолютный URL ресурса, отдельного для каждой локали. */
function localeAsset(file, locale) {
  return '/' + (locale === 'ru' ? '' : locale + '/') + file;
}
/** Нормализует пути, переводит интерфейс и проверяет синтаксис результата JavaScript. */
function prepareCode(text, locale, file) {
  text = text.replaceAll('../../assets/', '/assets/').replaceAll('src="assets/', 'src="/assets/');
  text = text.replace(/url\((['"]?)assets\//g, 'url($1/assets/');
  text = translate(text, locale);
  if (locale !== 'ru' && file.endsWith('.js'))
    text = text.replace(
      /(['"])ru(?:-BY|-RU)?\1/g,
      (_, quote) => quote + (locale === 'be' ? 'be-BY' : 'en-GB') + quote,
    );
  if (file.endsWith('.js')) new vm.Script(text, { filename: locale + '/' + file });
  return text;
}
/** Добавляет настройки, локальные ресурсы, canonical/hreflang и атрибуцию GeoIP. */
function decoratePage(html, locale, pagePath = '', project = false) {
  html = translate(html, locale).replace('<html lang="ru"', '<html lang="' + locale + '"');
  html = html.replace('<!--SITE_PREFERENCES-->', preferencesMarkup(pagePath, locale, !project));
  html = html.replace(/(src|href)="(assets\/[^"#]+)"/g, '$1="/$2"');
  html = html.replace(
    /(src|href)="\/?([a-z-]+\.(?:js|css))"/g,
    (all, attribute, file) =>
      attribute +
      '="' +
      (localizedAssets.includes(file) ? localeAsset(file, locale) : '/' + file) +
      '"',
  );
  const url = (code) => 'https://itmakers.by/' + (code === 'ru' ? '' : code + '/') + pagePath;
  const metadata =
    '<link rel="canonical" href="' +
    url(locale) +
    '">' +
    locales
      .map((code) => '<link rel="alternate" hreflang="' + code + '" href="' + url(code) + '">')
      .join('') +
    '<link rel="alternate" hreflang="x-default" href="' +
    url('ru') +
    '"><meta property="og:locale" content="' +
    { ru: 'ru_BY', be: 'be_BY', en: 'en_GB' }[locale] +
    '">';
  const credit =
    '<small class="geo-credit"><a href="https://db-ip.com" target="_blank" rel="noopener noreferrer">IP Geolocation by DB-IP</a></small>';
  html = project
    ? html.replace('</body>', credit + '</body>')
    : html.replace('</footer>', credit + '</footer>');
  return html.replace('</head>', metadata + '</head>');
}
// projects.js исполняется только как декларация данных: добавлять DOM-побочные эффекты нельзя.
const projectContext = { window: {} };
vm.runInNewContext(await fs.readFile(path.join(source, 'projects.js'), 'utf8'), projectContext);
const projects = projectContext.window.ITMAKERS_PROJECTS;
const home = await fs.readFile(path.join(source, 'index.html'), 'utf8');
for (const file of sharedFiles) await fs.copyFile(path.join(source, file), path.join(output, file));
// Static previews fall back to the browser language; production Caddy serves GeoIP here.
await fs.writeFile(path.join(output, '_country'), '{"country":null}\n');
for (const locale of locales) {
  const directory = locale === 'ru' ? output : path.join(output, locale);
  // Удаляются только языковые сборки; dist/assets и исходники всегда сохраняются.
  if (locale !== 'ru') await fs.rm(directory, { recursive: true, force: true });
  await fs.mkdir(directory, { recursive: true });
  for (const file of translatedFiles)
    await fs.writeFile(
      path.join(directory, file),
      prepareCode(await fs.readFile(path.join(source, file), 'utf8'), locale, file),
    );
  const caseContent = JSON.parse(
    await fs.readFile(path.join(root, 'data/cases-' + locale + '.json'), 'utf8'),
  );
  await fs.writeFile(
    path.join(directory, 'cases.js'),
    'window.ITMAKERS_CASES=' + JSON.stringify(caseContent) + ';\n',
  );
  await fs.writeFile(path.join(directory, 'index.html'), decoratePage(home, locale));
  for (const project of projects) {
    const pagePath = 'projects/' + project.id + '/';
    const target = path.join(directory, pagePath);
    await fs.mkdir(target, { recursive: true });
    const appScript = ['market', 'finance'].includes(project.id)
      ? 'business-apps.js'
      : 'mobile-demo.js';
    const html =
      '<!doctype html>\n<html lang="ru" data-theme="dark"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="theme-color" content="' +
      project.accent +
      '"><meta name="robots" content="noindex,follow"><meta name="description" content="' +
      project.description +
      '"><title>' +
      project.name +
      ' — itmakers</title><script src="/theme-init.js"></script><link rel="icon" href="/assets/favicon.svg?v=2" type="image/svg+xml"><link rel="stylesheet" href="/demo.css"><link rel="stylesheet" href="/appearance.css"><link rel="stylesheet" href="/case-design.css"><script defer src="/preferences.js"></script><script defer src="/projects.js"></script><script defer src="/cases.js"></script><script defer src="/case-design.js"></script><script defer src="/demo.js"></script><script defer src="/byday-config.js"></script><script defer src="/byday.js"></script>' +
      (project.category === 'apps' ? '<script defer src="/' + appScript + '"></script>' : '') +
      '</head><body data-project="' +
      project.id +
      '"><div class="concept-banner"><a href="../../#projects" target="_top">itmakers / проекты</a><span>' +
      project.niche +
      '</span><!--SITE_PREFERENCES--><button class="make-site">Хочу похожий</button></div><div id="demo-root"></div><noscript><p>Для просмотра проекта включите JavaScript. <a href="../../">Вернуться в itmakers</a></p></noscript></body></html>';
    await fs.writeFile(path.join(target, 'index.html'), decoratePage(html, locale, pagePath, true));
  }
}
console.log(
  'Built ' +
    locales.length +
    ' languages and ' +
    (projects.length + 1) * locales.length +
    ' HTML pages.',
);
