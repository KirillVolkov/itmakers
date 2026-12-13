/**
 * @file Предметные детали пяти мобильных продуктов.
 *
 * Этот общий модуль получает локализованный каталог и снимок состояния от приложения.
 * Он не хранит корзину/запись/настройки повторно: действия вызывают переданные callbacks.
 * Собственное состояние ограничено журналом устройств и открытым нативным dialog.
 * Сетевых запросов, реальных платежей, заказов и управления оборудованием здесь нет.
 */
(() => {
  'use strict';
  const data = window.ITMAKERS_CASES?.experience;
  if (!data) return;
  const esc = (v) =>
    String(v ?? '').replace(
      /[&<>"']/g,
      (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c],
    );
  const money = (n) =>
    new Intl.NumberFormat(document.documentElement.lang, { maximumFractionDigits: 2 }).format(n) +
    ' BYN';
  const photo = (name, alt, cls = '') =>
    `<img class="${cls}" src="/assets/cases/${name}.jpg" alt="${esc(alt)}" loading="lazy" width="800" height="800">`;
  const pets = ['lapa-grooming', 'lapa-luna'];
  const button = (action, label, value = '', cls = '') =>
    `<button type="button" class="${cls}" data-live-action="${action}" data-live-value="${esc(value)}">${esc(label)}</button>`;
  const pin =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M19 10c0 6-7 11-7 11S5 16 5 10a7 7 0 0 1 14 0Z"/><circle cx="12" cy="10" r="2"/></svg>';
  let context,
    previousHome,
    events = [];
  /** Диалог живёт вне перерисовываемого корня. Закрытие возвращает фокус открывшему элементу. */
  function sheet(title, body, opener) {
    document.querySelector('.lively-sheet')?.close();
    const el = document.createElement('dialog');
    el.className = 'lively-sheet';
    el.setAttribute('aria-label', title);
    el.innerHTML = `<div class="lively-sheet-bar"><strong>${esc(title)}</strong><button type="button" data-close-live aria-label="${esc(data.ui.close)}">×</button></div><div class="lively-sheet-body">${body}</div>`;
    document.body.append(el);
    el.querySelector('[data-close-live]').addEventListener('click', () => el.close());
    el.addEventListener('click', (event) => {
      if (event.target === el) el.close();
    });
    el.addEventListener('close', () => {
      el.remove();
      if (opener?.isConnected) opener.focus({ preventScroll: true });
    });
    el.showModal();
    return el;
  }
  function fulfillment(content, id, state) {
    const c = data[id],
      pickup = state.fulfillment === 'pickup';
    const html = `<div class="lively-destination">${pin}<span>${esc(id === 'maki' ? c.address : c.destination)}</span></div><div class="lively-fulfillment" role="group" aria-label="${esc(c.getting)}">${['delivery', 'pickup'].map((v) => `<button type="button" class="${state.fulfillment === v ? 'selected' : ''}" data-live-action="fulfillment" data-live-value="${v}" aria-pressed="${state.fulfillment === v}">${esc(c[v])}</button>`).join('')}</div>`;
    content.insertAdjacentHTML('afterbegin', html);
    const form = content.querySelector(id === 'maki' ? '#sushi-order' : '#market-order');
    if (form) {
      const address = form.querySelector('[name="address"]');
      if (address) {
        address.required = !pickup;
        address.closest('label').hidden = pickup;
      }
      form.insertAdjacentHTML(
        'beforebegin',
        `<div class="lively-receiving"><span>${pin}</span><div><strong>${esc(pickup ? (id === 'maki' ? c.pickupPlace : c.pickup) : c.delivery)}</strong><p>${esc(pickup ? (id === 'maki' ? c.pickupTime : c.pickupHint) : id === 'maki' ? c.deliveryTime : c.deliveryHint)}</p></div></div>`,
      );
    }
  }
  function decorateMaki(content, state) {
    const c = data.maki;
    fulfillment(content, 'maki', state);
    const greeting = content.querySelector('.app-greeting');
    if (greeting && context.tab === 'menu') {
      greeting.classList.add('lively-greeting');
      greeting.innerHTML = `<h1>${esc(c.greeting)}</h1><p>${esc(state.fulfillment === 'pickup' ? c.pickupHint : c.deliveryHint)}</p>`;
    }
    if (context.tab === 'menu') {
      content
        .querySelector('.sushi-feature')
        ?.insertAdjacentHTML(
          'afterend',
          `<section class="lively-repeat">${photo('maki-rolls', c.repeatText)}<div><small>${esc(c.repeatTitle)}</small><strong>${esc(c.repeatText)}</strong>${button('repeat', c.repeat)}</div></section>`,
        );
      content.querySelectorAll('.sushi-card').forEach((card, index) => {
        const item = state.visibleItems[index],
          image = card.querySelector('img');
        if (!item || !image) return;
        image.outerHTML = `<button type="button" class="lively-food-photo" data-live-action="food" data-live-value="${esc(item.id)}" aria-label="${esc(data.ui.details + ' · ' + item.name)}">${image.outerHTML}</button>`;
        card
          .querySelector('h2')
          .insertAdjacentHTML(
            'afterend',
            `<span class="lively-food-tag">${esc(item.weight)}</span>`,
          );
        card.querySelector(':scope > small')?.remove();
      });
    }
    if (context.tab === 'about')
      content.insertAdjacentHTML(
        'afterbegin',
        `<div class="lively-rewards"><span>maki / rewards</span><strong>${esc(c.loyalty)}</strong><p>${esc(c.loyaltyText)}</p></div>`,
      );
  }
  function decorateLapa(content, state) {
    const c = data.lapa,
      greeting = content.querySelector('.app-greeting');
    if (context.tab === 'booking') {
      greeting.classList.add('lively-greeting');
      greeting.innerHTML = `<span>${esc(c.salon)}</span><h1>${esc(c.greeting)}</h1>`;
      content.querySelector('.case-lapa-photo')?.remove();
      content
        .querySelector('.pet-profile')
        .insertAdjacentHTML(
          'afterend',
          `<div class="lively-care-note"><span>${esc(c.careLabel)} · ${esc(c.petAges[state.pet])}</span><p>${esc(c.petNotes[state.pet])}</p></div>`,
        );
      const dateTitle = content.querySelector('.date-strip').previousElementSibling;
      dateTitle.insertAdjacentHTML(
        'beforebegin',
        `<section class="lively-masters"><h2>${esc(c.masterTitle)}</h2><div>${c.masters.map((m, i) => `<button type="button" class="${i === state.master ? 'selected' : ''}" data-live-action="master" data-live-value="${i}" aria-pressed="${i === state.master}"><span class="lively-avatar">${esc(m.initials)}</span><strong>${esc(m.name)}</strong><small>${esc(m.role)}</small></button>`).join('')}</div></section>`,
      );
      content.querySelectorAll('[data-slot]').forEach((el) => {
        if (el.dataset.slot === state.unavailableSlot) {
          el.disabled = true;
          el.classList.remove('selected');
          el.setAttribute('aria-pressed', 'false');
          el.insertAdjacentHTML('beforeend', `<small>${esc(c.unavailable)}</small>`);
        }
      });
    }
    content.querySelectorAll('.pet-portrait').forEach((el, i) => {
      const index = context.tab === 'pets' ? i : state.pet;
      el.innerHTML = photo(pets[index], state.pets[index].name);
      el.classList.toggle('lively-corgi', index === 0);
    });
    if (context.tab === 'pets')
      content
        .querySelectorAll('.pet-list-card')
        .forEach((el, i) =>
          el.insertAdjacentHTML(
            'beforeend',
            `<small class="lively-pet-age">${esc(c.petAges[i])}</small><p class="lively-pet-notes">${esc(c.petNotes[i])}</p>`,
          ),
        );
    if (context.tab === 'visits' && state.visit)
      content
        .querySelector('.visit-card')
        .insertAdjacentHTML(
          'beforeend',
          `<div class="lively-visit-master"><span class="lively-avatar">${esc(c.masters[state.visit.master].initials)}</span><div><small>${esc(c.masterLabel)}</small><strong>${esc(c.masters[state.visit.master].name)}</strong></div></div><p class="lively-visit-note">${esc(c.visitNote)}</p>`,
        );
  }
  /** Журнал выводит изменения из того же снимка, который управляет светом и климатом. */
  function decorateHome(content, state) {
    const c = data.nestra,
      r = state.rooms[state.room];
    const current = JSON.parse(
      JSON.stringify({ rooms: state.rooms, scenario: state.scenario, room: state.room }),
    );
    if (previousHome) {
      const prev = previousHome.rooms[state.room];
      let text = '';
      if (state.scenario !== previousHome.scenario && state.scenario !== 'manual')
        text = c.changedScene + ' · ' + c.sceneNames[state.scenario];
      else if ((prev && prev.light !== r.light) || (prev && prev.brightness !== r.brightness))
        text =
          c.changedLight +
          ' · ' +
          (c.roomNames[state.room] || state.room) +
          ' · ' +
          (r.light ? r.brightness : 0) +
          '%';
      else if (prev && prev.temp !== r.temp) text = c.changedTemp + ' · ' + r.temp + '°';
      else if (prev && prev.curtains !== r.curtains)
        text = c.changedCurtains + ' · ' + r.curtains + '%';
      if (text)
        events.unshift({
          text,
          time: new Intl.DateTimeFormat(document.documentElement.lang, {
            hour: '2-digit',
            minute: '2-digit',
          }).format(new Date()),
        });
    }
    previousHome = current;
    events = events.slice(0, 4);
    if (context.tab === 'home') {
      const greeting = content.querySelector('.app-greeting');
      greeting.classList.add('lively-greeting');
      greeting.innerHTML = `<span>NESTRA / home</span><h1>${esc(c.greeting)}</h1>`;
      const view = content.querySelector('.case-home-view');
      if (view) {
        view.classList.add('lively-room-view');
        view.style.setProperty(
          '--room-light',
          r.light ? String(0.52 + r.brightness * 0.006) : '.3',
        );
        view.querySelector('span').innerHTML =
          `${esc(c.roomNames[state.room] || state.room)}<small>${r.temp}° · ${r.light ? r.brightness : 0}%</small>`;
        view.insertAdjacentHTML(
          'beforeend',
          `<button class="lively-room-pin ${r.light ? 'on' : ''}" type="button" data-live-action="room-light" aria-label="${esc(c.liveRoom)}" aria-pressed="${r.light}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M9 18h6m-5 3h4M8 14a6 6 0 1 1 8 0l-1 2H9l-1-2Z"/></svg></button>`,
        );
      }
      content.insertAdjacentHTML(
        'beforeend',
        `<section class="lively-home-log"><h2>${esc(c.activity)}</h2>${[
          ...events,
          ...c.initialEvents.map((text, i) => ({ text, time: ['08:42', '08:40'][i] })),
        ]
          .slice(0, 4)
          .map((e) => `<div><time>${esc(e.time)}</time><p>${esc(e.text)}</p></div>`)
          .join('')}</section>`,
      );
    }
    content.querySelectorAll('.device-card').forEach((el, i) => {
      if (el.tagName === 'BUTTON') return;
      el.insertAdjacentHTML(
        'beforeend',
        button('device', data.ui.details, i, 'lively-device-details'),
      );
    });
  }
  function decorateMarket(content, state) {
    const c = data.market;
    fulfillment(content, 'market', state);
    if (context.tab === 'catalog') {
      const greeting = content.querySelector('.app-greeting');
      greeting.classList.add('lively-greeting');
      greeting.innerHTML = `<h1>${esc(c.greeting)}</h1>`;
      const feature = content.querySelector('.market-feature');
      feature.querySelector('small').textContent = c.selection;
      feature.querySelector('h2').textContent = c.selectionText;
      feature.querySelector('span').textContent = c.arrival;
      const grid = content.querySelector('.market-product-grid');
      grid.insertAdjacentHTML(
        'beforebegin',
        `<label class="lively-sort"><span>${esc(c.sort)}</span><select data-live-sort>${c.sortOptions.map((label, i) => `<option value="${i}"${i === state.sort ? ' selected' : ''}>${esc(label)}</option>`).join('')}</select></label>`,
      );
      if (state.recent.length)
        content.insertAdjacentHTML(
          'beforeend',
          `<section class="lively-recent"><h2>${esc(c.recent)}</h2><div>${state.recent
            .map((id) => {
              const p = state.products.find((p) => p.id === id);
              return `<button type="button" data-market-detail="${esc(id)}">${photo(p.image + '-photo', p.name)}<span>${esc(p.name)}</span><strong>${esc(money(p.price))}</strong></button>`;
            })
            .join('')}</div></section>`,
        );
    }
    content
      .querySelectorAll('.market-product')
      .forEach((el) =>
        el.insertAdjacentHTML(
          'beforeend',
          `<small class="lively-product-delivery">${esc(c.arrival)}</small>`,
        ),
      );
  }
  function ring(parts, total, cls = '') {
    let offset = 0;
    return `<svg class="lively-ring ${cls}" viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="49" fill="none" stroke="currentColor" stroke-opacity=".12" stroke-width="12"/>${parts
      .map((part) => {
        const length = total ? (part.value / total) * 307.876 : 0,
          mark = `<circle cx="60" cy="60" r="49" fill="none" stroke="${esc(part.color)}" stroke-width="12" stroke-dasharray="${Math.max(0, length - 3)} 307.876" stroke-dashoffset="${-offset}" transform="rotate(-90 60 60)"/>`;
        offset += length;
        return mark;
      })
      .join('')}</svg>`;
  }
  function decorateFinance(content, state) {
    const c = data.finance;
    if (context.tab === 'overview') {
      const greeting = content.querySelector('.app-greeting');
      greeting.classList.add('lively-greeting');
      greeting.innerHTML = `<span>${esc(c.greetingNote)}</span><h1>${esc(c.greeting)}</h1>`;
      content
        .querySelector('.finance-bank-card')
        .insertAdjacentHTML(
          'afterend',
          `<button type="button" class="lively-goal" data-live-action="goal">${ring([{ value: 1500, color: '#acd1bd' }], 4000)}<span><small>${esc(c.goalNote)}</small><strong>${esc(c.goal)}</strong><em>${esc(state.hidden ? '••••' : c.goalStatus)}</em></span><b>38%</b></button>`,
        );
    }
    content.querySelectorAll('.finance-transactions article').forEach((el, i) => {
      const t = state.visibleTransactions[i];
      el.dataset.liveAction = 'transaction';
      el.dataset.liveValue = String(state.transactions.indexOf(t));
      el.setAttribute('role', 'button');
      el.tabIndex = 0;
      el.setAttribute('aria-label', t.name + ' · ' + (state.hidden ? '••••' : money(t.value)));
    });
    if (context.tab === 'analytics') {
      const groups = new Map();
      for (const t of state.visibleTransactions.filter((t) => t.value < 0)) {
        const g = groups.get(t.category) || { value: 0, color: t.color };
        g.value -= t.value;
        groups.set(t.category, g);
      }
      const total = [...groups.values()].reduce((s, g) => s + g.value, 0);
      content
        .querySelector('.finance-chart')
        .insertAdjacentHTML(
          'beforebegin',
          `<div class="lively-spending-donut">${ring([...groups.values()], total)}<div><span>${esc(c.spending)}</span><strong>${esc(state.hidden ? '••••' : money(total))}</strong></div></div>`,
        );
    }
  }
  window.ITMAKERS_LIVE = {
    decorate(root, id, tab, state, actions) {
      root.classList.add('lively-app');
      context = { root, id, tab, state, actions };
      const content = root.querySelector('.app-content');
      if (id === 'maki') decorateMaki(content, state);
      if (id === 'lapa') decorateLapa(content, state);
      if (id === 'nestra') decorateHome(content, state);
      if (id === 'market') decorateMarket(content, state);
      if (id === 'finance') decorateFinance(content, state);
    },
    productOptions(dialog, p) {
      dialog
        .querySelector('.case-sheet-content')
        .insertAdjacentHTML(
          'afterbegin',
          `<div class="lively-product-meta"><span>${esc(data.market.stock)}</span><small>${esc(data.market.sku)} · MK-${esc(p.id.toUpperCase())}-01</small></div>`,
        );
      dialog
        .querySelector('.case-product-specs')
        .insertAdjacentHTML(
          'afterend',
          `<div class="lively-receiving"><span>${pin}</span><div><strong>${esc(data.market.getting)}</strong><p>${esc(context.state.fulfillment === 'pickup' ? data.market.pickupHint : data.market.deliveryHint)}</p></div></div>`,
        );
    },
  };
  document.addEventListener('click', (event) => {
    const el = event.target.closest('[data-live-action]');
    if (!el || !context) return;
    const { id, state, actions } = context,
      value = el.dataset.liveValue,
      action = el.dataset.liveAction;
    if (action === 'fulfillment') {
      actions.fulfillment(value);
      return;
    }
    if (action === 'repeat') {
      actions.repeat();
      return;
    }
    if (action === 'master') {
      actions.master(Number(value));
      return;
    }
    if (action === 'room-light') {
      actions.light();
      return;
    }
    if (action === 'food') {
      const food = state.items.find((i) => i.id === value),
        c = data.maki;
      sheet(
        food.name,
        `${photo(food.image, food.name, 'lively-sheet-photo')}<span class="lively-sheet-kicker">${esc(food.weight)} · ${esc(money(food.price))}</span><h2>${esc(food.name)}</h2><p>${esc(food.desc)}</p><h3>${esc(c.foodTitle)}</h3><p>${esc(c.foodNote)}</p>${button('food-add', c.add + ' · ' + money(food.price), food.id, 'app-button')}`,
        el,
      );
      return;
    }
    if (action === 'food-add') {
      document.querySelector('.lively-sheet')?.close();
      actions.addFood(value);
      return;
    }
    if (action === 'device') {
      const c = data.nestra;
      sheet(
        'NESTRA ' + c.models[Number(value)],
        `<div class="lively-device-orbit"><span>N</span><i></i><i></i><i></i></div><h2>${esc(c.deviceTitle)}</h2><dl class="lively-detail-list"><div><dt>${esc(c.model)}</dt><dd>NESTRA ${esc(c.models[Number(value)])}</dd></div><div><dt>${esc(c.connection)}</dt><dd>${esc(c.connectionValue)}</dd></div><div><dt>${esc(c.firmware)}</dt><dd>${esc(c.firmwareValue)}</dd></div></dl><p>${esc(c.deviceHint)}</p>`,
        el,
      );
      return;
    }
    if (action === 'goal') {
      const c = data.finance;
      sheet(
        c.goal,
        `${ring([{ value: 1500, color: '#41745d' }], 4000, 'lively-goal-ring')}<h2>${esc(c.goal)}</h2><dl class="lively-detail-list"><div><dt>${esc(c.goalProgress)}</dt><dd>${esc(state.hidden ? '••••' : money(1500))}</dd></div><div><dt>${esc(c.goalTarget)}</dt><dd>${esc(state.hidden ? '••••' : money(4000))}</dd></div></dl><p>${esc(state.hidden ? c.goalNote : c.goalHint)}</p>`,
        el,
      );
      return;
    }
    if (action === 'transaction') {
      const index = Number(value),
        t = state.transactions[index],
        c = data.finance;
      if (!t) return;
      const rows = [
        [c.merchant, t.name],
        [c.date, t.description],
        [c.category, t.category],
        [c.account, c.card],
        [c.receipt, 'FN-' + (102840 + index)],
      ];
      sheet(
        c.transaction,
        `<div class="lively-transaction-state">✓</div><span class="lively-sheet-kicker">${esc(c.completed)}</span><h2>${esc(state.hidden ? '••••' : (t.value < 0 ? '−' : '+') + money(Math.abs(t.value)))}</h2><p>${esc(c.locations[index])}</p><dl class="lively-detail-list">${rows.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>`,
        el,
      );
    }
  });
  document.addEventListener('keydown', (event) => {
    const el = event.target.closest('[data-live-action][role="button"]');
    if (el && ['Enter', ' '].includes(event.key)) {
      event.preventDefault();
      el.click();
    }
  });
  document.addEventListener('change', (event) => {
    if (event.target.matches('[data-live-sort]')) context?.actions.sort(Number(event.target.value));
  });
  document.addEventListener('input', (event) => {
    if (event.target.dataset.smartRange === 'brightness')
      document
        .querySelector('.lively-room-view')
        ?.style.setProperty('--room-light', String(0.52 + Number(event.target.value) * 0.006));
  });
})();
