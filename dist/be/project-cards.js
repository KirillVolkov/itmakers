/**
 * @file Чистая разметка карточек портфолио, общая для сборки и фильтроу у браузере.
 *
 * Не обращается к DOM. Сборщик исполняет файл у vm с ITMAKERS_CASES, поэтому перуая
 * сетка уже находится у HTML. app.js использует ту же функцию после уыбора фильтра.
 */
(() => {
  'use strict';
  const esc = (value) =>
    String(value ?? '').replace(
      /[&<>"']/g,
      (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c],
    );
  /** Создаёт статичный экран телефона унутри хвиатюры, без интерактиуных обработчикоу. */
  function miniPhone(p, second) {
    let content = '';
    if (p.id === 'maki')
      content = second
        ? '<small>Ваш заказ</small><strong>Кошык</strong><div class="phone-row">Філадэльфія <b>× 2</b></div><div class="phone-row">Ласось нігіры <b>× 1</b></div><div class="phone-row">Імбір <b>× 1</b></div><img src="/assets/cases/maki-rolls.jpg" alt=""><div class="phone-total">Ваш заказ <b>У кошыку</b></div>'
        : '<small>Дастаўка з рэстарана</small><strong>Ролы<br>з дастаўкай.</strong><div class="phone-pills"><i>Ролы</i><i>Сэты</i><i>Нігіры</i></div><img src="/assets/cases/maki-rolls.jpg" alt=""><span class="phone-label">Філадэльфія класік</span><div class="phone-total">Выбраць <b>+</b></div>';
    if (p.id === 'lapa')
      content = second
        ? '<small>Паслугі салона</small><strong>Выберыце<br>паслугу і час.</strong><div class="phone-row">Комплексны догляд <b>✓</b></div><div class="phone-row">Мыццё і сушка <b>✓</b></div><span class="phone-label">Выберыце час</span><div class="phone-pills"><i>10:00</i><i>12:30</i><i>15:00</i></div><div class="phone-dog"><img src="/assets/cases/lapa-grooming.jpg" alt=""></div>'
        : '<small>Запіс на грумінг</small><strong>Запішыце<br>гадаванца на догляд.</strong><div class="phone-dog"><img src="/assets/cases/lapa-grooming.jpg" alt=""></div><span class="phone-label">Бублік · коргі</span><div class="phone-row">Запісацца на догляд <b>+</b></div>';
    if (p.id === 'nestra')
      content = second
        ? '<small>Прылады ў гасцёўні</small><strong>Святло, клімат<br>і шторы.</strong><div class="phone-light">☀</div><div class="phone-device-grid"><span>Святло<br>Уключаны</span><span>Шторы<br>Адкрытыя</span><span>Клімат<br>22°C</span><span>Сцэнарый<br>Дома</span></div>'
        : '<small>Гасцёўня · NESTRA</small><strong>Мой дом</strong><div class="phone-pills"><i>Дома</i><i>Сышоў</i><i>Ноч</i></div><div class="phone-dial"><b>22°</b></div><div class="phone-row">Асвятленне <b>65%</b></div><div class="phone-row">Шторы <b>Адкрытыя</b></div>';
    if (p.id === 'market')
      content = second
        ? '<small>Вашы пакупкі</small><strong>Кошык</strong><div class="market-mini-art"><img src="/assets/cases/headphones-photo.jpg" alt=""><img src="/assets/cases/lamp-photo.jpg" alt=""></div><div class="phone-row">Навушнікі Wave <b>249 BYN</b></div><div class="phone-row">Лямпа Glow <b>139 BYN</b></div><div class="phone-total">Усяго <b>388 BYN</b></div>'
        : '<small>Тэхніка, дом і паўсядзённыя рэчы</small><strong>Знаходкі<br>на кожны дзень.</strong><div class="phone-pills"><i>Усё</i><i>Тэхніка</i><i>Дом</i></div><div class="market-mini-art"><img src="/assets/cases/headphones-photo.jpg" alt=""><img src="/assets/cases/backpack-photo.jpg" alt=""></div><span class="phone-label">Навушнікі Wave</span><div class="phone-total">249 BYN <b>+</b></div>';
    if (p.id === 'finance')
      content = second
        ? '<small>Вашы выдаткі</small><strong>410,80 BYN</strong><div class="phone-mini-chart"><i></i><i></i><i></i><i></i><i></i></div><div class="phone-row">Пакупкі <b>334,40</b></div><div class="phone-row">Транспарт <b>42,00</b></div><div class="phone-row">Кафэ <b>14,50</b></div>'
        : '<small>Агляд рахунку</small><strong>Вашы фінансы</strong><div class="phone-bank-card"><span>finance</span><strong>24 680,50</strong><small>BYN &nbsp; •••• 4812</small></div><div class="phone-row">Карты і ліміты <b>+</b></div><div class="phone-row">Гісторыя аперацый <b>+</b></div>';
    // Обложка показыуает тот же продукт и его предметные данные, чцо открыуаемый экран.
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
  /** Строит обложку сайта или пару телефоноу для карточки праекта. */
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
      '</span><small>Пра нас &nbsp; Паслугі &nbsp; Кантакты</small></div><div class="scene-copy"><span>' +
      p.eyebrow +
      '</span><div class="scene-title">' +
      p.lines.map((l) => '<span>' + l + '</span>').join('') +
      '</div><span class="scene-button">' +
      {
        les: 'Выбраць свой дом',
        lumi: 'Запісацца',
        titan: 'Адкрыць каталог',
        osnova: 'Разлічыць праект',
        detal: 'Знайсці запчастку',
        garage: 'Запісацца на сэрвіс',
        bueno: 'Паглядзець меню',
        pulse: 'На трэніроўку',
        anna: 'Пазнаёміцца',
        nord: 'Глядзець праекты',
      }[p.id] +
      '</span></div></div>'
    );
  }
  /** Возуращает карточку с обычными ссылками, доступными без JavaScript. */
  function card(p) {
    return (
      '<article class="project-card"><a class="project-thumb thumb-' +
      p.id +
      '" href="projects/' +
      p.id +
      '/" data-project="' +
      p.id +
      '" aria-label="Адкрыць ' +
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
