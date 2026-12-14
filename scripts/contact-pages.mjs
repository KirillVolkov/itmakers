/**
 * @file Общая форма, диалог главной и служебные страницы обращения.
 * Контакты берутся из data/contact.json, интерфейс — из contact-{locale}.json.
 * Служебные страницы остаются noindex и не попадают в sitemap.
 */
import { escapeHtml as esc, localePath } from './seo.mjs';
import { preferencesMarkup } from './preferences-markup.mjs';

const mark =
  '<svg class="brand-symbol" viewBox="0 0 32 32" aria-hidden="true"><path d="M3 3h16v6H9v10H3V3Zm26 26H13v-6h10V13h6v16ZM13 13h6v6h-6v-6Z"/></svg>';
const brand = '<span>it<span>makers</span></span><i aria-hidden="true">' + mark + '</i>';
const json = (value) => JSON.stringify(value).replace(/</g, '\\u003c');

/** Конфигурация содержит только публичные сведения; SMTP-пароли в сборку не передаются. */
export function contactConfig(locale, contacts, words, translate) {
  return {
    locale,
    ...contacts,
    types: contacts.types.map((item) => ({ ...item, label: translate(item.source, locale) })),
    words,
  };
}

export function contactMarkup(config) {
  return '<script type="application/json" id="contact-config">' + json(config) + '</script>';
}

function channels(config) {
  const { words, telegram, phone } = config;
  return `<div class="contact-channels"><a class="contact-channel" href="${esc(telegram.url)}" target="_blank" rel="noopener noreferrer"><span>${esc(words.telegram)}</span><strong>${esc(telegram.label)}</strong></a><a class="contact-channel" href="${esc(phone.href)}"><span>${esc(words.call)}</span><strong>${esc(phone.label)}</strong></a></div>`;
}

function form(config, id = 'contact-form') {
  const { words, types } = config;
  return `<div class="contact-form-heading"><h2>${esc(words.emailHeading)}</h2><p>${esc(words.emailNote.replace('{email}', config.email))}</p></div>
<form id="${id}" data-contact-form action="/api/contact" method="post">
<label>${esc(words.name)}<input name="name" autocomplete="name" placeholder="${esc(words.namePlaceholder)}" required maxlength="80"></label>
<label>${esc(words.contact)}<input name="contact" type="email" autocomplete="email" placeholder="${esc(words.contactPlaceholder)}" required maxlength="254"></label>
<label>${esc(words.type)}<select name="type">${types.map((item) => `<option value="${esc(item.id)}">${esc(item.label)}</option>`).join('')}</select></label>
<label>${esc(words.idea)}<textarea name="idea" rows="4" placeholder="${esc(words.ideaPlaceholder)}" required maxlength="2000"></textarea></label>
<div hidden aria-hidden="true"><label>Website<input name="website" tabindex="-1" autocomplete="off"></label></div>
<p class="contact-error" data-contact-error role="alert" hidden></p>
<button class="button dark" type="submit">${esc(words.submit)}</button><p class="form-hint">${esc(words.hint)}</p>
</form>`;
}

export function contactDialog(config) {
  const { words } = config;
  return `<dialog class="brief-dialog contact-dialog" id="brief-dialog" aria-labelledby="brief-title"><button class="close-button brief-close" data-close="brief-dialog" aria-label="${esc(words.close)}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18"/></svg></button><div class="brief-intro"><span class="eyebrow">${esc(words.eyebrow)}</span><h2 id="brief-title">${esc(words.title)}</h2><p>${esc(words.lead)}</p>${channels(config)}</div><div class="brief-content">${form(config, 'brief-form')}</div></dialog>`;
}

/** Самостоятельные contact/ и thank-you/ существуют на всех языках и в обеих темах. */
export function contactPage(config, thankYou = false) {
  const { locale, words } = config;
  const pagePath = thankYou ? 'thank-you/' : 'contact/';
  const content = thankYou
    ? `<section class="contact-receipt" data-contact-receipt><span class="contact-receipt-mark" aria-hidden="true">${mark}</span><p class="eyebrow" data-receipt-caption>itmakers</p><h1 data-receipt-title>${esc(words.neutralTitle)}</h1><p class="contact-receipt-text" data-receipt-text>${esc(words.neutralText)}</p><div class="contact-page-actions"><a class="button primary" href="${localePath(locale, 'contact/')}" data-receipt-action>${esc(words.newRequest)}</a><a class="text-link" href="${localePath(locale)}#services">${esc(words.services)}</a></div>${channels(config)}</section>`
    : `<section class="contact-page-grid"><div class="contact-page-intro"><span class="eyebrow">${esc(words.eyebrow)}</span><h1>${esc(words.title)}</h1><p class="service-lead">${esc(words.lead)}</p>${channels(config)}</div><div class="brief-content contact-page-form">${form(config)}</div></section>`;
  return `<!doctype html><html lang="${locale}" data-theme="dark"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${esc(thankYou ? words.successTitle + ' — itmakers' : words.pageTitle)}</title><meta name="description" content="${esc(words.description)}"><script src="/theme-init.js"></script><link rel="icon" href="/assets/favicon.svg" type="image/svg+xml"><link rel="stylesheet" href="/style.css"><link rel="stylesheet" href="/appearance.css"><link rel="stylesheet" href="/seo.css"><link rel="stylesheet" href="/contact.css"><script defer src="/preferences.js"></script><script defer src="/contact-form.js"></script>${contactMarkup(config)}</head><body class="studio-page contact-page"><header class="header wrap service-header"><a class="wordmark" href="${localePath(locale)}" aria-label="itmakers">${brand}</a><div class="header-actions">${preferencesMarkup(pagePath, locale, true)}<a class="text-link" href="${localePath(locale)}">${esc(words.home)}</a></div></header><main class="wrap">${content}</main><footer class="wrap contact-page-footer"><span>itmakers</span><a href="${localePath(locale)}">${esc(words.home)}</a></footer></body></html>`;
}
