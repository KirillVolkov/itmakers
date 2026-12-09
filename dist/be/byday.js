/**
 * @file ByDay: устраиуаемая форма уыбора услуги, уремени и контактных данных.
 *
 * Зауисит от BYDAY_DEMOS и ITMAKERS_DATE. Один экземпляр хранит суоё состояние у замыкании
 * mount; поаўорная отрисоука не создаёт ноуые обработчики событий.
 */
(() => {
  'use strict';
  const configs = window.BYDAY_DEMOS;
  const esc = (value) =>
    String(value ?? '').replace(
      /[&<>"']/g,
      (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c],
    );
  // ISO-дата для input[type=date] с попраукой на часоуой пояс, без сдуига дня при UTC-конуерсии.
  const localDate = (d) =>
    new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
  const dateAt = (n) => {
    const d = new Date();
    d.setHours(12, 0, 0, 0);
    d.setDate(d.getDate() + 1 + n);
    return d;
  };
  const human = (d) =>
    window.ITMAKERS_DATE(new Date(d + 'T12:00:00'), { day: 'numeric', month: 'long' });
  const money = (n) => new Intl.NumberFormat('be-BY').format(n) + ' BYN';
  const instances = new Map();
  /**
   * Создаёт один экземпляр уиджета. Вызыуать один раз для каждого host.
   * @param {HTMLElement} host Контейнер, содержимое которого заменяется при render.
   * @param {string} key Ключ из BYDAY_DEMOS.
   * @returns {{select: (name: string, time?: string) => void}|undefined} API уыбора услуги.
   */
  function mount(host, key) {
    const config = configs[key];
    if (!config) return;
    // step: 0 — услуга, 1 — дата/уремя, 2 — контакт, 3 — проуерка параметроу.
    const s = {
      step: 0,
      service: 0,
      staff: 0,
      date: 0,
      week: 0,
      time: '12:30',
      name: '',
      contact: '',
      extra: '',
      guests: '2',
      from: localDate(dateAt(0)),
      to: localDate(dateAt(1)),
    };
    host.classList.add('byday-widget');
    host.setAttribute('aria-label', 'ByDay — інтэрактыўны запіс');
    const service = () => config.services[s.service];
    const price = () =>
      service()[1] *
      (config.range
        ? Math.max(
            1,
            Math.round((new Date(s.to + 'T12:00:00') - new Date(s.from + 'T12:00:00')) / 86400000),
          )
        : 1);
    /** Отрисоуыуает текущий шаг и синхронизирует уыбор с карточками сайта. */
    function render() {
      const current = service();
      if (key === 'les') {
        const values = ['Сасна', 'Цішыня', 'Ля возера'];
        const desc = [
          'Для дваіх · панарамныя вокны · тэраса',
          'Да 4 гасцей · прасторная гасцёўня · тэраса',
          'Да 4 гасцей · від на ваду · камін',
        ];
        document.querySelectorAll('[data-group="house"]').forEach((b) => {
          const selected = b.dataset.value === values[s.service];
          b.classList.toggle('active', selected);
          b.setAttribute('aria-pressed', String(selected));
        });
        const name = document.querySelector('#house-name');
        if (name) name.textContent = current[0];
        const text = document.querySelector('#house-desc');
        if (text) text.textContent = desc[s.service];
        const cost = document.querySelector('#house-price');
        if (cost) cost.textContent = money(current[1]) + ' / ноч';
      }
      if (key === 'garage')
        document.querySelectorAll('[data-garage]').forEach((b) => {
          const selected = b.dataset.garage === current[0];
          b.classList.toggle('selected', selected);
          b.querySelector('.offer-select').textContent = selected ? 'Абрана' : 'Выбраць';
        });
      let html =
        '<header class="bd-header"><div><strong>ByDay<span><svg class="brand-symbol" viewBox="0 0 32 32" aria-hidden="true" focusable="false"><path d="M3 3h16v6H9v10H3V3Zm26 26H13v-6h10V13h6v16ZM13 13h6v6h-6v-6Z"/></svg></span></strong><small>' +
        esc(config.title) +
        '</small></div></header><nav class="bd-steps" aria-label="Этапы запісу">' +
        ['Паслуга', 'Час', 'Кантакт', 'Гатова']
          .map(
            (t, i) =>
              '<button data-bd-step="' +
              i +
              '" class="' +
              (s.step === i ? 'current' : s.step > i ? 'done' : '') +
              '" ' +
              (i > s.step || s.step === 3 ? 'disabled' : '') +
              ' aria-current="' +
              (s.step === i ? 'step' : 'false') +
              '">' +
              t +
              '</button>',
          )
          .join('') +
        '</nav><div class="bd-body">';
      if (s.step === 0)
        html +=
          '<span class="bd-eyebrow">Выбар паслугі</span><h3>' +
          (config.range ? 'Выберыце дом' : 'Паслугі і кошт') +
          '</h3><div class="bd-services">' +
          config.services
            .map(
              (v, i) =>
                '<button class="bd-service ' +
                (s.service === i ? 'selected' : '') +
                '" data-bd-service="' +
                i +
                '" aria-pressed="' +
                (s.service === i) +
                '"><span><b>' +
                esc(v[0]) +
                '</b><small>' +
                money(v[1]) +
                (config.range ? ' / ноч' : ' · ' + v[2] + ' хв') +
                '</small></span><i aria-hidden="true">' +
                (s.service === i ? '✓' : '+') +
                '</i></button>',
            )
            .join('') +
          '</div>' +
          (config.staff
            ? '<label class="bd-label">' +
              esc(config.staffLabel) +
              '<select data-bd-staff>' +
              config.staff
                .map(
                  (name, i) =>
                    '<option value="' +
                    i +
                    '" ' +
                    (s.staff === i ? 'selected' : '') +
                    '>' +
                    esc(name) +
                    '</option>',
                )
                .join('') +
              '</select></label>'
            : '') +
          '<button class="bd-primary" data-bd-next="1">' +
          (config.range ? 'Выбраць даты' : 'Выбраць час') +
          '</button>';
      if (s.step === 1) {
        html +=
          '<span class="bd-eyebrow">' +
          esc(current[0]) +
          '</span><h3>' +
          (config.range ? 'Даты пражывання' : 'Выберыце дату і час') +
          '</h3>';
        if (config.range)
          html +=
            '<form class="bd-range-form"><div class="bd-date-fields"><label class="bd-label">Заезд<input type="date" name="from" min="' +
            localDate(dateAt(0)) +
            '" value="' +
            s.from +
            '" required></label><label class="bd-label">Выезд<input type="date" name="to" min="' +
            localDate(new Date(new Date(s.from + 'T12:00:00').getTime() + 86400000)) +
            '" value="' +
            s.to +
            '" required></label></div><label class="bd-label">Гасцей<select name="guests">' +
            [1, 2, 3, 4]
              .map(
                (n) =>
                  '<option value="' +
                  n +
                  '" ' +
                  (String(n) === s.guests ? 'selected' : '') +
                  '>' +
                  n +
                  '</option>',
              )
              .join('') +
            '</select></label><div class="bd-price"><span>Кошт за абраныя даты</span><strong>' +
            money(price()) +
            '</strong></div><button class="bd-primary" type="submit">Працягнуць</button></form>';
        else {
          const first = dateAt(s.week * 7),
            last = dateAt(s.week * 7 + 6);
          html +=
            '<div class="bd-week-nav"><button data-bd-week="-1" ' +
            (!s.week ? 'disabled' : '') +
            ' aria-label="Папярэдні тыдзень">‹</button><span>' +
            window.ITMAKERS_DATE(first, { day: 'numeric', month: 'short' }) +
            ' — ' +
            window.ITMAKERS_DATE(last, { day: 'numeric', month: 'short' }) +
            '</span><button data-bd-week="1" ' +
            (s.week === 7 ? 'disabled' : '') +
            ' aria-label="Наступны тыдзень">›</button></div><div class="bd-dates" role="group" aria-label="Выбраць дзень">' +
            Array.from({ length: 7 }, (_, i) => {
              const index = s.week * 7 + i,
                d = dateAt(index);
              return (
                '<button class="' +
                (s.date === index ? 'selected' : '') +
                '" data-bd-date="' +
                index +
                '" aria-pressed="' +
                (s.date === index) +
                '"><small>' +
                window.ITMAKERS_DATE(d, { weekday: 'short' }) +
                '</small><b>' +
                d.getDate() +
                '</b></button>'
              );
            }).join('') +
            '</div><p class="bd-slots-label">Час пачатку</p><div class="bd-times" role="group" aria-label="Выбраць час">' +
            ['09:00', '10:00', '11:30', '12:30', '14:00', '15:30', '16:00', '18:00']
              .map((t, i) => {
                const busy = i === ((s.date + s.service) % 3) + 1 && t !== s.time;
                return (
                  '<button data-bd-time="' +
                  t +
                  '" class="' +
                  (t === s.time ? 'selected' : '') +
                  '" ' +
                  (busy ? 'disabled' : '') +
                  ' aria-pressed="' +
                  (t === s.time) +
                  '">' +
                  t +
                  '</button>'
                );
              })
              .join('') +
            '</div><button class="bd-primary" data-bd-next="2">Працягнуць</button>';
        }
      }
      if (s.step === 2)
        html +=
          '<span class="bd-eyebrow">Кантактныя даныя</span><h3>Як з вамі звязацца?</h3><div class="bd-summary"><strong>' +
          esc(current[0]) +
          '</strong><span>' +
          (config.range
            ? human(s.from) + ' — ' + human(s.to) + ' · ' + s.guests + ' госц.'
            : human(localDate(dateAt(s.date))) + ' · ' + s.time + ' · ' + current[2] + ' хв') +
          '</span>' +
          (config.staff ? '<small>' + esc(config.staff[s.staff]) + '</small>' : '') +
          '<b>' +
          money(price()) +
          '</b></div><form class="bd-contact-form"><label class="bd-label">Ваша імя<input name="name" autocomplete="name" placeholder="Як да вас звяртацца" value="' +
          esc(s.name) +
          '" maxlength="80" required></label><label class="bd-label">Тэлефон або Telegram<input name="contact" placeholder="Кантакт для адказу" value="' +
          esc(s.contact) +
          '" maxlength="100" required></label>' +
          (config.vehicle || config.pet
            ? '<label class="bd-label">' +
              (config.vehicle ? 'Ваш аўтамабіль' : 'Імя гадаванца') +
              '<input name="extra" placeholder="' +
              (config.vehicle ? 'Марка і мадэль' : 'Як завуць вашага сябра') +
              '" value="' +
              esc(s.extra) +
              '" maxlength="100" required></label>'
            : '') +
          '<button class="bd-primary" type="submit">Праверыць запіс</button></form>';
      if (s.step === 3)
        html +=
          '<div class="bd-finished" role="status"><span class="bd-check" aria-hidden="true">✓</span><span class="bd-eyebrow">Ваш выбар</span><h3>Параметры запісу</h3><p>' +
          esc(s.name) +
          ', праверце абраныя паслугу, дату і час.</p><div class="bd-summary"><strong>' +
          esc(current[0]) +
          '</strong><span>' +
          (config.range
            ? human(s.from) + ' — ' + human(s.to) + ' · ' + s.guests + ' госц.'
            : human(localDate(dateAt(s.date))) + ' · ' + s.time + ' · ' + current[2] + ' хв') +
          '</span>' +
          (config.staff ? '<small>' + esc(config.staff[s.staff]) + '</small>' : '') +
          (s.extra ? '<small>' + esc(s.extra) + '</small>' : '') +
          '<b>' +
          money(price()) +
          '</b></div><p class="bd-contact-line">Ваш кантакт: ' +
          esc(s.contact) +
          '</p><div class="bd-finish-actions"><button class="bd-primary" data-bd-edit>Змяніць запіс</button><button class="bd-secondary" data-bd-reset>Новы запіс</button></div></div>';
      host.innerHTML =
        html +
        '</div><footer class="bd-footer"><strong>ByDay</strong><span>Анлайн-запіс праз ByDay</span></footer>';
    }
    const scroll = () =>
      host.scrollIntoView({
        behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
        block: 'start',
      });
    // Делегироуание сохраняется после host.innerHTML; обработчики добауляются только при mount.
    host.addEventListener('click', (e) => {
      const b = e.target.closest('button');
      if (!b || b.disabled) return;
      if (b.matches('button[type="submit"]')) return;
      if (b.dataset.bdService !== undefined) s.service = Number(b.dataset.bdService);
      if (b.dataset.bdNext !== undefined) s.step = Number(b.dataset.bdNext);
      if (b.dataset.bdStep !== undefined) s.step = Number(b.dataset.bdStep);
      if (b.dataset.bdWeek !== undefined) {
        s.week = Math.max(0, Math.min(7, s.week + Number(b.dataset.bdWeek)));
        s.date = s.week * 7;
      }
      if (b.dataset.bdDate !== undefined) s.date = Number(b.dataset.bdDate);
      if (b.dataset.bdTime !== undefined) s.time = b.dataset.bdTime;
      if (b.hasAttribute('data-bd-edit')) s.step = 0;
      if (b.hasAttribute('data-bd-reset')) {
        Object.assign(s, {
          step: 0,
          service: 0,
          staff: 0,
          date: 0,
          week: 0,
          time: '12:30',
          name: '',
          contact: '',
          extra: '',
        });
      }
      render();
      if (
        b.hasAttribute('data-bd-next') ||
        b.hasAttribute('data-bd-edit') ||
        b.hasAttribute('data-bd-reset')
      )
        scroll();
    });
    host.addEventListener('change', (e) => {
      if (e.target.matches('[data-bd-staff]')) s.staff = Number(e.target.value);
      if (e.target.name === 'from' && e.target.value) {
        s.from = e.target.value;
        if (s.to <= s.from)
          s.to = localDate(new Date(new Date(s.from + 'T12:00:00').getTime() + 86400000));
        render();
      }
      if (e.target.name === 'to' && e.target.value) {
        s.to = e.target.value;
        render();
      }
      if (e.target.name === 'guests') {
        s.guests = e.target.value;
        render();
      }
    });
    host.addEventListener('input', (e) => {
      if (
        e.target.closest('.bd-contact-form') &&
        ['name', 'contact', 'extra'].includes(e.target.name)
      )
        s[e.target.name] = e.target.value;
    });
    host.addEventListener('submit', (e) => {
      e.preventDefault();
      const f = new FormData(e.target);
      if (e.target.matches('.bd-range-form')) {
        s.from = String(f.get('from'));
        s.to = String(f.get('to'));
        s.guests = String(f.get('guests'));
        if (s.to <= s.from) return;
        s.step = 2;
      }
      if (e.target.matches('.bd-contact-form')) {
        s.name = String(f.get('name')).trim();
        s.contact = String(f.get('contact')).trim();
        s.extra = String(f.get('extra') || '').trim();
        s.step = 3;
      }
      render();
      scroll();
    });
    const api = {
      select(name, time) {
        const index = config.services.findIndex((v) => name.includes(v[0]) || v[0].includes(name));
        if (index >= 0) s.service = index;
        if (time) s.time = time;
        s.step = 0;
        render();
        scroll();
      },
    };
    instances.set(key, api);
    render();
    return api;
  }
  window.ByDay = { mount };
  const key = document.body.dataset.project;
  // Исходные формы остаются скрытыми: это соуместимые точки устраиуания и fallback-разметка.
  const targets = {
    lumi: '#beauty-form',
    garage: '#garage-form',
    les: '#booking-form',
    pulse: '#request-panel',
    anna: '#request-panel',
  };
  const target = document.querySelector(targets[key] || '__byday_no_target__');
  if (target) {
    const host = document.createElement('section');
    host.id = 'byday-widget';
    target.before(host);
    target.hidden = true;
    mount(host, key);
  }
  document.addEventListener('click', (e) => {
    const api = instances.get(key);
    if (!api) return;
    const beauty = e.target.closest('[data-beauty]');
    if (beauty) api.select(beauty.dataset.beauty);
    const garage = e.target.closest('[data-garage]');
    if (garage) api.select(garage.dataset.garage);
    const house = e.target.closest('[data-group="house"]');
    if (house) api.select(house.dataset.value);
    const req = e.target.closest('[data-request]');
    if (req && ['pulse', 'anna'].includes(key)) {
      target.hidden = true;
      const value = req.dataset.request;
      api.select(
        key === 'anna'
          ? value.includes('анлайн')
            ? 'Анлайн-сустрэча'
            : 'Сустрэча ў кабінеце'
          : value,
        (value.match(/\d{2}:\d{2}/) || [])[0],
      );
    }
  });
  if (location.hash === '#byday-widget') document.querySelector('#byday-widget')?.scrollIntoView();
})();
