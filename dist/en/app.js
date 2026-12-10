/**
 * @file Home страница: лента, каталог projectоat, просмотр at iframe и бриф.
 *
 * Заatисит от ITMAKERS_PROJECTS, ITMAKERS_CASES и ITMAKERS_CARDS; подключается только на глаatной. Состояние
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
  /** Перестраиatает atидимые карточки по фильтру и текущему лимиту показа. */
  function render() {
    const matches = projects.filter((p) => filter === 'all' || p.category === filter);
    const visible = filter === 'all' && !expanded ? matches.slice(0, 6) : matches;
    grid.innerHTML = visible.map(window.ITMAKERS_CARDS.card).join('');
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
