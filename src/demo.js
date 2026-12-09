/**
 * @file Диспетчер страниц кейсов и интерактивные сценарии десяти сайтов.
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
  const money = (n) => new Intl.NumberFormat('ru-BY').format(n) + ' BYN';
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
    '<div class="request-panel" id="request-panel" hidden><span class="demo-eyebrow">Запросить подробности</span><h3 id="request-heading">Запросить подробности</h3><form id="request-form"><label>Ваше имя<input name="name" placeholder="Как к вам обращаться" autocomplete="name" required maxlength="80"></label><label>Телефон или почта<input name="contact" placeholder="Контакт для ответа" required maxlength="120"></label><button class="demo-button" type="submit">Подготовить заявку</button></form><p class="demo-result" id="request-result" role="status" hidden></p></div>';
  const modeTitle = {
    booking: 'Выберите дом и даты.',
    beauty: 'Услуги и цены',
    equipment: 'Каталог оборудования',
    construction: 'Рассчитайте стоимость работ.',
    parts: 'Каталог запчастей',
    garage: 'Услуги автосервиса',
    architecture: 'Проекты бюро',
    coffee: 'Меню кофейни',
    fitness: 'Расписание тренировок',
    expert: 'Форматы встречи',
  };
  /** Возвращает разметку сценария по mode. ID исходных форм сохраняются для автоподключения ByDay. */
  function interaction() {
    if (p.mode === 'booking')
      return (
        '<div class="house-picker" role="group" aria-label="Выбрать дом">' +
        pill('A-frame «Сосна»', 'Сосна', 'house', true) +
        pill('Barn house «Тишина»', 'Тишина', 'house') +
        pill('Дом «У озера»', 'У озера', 'house') +
        '</div><div class="booking-layout"><div class="house-card"><img src="' +
        assets +
        'forest.jpg" alt="Панорамный дом среди сосен" width="1536" height="1024" loading="lazy"><div><h3 id="house-name">A-frame «Сосна»</h3><p id="house-desc">Для двоих · панорамные окна · терраса</p><strong id="house-price">220 BYN / ночь</strong><small>Стоимость за ночь</small></div></div><form class="booking-form" id="booking-form"><h3>Даты и гости</h3><label>Заезд<input name="checkin" type="date" min="' +
        dateMin +
        '" value="' +
        dateMin +
        '" required></label><label>Выезд<input name="checkout" type="date" min="' +
        dateValue(nextDay) +
        '" value="' +
        dateValue(nextDay) +
        '" required></label><label>Гостей<select name="guests"><option value="2">2 гостя</option><option value="1">1 гость</option><option value="3">3 гостя</option><option value="4">4 гостя</option></select></label><button class="demo-button" type="submit">Посмотреть расчёт</button>' +
        formResult +
        '</form></div>' +
        notice
      );
    if (p.mode === 'beauty')
      return (
        '<div class="demo-pills">' +
        pill('Маникюр', 'nails', 'beauty', true) +
        pill('Ресницы', 'lashes', 'beauty') +
        pill('Брови', 'brows', 'beauty') +
        '</div><div id="beauty-services" class="offer-grid"></div><form class="appointment-form" id="beauty-form"><h3>Запись на процедуру</h3><label>Процедура<input name="service" id="beauty-selected" value="Маникюр с покрытием" readonly></label><label>День<input type="date" name="day" min="' +
        dateMin +
        '" value="' +
        dateMin +
        '" required></label><label>Время<select name="time"><option>10:00</option><option>12:30</option><option>15:00</option><option>18:00</option></select></label><button class="demo-button" type="submit">Посмотреть запись</button>' +
        formResult +
        '</form>' +
        notice
      );
    if (p.mode === 'equipment')
      return (
        '<div class="demo-pills">' +
        pill('Все станки', 'all', 'equipment', true) +
        pill('Токарные', 'turning', 'equipment') +
        pill('Фрезерные', 'milling', 'equipment') +
        pill('Прессы', 'press', 'equipment') +
        '</div><div class="offer-grid equipment-grid" id="equipment-grid"></div>' +
        request +
        notice
      );
    if (p.mode === 'construction')
      return (
        '<div class="calculator"><div><label class="range-label" for="area-range">Площадь помещения <strong><span id="area-value">65</span> м²</strong></label><input id="area-range" type="range" min="15" max="250" step="5" value="65"><div class="range-labels"><span>15 м²</span><span>250 м²</span></div><span class="calc-label">Какой ремонт планируете?</span><div class="demo-pills">' +
        pill('Косметический', '40', 'renovation', true) +
        pill('Капитальный', '90', 'renovation') +
        pill('Под ключ', '140', 'renovation') +
        '</div><p class="sample-note">В расчёт включены работы без стоимости материалов.</p></div><div class="calc-output"><small>Пример расчёта</small><strong id="calc-total">2 600 BYN</strong><p id="calc-description">65 м² × 40 BYN / м²</p><button class="demo-button" data-request="Ремонт помещения">Обсудить состав работ</button></div></div>' +
        request
      );
    if (p.mode === 'parts')
      return (
        '<form class="parts-search" id="parts-search"><label class="visually-hidden" for="part-query">Поиск по названию или артикулу</label><input id="part-query" name="query" type="search" placeholder="Артикул или название детали" autocomplete="off"><button class="demo-button" type="submit">Найти</button></form><div class="catalog-status"><span id="parts-count"></span><button class="demo-link" id="clear-search">Показать все</button></div><div class="offer-grid" id="parts-grid"></div><div class="parts-cart" id="parts-cart" aria-live="polite"></div>' +
        notice
      );
    if (p.mode === 'garage')
      return (
        '<div class="offer-grid">' +
        [
          ['Диагностика', 'Электроника, ошибки и состояние систем', 'diagnostics'],
          ['Замена масла', 'Масло, фильтры и плановое обслуживание', 'oil'],
          ['Тормозная система', 'Колодки, диски и безопасность движения', 'brakes'],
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
              (!i ? 'Выбрано' : 'Выбрать') +
              '</span></button>',
          )
          .join('') +
        '</div><form class="appointment-form" id="garage-form"><h3>Пора на сервис</h3><label>Услуга<input id="garage-selected" name="service" value="Диагностика" readonly></label><label>Автомобиль<input name="vehicle" placeholder="Марка и модель" required maxlength="100"></label><label>Удобный день<input name="day" type="date" min="' +
        dateMin +
        '" value="' +
        dateMin +
        '" required></label><button class="demo-button" type="submit">Подготовить запись</button>' +
        formResult +
        '</form>' +
        notice
      );
    if (p.mode === 'coffee')
      return (
        '<div class="demo-pills">' +
        pill('Кофе', 'coffee', 'menu', true) +
        pill('Выпечка', 'bakery', 'menu') +
        pill('Сезонное', 'seasonal', 'menu') +
        '</div><div class="coffee-menu" id="coffee-menu"></div>' +
        notice
      );
    if (p.mode === 'fitness')
      return (
        '<div class="demo-pills">' +
        pill('Понедельник', 'mon', 'schedule', true) +
        pill('Среда', 'wed', 'schedule') +
        pill('Пятница', 'fri', 'schedule') +
        '</div><div id="schedule-list"></div>' +
        request +
        notice
      );
    if (p.mode === 'architecture')
      return (
        '<div class="demo-pills">' +
        pill('Дом в соснах', 'forest', 'architecture', true) +
        pill('Тихий интерьер', 'interior', 'architecture') +
        pill('Свет и воздух', 'light', 'architecture') +
        '</div><div class="architecture-project"><img src="' +
        assets +
        'nord.jpg" alt="Архитектурный проект дома в лесу" width="1536" height="1024" loading="lazy"><div><span class="demo-eyebrow">Архитектурный проект</span><h3 id="arch-title">Дом в соснах</h3><p id="arch-text">Невысокий силуэт, тёмное дерево и панорамное остекление. Дом становится частью леса, сохраняя уют внутри.</p><div id="arch-spec">Частный дом · проект</div><button class="demo-button" data-request="Архитектурный проект">Обсудить свой проект</button></div></div>' +
        request
      );
    if (p.mode === 'expert')
      return (
        '<div class="expert-formats"><button class="format-card selected" data-format="online"><span>Из любой точки</span><h3>Онлайн</h3><p>Знакомое пространство и удобный видеозвонок. Нужны только время для себя и стабильное соединение.</p><b>Выбрать формат</b></button><button class="format-card" data-format="offline"><span>Личная встреча</span><h3>В кабинете</h3><p>Спокойное пространство для разговора, без спешки и отвлекающих уведомлений.</p><b>Выбрать формат</b></button></div><div class="format-selection"><p id="format-description">Вы выбрали онлайн-встречу. Начнём со знакомства и обсудим ваш запрос.</p><button class="demo-button" id="expert-request" data-request="Знакомство онлайн">Сделать первый шаг</button></div>' +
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
  /** Обновляет визуальное и доступное состояние кнопок одной группы. */
  function activate(group, value) {
    document.querySelectorAll('[data-group="' + group + '"]').forEach((el) => {
      el.classList.toggle('active', el.dataset.value === value);
      el.setAttribute('aria-pressed', String(el.dataset.value === value));
    });
  }
  const services = {
    nails: [
      ['Маникюр с покрытием', 65, 'Обработка, форма и покрытие ногтей'],
      ['Бережный маникюр', 40, 'Аккуратная обработка без покрытия'],
      ['Педикюр', 80, 'Обработка стоп и ногтей'],
    ],
    lashes: [
      ['Классическое наращивание', 90, 'Естественный выразительный взгляд'],
      ['Ламинирование ресниц', 65, 'Изгиб и ухоженность своих ресниц'],
      ['Снятие наращивания', 20, 'Снятие без повреждения своих ресниц'],
    ],
    brows: [
      ['Архитектура бровей', 30, 'Коррекция формы бровей'],
      ['Окрашивание', 25, 'Натуральный оттенок и чёткий контур'],
      ['Долговременная укладка', 50, 'Аккуратный вид каждый день'],
    ],
  };
  const equipment = [
    {
      name: 'TX-200',
      type: 'turning',
      title: 'Токарный станок с ЧПУ',
      spec: 'Диаметр 200 мм · 7,5 кВт',
    },
    {
      name: 'MX-500',
      type: 'milling',
      title: 'Фрезерный обрабатывающий центр',
      spec: 'Стол 500 × 400 мм · 11 кВт',
    },
    {
      name: 'HP-100',
      type: 'press',
      title: 'Гидравлический пресс',
      spec: 'Усилие 100 т · 5,5 кВт',
    },
  ];
  const parts = [
    { id: 'PF-101', name: 'Масляный фильтр', price: 24, type: 'filter' },
    { id: 'BP-204', name: 'Тормозные колодки', price: 86, type: 'brakes' },
    { id: 'AF-302', name: 'Воздушный фильтр', price: 32, type: 'filter' },
    { id: 'SP-401', name: 'Свеча зажигания', price: 18, type: 'plug' },
    { id: 'CB-205', name: 'Салонный фильтр', price: 29, type: 'filter' },
    { id: 'BD-310', name: 'Тормозной диск', price: 125, type: 'brakes' },
  ];
  const menus = {
    coffee: [
      ['Эспрессо', 'Классический эспрессо', 5],
      ['Капучино', 'Эспрессо, молоко и молочная пена', 7],
      ['Флэт уайт', 'Двойной эспрессо, бархатная текстура', 8],
      ['Фильтр-кофе', 'Чистый вкус выбранного зерна', 6],
    ],
    bakery: [
      ['Круассан', 'Сливочный, хрустящий, ещё тёплый', 6],
      ['Булочка с корицей', 'Сдобная булочка с корицей', 7],
      ['Банановый хлеб', 'Нежный, с грецким орехом', 8],
    ],
    seasonal: [
      ['Раф с солёной карамелью', 'Кофе, сливки и солёная карамель', 10],
      ['Матча-латте', 'Матча с молоком', 9],
      ['Какао с пряностями', 'Какао с корицей и кардамоном', 8],
    ],
  };
  let house = 'Сосна',
    houseRate = 220,
    rate = 40,
    selectedRequest = '',
    partCart = {};
  /** Меняет категорию процедур и прайс; названия должны совпадать с услугами ByDay. */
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
            '">Выбрать</button></div></article>',
        )
        .join('') +
      '</div>';
    document.querySelector('#beauty-selected').value = services[key][0][0];
  }
  /** Фильтрует модели оборудования, сохраняя запрос комплектации в data-request. */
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
          '">Запросить комплектацию</button></article>',
      )
      .join('');
  }
  /** Выполняет локальный поиск по артикулу и названию; складской API не вызывается. */
  function showParts(query = '') {
    const found = parts.filter((p) =>
      (p.id + ' ' + p.name).toLowerCase().includes(query.trim().toLowerCase()),
    );
    document.querySelector('#parts-count').textContent = 'Найдено: ' + found.length;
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
              '">В список</button></div></article>',
          )
          .join('')
      : '<p class="empty-state">Такой детали пока нет в каталоге. Попробуйте «фильтр» или PF-101.</p>';
  }
  /** Пересчитывает количества и сумму списка запчастей из partCart. */
  function cartParts() {
    const entries = Object.entries(partCart).filter(([, n]) => n > 0);
    const el = document.querySelector('#parts-cart');
    el.innerHTML = entries.length
      ? '<h3>Ваш список запчастей</h3>' +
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
              '" aria-label="Уменьшить количество ' +
              p.name +
              '">−</button><span>' +
              n +
              '</span><button data-part="' +
              id +
              '" aria-label="Добавить ' +
              p.name +
              '">+</button></div></div>'
            );
          })
          .join('') +
        '<div class="cart-total">Итого: <strong>' +
        money(entries.reduce((sum, [id, n]) => sum + parts.find((p) => p.id === id).price * n, 0)) +
        '</strong></div>'
      : '';
  }
  /** Переключает раздел кофейного меню и соответствующую фотографию. */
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
  /** Показывает занятия выбранного дня; выбор передаётся в общий сценарий заявки. */
  function showSchedule(day) {
    const classes = {
      mon: [
        ['08:00', 'Силовая', 'Силовые упражнения в группе'],
        ['12:00', 'Мобильность', 'Упражнения на подвижность'],
        ['19:00', 'Функциональная', 'Круговая тренировка'],
      ],
      wed: [
        ['09:00', 'Растяжка', 'Работа над гибкостью'],
        ['18:00', 'Силовая', 'Силовые упражнения'],
      ],
      fri: [
        ['08:30', 'Мобильность', 'Упражнения на подвижность'],
        ['17:30', 'Функциональная', 'Круговая тренировка'],
        ['19:00', 'Растяжка', 'Работа над гибкостью'],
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
          '</p></div><button class="demo-button" data-request="Тренировка ' +
          s[1] +
          ' ' +
          s[0] +
          '">Выбрать</button></article>',
      )
      .join('');
  }
  /** Считает ориентир стоимости работ: площадь × ставка, без материалов. */
  function calculate() {
    const area = Number(document.querySelector('#area-range').value);
    document.querySelector('#area-value').textContent = area;
    document.querySelector('#calc-total').textContent = money(area * rate);
    document.querySelector('#calc-description').textContent = area + ' м² × ' + rate + ' BYN / м²';
  }
  /** Показывает текст результата через textContent, не интерпретируя ввод как HTML. */
  function result(text) {
    const el = document.querySelector('#form-result');
    el.hidden = false;
    el.textContent = text;
  }
  /** Инициализирует конкретный сценарий и привязывает обработчики к существующим формам. */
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
          booking.elements.checkout.setCustomValidity('Выезд должен быть позже заезда');
          booking.elements.checkout.reportValidity();
          return;
        }
        result(
          'Дом «' +
            house +
            '» · ' +
            days +
            ' ноч. · ' +
            f.get('guests') +
            ' гост. Стоимость: ' +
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
          'Ваш выбор: ' + f.get('service') + ' · ' + f.get('day') + ' в ' + f.get('time') + '.',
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
        name + ', выбран вариант «' + selectedRequest + '». Проверьте выбранные параметры.';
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
          'Сосна': ['A-frame «Сосна»', 'Для двоих · панорамные окна · терраса', 220],
          'Тишина': ['Barn house «Тишина»', 'До 4 гостей · просторная гостиная · терраса', 290],
          'У озера': ['Дом «У озера»', 'До 4 гостей · вид на воду · камин', 320],
        }[v];
        houseRate = h[2];
        document.querySelector('#house-name').textContent = h[0];
        document.querySelector('#house-desc').textContent = h[1];
        document.querySelector('#house-price').textContent = money(h[2]) + ' / ночь';
      }
      if (g === 'architecture') {
        const a = {
          forest: [
            'Дом в соснах',
            'Невысокий силуэт, тёмное дерево и панорамное остекление. Дом становится частью леса, сохраняя уют внутри.',
            'Частный дом · проект',
          ],
          interior: [
            'Тихий интерьер',
            'Тёплое дерево, мягкий свет и природные фактуры. Пространство без визуального шума.',
            'Интерьер · проект',
          ],
          light: [
            'Свет и воздух',
            'Открытая планировка, большие окна и плавный переход от дома к саду.',
            'Загородная резиденция · проект',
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
        b.querySelector('.offer-select').textContent = b === garage ? 'Выбрано' : 'Выбрать';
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
        ? 'Вы выбрали онлайн-встречу. Начнём со знакомства и обсудим ваш запрос.'
        : 'Вы выбрали личную встречу. Место и удобное время можно обсудить при знакомстве.';
      document.querySelector('#expert-request').dataset.request = online
        ? 'Знакомство онлайн'
        : 'Знакомство в кабинете';
    }
    if (e.target.closest('.make-site')) {
      if (window.parent !== window)
        window.parent.postMessage({ type: 'itmakers-brief' }, location.origin);
      else location.href = '../../?brief=1&project=' + p.id;
    }
  });
  if (p.category !== 'apps') site();
})();
