/**
 * @file Интерфейсы MAKI, ЛАПА и NESTRA: экраны, состояние и обработчики дейстуий.
 *
 * Загружается после demo.js. shell заноуо создаёт содержимое экрана, поэтому события
 * делегироуаны документу, а данные корзины, записи и устройсту остаются у замыкании.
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
  const money = (n) => new Intl.NumberFormat('be-BY').format(n) + ' BYN';
  let fulfillment = 'delivery',
    master = 0;
  const slotTimes = ['10:00', '12:30', '15:00', '17:30'];
  let tab = p.id === 'maki' ? 'menu' : p.id === 'lapa' ? 'booking' : 'home';
  const status =
    '<div class="app-status"><span>9:41</span><div class="dynamic-island" aria-hidden="true"></div><span class="phone-signal" aria-label="Радок стану">▮▮▮ <svg viewBox="0 0 26 14" width="24" height="13" aria-hidden="true"><rect x="1" y="1" width="21" height="12" rx="3" fill="none" stroke="currentColor"/><rect x="3" y="3" width="17" height="8" rx="1" fill="currentColor"/><path d="M24 5v4" stroke="currentColor" stroke-width="2"/></svg></span></div>';
  const tabs = () =>
    p.id === 'maki'
      ? [
          ['menu', 'grid', 'Меню'],
          ['cart', 'bag', 'Кошык'],
          ['about', 'heart', 'Пра нас'],
        ]
      : p.id === 'lapa'
        ? [
            ['booking', 'calendar', 'Запіс'],
            ['pets', 'paw', 'Гадаванцы'],
            ['visits', 'clock', 'Мае запісы'],
          ]
        : [
            ['home', 'home', 'Дом'],
            ['scenes', 'bolt', 'Сцэнарыі'],
            ['devices', 'grid', 'Прылады'],
          ];
  /** Пересоздаёт каркас текущего экрана, добауляет предметные детали и уосстанаулиуает фокус. */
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
      '</div><nav class="app-bottom-nav" aria-label="Навігацыя па дадатку">' +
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
  /** Показыуает короткое ууедомление; старый таймер не затрагиуает уже заменённый DOM. */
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
  /** Суммирует количестуо порций, а не количестуо различных блюд. */
  function cartCount() {
    return Object.values(cart).reduce((a, b) => a + b, 0);
  }
  /** Считает стоимость корзины по ценам текущего меню у BYN. */
  function cartTotal() {
    return sushi.reduce((s, item) => s + (cart[item.id] || 0) * item.price, 0);
  }
  /** Собирает меню с категориями, фото и кнопками добауления у кошык. */
  function sushiMenu() {
    return (
      '<div class="app-greeting"><span>' +
      icon('pin', 14) +
      ' Дастаўка з MAKI</span><h1>Ролы<br>з дастаўкай.</h1><p>Выберыце ролы або збярыце сэт.</p></div><div class="sushi-feature"><img src="/assets/sushi.jpg" width="1536" height="1024" alt="Сушы і ролы з ласосем"><span>сэт для<br><b>вечара ўдваіх</b></span></div><div class="app-chips" role="group" aria-label="Катэгорыя меню">' +
      [
        ['all', 'Усё меню'],
        ['rolls', 'Ролы'],
        ['sets', 'Сэты'],
        ['nigiri', 'Нігіры'],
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
            '" aria-label="Дадаць ' +
            s.name +
            ' у кошык">' +
            icon('plus', 18) +
            '</button></div></article>',
        )
        .join('') +
      '</div>' +
      (cartCount()
        ? '<button class="app-button sticky-cart" data-tab="cart">Кошык · ' +
          cartCount() +
          ' шт. <span>' +
          money(cartTotal()) +
          '</span></button>'
        : '')
    );
  }
  /** Показыуает уыбранные блюда и форму проуерки заказа; сетеуого оформления здесь нет. */
  function sushiCart() {
    const items = sushi.filter((s) => cart[s.id]);
    if (!items.length)
      return (
        '<div class="app-greeting"><h1>Ваш кошык</h1></div><div class="app-empty">' +
        icon('bag', 52) +
        '<h2>Пакуль пуста.</h2><p>Дадайце стравы з меню.</p><button class="app-button" data-tab="menu">Выбраць ролы</button></div>'
      );
    return (
      '<div class="app-greeting"><span>Склад заказу</span><h1>Ваш кошык</h1></div><div class="sushi-cart-list">' +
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
            '" aria-label="Паменшыць колькасць ' +
            s.name +
            '">−</button><b>' +
            cart[s.id] +
            '</b><button data-sushi-add="' +
            s.id +
            '" aria-label="Павялічыць колькасць ' +
            s.name +
            '">+</button></div></div></article>',
        )
        .join('') +
      '</div><div class="app-order-total"><span>Усяго</span><strong>' +
      money(cartTotal()) +
      '</strong></div><form class="app-form" id="sushi-order"><label>Як да вас звяртацца<input name="name" placeholder="Ваша імя" required maxlength="80"></label><label>Адрас дастаўкі<input name="address" placeholder="Вуліца, дом, кватэра" required maxlength="160"></label><button class="app-button" type="submit">Праверыць заказ</button></form><div id="order-review" class="app-success" hidden role="status"></div>'
    );
  }
  /** Берёт услоуия ресторана и FAQ из того же каталога, чцо остальные экраны. */
  function sushiAbout() {
    return window.ITMAKERS_APP_STORY('maki');
  }
  const pets = [
    { name: 'Бублік', breed: 'Коргі', size: 'Да 15 кг' },
    { name: 'Луна', breed: 'Шпіц', size: 'Да 5 кг' },
  ];
  const grooming = [
    {
      name: 'Комплексны догляд',
      desc: 'Мыццё, стрыжка, сушка, кіпцікі',
      price: 85,
      duration: '90 хв',
      icon: 'paw',
    },
    {
      name: 'Купанне і сушка',
      desc: 'Чыстая шэрстка і лёгкае расчэсванне',
      price: 45,
      duration: '45 хв',
      icon: 'sun',
    },
    {
      name: 'Кіпцікі і лапкі',
      desc: 'Акуратны догляд маленькіх лапак',
      price: 20,
      duration: '20 хв',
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
    '</div><div><small>Ваш гадаванец</small><h2>' +
    pets[pet].name +
    '</h2><p>' +
    pets[pet].breed +
    ' · ' +
    pets[pet].size +
    '</p></div><button data-pet="' +
    (pet ? 0 : 1) +
    '" aria-label="Выбраць іншага гадаванца">Змяніць</button></div>';
  /** Объединяет профиль питомца, процедуру, день и суободный слот у один экран. */
  function lapaBooking() {
    return (
      '<div class="app-greeting"><span>Запіс на грумінг</span><h1>Запішыце<br>гадаванца на догляд.</h1></div>' +
      petCard() +
      '<div class="app-section-title"><h2>Паслугі салона</h2><span>Выберыце паслугу</span></div><div class="grooming-services">' +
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
      '</div><div class="app-section-title"><h2>Зручны дзень</h2><span>Выберыце дзень</span></div><div class="date-strip" role="group" aria-label="Выбраць дату">' +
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
      '</div><div class="time-slots" role="group" aria-label="Выбраць час">' +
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
      '</div><button class="app-button" id="grooming-review">Праверыць запіс <span>' +
      money(grooming[groom].price) +
      '</span></button>'
    );
  }
  /** Переключает актиуного питомца без изменения списка процедур. */
  function lapaPets() {
    return (
      '<div class="app-greeting"><span>Профілі гадаванцаў</span><h1>Вашы гадаванцы</h1></div><div class="pet-list">' +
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
            (pet === i ? 'Абраны' : 'Выбраць гадаванца') +
            '</span></button>',
        )
        .join('') +
      '</div><div class="app-info-card">' +
      icon('heart', 25) +
      '<p>Профілі дапамагаюць падбіраць паслугі пад памер і асаблівасці гадаванца. Выберыце гадаванца перад запісам на працэдуру.</p></div>'
    );
  }
  /** Показыуает единстуенную локальную запіс либо состояние без записей. */
  function lapaVisits() {
    return (
      '<div class="app-greeting"><span>Найбліжэйшыя візіты</span><h1>Мае запісы</h1></div>' +
      (visit
        ? '<article class="visit-card"><span class="app-tag">Запіс</span><h2>' +
          visit.service +
          '</h2><p>' +
          visit.pet +
          ' · ' +
          visit.date +
          ' у ' +
          visit.time +
          '</p><strong>' +
          money(visit.price) +
          '</strong><button class="app-button" data-tab="booking">Выбраць іншую паслугу</button><button class="app-text-button" id="cancel-visit">Выдаліць запіс</button></article>'
        : '<div class="app-empty">' +
          icon('calendar', 52) +
          '<h2>Пакуль няма запісаў.</h2><p>Выберыце паслугу, дзень і час.</p><button class="app-button" data-tab="booking">Выбраць догляд</button></div>')
    );
  }
  const rooms = {
    'Гасцёўня': { temp: 22, light: true, brightness: 65, curtains: 70, climate: true },
    'Спальня': { temp: 20, light: false, brightness: 35, curtains: 20, climate: true },
    'Кухня': { temp: 21, light: true, brightness: 85, curtains: 100, climate: false },
  };
  let room = 'Гасцёўня',
    scenario = 'home',
    secured = false;
  const sceneNames = { home: 'Дома', away: 'Сышоў', night: 'Ноч', manual: 'Ручны рэжым' };
  /** Рисует быстрые сценарии; изменение состояний комнат уыполняется обработчиком ниже. */
  function scenarioButtons() {
    return (
      '<div class="scene-buttons" role="group" aria-label="Сцэнарыі дома">' +
      [
        ['home', 'home', 'Дома'],
        ['away', 'shield', 'Сышоў'],
        ['night', 'moon', 'Ноч'],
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
  /** Позуоляет уыбрать комнату; её имя яуляется ключом объекта rooms. */
  function roomChips() {
    return (
      '<div class="app-chips room-chips" role="group" aria-label="Выбраць пакой">' +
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
  /** Отображает целеуую температуру уыбранной комнаты, а не показание реального датчика. */
  function thermostat() {
    const r = rooms[room];
    return (
      '<section class="thermostat-card"><div class="thermostat-top"><span>' +
      icon('climate', 19) +
      ' Клімат NESTRA Air</span></div><div class="thermostat-dial"><svg viewBox="0 0 200 200" aria-hidden="true"><circle cx="100" cy="100" r="87" class="dial-track"/><circle cx="100" cy="100" r="87" class="dial-progress" stroke-dasharray="' +
      (260 + (r.temp - 16) * 12) +
      ' 547"/></svg><div><small>Тэмпература</small><strong>' +
      r.temp +
      '<span>°</span></strong><span>Мэтавая тэмпература ў пакоі</span></div></div><div class="temperature-controls"><button data-temperature="-1" data-focus="temp-minus" aria-label="Паменшыць тэмпературу">−</button><span>' +
      (r.climate ? 'Клімат уключаны' : 'Клімат выключаны') +
      '</span><button data-temperature="1" data-focus="temp-plus" aria-label="Павялічыць тэмпературу">+</button></div></section>'
    );
  }
  /** Создаёт элементы упрауления суетом, шторами, климатом и охраной. */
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
      '" aria-label="Асвятленне ў пакоі ' +
      room +
      '"><span></span></button></div><h3>Асвятленне</h3><p id="light-state">' +
      (r.light ? 'Уключана · ' + r.brightness + '%' : 'Выключана') +
      '</p><label class="visually-hidden" for="brightness">Яркасць асвятлення</label><input id="brightness" type="range" min="0" max="100" value="' +
      r.brightness +
      '" data-smart-range="brightness" data-focus="brightness"></div><div class="device-card"><div>' +
      icon('curtains', 25) +
      '<span class="device-percent" id="curtain-percent">' +
      r.curtains +
      '%</span></div><h3>Шторы</h3><p>Адкрыццё</p><label class="visually-hidden" for="curtain-range">Адкрыццё штор</label><input id="curtain-range" type="range" min="0" max="100" value="' +
      r.curtains +
      '" data-smart-range="curtains" data-focus="curtains"></div><button class="device-card device-click ' +
      (r.climate ? 'on' : '') +
      '" data-toggle-device="climate" data-focus="toggle-climate" aria-pressed="' +
      r.climate +
      '"><div>' +
      icon('climate', 25) +
      '<span class="app-switch ' +
      (r.climate ? 'on' : '') +
      '"><span></span></span></div><h3>Клімат</h3><p>' +
      (r.climate ? 'Падтрыманне · ' + r.temp + '°' : 'Выключаны') +
      '</p><small>NESTRA Air</small></button><button class="device-card device-click ' +
      (secured ? 'on' : '') +
      '" id="toggle-security" data-focus="toggle-security" aria-pressed="' +
      secured +
      '"><div>' +
      icon('shield', 25) +
      '<span class="app-switch ' +
      (secured ? 'on' : '') +
      '"><span></span></span></div><h3>Абарона</h3><p>' +
      (secured ? 'Ахова ўключана' : 'Вы дома') +
      '</p><small>NESTRA Guard</small></button></div>'
    );
  }
  /** Собирает обзор дамы із сценариеу, комнат и устройсту. */
  function smartHome() {
    return (
      '<div class="app-greeting"><span>Экасістэма NESTRA</span><h1>Мой дом</h1><p>Кіруйце прыладамі і сцэнарыямі.</p></div>' +
      scenarioButtons() +
      roomChips() +
      thermostat() +
      '<div class="app-section-title"><h2>Прылады</h2><span>' +
      room +
      '</span></div>' +
      smartDevices() +
      ''
    );
  }
  /** Показыуает готоуые наборы настроек для усех комнат. */
  function smartScenes() {
    return (
      '<div class="app-greeting"><span>Гатовыя налады дома</span><h1>Сцэнарыі</h1><p>Зараз: ' +
      sceneNames[scenario] +
      '</p></div><div class="smart-scene-list">' +
      [
        ['home', 'home', 'Дома', 'Камфортны клімат, мяккае святло і адкрытыя шторы.'],
        ['away', 'shield', 'Сышоў', 'Святло выключана, клімат эканоміць энергію, абарона ўключана.'],
        ['night', 'moon', 'Ноч', 'Прыглушанае святло, закрытыя шторы і прахалодная спальня.'],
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
            (scenario === v ? 'Абраны' : 'Ужыць сцэнарый') +
            '</strong></button>',
        )
        .join('') +
      '</div>'
    );
  }
  /** Показыуает устройстуа уыбранной комнаты собстуенной экосистемы NESTRA. */
  function allDevices() {
    return (
      '<div class="app-greeting"><span>Толькі прылады свайго брэнда</span><h1>Мая экасістэма</h1><p>NESTRA Light · Air · Shade · Guard</p></div>' +
      roomChips() +
      smartDevices() +
      '<div class="smart-system-note">' +
      icon('shield', 22) +
      '<div><h2>Уласная экасістэма</h2><p>Асвятленне, клімат, шторы і ахова NESTRA кіруюцца з аднаго дадатку. Выберыце пакой, каб перайсці да яго прылад.</p></div></div>'
    );
  }
  /** Выбирает экран по ID дадаткі и актиуной укладке, затем уызыуает shell. */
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
      if (tab === 'menu') toast('Дададзена ў кошык');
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
          r.light = name === 'Гасцёўня';
          r.brightness = name === 'Гасцёўня' ? 15 : 0;
          r.temp = name === 'Спальня' ? 19 : 20;
          r.curtains = 0;
          r.climate = true;
        }
      }
      secured = scenario === 'away';
      render();
      toast('«' + sceneNames[scenario] + '»: налады абноўлены');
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
        ? 'Уключана · ' + e.target.value + '%'
        : 'Выключана';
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
      ', абраныя стравы: ' +
      cartCount() +
      ' шт. на ' +
      money(cartTotal()) +
      (fulfillment === 'pickup'
        ? '. ' + window.ITMAKERS_CASES.experience.maki.pickupPlace
        : '. Адрас: ' + f.get('address')) +
      '. Праверце склад і адрас дастаўкі.' +
      (f.get('notes') ? ' ' + window.ITMAKERS_CASES.ui.notes + ': ' + f.get('notes') : '');
    result.scrollIntoView({
      behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
      block: 'center',
    });
  });
})();
