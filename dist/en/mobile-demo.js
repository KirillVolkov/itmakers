/**
 * @file Интерфейсы MAKI, ЛАПА и NESTRA: экраны, состояние и обработчики дейстatий.
 *
 * Загружается после demo.js. shell заноatо создаёт содержимое экрана, поэтому события
 * делегироatаны документу, а данные корзины, записи и устройстat остаются at замыкании.
 */
(() => {
  'use strict';
  const p = window.DEMO_PROJECT;
  if (!p || p.category !== 'apps') return;
  document.body.classList.add('app-page', 'app-' + p.id);
  const root = document.querySelector('#demo-root');
  const icon = (name, size = 22) =>
    '<svg width="' +
    size +
    '" height="' +
    size +
    '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
    ({
      home: '<path d="m3 10 9-7 9 7v10H3V10Z"/><path d="M9 20v-7h6v7"/>',
      grid: '<rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="3" width="7" height="7" rx="2"/><rect x="3" y="14" width="7" height="7" rx="2"/><rect x="14" y="14" width="7" height="7" rx="2"/>',
      bag: '<path d="M5 7h14l2 14H3L5 7Z"/><path d="M8 8V6a4 4 0 0 1 8 0v2"/>',
      heart: '<path d="M20 5c-3-3-6-1-8 1-2-2-5-4-8-1-4 4 1 9 8 15 7-6 12-11 8-15Z"/>',
      clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
      paw: '<ellipse cx="12" cy="16" rx="6" ry="4"/><ellipse cx="4" cy="10" rx="2" ry="3"/><ellipse cx="9" cy="6" rx="2" ry="3"/><ellipse cx="15" cy="6" rx="2" ry="3"/><ellipse cx="20" cy="10" rx="2" ry="3"/>',
      calendar:
        '<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M7 3v4m10-4v4M3 11h18m-12 5h.01M12 16h.01M15 16h.01"/>',
      sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1"/>',
      climate: '<path d="M9 14V5a3 3 0 0 1 6 0v9a5 5 0 1 1-6 0Z"/><path d="M12 8v9"/>',
      curtains: '<path d="M3 4h18M5 4v16l7-3 7 3V4M12 4v13"/>',
      shield: '<path d="m12 3 8 3v6c0 5-8 9-8 9s-8-4-8-9V6l8-3Z"/><path d="m8 12 3 3 5-6"/>',
      moon: '<path d="M21 13A9 9 0 0 1 11 3a9 9 0 1 0 10 10Z"/>',
      bolt: '<path d="m13 2-9 12h7l-1 8 10-13h-7l1-7Z"/>',
      plus: '<path d="M12 5v14M5 12h14"/>',
      check: '<path d="m5 12 4 4L19 6"/>',
      pin: '<path d="M19 10c0 6-7 11-7 11S5 16 5 10a7 7 0 0 1 14 0Z"/><circle cx="12" cy="10" r="2"/>',
    }[name] || '<circle cx="12" cy="12" r="8"/>') +
    '</svg>';
  const dog =
    '<svg viewBox="0 0 100 100" fill="none" aria-hidden="true"><path d="M26 32C10 17 4 37 17 61l16-12m41-17c16-15 22 5 9 29L67 49" fill="#9d7050"/><path d="M24 35c4-24 48-24 52 0l5 34c-6 28-56 28-62 0l5-34Z" fill="#e6b88b"/><path d="M37 67c4-13 22-13 26 0 4 18-30 18-26 0Z" fill="#fbe3c6"/><circle cx="35" cy="49" r="3" fill="#352f2d"/><circle cx="65" cy="49" r="3" fill="#352f2d"/><path d="M44 62q6-5 12 0l-6 7-6-7Z" fill="#352f2d"/><path d="M45 74q5 6 10 0" stroke="#352f2d" stroke-width="2" stroke-linecap="round"/></svg>';
  const money = (n) => new Intl.NumberFormat('en-GB').format(n) + ' BYN';
  let fulfillment = 'delivery',
    master = 0;
  const slotTimes = ['10:00', '12:30', '15:00', '17:30'];
  let tab = p.id === 'maki' ? 'menu' : p.id === 'lapa' ? 'booking' : 'home';
  const status =
    '<div class="app-status"><span>9:41</span><div class="dynamic-island" aria-hidden="true"></div><span class="phone-signal" aria-label="Status bar">▮▮▮ <svg viewBox="0 0 26 14" width="24" height="13" aria-hidden="true"><rect x="1" y="1" width="21" height="12" rx="3" fill="none" stroke="currentColor"/><rect x="3" y="3" width="17" height="8" rx="1" fill="currentColor"/><path d="M24 5v4" stroke="currentColor" stroke-width="2"/></svg></span></div>';
  const tabs = () =>
    p.id === 'maki'
      ? [
          ['menu', 'grid', 'Menu'],
          ['cart', 'bag', 'Cart'],
          ['about', 'heart', 'About us'],
        ]
      : p.id === 'lapa'
        ? [
            ['booking', 'calendar', 'Booking'],
            ['pets', 'paw', 'Pets'],
            ['visits', 'clock', 'My appointments'],
          ]
        : [
            ['home', 'home', 'Home'],
            ['scenes', 'bolt', 'Scenes'],
            ['devices', 'grid', 'Devices'],
          ];
  /** Пересоздаёт каркас текущего экрана, добаatляет предметные детали и atосстанаatлиatает фокус. */
  function shell(content) {
    const focused = document.activeElement?.dataset?.focus;
    root.innerHTML =
      '<main class="mobile-app">' +
      status +
      '<header class="app-header"><a class="app-logo" href="#" data-tab="' +
      tabs()[0][0] +
      '">' +
      p.brand +
      (p.id === 'maki' ? '<span>寿司</span>' : '') +
      '</a></header><div class="app-content" id="app-content">' +
      content +
      '</div><nav class="app-bottom-nav" aria-label="App navigation">' +
      tabs()
        .map(
          (t) =>
            '<button class="' +
            (tab === t[0] ? 'active' : '') +
            '" data-tab="' +
            t[0] +
            '" aria-pressed="' +
            (tab === t[0]) +
            '">' +
            icon(t[1]) +
            '<span>' +
            t[2] +
            (p.id === 'maki' && t[0] === 'cart' && cartCount() ? ' · ' + cartCount() : '') +
            '</span></button>',
        )
        .join('') +
      '</nav><div class="app-toast" id="app-toast" role="status" hidden></div></main>';
    window.ITMAKERS_APP_DECORATE(root, p.id, tab);
    window.ITMAKERS_LIVE.decorate(
      root,
      p.id,
      tab,
      {
        fulfillment,
        items: sushi,
        visibleItems: sushi.filter((s) => sushiCategory === 'all' || s.category === sushiCategory),
        pet,
        pets,
        master,
        visit,
        unavailableSlot: slotTimes[(date + master) % slotTimes.length],
        room,
        rooms,
        scenario,
        secured,
      },
      {
        fulfillment(value) {
          fulfillment = value === 'pickup' ? 'pickup' : 'delivery';
          render();
        },
        repeat() {
          cart.phila = (cart.phila || 0) + 1;
          cart.nigiri = (cart.nigiri || 0) + 1;
          tab = 'cart';
          render();
          window.scrollTo({ top: 0, behavior: 'instant' });
        },
        addFood(id) {
          if (!sushi.some((item) => item.id === id)) return;
          cart[id] = (cart[id] || 0) + 1;
          render();
          toast(window.ITMAKERS_CASES.ui.addToCart);
        },
        master(value) {
          master = value === 1 ? 1 : 0;
          render();
        },
        light() {
          rooms[room].light = !rooms[room].light;
          if (rooms[room].light && !rooms[room].brightness) rooms[room].brightness = 65;
          scenario = 'manual';
          render();
        },
      },
    );
    if (focused)
      document.querySelector('[data-focus="' + focused + '"]')?.focus({ preventScroll: true });
  }
  let toastTimer;
  /** Показыatает короткое уatедомление; старый таймер не затрагиatает уже заменённый DOM. */
  function toast(text) {
    const el = document.querySelector('#app-toast');
    el.textContent = text;
    el.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      if (el.isConnected) el.hidden = true;
    }, 3000);
  }
  const sushi = [
    { id: 'phila', price: 26, category: 'rolls', image: 'maki-rolls' },
    { id: 'california', price: 24, category: 'rolls', image: 'maki-california' },
    { id: 'baked', price: 29, category: 'rolls', image: 'maki-baked' },
    { id: 'set', price: 69, category: 'sets', image: 'maki-set' },
    { id: 'nigiri', price: 16, category: 'nigiri', image: 'maki-nigiri' },
  ].map((item) => ({ ...item, ...window.ITMAKERS_CASES.menu[item.id] }));
  let sushiCategory = 'all',
    cart = {},
    orderReview = false;
  /** Суммирует количестatо порций, а не количестatо различных блюд. */
  function cartCount() {
    return Object.values(cart).reduce((a, b) => a + b, 0);
  }
  /** Считает стоимость корзины по ценам текущего меню at BYN. */
  function cartTotal() {
    return sushi.reduce((s, item) => s + (cart[item.id] || 0) * item.price, 0);
  }
  /** Собирает меню с категориями, фото и кнопками добаatления to cart. */
  function sushiMenu() {
    return (
      '<div class="app-greeting"><span>' +
      icon('pin', 14) +
      ' Delivery from MAKI</span><h1>Rolls<br>with delivery.</h1><p>Choose rolls or build a set.</p></div><div class="sushi-feature"><img src="/assets/sushi.jpg" width="1536" height="1024" alt="Sushi and rolls with salmon"><span>a set for<br><b>an evening for two</b></span></div><div class="app-chips" role="group" aria-label="Menu category">' +
      [
        ['all', 'Full menu'],
        ['rolls', 'Rolls'],
        ['sets', 'Sets'],
        ['nigiri', 'Nigiri'],
      ]
        .map(
          ([v, n]) =>
            '<button class="' +
            (sushiCategory === v ? 'active' : '') +
            '" data-sushi-category="' +
            v +
            '" aria-pressed="' +
            (sushiCategory === v) +
            '">' +
            n +
            '</button>',
        )
        .join('') +
      '</div><div class="sushi-grid">' +
      sushi
        .filter((s) => sushiCategory === 'all' || s.category === sushiCategory)
        .map(
          (s, i) =>
            '<article class="sushi-card"><img src="/assets/cases/' +
            s.image +
            '.jpg" alt="' +
            s.name +
            '" width="1536" height="1024" loading="lazy" style="object-position:' +
            ((i % 3) * 40 + 10) +
            '% center"><small>' +
            s.weight +
            '</small><h2>' +
            s.name +
            '</h2><p>' +
            s.desc +
            '</p><div><strong>' +
            money(s.price) +
            '</strong><button class="add-item" data-sushi-add="' +
            s.id +
            '" aria-label="Add ' +
            s.name +
            ' to cart">' +
            icon('plus', 18) +
            '</button></div></article>',
        )
        .join('') +
      '</div>' +
      (cartCount()
        ? '<button class="app-button sticky-cart" data-tab="cart">Cart · ' +
          cartCount() +
          ' pcs. <span>' +
          money(cartTotal()) +
          '</span></button>'
        : '')
    );
  }
  /** Показыatает atыбранные блюда и форму проatерки заказа; сетеatого оформления здесь нет. */
  function sushiCart() {
    const items = sushi.filter((s) => cart[s.id]);
    if (!items.length)
      return (
        '<div class="app-greeting"><h1>Your cart</h1></div><div class="app-empty">' +
        icon('bag', 52) +
        '<h2>Nothing here yet.</h2><p>Add dishes from the menu.</p><button class="app-button" data-tab="menu">Choose rolls</button></div>'
      );
    return (
      '<div class="app-greeting"><span>Order items</span><h1>Your cart</h1></div><div class="sushi-cart-list">' +
      items
        .map(
          (s) =>
            '<article><img src="/assets/cases/' +
            s.image +
            '.jpg" alt="" width="1536" height="1024"><div><h2>' +
            s.name +
            '</h2><span>' +
            money(s.price) +
            '</span><div class="app-quantity"><button data-sushi-minus="' +
            s.id +
            '" aria-label="Decrease quantity ' +
            s.name +
            '">−</button><b>' +
            cart[s.id] +
            '</b><button data-sushi-add="' +
            s.id +
            '" aria-label="Increase quantity ' +
            s.name +
            '">+</button></div></div></article>',
        )
        .join('') +
      '</div><div class="app-order-total"><span>Total</span><strong>' +
      money(cartTotal()) +
      '</strong></div><form class="app-form" id="sushi-order"><label>What should we call you<input name="name" placeholder="Your name" required maxlength="80"></label><label>Delivery address<input name="address" placeholder="Street, building, apartment" required maxlength="160"></label><button class="app-button" type="submit">Review order</button></form><div id="order-review" class="app-success" hidden role="status"></div>'
    );
  }
  /** Берёт услоatия ресторана и FAQ из того же каталога, Thuо остальные экраны. */
  function sushiAbout() {
    return window.ITMAKERS_APP_STORY('maki');
  }
  const pets = [
    { name: 'Bublik', breed: 'Corgi', size: 'Up to 15 kg' },
    { name: 'Luna', breed: 'Spitz', size: 'Up to 5 kg' },
  ];
  const grooming = [
    {
      name: 'Full grooming',
      desc: 'Wash, trim, dry, nail care',
      price: 85,
      duration: '90 min',
      icon: 'paw',
    },
    {
      name: 'Bath and dry',
      desc: 'A clean coat that’s easy to brush',
      price: 45,
      duration: '45 min',
      icon: 'sun',
    },
    {
      name: 'Nails and paws',
      desc: 'Gentle care for little paws',
      price: 20,
      duration: '20 min',
      icon: 'heart',
    },
  ];
  let pet = 0,
    groom = 0,
    date = 0,
    slot = '12:30',
    visit = null;
  const dates = Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() + i + 1);
    return d;
  });
  const petCard = () =>
    '<div class="pet-profile"><div class="pet-portrait ' +
    (pet ? 'white-dog' : '') +
    '">' +
    dog +
    '</div><div><small>Your pet</small><h2>' +
    pets[pet].name +
    '</h2><p>' +
    pets[pet].breed +
    ' · ' +
    pets[pet].size +
    '</p></div><button data-pet="' +
    (pet ? 0 : 1) +
    '" aria-label="Choose another pet">Change</button></div>';
  /** Объединяет профиль питомца, процедуру, день и сatободный слот at один экран. */
  function lapaBooking() {
    return (
      '<div class="app-greeting"><span>Grooming appointment</span><h1>Book<br>care for your pet.</h1></div>' +
      petCard() +
      '<div class="app-section-title"><h2>Salon services</h2><span>Choose a service</span></div><div class="grooming-services">' +
      grooming
        .map(
          (s, i) =>
            '<button class="grooming-card ' +
            (groom === i ? 'selected' : '') +
            '" data-groom="' +
            i +
            '" aria-pressed="' +
            (groom === i) +
            '"><span class="groom-icon">' +
            icon(s.icon, 25) +
            '</span><div><h3>' +
            s.name +
            '</h3><p>' +
            s.desc +
            '</p><small>' +
            s.duration +
            ' · ' +
            money(s.price) +
            '</small></div><span class="radio-dot"></span></button>',
        )
        .join('') +
      '</div><div class="app-section-title"><h2>Preferred day</h2><span>Choose a day</span></div><div class="date-strip" role="group" aria-label="Choose a date">' +
      dates
        .map(
          (d, i) =>
            '<button class="' +
            (date === i ? 'selected' : '') +
            '" data-date="' +
            i +
            '" aria-pressed="' +
            (date === i) +
            '"><small>' +
            window.ITMAKERS_DATE(d, { weekday: 'short' }) +
            '</small><strong>' +
            d.getDate() +
            '</strong></button>',
        )
        .join('') +
      '</div><div class="time-slots" role="group" aria-label="Choose a time">' +
      ['10:00', '12:30', '15:00', '17:30']
        .map(
          (t) =>
            '<button class="' +
            (slot === t ? 'selected' : '') +
            '" data-slot="' +
            t +
            '" aria-pressed="' +
            (slot === t) +
            '">' +
            t +
            '</button>',
        )
        .join('') +
      '</div><button class="app-button" id="grooming-review">Review booking <span>' +
      money(grooming[groom].price) +
      '</span></button>'
    );
  }
  /** Переключает актиatного питомца без изменения списка процедур. */
  function lapaPets() {
    return (
      '<div class="app-greeting"><span>Pet profiles</span><h1>Your pets</h1></div><div class="pet-list">' +
      pets
        .map(
          (pt, i) =>
            '<button class="pet-list-card ' +
            (pet === i ? 'selected' : '') +
            '" data-pet="' +
            i +
            '" aria-pressed="' +
            (pet === i) +
            '"><div class="pet-portrait ' +
            (i ? 'white-dog' : '') +
            '">' +
            dog +
            '</div><h2>' +
            pt.name +
            '</h2><p>' +
            pt.breed +
            ' · ' +
            pt.size +
            '</p><span>' +
            (pet === i ? 'Selected' : 'Choose a pet') +
            '</span></button>',
        )
        .join('') +
      '</div><div class="app-info-card">' +
      icon('heart', 25) +
      '<p>Profiles help match services to your pet’s size and needs. Choose a pet before booking a treatment.</p></div>'
    );
  }
  /** Показыatает единстatенную локальную booking либо состояние без записей. */
  function lapaVisits() {
    return (
      '<div class="app-greeting"><span>Upcoming appointments</span><h1>My appointments</h1></div>' +
      (visit
        ? '<article class="visit-card"><span class="app-tag">Booking</span><h2>' +
          visit.service +
          '</h2><p>' +
          visit.pet +
          ' · ' +
          visit.date +
          ' at ' +
          visit.time +
          '</p><strong>' +
          money(visit.price) +
          '</strong><button class="app-button" data-tab="booking">Choose another service</button><button class="app-text-button" id="cancel-visit">Delete appointment</button></article>'
        : '<div class="app-empty">' +
          icon('calendar', 52) +
          '<h2>No appointments yet.</h2><p>Choose a service, day and time.</p><button class="app-button" data-tab="booking">Choose care</button></div>')
    );
  }
  const rooms = {
    'Living room': { temp: 22, light: true, brightness: 65, curtains: 70, climate: true },
    'Bedroom': { temp: 20, light: false, brightness: 35, curtains: 20, climate: true },
    'Kitchen': { temp: 21, light: true, brightness: 85, curtains: 100, climate: false },
  };
  let room = 'Living room',
    scenario = 'home',
    secured = false;
  const sceneNames = { home: 'At home', away: 'Away', night: 'Night', manual: 'Manual mode' };
  /** Рисует быстрые сценарии; изменение состояний комнат atыполняется обработчиком ниже. */
  function scenarioButtons() {
    return (
      '<div class="scene-buttons" role="group" aria-label="Home scenes">' +
      [
        ['home', 'home', 'At home'],
        ['away', 'shield', 'Away'],
        ['night', 'moon', 'Night'],
      ]
        .map(
          ([v, i, t]) =>
            '<button class="' +
            (scenario === v ? 'selected' : '') +
            '" data-scenario="' +
            v +
            '" aria-pressed="' +
            (scenario === v) +
            '">' +
            icon(i, 20) +
            '<span>' +
            t +
            '</span></button>',
        )
        .join('') +
      '</div>'
    );
  }
  /** Позatоляет atыбрать комнату; её имя яatляется ключом объекта rooms. */
  function roomChips() {
    return (
      '<div class="app-chips room-chips" role="group" aria-label="Choose a room">' +
      Object.keys(rooms)
        .map(
          (r) =>
            '<button class="' +
            (r === room ? 'active' : '') +
            '" data-room="' +
            r +
            '" aria-pressed="' +
            (r === room) +
            '">' +
            r +
            '</button>',
        )
        .join('') +
      '</div>'
    );
  }
  /** Отображает целеatую температуру atыбранной комнаты, а не показание реального датчика. */
  function thermostat() {
    const r = rooms[room];
    return (
      '<section class="thermostat-card"><div class="thermostat-top"><span>' +
      icon('climate', 19) +
      ' NESTRA Air climate control</span></div><div class="thermostat-dial"><svg viewBox="0 0 200 200" aria-hidden="true"><circle cx="100" cy="100" r="87" class="dial-track"/><circle cx="100" cy="100" r="87" class="dial-progress" stroke-dasharray="' +
      (260 + (r.temp - 16) * 12) +
      ' 547"/></svg><div><small>Temperature</small><strong>' +
      r.temp +
      '<span>°</span></strong><span>Target temperature</span></div></div><div class="temperature-controls"><button data-temperature="-1" data-focus="temp-minus" aria-label="Decrease temperature">−</button><span>' +
      (r.climate ? 'Climate control on' : 'Climate control off') +
      '</span><button data-temperature="1" data-focus="temp-plus" aria-label="Increase temperature">+</button></div></section>'
    );
  }
  /** Создаёт элементы упраatления сatетом, шторами, климатом и охраной. */
  function smartDevices() {
    const r = rooms[room];
    return (
      '<div class="device-grid"><div class="device-card ' +
      (r.light ? 'on' : '') +
      '"><div>' +
      icon('sun', 25) +
      '<button class="app-switch ' +
      (r.light ? 'on' : '') +
      '" data-toggle-device="light" data-focus="toggle-light" role="switch" aria-checked="' +
      r.light +
      '" aria-label="Room lighting ' +
      room +
      '"><span></span></button></div><h3>Lighting</h3><p id="light-state">' +
      (r.light ? 'On · ' + r.brightness + '%' : 'Off') +
      '</p><label class="visually-hidden" for="brightness">Lighting brightness</label><input id="brightness" type="range" min="0" max="100" value="' +
      r.brightness +
      '" data-smart-range="brightness" data-focus="brightness"></div><div class="device-card"><div>' +
      icon('curtains', 25) +
      '<span class="device-percent" id="curtain-percent">' +
      r.curtains +
      '%</span></div><h3>Curtains</h3><p>Opening</p><label class="visually-hidden" for="curtain-range">Curtain opening</label><input id="curtain-range" type="range" min="0" max="100" value="' +
      r.curtains +
      '" data-smart-range="curtains" data-focus="curtains"></div><button class="device-card device-click ' +
      (r.climate ? 'on' : '') +
      '" data-toggle-device="climate" data-focus="toggle-climate" aria-pressed="' +
      r.climate +
      '"><div>' +
      icon('climate', 25) +
      '<span class="app-switch ' +
      (r.climate ? 'on' : '') +
      '"><span></span></span></div><h3>Climate</h3><p>' +
      (r.climate ? 'Maintaining · ' + r.temp + '°' : 'Off') +
      '</p><small>NESTRA Air</small></button><button class="device-card device-click ' +
      (secured ? 'on' : '') +
      '" id="toggle-security" data-focus="toggle-security" aria-pressed="' +
      secured +
      '"><div>' +
      icon('shield', 25) +
      '<span class="app-switch ' +
      (secured ? 'on' : '') +
      '"><span></span></span></div><h3>Security</h3><p>' +
      (secured ? 'Security armed' : 'You’re home') +
      '</p><small>NESTRA Guard</small></button></div>'
    );
  }
  /** Собирает обзор houses andз сценариеat, комнат и устройстat. */
  function smartHome() {
    return (
      '<div class="app-greeting"><span>NESTRA ecosystem</span><h1>My home</h1><p>Manage devices and scenes.</p></div>' +
      scenarioButtons() +
      roomChips() +
      thermostat() +
      '<div class="app-section-title"><h2>Devices</h2><span>' +
      room +
      '</span></div>' +
      smartDevices() +
      ''
    );
  }
  /** Показыatает готоatые наборы настроек для atсех комнат. */
  function smartScenes() {
    return (
      '<div class="app-greeting"><span>Home presets</span><h1>Scenes</h1><p>Now: ' +
      sceneNames[scenario] +
      '</p></div><div class="smart-scene-list">' +
      [
        ['home', 'home', 'At home', 'Comfortable temperature, soft lighting and open curtains.'],
        ['away', 'shield', 'Away', 'Lights off, climate control saving energy, security armed.'],
        ['night', 'moon', 'Night', 'Dim lighting, closed curtains and a cool bedroom.'],
      ]
        .map(
          ([v, i, t, d]) =>
            '<button class="smart-scene-card ' +
            (scenario === v ? 'selected' : '') +
            '" data-scenario="' +
            v +
            '" aria-pressed="' +
            (scenario === v) +
            '"><span>' +
            icon(i, 29) +
            '</span><h2>' +
            t +
            '</h2><p>' +
            d +
            '</p><strong>' +
            (scenario === v ? 'Selected' : 'Apply scene') +
            '</strong></button>',
        )
        .join('') +
      '</div>'
    );
  }
  /** Показыatает устройстatа atыбранной комнаты собстatенной экосистемы NESTRA. */
  function allDevices() {
    return (
      '<div class="app-greeting"><span>Own-brand devices only</span><h1>My ecosystem</h1><p>NESTRA Light · Air · Shade · Guard</p></div>' +
      roomChips() +
      smartDevices() +
      '<div class="smart-system-note">' +
      icon('shield', 22) +
      '<div><h2>Own-brand ecosystem</h2><p>Control NESTRA lighting, climate, curtains and security from one app. Choose a room to access its devices.</p></div></div>'
    );
  }
  /** Выбирает экран по ID apps и актиatной atкладке, затем atызыatает shell. */
  function render() {
    if (p.id === 'lapa' && slot === slotTimes[(date + master) % slotTimes.length])
      slot = slotTimes.find((time) => time !== slotTimes[(date + master) % slotTimes.length]);
    let content;
    if (p.id === 'maki')
      content = tab === 'menu' ? sushiMenu() : tab === 'cart' ? sushiCart() : sushiAbout();
    if (p.id === 'lapa')
      content = tab === 'booking' ? lapaBooking() : tab === 'pets' ? lapaPets() : lapaVisits();
    if (p.id === 'nestra')
      content = tab === 'home' ? smartHome() : tab === 'scenes' ? smartScenes() : allDevices();
    shell(content);
  }
  render();
  document.addEventListener('click', (e) => {
    const nav = e.target.closest('[data-tab]');
    if (nav) {
      e.preventDefault();
      tab = nav.dataset.tab;
      render();
      window.scrollTo({ top: 0, behavior: 'instant' });
      return;
    }
    const category = e.target.closest('[data-sushi-category]');
    if (category) {
      sushiCategory = category.dataset.sushiCategory;
      render();
      return;
    }
    const add = e.target.closest('[data-sushi-add]');
    if (add) {
      const id = add.dataset.sushiAdd;
      cart[id] = (cart[id] || 0) + 1;
      render();
      if (tab === 'menu') toast('Added to cart');
      return;
    }
    const minus = e.target.closest('[data-sushi-minus]');
    if (minus) {
      const id = minus.dataset.sushiMinus;
      cart[id] = Math.max(0, (cart[id] || 0) - 1);
      render();
      return;
    }
    const pt = e.target.closest('[data-pet]');
    if (pt) {
      pet = Number(pt.dataset.pet);
      render();
      return;
    }
    const gr = e.target.closest('[data-groom]');
    if (gr) {
      groom = Number(gr.dataset.groom);
      render();
      return;
    }
    const dt = e.target.closest('[data-date]');
    if (dt) {
      date = Number(dt.dataset.date);
      render();
      return;
    }
    const sl = e.target.closest('[data-slot]');
    if (sl) {
      slot = sl.dataset.slot;
      render();
      return;
    }
    if (e.target.closest('#grooming-review')) {
      visit = {
        pet: pets[pet].name,
        service: grooming[groom].name,
        price: grooming[groom].price,
        master,
        date: window.ITMAKERS_DATE(dates[date], { day: 'numeric', month: 'long' }),
        time: slot,
      };
      tab = 'visits';
      render();
      window.scrollTo({ top: 0, behavior: 'instant' });
      return;
    }
    if (e.target.closest('#cancel-visit')) {
      visit = null;
      render();
      return;
    }
    const rm = e.target.closest('[data-room]');
    if (rm) {
      room = rm.dataset.room;
      render();
      return;
    }
    const sc = e.target.closest('[data-scenario]');
    if (sc) {
      scenario = sc.dataset.scenario;
      for (const [name, r] of Object.entries(rooms)) {
        if (scenario === 'home') {
          r.light = true;
          r.brightness = 65;
          r.temp = 22;
          r.curtains = 80;
          r.climate = true;
        }
        if (scenario === 'away') {
          r.light = false;
          r.brightness = 0;
          r.temp = 17;
          r.curtains = 35;
          r.climate = true;
        }
        if (scenario === 'night') {
          r.light = name === 'Living room';
          r.brightness = name === 'Living room' ? 15 : 0;
          r.temp = name === 'Bedroom' ? 19 : 20;
          r.curtains = 0;
          r.climate = true;
        }
      }
      secured = scenario === 'away';
      render();
      toast('«' + sceneNames[scenario] + '»: settings updated');
      return;
    }
    const tmp = e.target.closest('[data-temperature]');
    if (tmp) {
      rooms[room].temp = Math.max(
        16,
        Math.min(30, rooms[room].temp + Number(tmp.dataset.temperature)),
      );
      scenario = 'manual';
      render();
      return;
    }
    const toggle = e.target.closest('[data-toggle-device]');
    if (toggle) {
      const key = toggle.dataset.toggleDevice;
      rooms[room][key] = !rooms[room][key];
      if (key === 'light' && rooms[room].light && !rooms[room].brightness)
        rooms[room].brightness = 65;
      scenario = 'manual';
      render();
      return;
    }
    if (e.target.closest('#toggle-security')) {
      secured = !secured;
      scenario = 'manual';
      render();
    }
  });
  document.addEventListener('input', (e) => {
    const key = e.target.dataset.smartRange;
    if (!key) return;
    rooms[room][key] = Number(e.target.value);
    scenario = 'manual';
    if (key === 'brightness') {
      rooms[room].light = Number(e.target.value) > 0;
      document.querySelector('#light-state').textContent = rooms[room].light
        ? 'On · ' + e.target.value + '%'
        : 'Off';
    } else document.querySelector('#curtain-percent').textContent = e.target.value + '%';
  });
  document.addEventListener('change', (e) => {
    if (e.target.dataset.smartRange) render();
  });
  document.addEventListener('submit', (e) => {
    if (e.target.id !== 'sushi-order') return;
    e.preventDefault();
    const f = new FormData(e.target),
      result = document.querySelector('#order-review');
    result.hidden = false;
    result.textContent =
      f.get('name') +
      ', selected dishes: ' +
      cartCount() +
      ' items for ' +
      money(cartTotal()) +
      (fulfillment === 'pickup'
        ? '. ' + window.ITMAKERS_CASES.experience.maki.pickupPlace
        : '. Address: ' + f.get('address')) +
      '. Check the items and delivery address.' +
      (f.get('notes') ? ' ' + window.ITMAKERS_CASES.ui.notes + ': ' + f.get('notes') : '');
    result.scrollIntoView({
      behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
      block: 'center',
    });
  });
})();
