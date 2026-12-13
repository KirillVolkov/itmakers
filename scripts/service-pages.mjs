/**
 * @file Самостоятельные страницы услуг для рекламы и поиска.
 *
 * Общие метаданные остаются в seo.mjs; предметный контент — в data/service-details-*.json.
 * Разметка примеров берётся из того же чистого renderer, что и на главной. Все секции,
 * ссылки и контакты доступны без JS; service-page.js добавляет только просмотр в диалоге.
 */
import { escapeHtml as esc, localePath, pageUrl, serviceLinks } from './seo.mjs';
import { serviceVisual } from './service-visuals.mjs';
import { preferencesMarkup } from './preferences-markup.mjs';
const mark =
  '<svg class="brand-symbol" viewBox="0 0 32 32" aria-hidden="true"><path d="M3 3h16v6H9v10H3V3Zm26 26H13v-6h10V13h6v16ZM13 13h6v6h-6v-6Z"/></svg>';
const brand = '<span>it<span>makers</span></span><i aria-hidden="true">' + mark + '</i>';
const list = (items, className = '') =>
  `<ul class="${className}">${items.map((item) => `<li>${esc(item)}</li>`).join('')}</ul>`;

/** Относительные ссылки renderer главной превращаются в постоянные адреса текущей локали. */
function projectCard(project, locale, detail, renderProject, featured = false) {
  const card = renderProject({
    ...project,
    description: detail.caseNotes[project.id] || project.description,
  });
  let html = card
    .replace(
      'class="project-card"',
      `class="project-card service-project-card" data-preview-kind="${esc(project.category)}"`,
    )
    .replaceAll('href="projects/', 'href="' + localePath(locale, 'projects/'))
    .replaceAll('data-project="', 'data-service-example data-project="');
  // Телефонные обложки содержат несколько фото; ниже первого экрана они загружаются лениво.
  if (!featured)
    html = html.replace(
      /<img\b(?![^>]*\bloading=)([^>]*)>/g,
      '<img loading="lazy" decoding="async"$1>',
    );
  else html = html.replace('loading="lazy"', 'loading="eager" fetchpriority="high"');
  return html;
}

/** Визуальные сценарии показывают принцип работы услуги, без фиктивных результатов клиентов. */
function showcase(locale, service, catalog, details, projects, renderProject) {
  const data = details.services[service.slug],
    ui = details.ui,
    view = data.showcase;
  if (view.kind === 'project') {
    const project = projects.find((item) => item.id === view.project);
    if (!project) throw Error('Missing hero project for ' + service.slug);
    return `<aside class="service-hero-visual service-hero-project" aria-label="${esc(catalog.ui.examples)}">${projectCard(project, locale, data, renderProject, true)}</aside>`;
  }
  let body = '';
  if (view.kind === 'assistant')
    body = `<div class="service-chat-question"><span>${esc(ui.question)}</span><p>${esc(view.question)}</p></div><div class="service-chat-context"><span>${esc(ui.context)}</span>${list(view.sources)}</div><div class="service-chat-answer"><span>${esc(ui.answer)}</span><p>${esc(view.answer)}</p></div><p class="service-visual-footer">${esc(view.footer)}</p>`;
  if (view.kind === 'search') {
    const example = catalog.services.find((item) => item.slug === 'web-development');
    body = `<div class="service-search-query">${esc(view.query)}</div><div class="service-search-result"><span>itmakers.by</span><strong>${esc(example.title)}</strong><p>${esc(example.description)}</p></div>${list(view.checks, 'service-search-checks')}`;
  }
  if (view.kind === 'support')
    body = `<div class="service-task-board">${view.tasks.map((task, index) => `<div class="service-task-column"><span>${esc([ui.request, ui.work, ui.review][index])}</span><div class="service-task-card">${mark}<p>${esc(task)}</p></div></div>`).join('')}</div><p class="service-visual-footer">${esc(view.footer)}</p>`;
  return `<aside class="service-hero-visual service-workbench service-workbench-${esc(view.kind)}" aria-label="${esc(ui.showcase)}"><div class="service-workbench-header">${mark}<strong>${esc(view.title)}</strong></div>${body}</aside>`;
}

/** Контент отдается как обычный HTML; метатеги и hreflang добавляет decoratePage сборщика. */
export function servicePage(locale, service, catalog, projects, details, renderProject) {
  const words = catalog.ui,
    ui = details.ui,
    data = details.services[service.slug];
  if (!data) throw Error('Missing service details: ' + locale + '/' + service.slug);
  const path = 'services/' + service.slug + '/',
    home = localePath(locale);
  const title = esc(service.heading);
  const mailBody = `${ui.mailGreeting} ${service.name}\n\n${data.brief.map((item) => item + '\n').join('\n')}\n${ui.mailPage} ${pageUrl(locale, path)}`;
  const mail =
    'mailto:kirill.volkov.by@gmail.com?subject=' +
    encodeURIComponent(service.name) +
    '&body=' +
    encodeURIComponent(mailBody);
  const cards = (items) =>
    items
      .map(
        ([heading, text]) =>
          `<article class="service-detail-card"><h3>${esc(heading)}</h3><p>${esc(text)}</p></article>`,
      )
      .join('');
  const examples = service.examples.map((id) => projects.find((project) => project.id === id));
  if (examples.some((project) => !project))
    throw Error('Unknown example in service ' + service.slug);
  const navigation = [
    ['service-formats', ui.navFormats],
    ['service-examples', ui.navExamples],
    ['service-scope', ui.navScope],
    ['service-process', ui.navProcess],
    ['service-questions', ui.navFaq],
  ];
  return `<!doctype html><html lang="${locale}" data-theme="dark"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="theme-color" content="#111713">
<script src="/theme-init.js"></script><link rel="icon" href="/assets/favicon.svg?v=2" type="image/svg+xml">
<link rel="stylesheet" href="/style.css"><link rel="stylesheet" href="/appearance.css"><link rel="stylesheet" href="/case-design.css"><link rel="stylesheet" href="/seo.css"><link rel="stylesheet" href="/service-illustrations.css"><script defer src="/preferences.js"></script><script defer src="/service-page.js"></script>
</head><body class="studio-page service-page"><a class="skip-link" href="#service-content">${esc(words.deliverables)}</a>
<header class="header wrap service-header"><a class="wordmark" href="${home}" aria-label="itmakers — ${esc(words.home)}">${brand}</a><div class="header-actions">${preferencesMarkup(path, locale)}</div></header>
<main id="service-content"><section class="wrap service-hero"><nav class="service-breadcrumbs" aria-label="${esc(words.home)}"><a href="${home}">${esc(words.home)}</a><span aria-hidden="true">/</span><span aria-current="page">${esc(service.name)}</span></nav>
<div class="service-hero-grid"><div class="service-hero-copy"><span class="eyebrow">itmakers · ${esc(words.region)}</span><h1>${title}</h1><p class="service-lead">${esc(service.intro)}</p><div class="service-actions"><a class="button" href="https://t.me/galoperidools" target="_blank" rel="noopener noreferrer">${esc(data.cta)}</a><a class="text-link" href="${esc(mail)}">${esc(words.email)}</a></div>${list(data.benefits, 'service-benefits')}</div>${showcase(locale, service, catalog, details, projects, renderProject)}</div></section>
<nav class="service-page-nav" aria-label="${esc(ui.nav)}"><div class="wrap service-page-nav-inner"><div class="service-section-links">${navigation.map(([id, label]) => `<a href="#${id}">${esc(label)}</a>`).join('')}</div><a class="service-nav-cta" href="#service-contact">${esc(data.cta)}</a></div></nav>
<section class="wrap service-section service-examples-section" id="service-examples" aria-labelledby="service-examples-title"><div class="service-section-heading"><span class="eyebrow">${esc(service.name)}</span><h2 id="service-examples-title">${esc(examples.length ? words.examples : ui.scenarios)}</h2><p>${esc(examples.length ? ui.examplesIntro : service.fit)}</p></div>${examples.length ? `<div class="project-grid service-project-grid">${examples.map((project) => projectCard(project, locale, data, renderProject)).join('')}</div>` : `${serviceVisual(service.slug, data)}<div class="service-scenario-grid">${data.scenarios.map((scenario) => `<article class="service-scenario"><h3>${esc(scenario.title)}</h3><p>${esc(scenario.text)}</p></article>`).join('')}</div>`}</section>
<section class="wrap service-section" id="service-formats" aria-labelledby="service-formats-title"><div class="service-section-heading"><h2 id="service-formats-title">${esc(ui.formats)}</h2>${examples.length ? `<p>${esc(service.fit)}</p>` : ''}</div><div class="service-formats-grid">${data.formats.map((format) => `<article class="service-format-card" id="${esc(format.id)}"><h3>${esc(format.title)}</h3><p>${esc(format.text)}</p>${list(format.features)}</article>`).join('')}</div></section>
<section class="wrap service-section" id="service-scope" aria-labelledby="service-scope-title"><h2 id="service-scope-title">${esc(words.deliverables)}</h2><div class="service-detail-grid">${cards(service.deliverables)}</div></section>
<section class="wrap service-section" id="service-process" aria-labelledby="service-process-title"><h2 id="service-process-title">${esc(words.process)}</h2><div class="service-process-grid">${cards(service.process)}</div></section>
<section class="wrap service-section service-results-section" aria-labelledby="service-results-title"><div class="service-results-panel"><div><span class="eyebrow">${esc(ui.resultLabel)}</span><h2 id="service-results-title">${esc(ui.results)}</h2></div>${list(data.results, 'service-results-list')}</div></section>
<section class="wrap service-section" aria-labelledby="service-estimate-title"><div class="service-estimate-grid"><div><h2 id="service-estimate-title">${esc(ui.estimate)}</h2><p>${esc(ui.priceNote)}</p></div>${list(data.factors, 'service-estimate-factors')}</div></section>
<section class="wrap service-section" id="service-questions" aria-labelledby="service-questions-title"><h2 id="service-questions-title">${esc(words.faq)}</h2><div class="service-faq">${[...service.faq, ...data.faq].map(([question, answer]) => `<details><summary>${esc(question)}</summary><p>${esc(answer)}</p></details>`).join('')}</div></section>
<section class="wrap service-contact" id="service-contact" aria-labelledby="service-contact-title"><div class="service-contact-panel"><div class="service-contact-copy"><span class="eyebrow">itmakers</span><h2 id="service-contact-title" tabindex="-1">${esc(words.contact)}</h2><p>${esc(words.contactText)}</p><a class="button" href="https://t.me/galoperidools" target="_blank" rel="noopener noreferrer">${esc(data.cta)}</a><div class="service-contacts"><a href="${esc(mail)}">kirill.volkov.by@gmail.com</a><a href="tel:+375298189887">+375 29 818-98-87</a></div></div><div class="service-brief-note"><h3>${esc(ui.brief)}</h3>${list(data.brief)}<p>${esc(ui.contactHint)}</p></div></div></section>
<section class="wrap service-section service-related"><h2>${esc(words.related)}</h2>${serviceLinks(locale, catalog, service.slug)}</section></main>
<footer class="footer wrap service-footer"><a class="wordmark" href="${home}">it<span>makers</span></a><p>${esc(words.footer)}</p><a href="${home}#projects">${esc(words.examples)}</a></footer>
<dialog class="project-dialog service-preview-dialog" id="service-preview-dialog" aria-labelledby="service-preview-title" data-frame-label="${esc(ui.previewTitle)}"><div class="project-toolbar"><div class="project-dialog-info"><strong id="service-preview-title">${esc(ui.previewTitle)}</strong></div><div class="toolbar-actions"><a data-open-service-example target="_blank" rel="noopener noreferrer">${esc(ui.openSeparately)}</a><button type="button" class="close-button" data-close-service-example aria-label="${esc(ui.close)}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18"/></svg></button></div></div><div class="preview-viewport" data-service-viewport><iframe title="${esc(ui.previewTitle)}" data-service-frame sandbox="allow-scripts allow-same-origin allow-forms allow-popups allow-top-navigation-by-user-activation"></iframe></div><div class="project-dialog-bottom"><button type="button" class="button compact" data-service-contact>${esc(ui.discussExample)}</button></div></dialog>
</body></html>`;
}
