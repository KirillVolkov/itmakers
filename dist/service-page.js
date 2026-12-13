/**
 * @file Просмотр примеров на странице услуги без ухода с предложения.
 *
 * Обычные href работают и без JS. Скрипт перехватывает только простой клик по внутреннему
 * примеру, открывает уже существующую страницу в iframe и возвращает фокус при закрытии.
 * Обращения не отправляются: кнопка из примера переводит к контактам этой услуги.
 */
(() => {
  'use strict';
  const dialog = document.querySelector('#service-preview-dialog');
  if (!dialog || typeof dialog.showModal !== 'function') return;
  const frame = dialog.querySelector('[data-service-frame]');
  const viewport = dialog.querySelector('[data-service-viewport]');
  const title = dialog.querySelector('#service-preview-title');
  const separate = dialog.querySelector('[data-open-service-example]');
  const contact = document.querySelector('#service-contact');
  let opener = null;
  let goToContact = false;

  /** Разрешает только страницы примеров на текущем origin; query/hash не теряются. */
  function openExample(link) {
    const url = new URL(link.href, location.href);
    if (
      url.origin !== location.origin ||
      !/^\/(?:ru|be|en)\/projects\/[a-z-]+\/$/.test(url.pathname)
    )
      return false;
    opener = link;
    const card = link.closest('.project-card');
    const name =
      card?.querySelector('h3')?.textContent?.trim() ||
      link.getAttribute('aria-label') ||
      dialog.dataset.frameLabel;
    title.textContent = name;
    frame.title = name + ' — ' + dialog.dataset.frameLabel;
    frame.src = url.href;
    separate.href = url.href;
    viewport.classList.toggle('mobile', card?.dataset.previewKind === 'apps');
    goToContact = false;
    if (!dialog.open) dialog.showModal();
    document.body.classList.add('modal-open');
    return true;
  }
  function discussExample() {
    goToContact = true;
    dialog.close();
  }
  document.addEventListener('click', (event) => {
    const link = event.target.closest('a[data-service-example]');
    if (
      link &&
      !event.ctrlKey &&
      !event.metaKey &&
      !event.shiftKey &&
      !event.altKey &&
      event.button === 0
    ) {
      if (openExample(link)) event.preventDefault();
    }
  });
  dialog
    .querySelector('[data-close-service-example]')
    .addEventListener('click', () => dialog.close());
  dialog.querySelector('[data-service-contact]').addEventListener('click', discussExample);
  dialog.addEventListener('click', (event) => {
    if (event.target !== dialog) return;
    const box = dialog.getBoundingClientRect();
    if (
      event.clientX < box.left ||
      event.clientX > box.right ||
      event.clientY < box.top ||
      event.clientY > box.bottom
    )
      dialog.close();
  });
  dialog.addEventListener('close', () => {
    frame.src = 'about:blank';
    document.body.classList.remove('modal-open');
    if (goToContact && contact) {
      location.hash = 'service-contact';
      contact.querySelector('h2')?.focus({ preventScroll: true });
    } else opener?.focus({ preventScroll: true });
    goToContact = false;
  });
  // Тот же контракт, который используют кейсы на главной; сообщения чужих окон игнорируются.
  window.addEventListener('message', (event) => {
    if (
      dialog.open &&
      event.origin === location.origin &&
      event.source === frame.contentWindow &&
      event.data?.type === 'itmakers-brief'
    )
      discussExample();
  });
})();

/** Переключает готовые сценарии схемы. Содержимое остаётся доступным в статическом HTML. */
(() => {
  document.querySelectorAll('[data-service-visual]').forEach((figure) => {
    figure.addEventListener('click', (event) => {
      const button = event.target.closest('[data-service-scene]');
      if (!button || !figure.contains(button)) return;
      const index = button.dataset.serviceScene;
      figure
        .querySelectorAll('[data-service-scene]')
        .forEach((el) => el.setAttribute('aria-pressed', String(el === button)));
      figure.querySelectorAll('[data-service-panel]').forEach((panel) => {
        panel.hidden = panel.dataset.servicePanel !== index;
      });
    });
  });
})();
