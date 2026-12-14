/**
 * @file Отправка почтовой заявки и подтверждение результата.
 * Telegram и tel — обычные ссылки. Успех показывается только после HTTP-подтверждения
 * SMTP-сервиса. Текст заявки остаётся в форме при ошибке; в storage хранится только
 * короткая квитанция без имени, контакта или сообщения.
 */
(() => {
  'use strict';
  const element = document.getElementById('contact-config');
  if (!element) return;
  const config = JSON.parse(element.textContent);
  const { words, locale } = config;
  // Одно выражение из публичной конфигурации используется также Python API.
  const emailPattern = new RegExp(config.emailPattern);
  const receiptKey = 'itmakers.contact.receipt';
  const isLocal = ['localhost', '127.0.0.1', '[::1]'].includes(location.hostname);
  const endpoint =
    isLocal || location.origin === config.apiOrigin
      ? '/api/contact'
      : config.apiOrigin + '/api/contact';

  /** Возврат разрешён только на наши главные и страницы услуг; произвольных редиректов нет. */
  function safeReturn(value) {
    try {
      const url = new URL(value, location.origin);
      return url.origin === location.origin &&
        /^\/(ru|be|en)\/(?:services\/[a-z-]+\/)?$/.test(url.pathname)
        ? url.pathname
        : '/' + locale + '/';
    } catch {
      return '/' + locale + '/';
    }
  }

  for (const form of document.querySelectorAll('[data-contact-form]')) {
    const button = form.querySelector('[type="submit"]');
    const error = form.querySelector('[data-contact-error]');
    const email = form.elements.contact;
    const validateEmail = () => {
      const value = email.value.trim();
      email.setCustomValidity(value && !emailPattern.test(value) ? words.errors.email : '');
    };
    email.addEventListener('input', validateEmail);
    email.addEventListener('change', validateEmail);
    let requestId = '',
      fingerprint = '';
    const params = new URLSearchParams(location.search);
    const selected = config.types.find((item) => item.id === params.get('service'));
    if (selected) form.elements.type.value = selected.id;

    form.addEventListener('submit', async (event) => {
      event.preventDefault();
      if (form.dataset.sending === 'true') return;
      const fields = new FormData(form);
      const data = Object.fromEntries(
        ['name', 'contact', 'type', 'idea', 'website'].map((key) => [
          key,
          String(fields.get(key) || '').trim(),
        ]),
      );
      error.hidden = true;
      if (!data.name || !data.idea) {
        error.textContent = words.errors.validation;
        error.hidden = false;
        return;
      }
      if (!emailPattern.test(data.contact)) {
        error.textContent = words.errors.email;
        error.hidden = false;
        email.focus();
        return;
      }
      const content = JSON.stringify(data);
      // Повтор после сетевой ошибки использует тот же ID в 30-минутном окне сервера.
      if (content !== fingerprint || !requestId) {
        requestId = crypto.randomUUID();
        fingerprint = content;
      }
      data.requestId = requestId;
      data.locale = locale;
      data.source = safeReturn(params.get('from') || location.pathname);
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 30000);
      form.dataset.sending = 'true';
      form.setAttribute('aria-busy', 'true');
      button.disabled = true;
      button.textContent = words.sending;
      try {
        const response = await fetch(endpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(data),
          signal: controller.signal,
          credentials: 'omit',
        });
        const result = await response.json();
        if (!response.ok || result.ok !== true || result.requestId !== requestId) {
          const code =
            result.error === 'rate_limit'
              ? 'rate_limit'
              : result.error === 'validation'
                ? 'validation'
                : result.error === 'pending'
                  ? 'pending'
                  : 'unavailable';
          throw Object.assign(new Error(code), { contactCode: code });
        }
        const receipt = {
          sentAt: Date.now(),
          requestId,
          returnTo: safeReturn(params.get('from') || location.pathname),
        };
        try {
          sessionStorage.setItem(receiptKey, JSON.stringify(receipt));
        } catch {
          /* Успешный ответ остаётся источником истины при отключённом storage. */
        }
        form.reset();
        // В URL передаётся только случайный ID. При запрете storage его проверит сервер.
        location.assign('/' + locale + '/thank-you/?request=' + encodeURIComponent(requestId));
      } catch (failure) {
        error.textContent = words.errors[failure.contactCode || 'network'];
        error.hidden = false;
        error.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      } finally {
        clearTimeout(timer);
        delete form.dataset.sending;
        form.removeAttribute('aria-busy');
        button.disabled = false;
        button.textContent = words.submit;
      }
    });
  }

  const receiptPage = document.querySelector('[data-contact-receipt]');
  if (receiptPage) {
    let receipt;
    try {
      receipt = JSON.parse(sessionStorage.getItem(receiptKey));
    } catch {
      /* Прямой вход остаётся нейтральным. */
    }
    function showReceipt(receipt) {
      receiptPage.querySelector('[data-receipt-title]').textContent = words.successTitle;
      receiptPage.querySelector('[data-receipt-text]').textContent = words.successText;
      receiptPage.querySelector('[data-receipt-caption]').textContent = words.successCaption;
      const action = receiptPage.querySelector('[data-receipt-action]');
      action.href = safeReturn(receipt.returnTo).replace(/^\/(ru|be|en)\//, '/' + locale + '/');
      action.textContent = action.pathname.includes('/services/') ? words.back : words.home;
      receiptPage.classList.add('is-sent');
    }
    const requestId = new URLSearchParams(location.search).get('request');
    if (
      receipt &&
      receipt.requestId === requestId &&
      /^[a-f0-9-]{36}$/.test(receipt.requestId) &&
      Date.now() - receipt.sentAt >= 0 &&
      Date.now() - receipt.sentAt < 30 * 60 * 1000
    ) {
      showReceipt(receipt);
    } else if (/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/.test(requestId || '')) {
      fetch(endpoint + '/receipt/' + requestId, { credentials: 'omit' })
        .then(async (response) => (response.ok ? response.json() : null))
        .then((result) => {
          if (result?.ok === true && result.requestId === requestId)
            showReceipt({ returnTo: '/' + locale + '/' });
        })
        .catch(() => {
          /* Недоступная или просроченная квитанция не выдаётся за отправку. */
        });
    }
  }
})();
