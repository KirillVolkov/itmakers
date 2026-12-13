/**
 * @file Чистая разметка карточек портфолио, общая для сборки и фильтров в браузере.
 *
 * Не обращается к DOM. Сборщик исполняет файл в vm с ITMAKERS_CASES, поэтому первая
 * сетка уже находится в HTML. app.js использует ту же функцию после выбора фильтра.
 */
(() => {
  'use strict';
  const esc = (value) =>
    String(value ?? '').replace(
      /[&<>"']/g,
      (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c],
    );
  /** Создаёт статичный экран телефона внутри миниатюры, без интерактивных обработчиков. */
  function miniPhone(p, second) {
    let content = '';
    if (p.id === 'maki')
      content = second
        ? '<small>Ваш заказ</small><strong>Корзина</strong><div class="phone-row">Филадельфия <b>× 2</b></div><div class="phone-row">Лосось нигири <b>× 1</b></div><div class="phone-row">Имбирь <b>× 1</b></div><img src="/assets/cases/maki-rolls.jpg" alt=""><div class="phone-total">Ваш заказ <b>В корзине</b></div>'
        : '<small>Доставка из ресторана</small><strong>Роллы<br>с доставкой.</strong><div class="phone-pills"><i>Роллы</i><i>Сеты</i><i>Нигири</i></div><img src="/assets/cases/maki-rolls.jpg" alt=""><span class="phone-label">Филадельфия классик</span><div class="phone-total">Выбрать <b>+</b></div>';
    if (p.id === 'lapa')
      content = second
        ? '<small>Услуги салона</small><strong>Выберите<br>услугу и время.</strong><div class="phone-row">Комплексный уход <b>✓</b></div><div class="phone-row">Мытьё и сушка <b>✓</b></div><span class="phone-label">Выберите время</span><div class="phone-pills"><i>10:00</i><i>12:30</i><i>15:00</i></div><div class="phone-dog"><img src="/assets/cases/lapa-grooming.jpg" alt=""></div>'
        : '<small>Запись на груминг</small><strong>Запишите<br>питомца на уход.</strong><div class="phone-dog"><img src="/assets/cases/lapa-grooming.jpg" alt=""></div><span class="phone-label">Бублик · корги</span><div class="phone-row">Записаться на уход <b>+</b></div>';
    if (p.id === 'nestra')
      content = second
        ? '<small>Устройства в гостиной</small><strong>Свет, климат<br>и шторы.</strong><div class="phone-light">☀</div><div class="phone-device-grid"><span>Свет<br>Включён</span><span>Шторы<br>Открыты</span><span>Климат<br>22°C</span><span>Сценарий<br>Дома</span></div>'
        : '<small>Гостиная · NESTRA</small><strong>Мой дом</strong><div class="phone-pills"><i>Дома</i><i>Ушёл</i><i>Ночь</i></div><div class="phone-dial"><b>22°</b></div><div class="phone-row">Освещение <b>65%</b></div><div class="phone-row">Шторы <b>Открыты</b></div>';
    if (p.id === 'market')
      content = second
        ? '<small>Ваши покупки</small><strong>Корзина</strong><div class="market-mini-art"><img src="/assets/cases/headphones-photo.jpg" alt=""><img src="/assets/cases/lamp-photo.jpg" alt=""></div><div class="phone-row">Наушники Wave <b>249 BYN</b></div><div class="phone-row">Лампа Glow <b>139 BYN</b></div><div class="phone-total">Итого <b>388 BYN</b></div>'
        : '<small>Техника, дом и повседневные вещи</small><strong>Находки<br>на каждый день.</strong><div class="phone-pills"><i>Всё</i><i>Техника</i><i>Дом</i></div><div class="market-mini-art"><img src="/assets/cases/headphones-photo.jpg" alt=""><img src="/assets/cases/backpack-photo.jpg" alt=""></div><span class="phone-label">Наушники Wave</span><div class="phone-total">249 BYN <b>+</b></div>';
    if (p.id === 'finance')
      content = second
        ? '<small>Ваши расходы</small><strong>410,80 BYN</strong><div class="phone-mini-chart"><i></i><i></i><i></i><i></i><i></i></div><div class="phone-row">Покупки <b>334,40</b></div><div class="phone-row">Транспорт <b>42,00</b></div><div class="phone-row">Кафе <b>14,50</b></div>'
        : '<small>Обзор счёта</small><strong>Ваши финансы</strong><div class="phone-bank-card"><span>finance</span><strong>24 680,50</strong><small>BYN &nbsp; •••• 4812</small></div><div class="phone-row">Карты и лимиты <b>+</b></div><div class="phone-row">История операций <b>+</b></div>';
    // Обложка показывает тот же продукт и его предметные данные, что открываемый экран.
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
  /** Строит обложку сайта или пару телефонов для карточки проекта. */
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
      '</span><small>О нас &nbsp; Услуги &nbsp; Контакты</small></div><div class="scene-copy"><span>' +
      p.eyebrow +
      '</span><div class="scene-title">' +
      p.lines.map((l) => '<span>' + l + '</span>').join('') +
      '</div><span class="scene-button">' +
      {
        les: 'Выбрать свой дом',
        lumi: 'Записаться',
        titan: 'Открыть каталог',
        osnova: 'Рассчитать проект',
        detal: 'Найти запчасть',
        garage: 'Записаться на сервис',
        bueno: 'Посмотреть меню',
        pulse: 'На тренировку',
        anna: 'Познакомиться',
        nord: 'Смотреть проекты',
      }[p.id] +
      '</span></div></div>'
    );
  }
  /** Возвращает карточку с обычными ссылками, доступными без JavaScript. */
  function card(p) {
    return (
      '<article class="project-card"><a class="project-thumb thumb-' +
      p.id +
      '" href="projects/' +
      p.id +
      '/" data-project="' +
      p.id +
      '" aria-label="Открыть ' +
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
