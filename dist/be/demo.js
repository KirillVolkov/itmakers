/**
 * @file Диспетчер страниц кейсоу и интерактиуные сценарии десяти сайтоу.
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
  const money = (n) => new Intl.NumberFormat('be-BY').format(n) + ' BYN';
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
    '<div class="request-panel" id="request-panel" hidden><span class="demo-eyebrow">Запытаць падрабязнасці</span><h3 id="request-heading">Запытаць падрабязнасці</h3><form id="request-form"><label>Ваша імя<input name="name" placeholder="Як да вас звяртацца" autocomplete="name" required maxlength="80"></label><label>Тэлефон або пошта<input name="contact" placeholder="Кантакт для адказу" required maxlength="120"></label><button class="demo-button" type="submit">Падрыхтаваць заяўку</button></form><p class="demo-result" id="request-result" role="status" hidden></p></div>';
  const modeTitle = {
    booking: 'Выберыце дом і даты.',
    beauty: 'Паслугі і цэны',
    equipment: 'Каталог абсталявання',
    construction: 'Разлічыце кошт работ.',
    parts: 'Каталог запчастак',
    garage: 'Паслугі аўтасэрвісу',
    architecture: 'Праекты бюро',
    coffee: 'Меню кавярні',
    fitness: 'Расклад трэніровак',
    expert: 'Фарматы сустрэчы',
  };
  /** Возуращает разметку сценария по mode. ID исходных форм сохраняются для ааўоподключения ByDay. */
  function interaction() {
    if (p.mode === 'booking')
      return (
        '<div class="house-picker" role="group" aria-label="Выбраць дом">' +
        pill('A-frame «Сасна»', 'Сасна', 'house', true) +
        pill('Barn house «Цішыня»', 'Цішыня', 'house') +
        pill('Дом «Ля возера»', 'Ля возера', 'house') +
        '</div><div class="booking-layout"><div class="house-card"><img src="' +
        assets +
        'forest.jpg" alt="Панарамны дом сярод соснаў" width="1536" height="1024" loading="lazy"><div><h3 id="house-name">A-frame «Сасна»</h3><p id="house-desc">Для дваіх · панарамныя вокны · тэраса</p><strong id="house-price">220 BYN / ноч</strong><small>Кошт за ноч</small></div></div><form class="booking-form" id="booking-form"><h3>Даты і госці</h3><label>Заезд<input name="checkin" type="date" min="' +
        dateMin +
        '" value="' +
        dateMin +
        '" required></label><label>Выезд<input name="checkout" type="date" min="' +
        dateValue(nextDay) +
        '" value="' +
        dateValue(nextDay) +
        '" required></label><label>Гасцей<select name="guests"><option value="2">2 госці</option><option value="1">1 госць</option><option value="3">3 госці</option><option value="4">4 госці</option></select></label><button class="demo-button" type="submit">Паглядзець разлік</button>' +
        formResult +
        '</form></div>' +
        notice
      );
    if (p.mode === 'beauty')
      return (
        '<div class="demo-pills">' +
        pill('Манікюр', 'nails', 'beauty', true) +
        pill('Вейкі', 'lashes', 'beauty') +
        pill('Бровы', 'brows', 'beauty') +
        '</div><div id="beauty-services" class="offer-grid"></div><form class="appointment-form" id="beauty-form"><h3>Запіс на працэдуру</h3><label>Працэдура<input name="service" id="beauty-selected" value="Манікюр з пакрыццём" readonly></label><label>Дзень<input type="date" name="day" min="' +
        dateMin +
        '" value="' +
        dateMin +
        '" required></label><label>Час<select name="time"><option>10:00</option><option>12:30</option><option>15:00</option><option>18:00</option></select></label><button class="demo-button" type="submit">Паглядзець запіс</button>' +
        formResult +
        '</form>' +
        notice
      );
    if (p.mode === 'equipment')
      return (
        '<div class="demo-pills">' +
        pill('Усе станкі', 'all', 'equipment', true) +
        pill('Такарныя', 'turning', 'equipment') +
        pill('Фрэзерныя', 'milling', 'equipment') +
        pill('Прэсы', 'press', 'equipment') +
        '</div><div class="offer-grid equipment-grid" id="equipment-grid"></div>' +
        request +
        notice
      );
    if (p.mode === 'construction')
      return (
        '<div class="calculator"><div><label class="range-label" for="area-range">Плошча памяшкання <strong><span id="area-value">65</span> м²</strong></label><input id="area-range" type="range" min="15" max="250" step="5" value="65"><div class="range-labels"><span>15 м²</span><span>250 м²</span></div><span class="calc-label">Які рамонт плануеце?</span><div class="demo-pills">' +
        pill('Касметычны', '40', 'renovation', true) +
        pill('Капітальны', '90', 'renovation') +
        pill('Пад ключ', '140', 'renovation') +
        '</div><p class="sample-note">У разлік уключаны работы без кошту матэрыялаў.</p></div><div class="calc-output"><small>Прыклад разліку</small><strong id="calc-total">2 600 BYN</strong><p id="calc-description">65 м² × 40 BYN / м²</p><button class="demo-button" data-request="Рамонт памяшкання">Абмеркаваць склад работ</button></div></div>' +
        request
      );
    if (p.mode === 'parts')
      return (
        '<form class="parts-search" id="parts-search"><label class="visually-hidden" for="part-query">Пошук па назве або артыкуле</label><input id="part-query" name="query" type="search" placeholder="Артыкул або назва дэталі" autocomplete="off"><button class="demo-button" type="submit">Знайсці</button></form><div class="catalog-status"><span id="parts-count"></span><button class="demo-link" id="clear-search">Паказаць усе</button></div><div class="offer-grid" id="parts-grid"></div><div class="parts-cart" id="parts-cart" aria-live="polite"></div>' +
        notice
      );
    if (p.mode === 'garage')
      return (
        '<div class="offer-grid">' +
        [
          ['Дыягностыка', 'Электроніка, памылкі і стан сістэм', 'diagnostics'],
          ['Замена масла', 'Масла, фільтры і планавае абслугоўванне', 'oil'],
          ['Тармазная сістэма', 'Калодкі, дыскі і бяспека руху', 'brakes'],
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
              (!i ? 'Абрана' : 'Выбраць') +
              '</span></button>',
          )
          .join('') +
        '</div><form class="appointment-form" id="garage-form"><h3>Час на сэрвіс</h3><label>Паслуга<input id="garage-selected" name="service" value="Дыягностыка" readonly></label><label>Аўтамабіль<input name="vehicle" placeholder="Марка і мадэль" required maxlength="100"></label><label>Зручны дзень<input name="day" type="date" min="' +
        dateMin +
        '" value="' +
        dateMin +
        '" required></label><button class="demo-button" type="submit">Падрыхтаваць запіс</button>' +
        formResult +
        '</form>' +
        notice
      );
    if (p.mode === 'coffee')
      return (
        '<div class="demo-pills">' +
        pill('Кава', 'coffee', 'menu', true) +
        pill('Выпечка', 'bakery', 'menu') +
        pill('Сезоннае', 'seasonal', 'menu') +
        '</div><div class="coffee-menu" id="coffee-menu"></div>' +
        notice
      );
    if (p.mode === 'fitness')
      return (
        '<div class="demo-pills">' +
        pill('Панядзелак', 'mon', 'schedule', true) +
        pill('Серада', 'wed', 'schedule') +
        pill('Пятніца', 'fri', 'schedule') +
        '</div><div id="schedule-list"></div>' +
        request +
        notice
      );
    if (p.mode === 'architecture')
      return (
        '<div class="demo-pills">' +
        pill('Дом у соснах', 'forest', 'architecture', true) +
        pill('Ціхі інтэр’ер', 'interior', 'architecture') +
        pill('Святло і паветра', 'light', 'architecture') +
        '</div><div class="architecture-project"><img src="' +
        assets +
        'nord.jpg" alt="Архітэктурны праект дома ў лесе" width="1536" height="1024" loading="lazy"><div><span class="demo-eyebrow">Архітэктурны праект</span><h3 id="arch-title">Дом у соснах</h3><p id="arch-text">Невысокі сілуэт, цёмнае дрэва і панарамнае шкленне. Дом становіцца часткай лесу, захоўваючы ўтульнасць унутры.</p><div id="arch-spec">Прыватны дом · праект</div><button class="demo-button" data-request="Архітэктурны праект">Абмеркаваць свой праект</button></div></div>' +
        request
      );
    if (p.mode === 'expert')
      return (
        '<div class="expert-formats"><button class="format-card selected" data-format="online"><span>З любога месца</span><h3>Анлайн</h3><p>Знаёмая прастора і зручны відэазванок. Патрэбны толькі час для сябе і стабільнае злучэнне.</p><b>Выбраць фармат</b></button><button class="format-card" data-format="offline"><span>Асабістая сустрэча</span><h3>У кабінеце</h3><p>Спакойная прастора для размовы, без спешкі і паведамленняў, якія адцягваюць увагу.</p><b>Выбраць фармат</b></button></div><div class="format-selection"><p id="format-description">Вы выбралі анлайн-сустрэчу. Пачнём са знаёмства і абмяркуем ваш запыт.</p><button class="demo-button" id="expert-request" data-request="Знаёмства анлайн">Зрабіць першы крок</button></div>' +
        request
      );
    return '';
  }
  /** Собирает сайт из предметного шаблона и сценария, затем подключает обработчики. */
  function site() {
    document.body.classList.add('theme-' + p.id);
    document.querySelector('#demo-root').innerHTML = window.ITMAKERS_CASE_SHELL(
      p,
      interaction(),
      modeTitle[p.mode],
    );
    initSite();
  }
  /** Обноуляет уизуальное и доступное состояние кнопок одной группы. */
  function activate(group, value) {
    document.querySelectorAll('[data-group="' + group + '"]').forEach((el) => {
      el.classList.toggle('active', el.dataset.value === value);
      el.setAttribute('aria-pressed', String(el.dataset.value === value));
    });
  }
  const services = {
    nails: [
      ['Манікюр з пакрыццём', 65, 'Апрацоўка, форма і пакрыццё пазногцяў'],
      ['Далікатны манікюр', 40, 'Акуратная апрацоўка без пакрыцця'],
      ['Педыкюр', 80, 'Апрацоўка ступняў і пазногцяў'],
    ],
    lashes: [
      ['Класічнае нарошчванне', 90, 'Натуральны выразны позірк'],
      ['Ламінаванне веек', 65, 'Выгіб і дагледжанасць сваіх веек'],
      ['Зняцце нарошчвання', 20, 'Зняцце без пашкоджання сваіх веек'],
    ],
    brows: [
      ['Архітэктура броваў', 30, 'Карэкцыя формы броваў'],
      ['Афарбоўванне', 25, 'Натуральнае адценне і выразны контур'],
      ['Доўгачасовая ўкладка', 50, 'Акуратны выгляд кожны дзень'],
    ],
  };
  const equipment = [
    {
      name: 'TX-200',
      type: 'turning',
      title: 'Такарны станок з ЛПК',
      spec: 'Дыяметр 200 мм · 7,5 кВт',
    },
    {
      name: 'MX-500',
      type: 'milling',
      title: 'Фрэзерны апрацоўчы цэнтр',
      spec: 'Стол 500 × 400 мм · 11 кВт',
    },
    {
      name: 'HP-100',
      type: 'press',
      title: 'Гідраўлічны прэс',
      spec: 'Высілак 100 т · 5,5 кВт',
    },
  ];
  const parts = [
    { id: 'PF-101', name: 'Масляны фільтр', price: 24, type: 'filter' },
    { id: 'BP-204', name: 'Тармазныя калодкі', price: 86, type: 'brakes' },
    { id: 'AF-302', name: 'Паветраны фільтр', price: 32, type: 'filter' },
    { id: 'SP-401', name: 'Свечка запальвання', price: 18, type: 'plug' },
    { id: 'CB-205', name: 'Салонны фільтр', price: 29, type: 'filter' },
    { id: 'BD-310', name: 'Тармазны дыск', price: 125, type: 'brakes' },
  ];
  const menus = {
    coffee: [
      ['Эспрэса', 'Класічнае эспрэса', 5],
      ['Капучына', 'Эспрэса, малако і малочная пена', 7],
      ['Флэт уайт', 'Двайное эспрэса, аксамітная тэкстура', 8],
      ['Фільтр-кава', 'Чысты смак абранага зерня', 6],
    ],
    bakery: [
      ['Круасан', 'Сметанковы, хрумсткі, яшчэ цёплы', 6],
      ['Булачка з карыцай', 'Здобная булачка з карыцай', 7],
      ['Бананавы хлеб', 'Пяшчотны, з грэцкім арэхам', 8],
    ],
    seasonal: [
      ['Раф з салёнай карамеллю', 'Кава, вяршкі і салёная карамель', 10],
      ['Матча-латэ', 'Матча з малаком', 9],
      ['Какава з прыправамі', 'Какава з карыцай і кардамонам', 8],
    ],
  };
  let house = 'Сасна',
    houseRate = 220,
    rate = 40,
    selectedRequest = '',
    partCart = {};
  /** Меняет категорию процедур и прайс; назуания должны соупадать с услугами ByDay. */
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
            '">Выбраць</button></div></article>',
        )
        .join('') +
      '</div>';
    document.querySelector('#beauty-selected').value = services[key][0][0];
  }
  /** Фильтрует модели оборудоуания, сохраняя запрос комплектации у data-request. */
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
          '">Запытаць камплектацыю</button></article>',
      )
      .join('');
  }
  /** Выполняет локальный поиск по артикулу и назуанию; складской API не уызыуается. */
  function showParts(query = '') {
    const found = parts.filter((p) =>
      (p.id + ' ' + p.name).toLowerCase().includes(query.trim().toLowerCase()),
    );
    document.querySelector('#parts-count').textContent = 'Знойдзена: ' + found.length;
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
              '">У спіс</button></div></article>',
          )
          .join('')
      : '<p class="empty-state">Такой дэталі пакуль няма ў каталогу. Паспрабуйце «фільтр» або PF-101.</p>';
  }
  /** Пересчитыуает количестуа и сумму списка запчастей из partCart. */
  function cartParts() {
    const entries = Object.entries(partCart).filter(([, n]) => n > 0);
    const el = document.querySelector('#parts-cart');
    el.innerHTML = entries.length
      ? '<h3>Ваш спіс запчастак</h3>' +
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
              '" aria-label="Паменшыць колькасць ' +
              p.name +
              '">−</button><span>' +
              n +
              '</span><button data-part="' +
              id +
              '" aria-label="Дадаць ' +
              p.name +
              '">+</button></div></div>'
            );
          })
          .join('') +
        '<div class="cart-total">Усяго: <strong>' +
        money(entries.reduce((sum, [id, n]) => sum + parts.find((p) => p.id === id).price * n, 0)) +
        '</strong></div>'
      : '';
  }
  /** Переключает раздел кофейного меню и соотуетстуующую фотографию. */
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
  /** Показыуает занятия уыбранного дня; уыбор передаётся у общий сценарий заяуки. */
  function showSchedule(day) {
    const classes = {
      mon: [
        ['08:00', 'Сілавая', 'Сілавыя практыкаванні ў групе'],
        ['12:00', 'Мабільнасць', 'Практыкаванні на рухомасць'],
        ['19:00', 'Функцыянальная', 'Кругавая трэніроўка'],
      ],
      wed: [
        ['09:00', 'Расцяжка', 'Праца над гнуткасцю'],
        ['18:00', 'Сілавая', 'Сілавыя практыкаванні'],
      ],
      fri: [
        ['08:30', 'Мабільнасць', 'Практыкаванні на рухомасць'],
        ['17:30', 'Функцыянальная', 'Кругавая трэніроўка'],
        ['19:00', 'Расцяжка', 'Праца над гнуткасцю'],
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
          '</p></div><button class="demo-button" data-request="Трэніроўка ' +
          s[1] +
          ' ' +
          s[0] +
          '">Выбраць</button></article>',
      )
      .join('');
  }
  /** Считает ориентир стоимости работ: площадь × стаука, без материалоу. */
  function calculate() {
    const area = Number(document.querySelector('#area-range').value);
    document.querySelector('#area-value').textContent = area;
    document.querySelector('#calc-total').textContent = money(area * rate);
    document.querySelector('#calc-description').textContent = area + ' м² × ' + rate + ' BYN / м²';
  }
  /** Показыуает текст результата через textContent, не интерпретируя ууод как HTML. */
  function result(text) {
    const el = document.querySelector('#form-result');
    el.hidden = false;
    el.textContent = text;
  }
  /** Инициализирует конкретный сценарий и приуязыуает обработчики к сущестуующим формам. */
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
          booking.elements.checkout.setCustomValidity('Выезд павінен быць пазней за заезд');
          booking.elements.checkout.reportValidity();
          return;
        }
        result(
          'Дом «' +
            house +
            '» · ' +
            days +
            ' нач. · ' +
            f.get('guests') +
            ' госц. Кошт: ' +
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
          'Ваш выбар: ' + f.get('service') + ' · ' + f.get('day') + ' у ' + f.get('time') + '.',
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
        name + ', абраны варыянт «' + selectedRequest + '». Праверце абраныя параметры.';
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
          'Сасна': ['A-frame «Сасна»', 'Для дваіх · панарамныя вокны · тэраса', 220],
          'Цішыня': ['Barn house «Цішыня»', 'Да 4 гасцей · прасторная гасцёўня · тэраса', 290],
          'Ля возера': ['Дом «Ля возера»', 'Да 4 гасцей · від на ваду · камін', 320],
        }[v];
        houseRate = h[2];
        document.querySelector('#house-name').textContent = h[0];
        document.querySelector('#house-desc').textContent = h[1];
        document.querySelector('#house-price').textContent = money(h[2]) + ' / ноч';
      }
      if (g === 'architecture') {
        const a = {
          forest: [
            'Дом у соснах',
            'Невысокі сілуэт, цёмнае дрэва і панарамнае шкленне. Дом становіцца часткай лесу, захоўваючы ўтульнасць унутры.',
            'Прыватны дом · праект',
          ],
          interior: [
            'Ціхі інтэр’ер',
            'Цёплае дрэва, мяккае святло і прыродныя фактуры. Прастора без візуальнага шуму.',
            'Інтэр’ер · праект',
          ],
          light: [
            'Святло і паветра',
            'Адкрытая планіроўка, вялікія вокны і плаўны пераход ад дома да саду.',
            'Загарадная рэзідэнцыя · праект',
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
        b.querySelector('.offer-select').textContent = b === garage ? 'Абрана' : 'Выбраць';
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
        ? 'Вы выбралі анлайн-сустрэчу. Пачнём са знаёмства і абмяркуем ваш запыт.'
        : 'Вы выбралі асабістую сустрэчу. Месца і зручны час можна абмеркаваць пры знаёмстве.';
      document.querySelector('#expert-request').dataset.request = online
        ? 'Знаёмства анлайн'
        : 'Знаёмства ў кабінеце';
    }
    if (e.target.closest('.make-site')) {
      if (window.parent !== window)
        window.parent.postMessage({ type: 'itmakers-brief' }, location.origin);
      else location.href = '../../?brief=1&project=' + p.id;
    }
  });
  if (p.category !== 'apps') site();
})();
