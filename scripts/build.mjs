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
import {
  locales,
  seoMetadata,
  serviceLinks,
  sitemap,
  notFoundPage,
  escapeHtml,
  contacts,
} from './seo.mjs';
import { contactConfig, contactMarkup, contactDialog, contactPage } from './contact-pages.mjs';
import { servicePage } from './service-pages.mjs';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const source = path.join(root, 'src');
const output = path.join(root, 'dist');
const seo = {};
for (const locale of locales)
  seo[locale] = JSON.parse(
    await fs.readFile(path.join(root, 'data/seo-' + locale + '.json'), 'utf8'),
  );
const serviceDetails = {};
for (const locale of locales)
  serviceDetails[locale] = JSON.parse(
    await fs.readFile(path.join(root, 'data/service-details-' + locale + '.json'), 'utf8'),
  );
/** Локализованные данные продукта должны сохранять один контракт при свободном переводе строк. */
function validateExperience(value, reference, name) {
  if (typeof value !== typeof reference || value === null)
    throw Error('Invalid experience data: ' + name);
  if (typeof reference === 'string') {
    if (!value.trim()) throw Error('Empty experience text: ' + name);
    return;
  }
  if (Array.isArray(reference)) {
    if (!Array.isArray(value) || value.length !== reference.length)
      throw Error('Experience list mismatch: ' + name);
    reference.forEach((item, index) => validateExperience(value[index], item, name + '/' + index));
  } else if (typeof reference === 'object') {
    if (JSON.stringify(Object.keys(value).sort()) !== JSON.stringify(Object.keys(reference).sort()))
      throw Error('Experience keys mismatch: ' + name);
    Object.keys(reference).forEach((key) =>
      validateExperience(value[key], reference[key], name + '/' + key),
    );
  }
}
const experiences = {};
for (const locale of locales)
  experiences[locale] = JSON.parse(
    await fs.readFile(path.join(root, 'data/app-experience-' + locale + '.json'), 'utf8'),
  );
for (const locale of locales) validateExperience(experiences[locale], experiences.ru, locale);
const contactWords = Object.fromEntries(
  await Promise.all(
    locales.map(async (locale) => [
      locale,
      JSON.parse(await fs.readFile(path.join(root, 'data/contact-' + locale + '.json'), 'utf8')),
    ]),
  ),
);
const verification = JSON.parse(
  await fs.readFile(path.join(root, 'data/search-verification.json'), 'utf8'),
);
const serviceSlugs = seo.ru.services.map((service) => service.slug);
for (const locale of locales) {
  if (
    JSON.stringify(seo[locale].services.map((service) => service.slug)) !==
    JSON.stringify(serviceSlugs)
  )
    throw Error('Service locale mismatch: ' + locale);
  for (const service of seo[locale].services) {
    for (const field of ['name', 'title', 'description', 'heading', 'intro', 'fit'])
      if (!service[field]?.trim())
        throw Error('Missing service field: ' + locale + '/' + service.slug + '/' + field);
    if (
      !/^[a-z-]+$/.test(service.slug) ||
      service.deliverables.length < 3 ||
      service.process.length < 3 ||
      service.faq.length < 3
    )
      throw Error('Incomplete service: ' + service.slug);
  }
}
for (const locale of locales) {
  const details = serviceDetails[locale];
  for (const slug of serviceSlugs) {
    const item = details.services[slug],
      reference = serviceDetails.ru.services[slug];
    if (
      !item ||
      item.formats.length < 3 ||
      item.results.length < 5 ||
      item.factors.length < 3 ||
      item.brief.length < 3 ||
      item.faq.length < 2
    )
      throw Error('Incomplete service details: ' + locale + '/' + slug);
    if (
      JSON.stringify(item.formats.map((format) => format.id)) !==
      JSON.stringify(reference.formats.map((format) => format.id))
    )
      throw Error('Service anchor mismatch: ' + locale + '/' + slug);
    for (const format of item.formats)
      if (
        !/^[a-z-]+$/.test(format.id) ||
        !format.title ||
        !format.text ||
        format.features.length < 2
      )
        throw Error('Invalid service format: ' + slug);
  }
  for (const key of Object.keys(serviceDetails.ru.ui))
    if (!details.ui[key]) throw Error('Missing service label: ' + locale + '/' + key);
}
// Эти файлы получают отдельную копию для ru/be/en. Общие файлы ниже переводов не содержат.
const translatedFiles = [
  'style.css',
  'demo.css',
  'projects.js',
  'app.js',
  'project-cards.js',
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
  'app-experience.js',
  'app-experience.css',
  'seo.css',
  'service-page.js',
  'service-illustrations.css',
  'contact.css',
  'contact-form.js',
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
  return '/' + locale + '/' + file;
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
function decoratePage(html, locale, pagePath = '', project = false, options = {}) {
  html = (options.localized ? html : translate(html, locale)).replace(
    '<html lang="ru"',
    '<html lang="' + locale + '"',
  );
  html = html.replace('<!--SITE_PREFERENCES-->', preferencesMarkup(pagePath, locale, !project));
  const contactUi = contactConfig(locale, contacts, contactWords[locale], translate);
  html = html
    .replace('<!--CONTACT_CONFIG-->', contactMarkup(contactUi))
    .replace('<!--CONTACT_DIALOG-->', contactDialog(contactUi));
  for (const [key, value] of Object.entries({
    FORM_URL: '/' + locale + '/contact/',
    TELEGRAM_URL: contacts.telegram.url,
    TELEGRAM_LABEL: contacts.telegram.label,
    EMAIL: contacts.email,
    PHONE_HREF: contacts.phone.href,
    PHONE_LABEL: contacts.phone.label,
  }))
    html = html.replaceAll('{{CONTACT_' + key + '}}', escapeHtml(value));
  html = html.replace(/(src|href)="(assets\/[^"#]+)"/g, '$1="/$2"');
  html = html.replace(
    /(src|href)="\/?([a-z-]+\.(?:js|css))"/g,
    (all, attribute, file) =>
      attribute +
      '="' +
      (localizedAssets.includes(file) ? localeAsset(file, locale) : '/' + file) +
      '"',
  );
  const title =
    project || options.auxiliary
      ? html.match(/<title>([^<]+)<\/title>/)?.[1]
      : options.service?.title;
  const description =
    project || options.auxiliary
      ? html.match(/<meta name="description" content="([^"]*)"/)?.[1]
      : options.service?.description;
  html = html
    .replace(/<title>[^<]*<\/title>/g, '')
    .replace(
      /<meta (?:name="(?:description|robots|twitter:[^"]+)"|property="og:[^"]+")[^>]*>/g,
      '',
    );
  const metadata = seoMetadata(locale, pagePath, seo[locale], {
    title,
    description,
    project,
    service: options.service,
    verification,
    auxiliary: options.auxiliary,
  });
  const credit =
    '<small class="geo-credit"><a href="https://db-ip.com" target="_blank" rel="noopener noreferrer">IP Geolocation by DB-IP</a></small>';
  html = project
    ? html.replace('</body>', credit + '</body>')
    : html.replace('</footer>', credit + '</footer>');
  return html.replace('</head>', metadata + '</head>').replace(/^[ \t]+$/gm, '');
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
  const directory = path.join(output, locale);
  // Удаляются только языковые сборки; постоянные dist/assets сохраняются.
  await fs.rm(directory, { recursive: true, force: true });
  await fs.mkdir(directory, { recursive: true });
  for (const file of translatedFiles)
    await fs.writeFile(
      path.join(directory, file),
      prepareCode(await fs.readFile(path.join(source, file), 'utf8'), locale, file),
    );
  const caseContent = JSON.parse(
    await fs.readFile(path.join(root, 'data/cases-' + locale + '.json'), 'utf8'),
  );
  caseContent.experience = experiences[locale];
  await fs.writeFile(
    path.join(directory, 'cases.js'),
    'window.ITMAKERS_CASES=' + JSON.stringify(caseContent) + ';\n',
  );
  // Один renderer для статического HTML и интерактивных фильтров исключает расхождение карточек.
  const previewContext = { window: { ITMAKERS_CASES: caseContent } };
  vm.runInNewContext(
    await fs.readFile(path.join(directory, 'projects.js'), 'utf8'),
    previewContext,
  );
  vm.runInNewContext(
    await fs.readFile(path.join(directory, 'project-cards.js'), 'utf8'),
    previewContext,
  );
  const localizedProjects = previewContext.window.ITMAKERS_PROJECTS;
  const homeHtml = decoratePage(home, locale)
    .replace(
      '<!--PROJECT_CARDS-->',
      localizedProjects.slice(0, 6).map(previewContext.window.ITMAKERS_CARDS.card).join(''),
    )
    .replace('<!--SERVICE_LINKS-->', serviceLinks(locale, seo[locale]))
    .replace(
      '<!--STUDIO_REGION-->',
      '<div class="wrap"><p class="seo-region">' +
        escapeHtml(seo[locale].home.region) +
        '</p></div>',
    );
  await fs.writeFile(path.join(directory, 'index.html'), homeHtml);
  for (const thankYou of [false, true]) {
    const pagePath = thankYou ? 'thank-you/' : 'contact/';
    const target = path.join(directory, pagePath);
    await fs.mkdir(target, { recursive: true });
    const config = contactConfig(locale, contacts, contactWords[locale], translate);
    await fs.writeFile(
      path.join(target, 'index.html'),
      decoratePage(contactPage(config, thankYou), locale, pagePath, false, {
        localized: true,
        auxiliary: true,
      }),
    );
  }
  for (const service of seo[locale].services) {
    const pagePath = 'services/' + service.slug + '/';
    const target = path.join(directory, pagePath);
    await fs.mkdir(target, { recursive: true });
    const html = servicePage(
      locale,
      service,
      seo[locale],
      localizedProjects,
      serviceDetails[locale],
      previewContext.window.ITMAKERS_CARDS.card,
    );
    await fs.writeFile(
      path.join(target, 'index.html'),
      decoratePage(html, locale, pagePath, false, { localized: true, service }),
    );
  }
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
      ' — itmakers</title><script src="/theme-init.js"></script><link rel="icon" href="/assets/favicon.svg?v=2" type="image/svg+xml"><link rel="stylesheet" href="/demo.css"><link rel="stylesheet" href="/appearance.css"><link rel="stylesheet" href="/case-design.css">' +
      (project.category === 'apps' ? '<link rel="stylesheet" href="/app-experience.css">' : '') +
      '<script defer src="/preferences.js"></script><script defer src="/projects.js"></script><script defer src="/cases.js"></script><script defer src="/case-design.js"></script>' +
      (project.category === 'apps' ? '<script defer src="/app-experience.js"></script>' : '') +
      '<script defer src="/demo.js"></script><script defer src="/byday-config.js"></script><script defer src="/byday.js"></script>' +
      (project.category === 'apps' ? '<script defer src="/' + appScript + '"></script>' : '') +
      '</head><body data-project="' +
      project.id +
      '"><div class="concept-banner"><a href="../../#projects" target="_top">itmakers / проекты</a><span>' +
      project.niche +
      '</span><!--SITE_PREFERENCES--><button class="make-site">Хочу похожий</button></div><div id="demo-root"></div><noscript><p>Для просмотра проекта включите JavaScript. <a href="../../">Вернуться в itmakers</a></p></noscript></body></html>';
    await fs.writeFile(path.join(target, 'index.html'), decoratePage(html, locale, pagePath, true));
  }
}
// / остаётся точкой автовыбора языка; прежние прямые пути к кейсам продолжают работать.
await fs.copyFile(path.join(output, 'ru/index.html'), path.join(output, 'index.html'));
await fs.rm(path.join(output, 'projects'), { recursive: true, force: true });
await fs.cp(path.join(output, 'ru/projects'), path.join(output, 'projects'), { recursive: true });
for (const file of localizedAssets)
  await fs.copyFile(path.join(output, 'ru', file), path.join(output, file));
await fs.writeFile(
  path.join(output, 'robots.txt'),
  'User-agent: *\nAllow: /\nDisallow: /_country\nDisallow: /healthz\n\nSitemap: https://itmakers.by/sitemap.xml\n',
);
await fs.writeFile(path.join(output, 'sitemap.xml'), sitemap(seo.ru));
await fs.writeFile(path.join(output, '404.html'), notFoundPage());
await fs.writeFile(path.join(output, 'contact-config.json'), JSON.stringify(contacts) + '\n');
console.log(
  'Built 3 stable locales, 18 indexable pages, 45 interactive examples, 6 contact/result pages, 16 legacy aliases and 404.',
);
