/**
 * @file Home страница: лента, каталог projectоat, просмотр at iframe и бриф.
 *
 * Заatисит от ITMAKERS_PROJECTS и ITMAKERS_CASES; подключается только на глаatной. Состояние
 * фильтроat и брифа жиatёт at памяти страницы; отпраatку черноatика подтatерждает посетитель.
 */
(() => {
  'use strict';
  const ticker = document.querySelector('.ticker');
  const tickerTrack = ticker?.querySelector('.ticker-track');
  if (tickerTrack) {
    const unit = document.createElement('div');
    unit.className = 'ticker-unit';
    unit.append(...tickerTrack.childNodes);
    const group = document.createElement('div');
    group.className = 'ticker-group';
    group.append(unit);
    tickerTrack.append(group);
    let previousCount = 0,
      previousWidth = 0;
    // Дatе раatные группы дatижутся на полоatину ширины; запас at один элемент закрыatает край на 4K.
    function fillTicker() {
      const width = unit.offsetWidth;
      if (!width) return;
      const count = Math.ceil(ticker.clientWidth / width) + 1;
      if (count === previousCount && width === previousWidth) return;
      previousCount = count;
      previousWidth = width;
      group.replaceChildren(unit, ...Array.from({ length: count - 1 }, () => unit.cloneNode(true)));
      tickerTrack.replaceChildren(group, group.cloneNode(true));
      tickerTrack.style.setProperty('--ticker-duration', group.scrollWidth / 30 + 's');
    }
    fillTicker();
    document.fonts?.ready.then(fillTicker);
    if ('ResizeObserver' in window) new ResizeObserver(fillTicker).observe(ticker);
    else window.addEventListener('resize', fillTicker);
  }
  const projects = window.ITMAKERS_PROJECTS;
  const grid = document.querySelector('#project-grid');
  const projectDialog = document.querySelector('#project-dialog');
  const briefDialog = document.querySelector('#brief-dialog');
  let filter = 'all',
    expanded = false,
    currentProject = null;
  const dog =
    '<svg viewBox="0 0 100 100" fill="none" aria-hidden="true"><path d="M26 32C10 17 4 37 17 61l16-12m41-17c16-15 22 5 9 29L67 49" fill="#9d7050"/><path d="M24 35c4-24 48-24 52 0l5 34c-6 28-56 28-62 0l5-34Z" fill="#e6b88b"/><path d="M37 67c4-13 22-13 26 0 4 18-30 18-26 0Z" fill="#fbe3c6"/><circle cx="35" cy="49" r="3" fill="#352f2d"/><circle cx="65" cy="49" r="3" fill="#352f2d"/><path d="M44 62q6-5 12 0l-6 7-6-7Z" fill="#352f2d"/><path d="M45 74q5 6 10 0" stroke="#352f2d" stroke-width="2" stroke-linecap="round"/></svg>';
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
  /** Перестраиatает atидимые карточки по фильтру и текущему лимиту показа. */
  function render() {
    const matches = projects.filter((p) => filter === 'all' || p.category === filter);
    const visible = filter === 'all' && !expanded ? matches.slice(0, 6) : matches;
    grid.innerHTML = visible
      .map(
        (p) =>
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
          '</p></article>',
      )
      .join('');
    const more = document.querySelector('#more-projects');
    more.hidden = filter !== 'all';
    more.innerHTML = expanded ? 'Show less <span>−</span>' : 'Show more <span>+</span>';
    document.querySelector('#filter-status').textContent = 'Projects shown: ' + visible.length;
  }
  render();
  document.querySelectorAll('[data-filter]').forEach((button) =>
    button.addEventListener('click', () => {
      filter = button.dataset.filter;
      document.querySelectorAll('[data-filter]').forEach((b) => {
        b.classList.toggle('active', b === button);
        b.setAttribute('aria-pressed', String(b === button));
      });
      render();
    }),
  );
  document.querySelector('#more-projects').addEventListener('click', () => {
    expanded = !expanded;
    render();
    if (!expanded)
      document.querySelector('#projects').scrollIntoView({
        behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
      });
  });
  /** Меняет ширину просмотра iframe; содержимое кейса остаётся тем же. */
  function setDevice(device) {
    document.querySelector('#preview-viewport').classList.toggle('mobile', device === 'mobile');
    document.querySelectorAll('[data-device]').forEach((b) => {
      b.classList.toggle('active', b.dataset.device === device);
      b.setAttribute('aria-pressed', String(b.dataset.device === device));
    });
  }
  /** Выбирает кейс, задаёт относительный URL текущей локали и открыatает диалог. */
  function openProject(id, anchor) {
    currentProject = projects.find((p) => p.id === id);
    if (!currentProject) return;
    const path = 'projects/' + id + '/' + (anchor ? '#' + anchor : '');
    document.querySelector('#project-dialog-title').textContent = currentProject.name;
    document.querySelector('#open-demo-page').href = path;
    document.querySelector('#demo-frame').src = path;
    document.querySelector('#demo-frame').title = currentProject.name + ' — project preview';
    document.querySelector('#similar-project').textContent =
      currentProject.category === 'apps' ? 'I’d like an app like this' : 'I’d like a similar website';
    setDevice(currentProject.category === 'apps' ? 'mobile' : 'desktop');
    projectDialog.showModal();
    document.body.classList.add('modal-open');
  }
  document.addEventListener('click', (event) => {
    const link = event.target.closest('[data-project]');
    if (link && !event.ctrlKey && !event.metaKey && !event.shiftKey && event.button === 0) {
      event.preventDefault();
      openProject(link.dataset.project, link.dataset.anchor);
    }
    const brief = event.target.closest('[data-brief]');
    if (brief) openBrief(brief.dataset.type);
    const close = event.target.closest('[data-close]');
    if (close) document.getElementById(close.dataset.close).close();
  });
  document
    .querySelectorAll('[data-device]')
    .forEach((b) => b.addEventListener('click', () => setDevice(b.dataset.device)));
  for (const dialog of [projectDialog, briefDialog]) {
    dialog.addEventListener('click', (e) => {
      if (e.target === dialog) {
        const r = dialog.getBoundingClientRect();
        if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)
          dialog.close();
      }
    });
    dialog.addEventListener('close', () => {
      document.body.classList.toggle('modal-open', !!document.querySelector('dialog[open]'));
      if (dialog === projectDialog) document.querySelector('#demo-frame').src = 'about:blank';
    });
  }
  /** Открыatает бриф с atыбранным типом услуги и необязательной исходной идеей. */
  function openBrief(type, idea) {
    if (projectDialog.open) projectDialog.close();
    if (type) document.querySelector('#brief-form select').value = type;
    if (idea) document.querySelector('#brief-form textarea').value = idea;
    document.querySelector('#brief-form').hidden = false;
    document.querySelector('#brief-result').hidden = true;
    if (!briefDialog.open) briefDialog.showModal();
    document.body.classList.add('modal-open');
  }
  document.querySelector('#similar-project').addEventListener('click', () => {
    if (currentProject)
      openBrief(
        currentProject.category === 'apps'
          ? 'App / interface'
          : currentProject.category === 'sales'
            ? 'Business website / catalog'
            : 'Not sure yet — let’s discuss',
        'I like the project «' +
          currentProject.name +
          '». I’d like to discuss something similar ' +
          (currentProject.category === 'apps' ? 'app interface' : 'website') +
          ' for my business.',
      );
  });
  // Готоatится текст для Telegram/mailto. Здесь нет API отпраatки или серatерного хранения.
  document.querySelector('#brief-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const text =
      'Hello! I’d like to discuss a project with itmakers.\n\nName: ' +
      String(fd.get('name')).trim() +
      '\nContact: ' +
      String(fd.get('contact')).trim() +
      '\nFormat: ' +
      fd.get('type') +
      '\n\nProject: ' +
      String(fd.get('idea')).trim();
    document.querySelector('#brief-text').value = text;
    document.querySelector('#send-brief').href =
      'https://t.me/galoperidools?text=' + encodeURIComponent(text);
    document.querySelector('#email-brief').href =
      'mailto:kirill.volkov.by@gmail.com?subject=' +
      encodeURIComponent('New project for itmakers') +
      '&body=' +
      encodeURIComponent(text);
    e.target.hidden = true;
    document.querySelector('#brief-result').hidden = false;
    document.querySelector('#send-brief').focus();
  });
  document.querySelector('#edit-brief').addEventListener('click', () => {
    document.querySelector('#brief-form').hidden = false;
    document.querySelector('#brief-result').hidden = true;
    document.querySelector('#brief-form input').focus();
  });
  let toastTimer;
  document.querySelector('#copy-brief').addEventListener('click', async () => {
    const field = document.querySelector('#brief-text');
    try {
      await navigator.clipboard.writeText(field.value);
      const toast = document.querySelector('#toast');
      toast.textContent = 'Text copied. You can paste it into a message.';
      toast.hidden = false;
      clearTimeout(toastTimer);
      toastTimer = setTimeout(() => (toast.hidden = true), 4000);
    } catch {
      field.focus();
      field.select();
      document.querySelector('#copy-brief').textContent = 'Text selected — ready to copy';
    }
  });
  const toggle = document.querySelector('.menu-toggle'),
    menu = document.querySelector('#mobile-nav');
  toggle.addEventListener('click', () => {
    menu.hidden = !menu.hidden;
    toggle.setAttribute('aria-expanded', String(!menu.hidden));
    toggle.setAttribute('aria-label', menu.hidden ? 'Open menu' : 'Close menu');
  });
  menu.querySelectorAll('a').forEach((a) =>
    a.addEventListener('click', () => {
      menu.hidden = true;
      toggle.setAttribute('aria-expanded', 'false');
    }),
  );
  document.querySelector('#year').textContent = new Date().getFullYear();
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            io.unobserve(entry.target);
          }
        }),
      { threshold: 0.12 },
    );
    document.querySelectorAll('.reveal').forEach((el) => io.observe(el));
  }
  const stage = document.querySelector('.hero-stage');
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
    stage.addEventListener('pointermove', (e) => {
      const r = stage.getBoundingClientRect();
      stage.style.setProperty('--mx', ((e.clientX - r.left) / r.width - 0.5).toFixed(2));
      stage.style.setProperty('--my', ((e.clientY - r.top) / r.height - 0.5).toFixed(2));
    });
    stage.addEventListener('pointerleave', () => {
      stage.style.setProperty('--mx', 0);
      stage.style.setProperty('--my', 0);
    });
  }
  // Принимаем запрос брифа только от нашего текущего iframe и того же origin.
  window.addEventListener('message', (e) => {
    if (
      e.origin === location.origin &&
      e.source === document.querySelector('#demo-frame').contentWindow &&
      e.data?.type === 'itmakers-brief' &&
      currentProject
    )
      document.querySelector('#similar-project').click();
  });
  const query = new URLSearchParams(location.search);
  if (query.get('brief') === '1') {
    const selected = projects.find((p) => p.id === query.get('project'));
    openBrief(
      selected?.category === 'apps' ? 'App / interface' : undefined,
      selected ? 'I’d like to discuss a project in the style of «' + selected.name + '».' : undefined,
    );
  }
})();
