/**
 * @file Интерфейсы MARKET и FINANCE: каталог, корзина, карта и статистика.
 *
 * Загружается после demo.js. Все действия изменяют состояние текущей страницы; платежи и
 * банковские API не подключены. Данные и итоговые суммы формируются локально.
 */
(() => {
  'use strict';
  const project = window.DEMO_PROJECT;
  if (!project || !['market', 'finance'].includes(project.id)) return;
  const root = document.querySelector('#demo-root');
  document.body.classList.add('app-page', 'app-' + project.id);
  const esc = (value) =>
    String(value ?? '').replace(
      /[&<>"']/g,
      (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c],
    );
  const amount = (value, decimals = 0) =>
    new Intl.NumberFormat('ru-BY', {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    }).format(value) + ' BYN';
  const paths = {
    home: '<path d="m3 10 9-7 9 7v10H3V10Z"/><path d="M9 20v-7h6v7"/>',
    grid: '<rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="3" width="7" height="7" rx="2"/><rect x="3" y="14" width="7" height="7" rx="2"/><rect x="14" y="14" width="7" height="7" rx="2"/>',
    heart: '<path d="M20 5c-3-3-6-1-8 1-2-2-5-4-8-1-4 4 1 9 8 15 7-6 12-11 8-15Z"/>',
    bag: '<path d="M5 7h14l2 14H3L5 7Z"/><path d="M8 8V6a4 4 0 0 1 8 0v2"/>',
    search: '<circle cx="10" cy="10" r="6"/><path d="m15 15 6 6"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    card: '<rect x="2" y="4" width="20" height="16" rx="3"/><path d="M2 9h20M6 15h4"/>',
    chart: '<path d="M3 21h18M6 16v-5m6 5V6m6 10V3"/>',
    eye: '<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/>',
    shield: '<path d="m12 3 8 3v6c0 5-8 9-8 9s-8-4-8-9V6l8-3Z"/><path d="m8 12 3 3 5-6"/>',
    check: '<path d="m5 12 4 4L19 6"/>',
  };
  const icon = (name, size = 22) =>
    '<svg width="' +
    size +
    '" height="' +
    size +
    '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
    paths[name] +
    '</svg>';
  const status =
    '<div class="app-status"><span>9:41</span><div class="dynamic-island" aria-hidden="true"></div><span class="phone-signal">▮▮▮ <svg viewBox="0 0 26 14" width="24" height="13" aria-hidden="true"><rect x="1" y="1" width="21" height="12" rx="3" fill="none" stroke="currentColor"/><rect x="3" y="3" width="17" height="8" rx="1" fill="currentColor"/><path d="M24 5v4" stroke="currentColor" stroke-width="2"/></svg></span></div>';
  const products = [
    {
      id: 'wave',
      name: 'Наушники Wave',
      category: 'tech',
      categoryName: 'Техника',
      price: 249,
      image: 'headphones',
      description: 'Беспроводные, с шумоподавлением',
    },
    {
      id: 'glow',
      name: 'Лампа Glow',
      category: 'home',
      categoryName: 'Дом',
      price: 139,
      image: 'lamp',
      description: 'Тёплый свет для рабочего стола',
    },
    {
      id: 'route',
      name: 'Рюкзак Route',
      category: 'daily',
      categoryName: 'На каждый день',
      price: 119,
      image: 'backpack',
      description: 'Городской рюкзак, 18 литров',
    },
    {
      id: 'tone',
      name: 'Колонка Tone',
      category: 'tech',
      categoryName: 'Техника',
      price: 189,
      image: 'speaker',
      description: 'Портативная, до 12 часов музыки',
    },
  ];
  const transactions = [
    {
      name: 'Продукты',
      description: 'Сегодня, 12:45',
      value: -86.4,
      category: 'Покупки',
      color: '#82a68c',
    },
    {
      name: 'Кофейня',
      description: 'Сегодня, 09:20',
      value: -14.5,
      category: 'Кафе',
      color: '#d2b88b',
    },
    {
      name: 'Зачисление',
      description: 'Вчера, 18:02',
      value: 4200,
      category: 'Доход',
      color: '#668d7f',
    },
    {
      name: 'Подписка на музыку',
      description: 'Вчера, 10:14',
      value: -19.9,
      category: 'Подписки',
      color: '#9c9ac1',
    },
    {
      name: 'Поездки',
      description: '3 декабря, 19:35',
      value: -42,
      category: 'Транспорт',
      color: '#8aaec0',
    },
    {
      name: 'Покупки для дома',
      description: '1 декабря, 15:10',
      value: -248,
      category: 'Покупки',
      color: '#82a68c',
    },
  ].map((item, i) => {
    const date = new Date();
    date.setDate(date.getDate() - [0, 0, 1, 1, 3, 5][i]);
    return {
      ...item,
      name: window.ITMAKERS_CASES.merchants[i],
      description:
        (i < 2
          ? window.ITMAKERS_CASES.ui.today
          : i < 4
            ? window.ITMAKERS_CASES.ui.yesterday
            : window.ITMAKERS_DATE(date, { day: 'numeric', month: 'long' })) +
        ' · ' +
        ['12:45', '09:20', '18:02', '10:14', '19:35', '15:10'][i],
    };
  });
  let tab = project.id === 'market' ? 'catalog' : 'overview';
  let fulfillment = 'delivery',
    sort = 0,
    recent = [];
  let category = 'all',
    query = '',
    cart = {},
    favorites = new Set(),
    balanceHidden = false,
    cardFrozen = false,
    limit = 2500,
    period = 'month';
  const cartCount = () => Object.values(cart).reduce((sum, n) => sum + n, 0);
  const cartTotal = () => products.reduce((sum, p) => sum + (cart[p.id] || 0) * p.price, 0);
  const bankAmount = (n, decimals = 2) => (balanceHidden ? '••••••' : amount(n, decimals));
  /** Перерисовывает экран, сохраняя фокус и позицию курсора в поиске. */
  function shell(content) {
    const active = document.activeElement,
      focus = active?.dataset?.focus,
      start = active?.selectionStart,
      end = active?.selectionEnd;
    const nav =
      project.id === 'market'
        ? [
            ['catalog', 'grid', 'Каталог'],
            ['favorites', 'heart', 'Избранное'],
            ['cart', 'bag', 'Корзина'],
          ]
        : [
            ['overview', 'home', 'Главная'],
            ['cards', 'card', 'Карты'],
            ['analytics', 'chart', 'Расходы'],
          ];
    root.innerHTML =
      '<main class="mobile-app">' +
      status +
      '<header class="app-header"><a class="app-logo" href="#" data-business-tab="' +
      nav[0][0] +
      '">' +
      project.brand +
      '</a><button class="business-profile" data-business-tab="' +
      (project.id === 'market' ? 'favorites' : 'cards') +
      '" aria-label="' +
      (project.id === 'market' ? 'Открыть избранное' : 'Открыть карты') +
      '">' +
      icon(project.id === 'market' ? 'heart' : 'card', 20) +
      '</button></header><div class="app-content">' +
      content +
      '</div><nav class="app-bottom-nav" aria-label="Навигация по приложению">' +
      nav
        .map(
          ([key, i, title]) =>
            '<button class="' +
            (tab === key ? 'active' : '') +
            '" data-business-tab="' +
            key +
            '" aria-pressed="' +
            (tab === key) +
            '">' +
            icon(i) +
            '<span>' +
            title +
            (project.id === 'market' && key === 'cart' && cartCount() ? ' · ' + cartCount() : '') +
            '</span></button>',
        )
        .join('') +
      '</nav><div class="app-toast" id="business-toast" role="status" hidden></div></main>';
    window.ITMAKERS_APP_DECORATE(root, project.id, tab, {
      hidden: balanceHidden,
      limit,
      spending: transactions.filter((t) => t.value < 0).reduce((sum, t) => sum - t.value, 0),
    });
    window.ITMAKERS_LIVE.decorate(
      root,
      project.id,
      tab,
      {
        fulfillment,
        sort,
        recent,
        products,
        hidden: balanceHidden,
        transactions,
        visibleTransactions:
          tab === 'overview'
            ? transactions.slice(0, 4)
            : period === 'week'
              ? transactions.slice(0, 4)
              : transactions,
      },
      {
        fulfillment(value) {
          fulfillment = value === 'pickup' ? 'pickup' : 'delivery';
          render();
        },
        sort(value) {
          sort = [0, 1, 2].includes(value) ? value : 0;
          render();
        },
      },
    );
    if (focus) {
      const field = root.querySelector('[data-focus="' + focus + '"]');
      field?.focus({ preventScroll: true });
      if (field && ['text', 'search'].includes(field.type) && start !== null)
        field.setSelectionRange(start, end);
    }
  }
  let toastTimer;
  /** Показывает уведомление поверх приложения с отменой предыдущего таймера. */
  function toast(text) {
    const el = root.querySelector('#business-toast');
    el.textContent = text;
    el.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      if (el.isConnected) el.hidden = true;
    }, 2200);
  }
  /** Рисует товар с независимыми действиями: подробности, избранное и корзина. */
  function productCard(p) {
    return (
      '<article class="market-product"><button class="market-favorite ' +
      (favorites.has(p.id) ? 'selected' : '') +
      '" data-market-favorite="' +
      p.id +
      '" aria-label="' +
      (favorites.has(p.id)
        ? 'Убрать ' + p.name + ' из избранного'
        : 'Добавить ' + p.name + ' в избранное') +
      '" aria-pressed="' +
      favorites.has(p.id) +
      '">' +
      icon('heart', 17) +
      '</button><button class="market-product-open" data-market-detail="' +
      p.id +
      '" aria-label="' +
      p.name +
      '"><img src="/assets/cases/' +
      p.image +
      '-photo.jpg" alt="' +
      p.name +
      '" width="256" height="256"></button><small>' +
      p.categoryName +
      '</small><h2><button class="market-product-open" data-market-detail="' +
      p.id +
      '">' +
      p.name +
      '</button></h2><p>' +
      p.description +
      '</p><div><strong>' +
      amount(p.price) +
      '</strong><button class="market-add" data-market-add="' +
      p.id +
      '" aria-label="Добавить ' +
      p.name +
      ' в корзину">' +
      icon('plus', 18) +
      '</button></div></article>'
    );
  }
  /** Открывает нативный dialog; обработчик close удаляет его из DOM. */
  function productDetails(id) {
    const p = products.find((item) => item.id === id);
    if (!p) return;
    recent = [id, ...recent.filter((item) => item !== id)].slice(0, 4);
    const ui = window.ITMAKERS_CASES.ui,
      dialog = document.createElement('dialog');
    dialog.className = 'case-product-sheet';
    dialog.innerHTML =
      '<button class="case-sheet-close" aria-label="' +
      esc(ui.close) +
      '">×</button><img src="/assets/cases/' +
      p.image +
      '-photo.jpg" alt="' +
      esc(p.name) +
      '" width="1200" height="1200"><div class="case-sheet-content"><small>' +
      esc(p.categoryName) +
      ' · ' +
      esc(ui.inStock) +
      '</small><h2>' +
      esc(p.name) +
      '</h2><p>' +
      esc(p.description) +
      '</p><div class="case-product-specs">' +
      window.ITMAKERS_CASES.productSpecs[id]
        .map((spec) => '<span>' + esc(spec) + '</span>')
        .join('') +
      '</div><small>' +
      esc(ui.seller) +
      ' · ' +
      esc(ui.sellerName) +
      '</small><p>' +
      esc(ui.returnsText) +
      '</p><button class="app-button" data-market-add="' +
      p.id +
      '">' +
      esc(ui.addToCart) +
      '<b>' +
      amount(p.price) +
      '</b></button></div>';
    document.body.append(dialog);
    dialog.addEventListener('close', () => dialog.remove());
    dialog.querySelector('.case-sheet-close').addEventListener('click', () => dialog.close());
    dialog.addEventListener('click', (e) => {
      if (e.target === dialog) dialog.close();
    });
    window.ITMAKERS_LIVE.productOptions(dialog, p);
    dialog.showModal();
  }
  /** Фильтрует товары по категории и поисковому запросу, не меняя исходный каталог. */
  function catalog() {
    const found = products.filter(
      (p) =>
        (category === 'all' || category === p.category) &&
        (p.name + ' ' + p.description).toLowerCase().includes(query.toLowerCase().trim()),
    );
    if (sort) found.sort((a, b) => (sort === 1 ? a.price - b.price : b.price - a.price));
    return (
      '<div class="app-greeting"><span>Техника, дом и повседневные вещи</span><h1>Найдётся<br>что-то ваше.</h1></div><label class="market-search">' +
      icon('search', 20) +
      '<span class="visually-hidden">Найти товар</span><input type="search" placeholder="Поиск по товарам" value="' +
      esc(query) +
      '" data-market-search data-focus="market-search"></label><div class="market-feature"><div><small>Подборка недели</small><h2>Для дома<br>и рабочего дня.</h2><span>Четыре полезные вещи</span></div><img src="/assets/cases/headphones-photo.jpg" alt="Беспроводные наушники" width="256" height="256"></div><div class="business-chips" role="group" aria-label="Категории товаров">' +
      [
        ['all', 'Всё'],
        ['tech', 'Техника'],
        ['home', 'Дом'],
        ['daily', 'На каждый день'],
      ]
        .map(
          ([key, title]) =>
            '<button class="' +
            (category === key ? 'selected' : '') +
            '" data-market-category="' +
            key +
            '" aria-pressed="' +
            (category === key) +
            '">' +
            title +
            '</button>',
        )
        .join('') +
      '</div><div class="market-product-grid">' +
      (found.length
        ? found.map(productCard).join('')
        : '<div class="business-empty"><h2>Ничего не нашли.</h2><p>Попробуйте другое название или категорию.</p></div>') +
      '</div>'
    );
  }
  /** Показывает товары, ID которых сохранены в локальном Set избранного. */
  function favoriteList() {
    const items = products.filter((p) => favorites.has(p.id));
    return (
      '<div class="app-greeting"><span>Сохранённые товары</span><h1>Избранное</h1></div>' +
      (items.length
        ? '<div class="market-product-grid favorite-grid">' +
          items.map(productCard).join('') +
          '</div>'
        : '<div class="app-empty">' +
          icon('heart', 48) +
          '<h2>Сохраните на потом.</h2><p>Нажмите на сердечко у понравившегося товара.</p><button class="app-button" data-business-tab="catalog">Открыть каталог</button></div>')
    );
  }
  /** Пересчитывает заказ и собирает форму проверки адреса без отправки на сервер. */
  function marketCart() {
    const items = products.filter((p) => cart[p.id]);
    if (!items.length)
      return (
        '<div class="app-greeting"><span>Ваши покупки</span><h1>Корзина</h1></div><div class="app-empty">' +
        icon('bag', 48) +
        '<h2>Пока пусто.</h2><p>Добавьте товары из каталога.</p><button class="app-button" data-business-tab="catalog">Выбрать товары</button></div>'
      );
    return (
      '<div class="app-greeting"><span>Проверьте выбранное</span><h1>Корзина</h1></div><div class="market-cart-list">' +
      items
        .map(
          (p) =>
            '<article><img src="/assets/cases/' +
            p.image +
            '-photo.jpg" alt="" width="256" height="256"><div><h2>' +
            p.name +
            '</h2><p>' +
            amount(p.price) +
            '</p><div class="business-quantity"><button data-market-minus="' +
            p.id +
            '" aria-label="Уменьшить количество ' +
            p.name +
            '">−</button><b>' +
            cart[p.id] +
            '</b><button data-market-add="' +
            p.id +
            '" aria-label="Увеличить количество ' +
            p.name +
            '">+</button></div></div></article>',
        )
        .join('') +
      '</div><div class="business-total"><span>Итого</span><strong>' +
      amount(cartTotal()) +
      '</strong></div><form class="business-order-form" id="market-order"><label>Ваше имя<input name="name" placeholder="Как к вам обращаться" autocomplete="name" required maxlength="80"></label><label>Адрес доставки<input name="address" placeholder="Улица, дом, квартира" required maxlength="160"></label><button class="app-button" type="submit">Проверить заказ</button></form><p class="business-order-review" id="market-order-review" role="status" hidden></p>'
    );
  }
  /** Отображает карту и состояние временной заморозки из локальных настроек. */
  function bankCard(compact = false) {
    return (
      '<div class="finance-bank-card ' +
      (cardFrozen ? 'frozen' : '') +
      (compact ? ' compact' : '') +
      '"><div><strong>finance</strong><span>DEBIT</span></div><span class="finance-card-chip" aria-hidden="true"></span><p>•••• &nbsp; •••• &nbsp; •••• &nbsp; 4812</p><div><span>' +
      (cardFrozen ? 'Карта заморожена' : 'Основная карта') +
      '</span><b>BYN</b></div></div>'
    );
  }
  /** Единообразно отображает операции и скрывает суммы при включённой приватности. */
  function transactionRows(items) {
    return (
      '<div class="finance-transactions">' +
      items
        .map(
          (t) =>
            '<article><span class="finance-transaction-icon" style="background:' +
            t.color +
            '22;color:' +
            t.color +
            '">' +
            icon(t.value > 0 ? 'plus' : t.category === 'Кафе' ? 'heart' : 'bag', 20) +
            '</span><div><h3>' +
            t.name +
            '</h3><small>' +
            t.description +
            '</small></div><strong class="' +
            (t.value > 0 ? 'income' : '') +
            '">' +
            (balanceHidden ? '••••' : (t.value > 0 ? '+' : '−') + amount(Math.abs(t.value), 2)) +
            '</strong></article>',
        )
        .join('') +
      '</div>'
    );
  }
  /** Собирает остаток, карту, быстрые переходы и последние операции. */
  function overview() {
    return (
      '<div class="app-greeting"><span>Обзор счёта</span><h1>Ваши<br>финансы.</h1></div><section class="finance-balance"><div><span>Счёт в BYN</span><button data-bank-hide data-focus="bank-hide" aria-label="' +
      (balanceHidden ? 'Показать баланс' : 'Скрыть баланс') +
      '">' +
      icon('eye', 20) +
      '</button></div><strong>' +
      bankAmount(24680.5) +
      '</strong><span>Доступный остаток</span></section>' +
      bankCard(true) +
      '<div class="finance-shortcuts"><button data-business-tab="cards">' +
      icon('card', 22) +
      '<span>Карты и лимиты</span></button><button data-business-tab="analytics">' +
      icon('chart', 22) +
      '<span>Мои расходы</span></button></div><div class="app-section-title"><h2>Последние операции</h2><button class="business-text-button" data-business-tab="analytics">Все расходы</button></div>' +
      transactionRows(transactions.slice(0, 4))
    );
  }
  /** Показывает управление заморозкой и лимитом расходов текущей карты. */
  function cards() {
    return (
      '<div class="app-greeting"><span>Управление картой</span><h1>Карты<br>и настройки.</h1></div>' +
      bankCard() +
      '<section class="finance-settings"><button class="finance-setting" data-bank-freeze data-focus="bank-freeze" aria-pressed="' +
      cardFrozen +
      '"><span>' +
      icon('shield', 23) +
      '</span><div><h2>' +
      (cardFrozen ? 'Разморозить карту' : 'Заморозить карту') +
      '</h2><p>' +
      (cardFrozen ? 'Карта временно приостановлена' : 'Временная блокировка') +
      '</p></div><span class="finance-switch ' +
      (cardFrozen ? 'on' : '') +
      '"><i></i></span></button><div class="finance-limit"><div><span>Лимит расходов</span><strong id="finance-limit-value">' +
      amount(limit) +
      '</strong></div><label class="visually-hidden" for="finance-limit">Лимит расходов по карте</label><input id="finance-limit" data-bank-limit data-focus="bank-limit" type="range" min="100" max="10000" step="100" value="' +
      limit +
      '"><div class="finance-range-meta"><span>100 BYN</span><span>10 000 BYN</span></div></div><div class="finance-card-info"><div><span>Карта</span><strong>•••• 4812</strong></div><div><span>Валюта счёта</span><strong>BYN</strong></div><div><span>Статус</span><strong>' +
      (cardFrozen ? 'Заморожена' : 'Активна') +
      '</strong></div></div></section>'
    );
  }
  /** Считает расходы и доли категорий для выбранного периода из transactions. */
  function analytics() {
    const items = period === 'week' ? transactions.slice(0, 4) : transactions;
    const spending = items.filter((t) => t.value < 0),
      total = spending.reduce((sum, t) => sum - t.value, 0),
      categories = new Map();
    spending.forEach((t) => {
      const entry = categories.get(t.category) || { value: 0, color: t.color };
      entry.value -= t.value;
      categories.set(t.category, entry);
    });
    return (
      '<div class="app-greeting"><span>Статистика по счёту</span><h1>Расходы<br>по категориям.</h1></div><div class="business-chips finance-period" role="group" aria-label="Период расходов">' +
      [
        ['week', 'Неделя'],
        ['month', 'Месяц'],
      ]
        .map(
          ([key, title]) =>
            '<button data-bank-period="' +
            key +
            '" class="' +
            (period === key ? 'selected' : '') +
            '" aria-pressed="' +
            (period === key) +
            '">' +
            title +
            '</button>',
        )
        .join('') +
      '</div><div class="finance-expense-total"><span>Потрачено за ' +
      (period === 'week' ? 'неделю' : 'месяц') +
      '</span><strong>' +
      bankAmount(total) +
      '</strong></div><div class="finance-chart" aria-label="Расходы по категориям">' +
      [...categories.entries()]
        .map(
          ([name, item]) =>
            '<article><div><span>' +
            name +
            '</span><strong>' +
            bankAmount(item.value) +
            '</strong></div><div class="finance-bar-track"><span style="width:' +
            Math.max(4, (item.value / total) * 100).toFixed(1) +
            '%;background:' +
            item.color +
            '"></span></div></article>',
        )
        .join('') +
      '</div><div class="app-section-title"><h2>История операций</h2></div>' +
      transactionRows(items)
    );
  }
  /** Выбирает экран MARKET или FINANCE по активной вкладке. */
  function render() {
    shell(
      project.id === 'market'
        ? tab === 'catalog'
          ? catalog()
          : tab === 'favorites'
            ? favoriteList()
            : marketCart()
        : tab === 'overview'
          ? overview()
          : tab === 'cards'
            ? cards()
            : analytics(),
    );
  }
  document.addEventListener('click', (e) => {
    const nav = e.target.closest('[data-business-tab]');
    if (nav) {
      e.preventDefault();
      tab = nav.dataset.businessTab;
      render();
      window.scrollTo({ top: 0, behavior: 'instant' });
      return;
    }
    const cat = e.target.closest('[data-market-category]');
    if (cat) {
      category = cat.dataset.marketCategory;
      render();
      return;
    }
    const detail = e.target.closest('[data-market-detail]');
    if (detail) {
      productDetails(detail.dataset.marketDetail);
      return;
    }
    const favorite = e.target.closest('[data-market-favorite]');
    if (favorite) {
      const id = favorite.dataset.marketFavorite;
      favorites.has(id) ? favorites.delete(id) : favorites.add(id);
      render();
      return;
    }
    const add = e.target.closest('[data-market-add]');
    if (add) {
      document.querySelector('.case-product-sheet')?.close();
      const id = add.dataset.marketAdd;
      cart[id] = (cart[id] || 0) + 1;
      render();
      if (tab !== 'cart') toast('Товар добавлен в корзину');
      return;
    }
    const minus = e.target.closest('[data-market-minus]');
    if (minus) {
      const id = minus.dataset.marketMinus;
      cart[id] = Math.max(0, (cart[id] || 0) - 1);
      render();
      return;
    }
    if (e.target.closest('[data-bank-hide]')) {
      balanceHidden = !balanceHidden;
      render();
      return;
    }
    if (e.target.closest('[data-bank-freeze]')) {
      cardFrozen = !cardFrozen;
      render();
      return;
    }
    const date = e.target.closest('[data-bank-period]');
    if (date) {
      period = date.dataset.bankPeriod;
      render();
    }
  });
  document.addEventListener('input', (e) => {
    if (e.target.hasAttribute('data-market-search')) {
      query = e.target.value;
      render();
    }
    if (e.target.hasAttribute('data-bank-limit')) {
      limit = Number(e.target.value);
      document.querySelector('#finance-limit-value').textContent = amount(limit);
    }
  });
  document.addEventListener('submit', (e) => {
    if (e.target.id !== 'market-order') return;
    e.preventDefault();
    const data = new FormData(e.target),
      result = document.querySelector('#market-order-review');
    result.hidden = false;
    result.textContent =
      data.get('name') +
      ', в корзине ' +
      cartCount() +
      ' шт. на ' +
      amount(cartTotal()) +
      (fulfillment === 'pickup'
        ? '. ' + window.ITMAKERS_CASES.experience.market.pickupHint
        : '. Адрес доставки: ' + data.get('address')) +
      '. Проверьте состав заказа и адрес.';
    result.scrollIntoView({
      behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
      block: 'center',
    });
  });
  render();
})();
