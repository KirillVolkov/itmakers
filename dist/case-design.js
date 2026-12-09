/**
 * @file Предметное наполнение сайтов и приложений: фотографии, условия и FAQ.
 *
 * Берёт переведённые данные из ITMAKERS_CASES. Общий код не проходит строковую локализацию;
 * все пользовательские тексты поступают из каталога и экранируются перед вставкой.
 */
(() => {
  'use strict';
  const catalog = window.ITMAKERS_CASES;
  if (!catalog) return;
  const esc = (value) =>
    String(value ?? '').replace(
      /[&<>"']/g,
      (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c],
    );
  const ui = catalog.ui;
  const photos = {
    les: ['forest', 'cases/forest-interior'],
    lumi: ['beauty', 'cases/lumi-studio'],
    titan: ['industrial', 'cases/titan-lathe'],
    osnova: ['cases/osnova-interior', 'cases/osnova-interior'],
    detal: ['cases/detal-parts', 'cases/garage-workshop'],
    garage: ['cases/garage-workshop', 'cases/detal-parts'],
    nord: ['nord', 'cases/forest-interior'],
    bueno: ['coffee', 'cases/bueno-pastry'],
    pulse: ['cases/pulse-training', 'cases/pulse-training'],
    anna: ['cases/anna-portrait', 'cases/anna-portrait'],
    maki: ['cases/maki-set'],
    lapa: ['cases/lapa-grooming'],
    nestra: ['cases/nestra-interior'],
  };
  const image = (name, alt, classes = '', priority = false) =>
    '<img class="' +
    classes +
    '" src="/assets/' +
    name +
    '.jpg" alt="' +
    esc(alt) +
    '" width="1200" height="800" ' +
    (priority ? 'fetchpriority="high"' : 'loading="lazy"') +
    '>';
  const facts = (c) =>
    '<dl class="case-facts">' +
    c.facts
      .map(([value, label]) => '<div><dt>' + esc(value) + '</dt><dd>' + esc(label) + '</dd></div>')
      .join('') +
    '</dl>';
  const questions = (c) =>
    '<div class="case-questions">' +
    c.faq
      .map(
        ([q, a]) =>
          '<details><summary>' +
          esc(q) +
          '<span aria-hidden="true">+</span></summary><p>' +
          esc(a) +
          '</p></details>',
      )
      .join('') +
    '</div>';
  const details = (c) =>
    c.details
      .map(
        ([title, text], i) =>
          '<article><span class="case-number">0' +
          (i + 1) +
          '</span><h3>' +
          esc(title) +
          '</h3><p>' +
          esc(text) +
          '</p></article>',
      )
      .join('');

  /** Возвращает полный HTML сайта, сохраняя блок interaction и его ID для прикладной логики. */
  window.ITMAKERS_CASE_SHELL = (p, interaction, title) => {
    const c = catalog.projects[p.id];
    const action = c.contact[4];
    return (
      '<header class="demo-nav demo-wrap"><a class="demo-brand" href="#">' +
      esc(p.brand) +
      '</a><nav aria-label="' +
      esc(c.nav[0]) +
      '"><a href="#about">' +
      esc(c.nav[0]) +
      '</a><a href="#details">' +
      esc(c.nav[1]) +
      '</a><a href="#contact">' +
      esc(c.nav[3]) +
      '</a></nav><a class="demo-nav-cta" href="#try">' +
      esc(c.nav[2]) +
      ' ↗</a></header><main class="case-page">' +
      '<section class="demo-hero">' +
      image(photos[p.id][0], c.eyebrow, 'demo-hero-image', true) +
      '<div class="demo-wrap demo-hero-content"><span class="demo-eyebrow">' +
      esc(c.eyebrow) +
      '</span><h1>' +
      c.heading.map(esc).join('<br>') +
      '</h1><p>' +
      esc(c.hero) +
      '</p><a class="demo-button" href="#try">' +
      esc(action) +
      ' <span aria-hidden="true">↗</span></a></div><span class="hero-side-note">' +
      esc(c.contact[3]) +
      '</span></section>' +
      '<div class="demo-wrap case-facts-wrap">' +
      facts(c) +
      '</div><section class="demo-about demo-wrap" id="about"><h2>' +
      esc(c.intro) +
      '</h2><div><p>' +
      esc(c.body) +
      '</p><a class="case-text-link" href="#try">' +
      esc(c.nav[2]) +
      ' <span aria-hidden="true">↗</span></a></div></section>' +
      '<section class="case-story demo-wrap" id="details"><figure>' +
      image(photos[p.id][1], c.storyTitle) +
      '<figcaption>' +
      esc(c.nav[1]) +
      ' / ' +
      esc(p.brand) +
      '</figcaption></figure><div class="case-story-copy"><span class="demo-eyebrow">' +
      esc(c.nav[1]) +
      '</span><h2>' +
      esc(c.storyTitle) +
      '</h2><p>' +
      esc(c.storyText) +
      '</p></div></section><section class="case-details demo-wrap" aria-label="' +
      esc(ui.details) +
      '">' +
      details(c) +
      '</section>' +
      '<section class="demo-interaction demo-wrap" id="try"><span class="demo-eyebrow">' +
      esc(c.nav[2]) +
      '</span><h2>' +
      esc(title) +
      '</h2>' +
      interaction +
      '</section>' +
      '<section class="case-faq demo-wrap"><div><span class="demo-eyebrow">' +
      esc(ui.questions) +
      '</span><h2>' +
      esc(c.nav[3]) +
      '<br><span aria-hidden="true">↘</span></h2></div>' +
      questions(c) +
      '</section>' +
      '<section class="case-contact" id="contact"><div class="demo-wrap"><div><span class="demo-eyebrow">' +
      esc(p.brand) +
      ' / ' +
      esc(c.nav[3]) +
      '</span><h2>' +
      esc(c.contact[0]) +
      '</h2><p>' +
      esc(c.contact[1]) +
      '</p><a class="demo-button" href="#try">' +
      esc(action) +
      ' ↗</a></div><dl><div><dt>' +
      esc(ui.location) +
      '</dt><dd>' +
      esc(c.contact[2]) +
      '</dd></div><div><dt>' +
      esc(ui.hours) +
      '</dt><dd>' +
      esc(c.contact[3]) +
      '</dd></div></dl></div></section></main>' +
      '<footer class="demo-footer demo-wrap"><strong>' +
      esc(p.brand) +
      '</strong><span>' +
      esc(c.eyebrow) +
      '</span><a href="../../#projects" target="_top">itmakers ↗</a></footer>'
    );
  };

  /** Возвращает страницу сведений о бизнесе из локализованного каталога. */
  window.ITMAKERS_APP_STORY = (id) => {
    const c = catalog.projects[id];
    return (
      '<div class="app-greeting"><span>' +
      esc(c.eyebrow) +
      '</span><h1>' +
      c.heading.map(esc).join('<br>') +
      '</h1><p>' +
      esc(c.hero) +
      '</p></div>' +
      image(photos[id][0], c.eyebrow, 'case-app-photo') +
      facts(c) +
      '<section class="case-app-story"><h2>' +
      esc(c.storyTitle) +
      '</h2><p>' +
      esc(c.storyText) +
      '</p>' +
      details(c) +
      '</section><section class="case-app-faq"><h2>' +
      esc(ui.questions) +
      '</h2>' +
      questions(c) +
      '</section><div class="case-app-location"><strong>' +
      esc(c.contact[2]) +
      '</strong><span>' +
      esc(c.contact[3]) +
      '</span></div>'
    );
  };

  /**
   * Дополняет уже созданный экран приложения. Вызывается после каждого shell, иначе детали исчезнут.
   * @param {HTMLElement} root Корень интерфейса.
   * @param {string} id ID проекта.
   * @param {string} tab Активная вкладка.
   * @param {{hidden?: boolean, limit?: number, spending?: number}} state Состояние FINANCE.
   */
  window.ITMAKERS_APP_DECORATE = (root, id, tab, state = {}) => {
    const c = catalog.projects[id],
      content = root.querySelector('.app-content');
    const greeting = content.querySelector('.app-greeting');
    const first = {
      maki: 'menu',
      lapa: 'booking',
      nestra: 'home',
      market: 'catalog',
      finance: 'overview',
    }[id];
    if (tab === first && greeting) {
      greeting.innerHTML =
        '<span>' +
        esc(c.eyebrow) +
        '</span><h1>' +
        c.heading.map(esc).join('<br>') +
        '</h1>' +
        (id === 'maki' || id === 'market' || id === 'finance' ? '' : '<p>' + esc(c.hero) + '</p>');
    }
    if (id === 'maki' && tab === 'menu') {
      const feature = content.querySelector('.sushi-feature');
      feature.innerHTML =
        image('cases/maki-set', c.storyTitle, '', true) +
        '<span>' +
        esc(c.facts[0][0]) +
        '<br><b>' +
        esc(c.facts[0][1]) +
        '</b></span>';
      feature.insertAdjacentHTML(
        'afterend',
        '<div class="case-delivery-line"><span class="case-online-dot"></span>' +
          esc(ui.openNow) +
          '<span>·</span>' +
          esc(c.facts[2][0]) +
          '</div>',
      );
    }
    if (id === 'maki' && tab === 'cart') {
      const form = content.querySelector('#sushi-order');
      if (form)
        form
          .querySelector('button')
          .insertAdjacentHTML(
            'beforebegin',
            '<label>' +
              esc(ui.orderNote) +
              '<textarea name="notes" maxlength="300" placeholder="' +
              esc(ui.orderPlaceholder) +
              '"></textarea></label>',
          );
      content.insertAdjacentHTML(
        'beforeend',
        '<div class="case-app-note"><strong>' +
          esc(ui.delivery) +
          '</strong><p>' +
          esc(c.details[0][1]) +
          '</p></div>',
      );
    }
    if (id === 'lapa' && tab === 'booking') {
      greeting.insertAdjacentHTML(
        'afterend',
        '<figure class="case-lapa-photo">' +
          image(photos.lapa[0], ui.petCare) +
          '<figcaption>' +
          esc(ui.petCare) +
          '</figcaption></figure>',
      );
      content.insertAdjacentHTML(
        'beforeend',
        '<section class="case-app-faq"><h2>' +
          esc(ui.questions) +
          '</h2>' +
          questions(c) +
          '</section><div class="case-app-location"><strong>' +
          esc(c.contact[2]) +
          '</strong><span>' +
          esc(c.contact[3]) +
          '</span></div>',
      );
    }
    if (id === 'nestra') {
      if (tab === 'home')
        greeting.insertAdjacentHTML(
          'afterend',
          '<div class="case-home-view">' +
            image(photos.nestra[0], ui.homeAddress) +
            '<span>' +
            esc(ui.homeAddress) +
            '<small>' +
            esc(ui.homeStatus) +
            '</small></span></div><div class="case-home-telemetry"><div><strong>42%</strong><span>' +
            esc(ui.humidity) +
            '</span></div><div><strong>12 / 12</strong><span>' +
            esc(ui.devicesOnline) +
            '</span></div></div>',
        );
      content.insertAdjacentHTML(
        'beforeend',
        '<div class="case-sync"><span class="case-online-dot"></span>' +
          esc(ui.lastSync) +
          '</div>',
      );
    }
    if (id === 'market' && tab === 'catalog') {
      const feature = content.querySelector('.market-feature');
      feature.querySelector('span').textContent = c.facts[1][0];
      content.insertAdjacentHTML(
        'beforeend',
        '<div class="case-app-note"><strong>' +
          esc(ui.seller) +
          '</strong><p>' +
          esc(ui.sellerName) +
          '</p><details><summary>' +
          esc(ui.returns) +
          '</summary><p>' +
          esc(ui.returnsText) +
          '</p></details></div>',
      );
    }
    if (id === 'market' && tab === 'cart')
      content.insertAdjacentHTML(
        'beforeend',
        '<div class="case-app-note"><strong>' +
          esc(ui.payment) +
          '</strong><p>' +
          esc(ui.paymentText) +
          '</p></div>',
      );
    if (id === 'finance') {
      const number = (n) =>
        state.hidden
          ? '••••'
          : new Intl.NumberFormat(document.documentElement.lang, {
              maximumFractionDigits: 2,
            }).format(n) + ' BYN';
      if (tab === 'overview') {
        const shortcuts = content.querySelector('.finance-shortcuts');
        shortcuts.insertAdjacentHTML(
          'afterend',
          '<section class="case-budget"><div><span>' +
            esc(ui.budget) +
            '</span><strong>' +
            number(state.spending) +
            '</strong></div><progress value="' +
            Math.min(state.spending, state.limit) +
            '" max="' +
            state.limit +
            '"></progress><p>' +
            esc(ui.available) +
            ' <b>' +
            number(Math.max(0, state.limit - state.spending)) +
            '</b></p></section>',
        );
      }
      content.insertAdjacentHTML(
        'beforeend',
        '<div class="case-app-note case-bank-help"><details><summary>' +
          esc(ui.bankHelp) +
          '</summary><p>' +
          esc(ui.bankHelpText) +
          '</p></details></div>',
      );
    }
  };
})();
