/**
 * @file Чистая разметка карточек портфолио, общая для сборки и фильтроat at браузере.
 *
 * Не обращается к DOM. Сборщик исполняет файл at vm с ITMAKERS_CASES, поэтому перatая
 * сетка уже находится at HTML. app.js использует ту же функцию после atыбора фильтра.
 */
(() => {
  'use strict';
  const esc = (value) =>
    String(value ?? '').replace(
      /[&<>"']/g,
      (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c],
    );
  /** Создаёт статичный экран телефона atнутри minиатюры, без интерактиatных обработчикоat. */
  function miniPhone(p, second) {
    let content = '';
    if (p.id === 'maki')
      content = second
        ? '<small>Your order</small><strong>Cart</strong><div class="phone-row">Philadelphia <b>× 2</b></div><div class="phone-row">Salmon nigiri <b>× 1</b></div><div class="phone-row">Ginger <b>× 1</b></div><img src="/assets/cases/maki-rolls.jpg" alt=""><div class="phone-total">Your order <b>In your cart</b></div>'
        : '<small>Restaurant delivery</small><strong>Rolls<br>with delivery.</strong><div class="phone-pills"><i>Rolls</i><i>Sets</i><i>Nigiri</i></div><img src="/assets/cases/maki-rolls.jpg" alt=""><span class="phone-label">Classic Philadelphia</span><div class="phone-total">Choose <b>+</b></div>';
    if (p.id === 'lapa')
      content = second
        ? '<small>Salon services</small><strong>Choose<br>a service and time.</strong><div class="phone-row">Full grooming <b>✓</b></div><div class="phone-row">Wash and dry <b>✓</b></div><span class="phone-label">Choose a time</span><div class="phone-pills"><i>10:00</i><i>12:30</i><i>15:00</i></div><div class="phone-dog"><img src="/assets/cases/lapa-grooming.jpg" alt=""></div>'
        : '<small>Grooming appointment</small><strong>Book<br>care for your pet.</strong><div class="phone-dog"><img src="/assets/cases/lapa-grooming.jpg" alt=""></div><span class="phone-label">Bublik · corgi</span><div class="phone-row">Book care <b>+</b></div>';
    if (p.id === 'nestra')
      content = second
        ? '<small>Living room devices</small><strong>Lights, climate<br>and curtains.</strong><div class="phone-light">☀</div><div class="phone-device-grid"><span>Lights<br>On</span><span>Curtains<br>Open</span><span>Climate<br>22°C</span><span>Scene<br>At home</span></div>'
        : '<small>Living room · NESTRA</small><strong>My home</strong><div class="phone-pills"><i>At home</i><i>Away</i><i>Night</i></div><div class="phone-dial"><b>22°</b></div><div class="phone-row">Lighting <b>65%</b></div><div class="phone-row">Curtains <b>Open</b></div>';
    if (p.id === 'market')
      content = second
        ? '<small>Your purchases</small><strong>Cart</strong><div class="market-mini-art"><img src="/assets/cases/headphones-photo.jpg" alt=""><img src="/assets/cases/lamp-photo.jpg" alt=""></div><div class="phone-row">Wave headphones <b>249 BYN</b></div><div class="phone-row">Glow lamp <b>139 BYN</b></div><div class="phone-total">Total <b>388 BYN</b></div>'
        : '<small>Electronics, home and everyday essentials</small><strong>Finds<br>for every day.</strong><div class="phone-pills"><i>All</i><i>Electronics</i><i>Home</i></div><div class="market-mini-art"><img src="/assets/cases/headphones-photo.jpg" alt=""><img src="/assets/cases/backpack-photo.jpg" alt=""></div><span class="phone-label">Wave headphones</span><div class="phone-total">249 BYN <b>+</b></div>';
    if (p.id === 'finance')
      content = second
        ? '<small>Your spending</small><strong>410,80 BYN</strong><div class="phone-mini-chart"><i></i><i></i><i></i><i></i><i></i></div><div class="phone-row">Shopping <b>334,40</b></div><div class="phone-row">Transport <b>42,00</b></div><div class="phone-row">Café <b>14,50</b></div>'
        : '<small>Account overview</small><strong>Your finances</strong><div class="phone-bank-card"><span>finance</span><strong>24 680,50</strong><small>BYN &nbsp; •••• 4812</small></div><div class="phone-row">Cards and limits <b>+</b></div><div class="phone-row">Transaction history <b>+</b></div>';
    // Обложка показыatает тот же продукт и его предметные данные, Thuо открыatаемый экран.
    const live = window.ITMAKERS_CASES?.experience?.[p.id];
    if (live && !second) {
      content = content.replace(
        /<strong>[\s\S]*?<\/strong>/,
        '<strong class="phone-live-greeting">' + esc(live.greeting) + '</strong>',
      );
      if (p.id === 'maki')
        content = content.replace(
          /<small>[\s\S]*?<\/small>/,
          '<small>' + esc(live.address) + '</small>',
        );
      if (p.id === 'market')
        content = content.replace(
          /<small>[\s\S]*?<\/small>/,
          '<small>' + esc(live.destination) + '</small>',
        );
      if (p.id === 'nestra')
        content = content.replace(
          '<div class="phone-pills">',
          '<img class="phone-live-room" src="/assets/cases/nestra-interior.jpg" alt=""><div class="phone-pills">',
        );
    }
    if (p.id === 'lapa' && second)
      content = content.replace('/lapa-grooming.jpg', '/lapa-luna.jpg');
    return (
      '<div class="mini-phone phone-' +
      p.id +
      (second ? ' second' : '') +
      '"><div class="mini-phone-content">' +
      content +
      '</div></div>'
    );
  }
  /** Строит обложку websiteа или пару телефоноat для карточки projectа. */
  function scene(p) {
    const content = window.ITMAKERS_CASES?.projects[p.id];
    if (content) p = { ...p, eyebrow: content.eyebrow, lines: content.heading };
    if (p.category === 'apps')
      return (
        '<div class="scene scene-app scene-' +
        p.id +
        '" aria-hidden="true"><span class="app-background-brand">' +
        p.brand +
        '</span>' +
        miniPhone(p, false) +
        miniPhone(p, true) +
        '</div>'
      );
    return (
      '<div class="scene scene-site scene-' +
      p.id +
      '" aria-hidden="true">' +
      (p.image
        ? '<img class="scene-image" src="/assets/' +
          p.image +
          '.jpg" alt="" width="1536" height="1024" loading="lazy">'
        : '<div class="scene-art art-' + p.id + '"></div>') +
      '<div class="scene-header"><span class="scene-brand">' +
      p.brand +
      '</span><small>About us &nbsp; Services &nbsp; Contact</small></div><div class="scene-copy"><span>' +
      p.eyebrow +
      '</span><div class="scene-title">' +
      p.lines.map((l) => '<span>' + l + '</span>').join('') +
      '</div><span class="scene-button">' +
      {
        les: 'Choose your home',
        lumi: 'Book',
        titan: 'Open catalog',
        osnova: 'Get a project estimate',
        detal: 'Find a part',
        garage: 'Book a service',
        bueno: 'View menu',
        pulse: 'To your workout',
        anna: 'Get to know me',
        nord: 'View projects',
      }[p.id] +
      '</span></div></div>'
    );
  }
  /** Возatращает карточку с обычными ссылками, достуMonыми без JavaScript. */
  function card(p) {
    return (
      '<article class="project-card"><a class="project-thumb thumb-' +
      p.id +
      '" href="projects/' +
      p.id +
      '/" data-project="' +
      p.id +
      '" aria-label="Open ' +
      p.name +
      '">' +
      scene(p) +
      '</a><div class="project-caption"><div><h3><a href="projects/' +
      p.id +
      '/" data-project="' +
      p.id +
      '">' +
      p.name +
      '</a></h3><p>' +
      p.type +
      '</p></div></div><p class="project-description">' +
      p.description +
      '</p></article>'
    );
  }
  window.ITMAKERS_CARDS = { card };
})();
