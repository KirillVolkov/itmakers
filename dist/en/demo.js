/**
 * @file Диспетчер страниц кейсоat и интерактиatные сценарии десяти websiteоat.
 *
 * Читает body.dataset.project, публикует DEMO_PROJECT для модулей приложений. HTML форм и
 * их ID служат точками подключения ByDay — см. docs/ARCHITECTURE.md.
 */
(() => {
  'use strict';
  const project = window.ITMAKERS_PROJECTS.find((p) => p.id === document.body.dataset.project);
  if (!project) return;
  const p = project,
    assets = '/assets/';
  window.DEMO_PROJECT = p;
  const money = (n) => new Intl.NumberFormat('en-GB').format(n) + ' BYN';
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const dateValue = (d) =>
    new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
  const dateMin = dateValue(tomorrow);
  const nextDay = new Date(tomorrow);
  nextDay.setDate(nextDay.getDate() + 1);
  const notice = '';
  const pill = (text, value, group, active = false) =>
    '<button class="demo-pill' +
    (active ? ' active' : '') +
    '" data-group="' +
    group +
    '" data-value="' +
    value +
    '" aria-pressed="' +
    active +
    '">' +
    text +
    '</button>';
  const formResult = '<p class="demo-result" id="form-result" role="status" hidden></p>';
  const request =
    '<div class="request-panel" id="request-panel" hidden><span class="demo-eyebrow">Request details</span><h3 id="request-heading">Request details</h3><form id="request-form"><label>Your name<input name="name" placeholder="What should we call you" autocomplete="name" required maxlength="80"></label><label>Phone or email<input name="contact" placeholder="Contact for our reply" required maxlength="120"></label><button class="demo-button" type="submit">Prepare request</button></form><p class="demo-result" id="request-result" role="status" hidden></p></div>';
  const modeTitle = {
    booking: 'Choose a house and dates.',
    beauty: 'Services and prices',
    equipment: 'Equipment catalog',
    construction: 'Estimate the cost of the work.',
    parts: 'Parts catalog',
    garage: 'Car service options',
    architecture: 'Studio projects',
    coffee: 'Café menu',
    fitness: 'Workout schedule',
    expert: 'Session formats',
  };
  /** Возatращает разметку сценария по mode. ID исходных форм сохраняются для аTueоподключения ByDay. */
  function interaction() {
    if (p.mode === 'booking')
      return (
        '<div class="house-picker" role="group" aria-label="Choose a house">' +
        pill('A-frame «Sosna»', 'Sosna', 'house', true) +
        pill('Barn house «Tishina»', 'Tishina', 'house') +
        pill('House «U Ozera»', 'U Ozera', 'house') +
        '</div><div class="booking-layout"><div class="house-card"><img src="' +
        assets +
        'forest.jpg" alt="Panoramic house among the pines" width="1536" height="1024" loading="lazy"><div><h3 id="house-name">A-frame «Sosna»</h3><p id="house-desc">For two · panoramic windows · terrace</p><strong id="house-price">220 BYN / night</strong><small>Price per night</small></div></div><form class="booking-form" id="booking-form"><h3>Dates and guests</h3><label>Check-in<input name="checkin" type="date" min="' +
        dateMin +
        '" value="' +
        dateMin +
        '" required></label><label>Check-out<input name="checkout" type="date" min="' +
        dateValue(nextDay) +
        '" value="' +
        dateValue(nextDay) +
        '" required></label><label>Guests<select name="guests"><option value="2">2 guests</option><option value="1">1 guest</option><option value="3">3 guests</option><option value="4">4 guests</option></select></label><button class="demo-button" type="submit">View estimate</button>' +
        formResult +
        '</form></div>' +
        notice
      );
    if (p.mode === 'beauty')
      return (
        '<div class="demo-pills">' +
        pill('Manicure', 'nails', 'beauty', true) +
        pill('Lashes', 'lashes', 'beauty') +
        pill('Brows', 'brows', 'beauty') +
        '</div><div id="beauty-services" class="offer-grid"></div><form class="appointment-form" id="beauty-form"><h3>Book a treatment</h3><label>Treatment<input name="service" id="beauty-selected" value="Manicure with polish" readonly></label><label>Day<input type="date" name="day" min="' +
        dateMin +
        '" value="' +
        dateMin +
        '" required></label><label>Time<select name="time"><option>10:00</option><option>12:30</option><option>15:00</option><option>18:00</option></select></label><button class="demo-button" type="submit">View booking</button>' +
        formResult +
        '</form>' +
        notice
      );
    if (p.mode === 'equipment')
      return (
        '<div class="demo-pills">' +
        pill('All machines', 'all', 'equipment', true) +
        pill('Lathes', 'turning', 'equipment') +
        pill('Milling machines', 'milling', 'equipment') +
        pill('Presses', 'press', 'equipment') +
        '</div><div class="offer-grid equipment-grid" id="equipment-grid"></div>' +
        request +
        notice
      );
    if (p.mode === 'construction')
      return (
        '<div class="calculator"><div><label class="range-label" for="area-range">Floor area <strong><span id="area-value">65</span> m²</strong></label><input id="area-range" type="range" min="15" max="250" step="5" value="65"><div class="range-labels"><span>15 m²</span><span>250 m²</span></div><span class="calc-label">What kind of renovation are you planning?</span><div class="demo-pills">' +
        pill('Cosmetic renovation', '40', 'renovation', true) +
        pill('Major renovation', '90', 'renovation') +
        pill('Turnkey', '140', 'renovation') +
        '</div><p class="sample-note">The estimate covers labor only, excluding materials.</p></div><div class="calc-output"><small>Sample estimate</small><strong id="calc-total">2 600 BYN</strong><p id="calc-description">65 m² × 40 BYN / m²</p><button class="demo-button" data-request="Property renovation">Discuss the scope of work</button></div></div>' +
        request
      );
    if (p.mode === 'parts')
      return (
        '<form class="parts-search" id="parts-search"><label class="visually-hidden" for="part-query">Search by name or part number</label><input id="part-query" name="query" type="search" placeholder="Part number or name" autocomplete="off"><button class="demo-button" type="submit">Find</button></form><div class="catalog-status"><span id="parts-count"></span><button class="demo-link" id="clear-search">Show all</button></div><div class="offer-grid" id="parts-grid"></div><div class="parts-cart" id="parts-cart" aria-live="polite"></div>' +
        notice
      );
    if (p.mode === 'garage')
      return (
        '<div class="offer-grid">' +
        [
          ['Diagnostics', 'Electronics, fault codes and system condition', 'diagnostics'],
          ['Oil change', 'Oil, filters and scheduled maintenance', 'oil'],
          ['Braking system', 'Pads, discs and road safety', 'brakes'],
        ]
          .map(
            (s, i) =>
              '<button class="offer-card select-service' +
              (!i ? ' selected' : '') +
              '" data-garage="' +
              s[0] +
              '"><span class="service-glyph" aria-hidden="true">' +
              ['◉', '⌁', '⊕'][i] +
              '</span><h3>' +
              s[0] +
              '</h3><p>' +
              s[1] +
              '</p><span class="offer-select">' +
              (!i ? 'Selected' : 'Choose') +
              '</span></button>',
          )
          .join('') +
        '</div><form class="appointment-form" id="garage-form"><h3>Time for a service</h3><label>Service<input id="garage-selected" name="service" value="Diagnostics" readonly></label><label>Car<input name="vehicle" placeholder="Make and model" required maxlength="100"></label><label>Preferred day<input name="day" type="date" min="' +
        dateMin +
        '" value="' +
        dateMin +
        '" required></label><button class="demo-button" type="submit">Prepare booking</button>' +
        formResult +
        '</form>' +
        notice
      );
    if (p.mode === 'coffee')
      return (
        '<div class="demo-pills">' +
        pill('Coffee', 'coffee', 'menu', true) +
        pill('Pastries', 'bakery', 'menu') +
        pill('Seasonal', 'seasonal', 'menu') +
        '</div><div class="coffee-menu" id="coffee-menu"></div>' +
        notice
      );
    if (p.mode === 'fitness')
      return (
        '<div class="demo-pills">' +
        pill('Monday', 'mon', 'schedule', true) +
        pill('Wednesday', 'wed', 'schedule') +
        pill('Friday', 'fri', 'schedule') +
        '</div><div id="schedule-list"></div>' +
        request +
        notice
      );
    if (p.mode === 'architecture')
      return (
        '<div class="demo-pills">' +
        pill('House among the pines', 'forest', 'architecture', true) +
        pill('Quiet interior', 'interior', 'architecture') +
        pill('Light and air', 'light', 'architecture') +
        '</div><div class="architecture-project"><img src="' +
        assets +
        'nord.jpg" alt="Architectural design for a house in the forest" width="1536" height="1024" loading="lazy"><div><span class="demo-eyebrow">Architectural project</span><h3 id="arch-title">House among the pines</h3><p id="arch-text">A low profile, dark wood and panoramic glazing. The house becomes part of the forest while staying warm and comfortable inside.</p><div id="arch-spec">Private house · project</div><button class="demo-button" data-request="Architectural project">Discuss your project</button></div></div>' +
        request
      );
    if (p.mode === 'expert')
      return (
        '<div class="expert-formats"><button class="format-card selected" data-format="online"><span>From anywhere</span><h3>Online</h3><p>A familiar space and a convenient video call. All you need is time for yourself and a stable connection.</p><b>Choose a format</b></button><button class="format-card" data-format="offline"><span>In-person session</span><h3>In the office</h3><p>A quiet space to talk, without rushing or distracting notifications.</p><b>Choose a format</b></button></div><div class="format-selection"><p id="format-description">You selected an online session. We’ll start by getting to know each other and discussing what brings you here.</p><button class="demo-button" id="expert-request" data-request="First meeting online">Take the first step</button></div>' +
        request
      );
    return '';
  }
  /** Собирает website из предметного шаблона и сценария, затем подключает обработчики. */
  function site() {
    document.body.classList.add('theme-' + p.id);
    document.querySelector('#demo-root').innerHTML = window.ITMAKERS_CASE_SHELL(
      p,
      interaction(),
      modeTitle[p.mode],
    );
    initSite();
  }
  /** Обноatляет atизуальное и достуMonое состояние кнопок одной группы. */
  function activate(group, value) {
    document.querySelectorAll('[data-group="' + group + '"]').forEach((el) => {
      el.classList.toggle('active', el.dataset.value === value);
      el.setAttribute('aria-pressed', String(el.dataset.value === value));
    });
  }
  const services = {
    nails: [
      ['Manicure with polish', 65, 'Nail care, shaping and polish'],
      ['Gentle manicure', 40, 'Careful treatment without polish'],
      ['Pedicure', 80, 'Foot and nail care'],
    ],
    lashes: [
      ['Classic lash extensions', 90, 'A naturally defined look'],
      ['Lash lift', 65, 'Lifted, well-groomed natural lashes'],
      ['Extension removal', 20, 'Removal without damaging your natural lashes'],
    ],
    brows: [
      ['Brow shaping', 30, 'Brow shaping'],
      ['Coloring', 25, 'Natural color and a defined shape'],
      ['Long-lasting brow styling', 50, 'A tidy look every day'],
    ],
  };
  const equipment = [
    {
      name: 'TX-200',
      type: 'turning',
      title: 'CNC lathe',
      spec: '200 mm diameter · 7.5 kW',
    },
    {
      name: 'MX-500',
      type: 'milling',
      title: 'Milling machining center',
      spec: '500 × 400 mm table · 11 kW',
    },
    {
      name: 'HP-100',
      type: 'press',
      title: 'Hydraulic press',
      spec: '100 t force · 5.5 kW',
    },
  ];
  const parts = [
    { id: 'PF-101', name: 'Oil filter', price: 24, type: 'filter' },
    { id: 'BP-204', name: 'Brake pads', price: 86, type: 'brakes' },
    { id: 'AF-302', name: 'Air filter', price: 32, type: 'filter' },
    { id: 'SP-401', name: 'Spark plug', price: 18, type: 'plug' },
    { id: 'CB-205', name: 'Cabin air filter', price: 29, type: 'filter' },
    { id: 'BD-310', name: 'Brake disc', price: 125, type: 'brakes' },
  ];
  const menus = {
    coffee: [
      ['Espresso', 'Classic espresso', 5],
      ['Cappuccino', 'Espresso, milk and milk foam', 7],
      ['Flat white', 'Double espresso, velvety texture', 8],
      ['Filter coffee', 'The clean flavor of your chosen beans', 6],
    ],
    bakery: [
      ['Croissant', 'Buttery, crisp and still warm', 6],
      ['Cinnamon bun', 'Soft cinnamon bun', 7],
      ['Banana bread', 'Soft, with walnuts', 8],
    ],
    seasonal: [
      ['Salted caramel raf', 'Coffee, cream and salted caramel', 10],
      ['Matcha latte', 'Matcha with milk', 9],
      ['Spiced cocoa', 'Cocoa with cinnamon and cardamom', 8],
    ],
  };
  let house = 'Sosna',
    houseRate = 220,
    rate = 40,
    selectedRequest = '',
    partCart = {};
  /** Меняет категорию процедур и прайс; назatания должны соatпадать с услугами ByDay. */
  function showBeauty(key) {
    document.querySelector('#beauty-services').innerHTML =
      '<div class="beauty-category-photo"><img src="' +
      assets +
      (key === 'nails' ? 'beauty' : 'cases/lumi-lashes') +
      '.jpg" alt="' +
      services[key][0][0] +
      '" width="1200" height="1200" loading="lazy"></div><div class="beauty-service-list">' +
      services[key]
        .map(
          (s, i) =>
            '<article class="offer-card"><div><h3>' +
            s[0] +
            '</h3><p>' +
            s[2] +
            '</p><small>' +
            { nails: [60, 45, 75], lashes: [120, 60, 30], brows: [30, 30, 45] }[key][i] +
            ' ' +
            window.ITMAKERS_CASES.ui.minutes +
            '</small></div><div class="offer-bottom"><strong>' +
            money(s[1]) +
            '</strong><button class="demo-link" data-beauty="' +
            s[0] +
            '">Choose</button></div></article>',
        )
        .join('') +
      '</div>';
    document.querySelector('#beauty-selected').value = services[key][0][0];
  }
  /** Фильтрует модели оборудоatания, сохраняя запрос комплектации at data-request. */
  function showEquipment(type) {
    document.querySelector('#equipment-grid').innerHTML = equipment
      .filter((e) => type === 'all' || e.type === type)
      .map(
        (e) =>
          '<article class="offer-card"><img class="case-offer-image" src="' +
          assets +
          'cases/titan-' +
          { turning: 'lathe', milling: 'mill', press: 'press' }[e.type] +
          '.jpg" alt="' +
          e.title +
          '" width="1200" height="800" loading="lazy"><span class="demo-eyebrow">' +
          e.title +
          '</span><h3>' +
          e.name +
          '</h3><p>' +
          e.spec +
          '</p><button class="demo-button" data-request="' +
          e.title +
          ' ' +
          e.name +
          '">Request a configuration</button></article>',
      )
      .join('');
  }
  /** Выполняет локальный поиск по артикулу и назatанию; складской API не atызыatается. */
  function showParts(query = '') {
    const found = parts.filter((p) =>
      (p.id + ' ' + p.name).toLowerCase().includes(query.trim().toLowerCase()),
    );
    document.querySelector('#parts-count').textContent = 'Found: ' + found.length;
    document.querySelector('#parts-grid').innerHTML = found.length
      ? found
          .map(
            (p) =>
              '<article class="offer-card"><div class="part-art part-' +
              p.type +
              '" aria-hidden="true"><i></i><b></b></div><small>' +
              p.id +
              '</small><h3>' +
              p.name +
              '</h3><div class="offer-bottom"><strong>' +
              money(p.price) +
              '</strong><button class="demo-button" data-part="' +
              p.id +
              '">Add to list</button></div></article>',
          )
          .join('')
      : '<p class="empty-state">This part is not in the catalog yet. Try «filter» or PF-101.</p>';
  }
  /** Пересчитыatает количестatа и сумму списка запчастей из partCart. */
  function cartParts() {
    const entries = Object.entries(partCart).filter(([, n]) => n > 0);
    const el = document.querySelector('#parts-cart');
    el.innerHTML = entries.length
      ? '<h3>Your parts list</h3>' +
        entries
          .map(([id, n]) => {
            const p = parts.find((p) => p.id === id);
            return (
              '<div class="cart-line"><div><strong>' +
              p.name +
              '</strong><small>' +
              id +
              ' · ' +
              money(p.price) +
              '</small></div><div class="quantity"><button data-part-minus="' +
              id +
              '" aria-label="Decrease quantity ' +
              p.name +
              '">−</button><span>' +
              n +
              '</span><button data-part="' +
              id +
              '" aria-label="Add ' +
              p.name +
              '">+</button></div></div>'
            );
          })
          .join('') +
        '<div class="cart-total">Total: <strong>' +
        money(entries.reduce((sum, [id, n]) => sum + parts.find((p) => p.id === id).price * n, 0)) +
        '</strong></div>'
      : '';
  }
  /** Переключает раздел кофейного меню и соотatетстatующую фотографию. */
  function showMenu(type) {
    document.querySelector('#coffee-menu').innerHTML =
      '<img class="case-menu-photo" src="' +
      assets +
      (type === 'bakery' ? 'cases/bueno-pastry' : 'coffee') +
      '.jpg" alt="' +
      menus[type][0][0] +
      '" width="1200" height="800" loading="lazy">' +
      menus[type]
        .map(
          (s) =>
            '<article><div><h3>' +
            s[0] +
            '</h3><p>' +
            s[1] +
            '</p></div><strong>' +
            money(s[2]) +
            '</strong></article>',
        )
        .join('');
  }
  /** Показыatает занятия atыбранного дня; atыбор передаётся at общий сценарий заяatки. */
  function showSchedule(day) {
    const classes = {
      mon: [
        ['08:00', 'Strength', 'Group strength exercises'],
        ['12:00', 'Mobility', 'Mobility exercises'],
        ['19:00', 'Functional', 'Circuit training'],
      ],
      wed: [
        ['09:00', 'Stretching', 'Improve flexibility'],
        ['18:00', 'Strength', 'Strength exercises'],
      ],
      fri: [
        ['08:30', 'Mobility', 'Mobility exercises'],
        ['17:30', 'Functional', 'Circuit training'],
        ['19:00', 'Stretching', 'Improve flexibility'],
      ],
    };
    document.querySelector('#schedule-list').innerHTML = classes[day]
      .map(
        (s) =>
          '<article class="schedule-row"><strong>' +
          s[0] +
          '</strong><div><h3>' +
          s[1] +
          '</h3><p>' +
          s[2] +
          '</p></div><button class="demo-button" data-request="Workout ' +
          s[1] +
          ' ' +
          s[0] +
          '">Choose</button></article>',
      )
      .join('');
  }
  /** Считает ориентир стоимости работ: площадь × стаatка, без материалоat. */
  function calculate() {
    const area = Number(document.querySelector('#area-range').value);
    document.querySelector('#area-value').textContent = area;
    document.querySelector('#calc-total').textContent = money(area * rate);
    document.querySelector('#calc-description').textContent = area + ' m² × ' + rate + ' BYN / m²';
  }
  /** Показыatает текст результата через textContent, не интерпретируя atatод как HTML. */
  function result(text) {
    const el = document.querySelector('#form-result');
    el.hidden = false;
    el.textContent = text;
  }
  /** Инициализирует конкретный сценарий и приatязыatает обработчики к сущестatующим формам. */
  function initSite() {
    if (p.mode === 'beauty') showBeauty('nails');
    if (p.mode === 'equipment') showEquipment('all');
    if (p.mode === 'parts') {
      showParts();
      document
        .querySelector('#part-query')
        .addEventListener('input', (e) => showParts(e.target.value));
      document.querySelector('#parts-search').addEventListener('submit', (e) => {
        e.preventDefault();
        showParts(document.querySelector('#part-query').value);
      });
      document.querySelector('#clear-search').addEventListener('click', () => {
        document.querySelector('#part-query').value = '';
        showParts();
      });
    }
    if (p.mode === 'coffee') showMenu('coffee');
    if (p.mode === 'fitness') showSchedule('mon');
    if (p.mode === 'construction')
      document.querySelector('#area-range').addEventListener('input', calculate);
    const booking = document.querySelector('#booking-form');
    if (booking) {
      booking.elements.checkin.addEventListener('change', () => {
        const min = new Date(booking.elements.checkin.value + 'T12:00:00');
        min.setDate(min.getDate() + 1);
        booking.elements.checkout.min = dateValue(min);
        if (booking.elements.checkout.value <= booking.elements.checkin.value)
          booking.elements.checkout.value = dateValue(min);
        booking.elements.checkout.setCustomValidity('');
      });
      booking.addEventListener('submit', (e) => {
        e.preventDefault();
        const f = new FormData(booking);
        const days = Math.round(
          (new Date(f.get('checkout') + 'T12:00:00') - new Date(f.get('checkin') + 'T12:00:00')) /
            86400000,
        );
        if (days < 1) {
          booking.elements.checkout.setCustomValidity('Check-out must be after check-in');
          booking.elements.checkout.reportValidity();
          return;
        }
        result(
          'House «' +
            house +
            '» · ' +
            days +
            ' nights · ' +
            f.get('guests') +
            ' guests. Price: ' +
            money(days * houseRate) +
            '.',
        );
      });
    }
    const bf = document.querySelector('#beauty-form');
    if (bf)
      bf.addEventListener('submit', (e) => {
        e.preventDefault();
        const f = new FormData(bf);
        result(
          'Your selection: ' + f.get('service') + ' · ' + f.get('day') + ' at ' + f.get('time') + '.',
        );
      });
    const gf = document.querySelector('#garage-form');
    if (gf)
      gf.addEventListener('submit', (e) => {
        e.preventDefault();
        const f = new FormData(gf);
        result(f.get('vehicle') + ' · ' + f.get('service') + ' · ' + f.get('day') + '.');
      });
    document.querySelector('#request-form')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = new FormData(e.target).get('name');
      const el = document.querySelector('#request-result');
      el.hidden = false;
      el.textContent =
        name + ', selected option «' + selectedRequest + '». Check your selected details.';
    });
  }
  document.addEventListener('click', (e) => {
    const group = e.target.closest('[data-group]');
    if (group) {
      const { group: g, value: v } = group.dataset;
      activate(g, v);
      if (g === 'beauty') showBeauty(v);
      if (g === 'equipment') showEquipment(v);
      if (g === 'menu') showMenu(v);
      if (g === 'schedule') showSchedule(v);
      if (g === 'renovation') {
        rate = Number(v);
        calculate();
      }
      if (g === 'house') {
        house = v;
        const h = {
          'Sosna': ['A-frame «Sosna»', 'For two · panoramic windows · terrace', 220],
          'Tishina': ['Barn house «Tishina»', 'Up to 4 guests · spacious living room · terrace', 290],
          'U Ozera': ['House «U Ozera»', 'Up to 4 guests · water views · fireplace', 320],
        }[v];
        houseRate = h[2];
        document.querySelector('#house-name').textContent = h[0];
        document.querySelector('#house-desc').textContent = h[1];
        document.querySelector('#house-price').textContent = money(h[2]) + ' / night';
      }
      if (g === 'architecture') {
        const a = {
          forest: [
            'House among the pines',
            'A low profile, dark wood and panoramic glazing. The house becomes part of the forest while staying warm and comfortable inside.',
            'Private house · project',
          ],
          interior: [
            'Quiet interior',
            'Warm wood, soft light and natural textures. A space without visual clutter.',
            'Interior · project',
          ],
          light: [
            'Light and air',
            'An open layout, large windows and a smooth transition from house to garden.',
            'Country residence · project',
          ],
        }[v];
        document.querySelector('#arch-title').textContent = a[0];
        document.querySelector('#arch-text').textContent = a[1];
        document.querySelector('#arch-spec').textContent = a[2];
        document.querySelector('.architecture-project img').src =
          assets +
          { forest: 'nord', interior: 'cases/osnova-interior', light: 'cases/forest-interior' }[v] +
          '.jpg';
        document.querySelector('.architecture-project img').alt = a[0];
      }
    }
    const req = e.target.closest('[data-request]');
    if (req) {
      selectedRequest = req.dataset.request;
      const panel = document.querySelector('#request-panel');
      panel.hidden = false;
      document.querySelector('#request-heading').textContent = selectedRequest;
      document.querySelector('#request-result').hidden = true;
      panel.scrollIntoView({
        behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
        block: 'center',
      });
    }
    const beauty = e.target.closest('[data-beauty]');
    if (beauty) {
      document.querySelector('#beauty-selected').value = beauty.dataset.beauty;
      document
        .querySelector('#beauty-form')
        .scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
    const garage = e.target.closest('[data-garage]');
    if (garage) {
      document.querySelector('#garage-selected').value = garage.dataset.garage;
      document.querySelectorAll('[data-garage]').forEach((b) => {
        b.classList.toggle('selected', b === garage);
        b.querySelector('.offer-select').textContent = b === garage ? 'Selected' : 'Choose';
      });
    }
    const add = e.target.closest('[data-part]');
    if (add) {
      const id = add.dataset.part;
      partCart[id] = (partCart[id] || 0) + 1;
      cartParts();
    }
    const minus = e.target.closest('[data-part-minus]');
    if (minus) {
      partCart[minus.dataset.partMinus] = Math.max(0, (partCart[minus.dataset.partMinus] || 0) - 1);
      cartParts();
    }
    const format = e.target.closest('[data-format]');
    if (format) {
      document
        .querySelectorAll('[data-format]')
        .forEach((b) => b.classList.toggle('selected', b === format));
      const online = format.dataset.format === 'online';
      document.querySelector('#format-description').textContent = online
        ? 'You selected an online session. We’ll start by getting to know each other and discussing what brings you here.'
        : 'You selected an in-person session. We can discuss the location and a convenient time when we meet.';
      document.querySelector('#expert-request').dataset.request = online
        ? 'First meeting online'
        : 'First meeting in the office';
    }
    if (e.target.closest('.make-site')) {
      if (window.parent !== window)
        window.parent.postMessage({ type: 'itmakers-brief' }, location.origin);
      else location.href = '../../?brief=1&project=' + p.id;
    }
  });
  if (p.category !== 'apps') site();
})();
