/**
 * @file SEO-разметка и статические страницы направлений.
 *
 * Контент находится в data/seo-*.json. Здесь нет DOM и запросов в сеть: один и тот же
 * HTML получают посетители и роботы. / — прежняя точка автоматического выбора языка,
 * /ru/, /be/, /en/ — постоянные адреса с самоссылочным canonical.
 */

import { readFileSync } from 'node:fs';
export const contacts = JSON.parse(
  readFileSync(new URL('../data/contact.json', import.meta.url), 'utf8'),
);

export const origin = 'https://itmakers.by';
export const locales = ['ru', 'be', 'en'];
export const escapeHtml = (value) =>
  String(value).replace(
    /[&<>"']/g,
    (char) =>
      ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;',
      })[char],
  );
export const localePath = (locale, path = '') => '/' + locale + '/' + path;
export const pageUrl = (locale, path = '') => origin + localePath(locale, path);
/** Не добавляем адрес офиса, рейтинги, клиентов или цены, которых нет в исходных данных. */
function organization() {
  return {
    '@type': 'Organization',
    '@id': origin + '/#organization',
    name: 'itmakers',
    url: origin + '/',
    logo: { '@type': 'ImageObject', url: origin + '/assets/itmakers-logo.png' },
    email: contacts.email,
    telephone: contacts.phone.href.slice(4),
    sameAs: [contacts.telegram.url],
    areaServed: { '@type': 'Country', name: 'Belarus' },
    contactPoint: {
      '@type': 'ContactPoint',
      contactType: 'customer service',
      email: contacts.email,
      telephone: contacts.phone.href.slice(4),
      availableLanguage: ['Russian', 'Belarusian', 'English'],
    },
  };
}

/** Полный head: уникальные метатеги, взаимные языковые ссылки и JSON-LD. */
export function seoMetadata(
  locale,
  path,
  catalog,
  { title, description, project = false, auxiliary = false, service, verification = {} } = {},
) {
  title ||= catalog.home.title;
  description ||= catalog.home.description;
  const canonical = pageUrl(locale, path);
  const image = origin + '/assets/itmakers-social.png';
  const alternates = locales
    .map((code) => `<link rel="alternate" hreflang="${code}" href="${pageUrl(code, path)}">`)
    .join('');
  const defaultUrl = path ? pageUrl('ru', path) : origin + '/';
  let graph = [];
  if (!project && !auxiliary) {
    graph = [
      organization(),
      {
        '@type': 'WebSite',
        '@id': origin + '/#website',
        name: 'itmakers',
        url: origin + '/',
        inLanguage: locales,
        publisher: { '@id': origin + '/#organization' },
      },
      {
        '@type': 'WebPage',
        '@id': canonical + '#webpage',
        url: canonical,
        name: title,
        description,
        inLanguage: locale,
        isPartOf: { '@id': origin + '/#website' },
        about: { '@id': service ? canonical + '#service' : origin + '/#organization' },
      },
    ];
    if (service)
      graph.push(
        {
          '@type': 'Service',
          '@id': canonical + '#service',
          name: service.name,
          serviceType: service.heading,
          description,
          url: canonical,
          provider: { '@id': origin + '/#organization' },
          areaServed: { '@type': 'Country', name: 'Belarus' },
        },
        {
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: catalog.ui.home, item: pageUrl(locale) },
            { '@type': 'ListItem', position: 2, name: service.name, item: canonical },
          ],
        },
      );
    else
      graph.push({
        '@type': 'ItemList',
        name: catalog.ui.directory,
        itemListElement: catalog.services.map((item, index) => ({
          '@type': 'ListItem',
          position: index + 1,
          name: item.name,
          url: pageUrl(locale, 'services/' + item.slug + '/'),
        })),
      });
  }
  const verify = !path
    ? Object.entries(verification)
        .filter(([, value]) => value)
        .map(([key, value]) => {
          if (!['google', 'yandex'].includes(key) || !/^[\w-]+$/.test(value))
            throw Error('Invalid search verification token');
          return `<meta name="${key === 'google' ? 'google-site-verification' : 'yandex-verification'}" content="${escapeHtml(value)}">`;
        })
        .join('')
    : '';
  return `<title>${escapeHtml(title)}</title>
<meta name="description" content="${escapeHtml(description)}">
<meta name="robots" content="${project || auxiliary ? 'noindex,follow' : 'index,follow,max-image-preview:large'}">
<link rel="canonical" href="${canonical}">${alternates}<link rel="alternate" hreflang="x-default" href="${defaultUrl}">
<meta property="og:site_name" content="itmakers"><meta property="og:type" content="website">
<meta property="og:title" content="${escapeHtml(title)}"><meta property="og:description" content="${escapeHtml(description)}">
<meta property="og:url" content="${canonical}"><meta property="og:locale" content="${{ ru: 'ru_BY', be: 'be_BY', en: 'en_GB' }[locale]}">
${locales
  .filter((code) => code !== locale)
  .map(
    (code) =>
      `<meta property="og:locale:alternate" content="${{ ru: 'ru_BY', be: 'be_BY', en: 'en_GB' }[code]}">`,
  )
  .join('')}
<meta property="og:image" content="${image}"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="itmakers — web, mobile, AI">
<meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${escapeHtml(title)}"><meta name="twitter:description" content="${escapeHtml(description)}"><meta name="twitter:image" content="${image}">
${verify}${graph.length ? '<script type="application/ld+json">' + JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replace(/</g, '\\u003c') + '</script>' : ''}`;
}

/** Ссылки выводятся в HTML при сборке, поэтому доступны и без JavaScript. */
export function serviceLinks(locale, catalog, except = '') {
  return (
    `<nav class="service-directory" aria-label="${escapeHtml(catalog.ui.directory)}">` +
    catalog.services
      .filter((service) => service.slug !== except)
      .map(
        (service) =>
          `<a href="${localePath(locale, 'services/' + service.slug + '/')}">${escapeHtml(service.name)}</a>`,
      )
      .join('') +
    '</nav>'
  );
}

/** Только канонические главные и услуги; интерактивные бизнес-примеры остаются noindex. */
export function sitemap(catalog) {
  const paths = ['', ...catalog.services.map((service) => 'services/' + service.slug + '/')];
  return (
    '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n' +
    paths
      .flatMap((path) =>
        locales.map((locale) => {
          const links = [
            ...locales.map((code) => [code, pageUrl(code, path)]),
            ['x-default', path ? pageUrl('ru', path) : origin + '/'],
          ];
          return (
            '<url><loc>' +
            pageUrl(locale, path) +
            '</loc>' +
            links
              .map(
                ([code, url]) =>
                  `<xhtml:link rel="alternate" hreflang="${code}" href="${escapeHtml(url)}"/>`,
              )
              .join('') +
            '</url>'
          );
        }),
      )
      .join('\n') +
    '\n</urlset>\n'
  );
}

/** Общая 404 не запускает определение языка и не маскирует отсутствующие URL под главную. */
export function notFoundPage() {
  return '<!doctype html><html lang="ru"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex,follow"><title>404 — itmakers</title><link rel="icon" href="/assets/favicon.svg"><link rel="stylesheet" href="/style.css"><link rel="stylesheet" href="/seo.css"></head><body class="studio-page"><main class="wrap service-hero"><span class="eyebrow">itmakers · 404</span><h1>Страница не найдена</h1><p class="service-lead">Выберите язык и вернитесь на главную.</p><nav class="service-directory" aria-label="Язык / Мова / Language"><a href="/ru/" lang="ru">Русский</a><a href="/be/" lang="be">Беларуская</a><a href="/en/" lang="en">English</a></nav></main></body></html>';
}
