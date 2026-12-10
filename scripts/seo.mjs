/**
 * @file SEO-разметка и статические страницы направлений.
 *
 * Контент находится в data/seo-*.json. Здесь нет DOM и запросов в сеть: один и тот же
 * HTML получают посетители и роботы. / — прежняя точка автоматического выбора языка,
 * /ru/, /be/, /en/ — постоянные адреса с самоссылочным canonical.
 */
import { preferencesMarkup } from './preferences-markup.mjs';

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
const mark =
  '<svg class="brand-symbol" viewBox="0 0 32 32" aria-hidden="true"><path d="M3 3h16v6H9v10H3V3Zm26 26H13v-6h10V13h6v16ZM13 13h6v6h-6v-6Z"/></svg>';
const brand = '<span>it<span>makers</span></span><i aria-hidden="true">' + mark + '</i>';

/** Не добавляем адрес офиса, рейтинги, клиентов или цены, которых нет в исходных данных. */
function organization() {
  return {
    '@type': 'Organization',
    '@id': origin + '/#organization',
    name: 'itmakers',
    url: origin + '/',
    logo: { '@type': 'ImageObject', url: origin + '/assets/itmakers-logo.png' },
    email: 'kirill.volkov.by@gmail.com',
    telephone: '+375298189887',
    sameAs: ['https://t.me/galoperidools'],
    areaServed: { '@type': 'Country', name: 'Belarus' },
    contactPoint: {
      '@type': 'ContactPoint',
      contactType: 'customer service',
      email: 'kirill.volkov.by@gmail.com',
      telephone: '+375298189887',
      availableLanguage: ['Russian', 'Belarusian', 'English'],
    },
  };
}

/** Полный head: уникальные метатеги, взаимные языковые ссылки и JSON-LD. */
export function seoMetadata(
  locale,
  path,
  catalog,
  { title, description, project = false, service, verification = {} } = {},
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
  if (!project) {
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
<meta name="robots" content="${project ? 'noindex,follow' : 'index,follow,max-image-preview:large'}">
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

/** Самостоятельная страница услуги: без app.js, iframe и скрытого контента. */
export function servicePage(locale, service, catalog, projects) {
  const words = catalog.ui;
  const path = 'services/' + service.slug + '/';
  const home = localePath(locale);
  const cards = (items) =>
    items
      .map(
        ([title, text]) =>
          `<article class="service-detail-card"><h3>${escapeHtml(title)}</h3><p>${escapeHtml(text)}</p></article>`,
      )
      .join('');
  const examples = service.examples.map((id) => projects.find((project) => project.id === id));
  if (examples.some((project) => !project))
    throw Error('Unknown example in service ' + service.slug);
  return `<!doctype html><html lang="${locale}" data-theme="dark"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="theme-color" content="#111713">
<script src="/theme-init.js"></script><link rel="icon" href="/assets/favicon.svg?v=2" type="image/svg+xml">
<link rel="stylesheet" href="/style.css"><link rel="stylesheet" href="/appearance.css"><link rel="stylesheet" href="/seo.css"><script defer src="/preferences.js"></script>
</head><body class="studio-page service-page"><a class="skip-link" href="#service-content">${escapeHtml(words.deliverables)}</a>
<header class="header wrap service-header"><a class="wordmark" href="${home}" aria-label="itmakers — ${escapeHtml(words.home)}">${brand}</a><div class="header-actions">${preferencesMarkup(path, locale)}</div></header>
<main id="service-content"><section class="wrap service-hero"><nav class="service-breadcrumbs" aria-label="${escapeHtml(words.home)}"><a href="${home}">${escapeHtml(words.home)}</a><span aria-hidden="true">/</span><span aria-current="page">${escapeHtml(service.name)}</span></nav>
<span class="eyebrow">itmakers · ${escapeHtml(words.region)}</span><h1>${escapeHtml(service.heading)}</h1><p class="service-lead">${escapeHtml(service.intro)}</p>
<div class="service-actions"><a class="button" href="https://t.me/galoperidools" target="_blank" rel="noopener noreferrer">${escapeHtml(words.discuss)}</a><a class="text-link" href="mailto:kirill.volkov.by@gmail.com">${escapeHtml(words.email)}</a></div>
<div class="service-fit"><h2>${escapeHtml(words.forWhom)}</h2><p>${escapeHtml(service.fit)}</p></div></section>
<section class="wrap service-section" aria-labelledby="service-scope"><h2 id="service-scope">${escapeHtml(words.deliverables)}</h2><div class="service-detail-grid">${cards(service.deliverables)}</div></section>
<section class="wrap service-section" aria-labelledby="service-process"><h2 id="service-process">${escapeHtml(words.process)}</h2><div class="service-process-grid">${cards(service.process)}</div></section>
${examples.length ? `<section class="wrap service-section" aria-labelledby="service-examples"><h2 id="service-examples">${escapeHtml(words.examples)}</h2><div class="service-example-links">${examples.map((project) => `<a href="${localePath(locale, 'projects/' + project.id + '/')}"><strong>${escapeHtml(project.name)}</strong><span>${escapeHtml(project.description)}</span></a>`).join('')}</div></section>` : ''}
<section class="wrap service-section" aria-labelledby="service-questions"><h2 id="service-questions">${escapeHtml(words.faq)}</h2><div class="service-faq">${service.faq.map(([question, answer]) => `<details><summary>${escapeHtml(question)}</summary><p>${escapeHtml(answer)}</p></details>`).join('')}</div></section>
<section class="wrap service-section"><h2>${escapeHtml(words.related)}</h2>${serviceLinks(locale, catalog, service.slug)}</section>
<section class="wrap service-contact"><h2>${escapeHtml(words.contact)}</h2><p>${escapeHtml(words.contactText)}</p><a class="button" href="https://t.me/galoperidools" target="_blank" rel="noopener noreferrer">Telegram @galoperidools</a><div class="service-contacts"><a href="mailto:kirill.volkov.by@gmail.com">kirill.volkov.by@gmail.com</a><a href="tel:+375298189887">+375 29 818-98-87</a></div></section></main>
<footer class="footer wrap service-footer"><a class="wordmark" href="${home}">it<span>makers</span></a><p>${escapeHtml(words.footer)}</p><a href="${home}#projects">${escapeHtml(words.examples)}</a></footer></body></html>`;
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
