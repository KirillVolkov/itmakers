/**
 * @file Регрессии выбора и запоминания темы/языка без запуска браузера.
 *
 * visitor выполняет реальный theme-init.js в изолированном vm с управляемыми storage, fetch
 * и таймерами. Проверки описывают приоритет ручного выбора, отказ сети и запрет хранилища.
 */
import fs from 'node:fs/promises';
import vm from 'node:vm';
import assert from 'node:assert/strict';
import test from 'node:test';

const source = await fs.readFile(new URL('../src/theme-init.js', import.meta.url), 'utf8');

/** Создаёт управляемого посетителя; ready позволяет дождаться асинхронного выбора языка. */
function visitor({
  saved = {},
  dark = false,
  country = 'BY',
  languages = ['ru-BY'],
  pathname = '/',
  blocked = false,
  embedded = false,
  fetcher,
  search = '',
  hash = '',
} = {}) {
  const values = new Map(Object.entries(saved));
  const redirects = [],
    requests = [],
    timers = [];
  const context = {
    document: { documentElement: { dataset: {} } },
    location: { pathname, search, hash, replace: (value) => redirects.push(value) },
    navigator: { languages, language: languages[0] },
    localStorage: {
      getItem: (key) => {
        if (blocked) throw Error('Storage unavailable');
        return values.get(key) ?? null;
      },
      setItem: (key, value) => {
        if (blocked) throw Error('Storage unavailable');
        values.set(key, value);
      },
    },
    AbortController,
    setTimeout: (fn) => {
      timers.push(fn);
      return timers.length;
    },
    clearTimeout: () => {},
    matchMedia: () => ({ matches: dark }),
    fetch: async (url, options) => {
      requests.push({ url, options });
      return fetcher ? fetcher(url, options) : { ok: true, json: async () => ({ country }) };
    },
  };
  context.window = context;
  context.parent = embedded ? {} : context;
  vm.runInNewContext(source, context);
  return { context, values, redirects, requests, timers, ready: context.ITMAKERS_LANGUAGE_READY };
}

test('first Belarus visit uses the device theme, remembers both choices and retains the page', async () => {
  const v = visitor({
    dark: true,
    pathname: '/projects/lumi/',
    search: '?brief=1',
    hash: '#byday-widget',
  });
  await v.ready;
  assert.equal(v.context.document.documentElement.dataset.theme, 'dark');
  assert.equal(v.values.get('itmakers-theme'), 'dark');
  assert.equal(v.values.get('itmakers-language'), 'be');
  assert.deepEqual(v.redirects, ['/be/projects/lumi/?brief=1#byday-widget']);
  assert.equal(v.requests[0].url, '/_country');
  assert.equal(v.requests[0].options.credentials, 'omit');
});

test('other countries use the browser language', async () => {
  for (const [languages, expected] of [
    [['ru-RU'], 'ru'],
    [['en-US'], 'en'],
    [['fr-FR', 'en-GB'], 'en'],
  ]) {
    const v = visitor({ country: null, languages });
    await v.ready;
    assert.equal(v.values.get('itmakers-language'), expected);
  }
});

test('saved choices override device changes and skip country lookup', async () => {
  const first = visitor({ dark: false });
  await first.ready;
  const next = visitor({ saved: Object.fromEntries(first.values), dark: true, country: null });
  assert.equal(next.context.document.documentElement.dataset.theme, 'light');
  assert.equal(next.requests.length, 0);
  assert.deepEqual(next.redirects, ['/be/']);
});

test('saved Russian is a choice, not a missing value', () => {
  const v = visitor({
    saved: { 'itmakers-theme': 'light', 'itmakers-language': 'ru' },
    dark: true,
  });
  assert.equal(v.requests.length, 0);
  assert.deepEqual(v.redirects, ['/ru/']);
  assert.equal(v.context.document.documentElement.dataset.theme, 'light');
});

test('manual selection wins over a country response that arrives later', async () => {
  let resolve;
  const v = visitor({
    fetcher: () =>
      new Promise((done) => {
        resolve = done;
      }),
  });
  v.context.ITMAKERS_LANGUAGE_CHANGED = true;
  v.values.set('itmakers-language', 'en');
  resolve({ ok: true, json: async () => ({ country: 'BY' }) });
  await v.ready;
  assert.equal(v.values.get('itmakers-language'), 'en');
  assert.deepEqual(v.redirects, []);
});

test('blocked storage still works and explicit localized pages do not redirect again', async () => {
  const first = visitor({ blocked: true });
  await first.ready;
  assert.deepEqual(first.redirects, ['/be/']);
  const next = visitor({ blocked: true, pathname: '/be/' });
  assert.equal(next.requests.length, 0);
  assert.equal(next.redirects.length, 0);
});

test('explicit language links and embedded projects do not overwrite existing preferences', () => {
  const saved = { 'itmakers-language': 'be' };
  const explicit = visitor({ saved, pathname: '/en/projects/market/' });
  assert.equal(explicit.values.get('itmakers-language'), 'be');
  assert.equal(explicit.requests.length, 0);
  const frame = visitor({ embedded: true, pathname: '/projects/lumi/' });
  assert.equal(frame.requests.length, 0);
  assert.equal(frame.values.has('itmakers-language'), false);
});

test('country failures fall back to browser language without blocking entry', async () => {
  for (const fetcher of [
    async () => {
      throw Error('Offline');
    },
    async () => ({ ok: false }),
    async () => ({
      ok: true,
      json: async () => {
        throw Error('Invalid JSON');
      },
    }),
  ]) {
    const v = visitor({ languages: ['en-GB'], fetcher });
    await v.ready;
    assert.equal(v.values.get('itmakers-language'), 'en');
    assert.deepEqual(v.redirects, ['/en/']);
  }
});

test('a slow country request is aborted and uses the browser language', async () => {
  const v = visitor({
    languages: ['ru'],
    fetcher: (url, { signal }) =>
      new Promise((resolve, reject) => {
        signal.addEventListener('abort', () => reject(Error('Aborted')));
      }),
  });
  v.timers[0]();
  await v.ready;
  assert.equal(v.values.get('itmakers-language'), 'ru');
  assert.deepEqual(v.redirects, ['/ru/']);
});

// Постоянные адреса не зависят от страны, языка браузера и сохранённой настройки.
test('all explicit locale URLs remain stable for visitors and crawlers', async () => {
  for (const locale of ['ru', 'be', 'en']) {
    const v = visitor({
      pathname: '/' + locale + '/services/mobile-apps/',
      languages: ['en-US'],
      country: 'BY',
      saved: { 'itmakers-language': 'be' },
    });
    await v.ready;
    assert.deepEqual(v.redirects, []);
    assert.equal(v.requests.length, 0);
    assert.equal(v.values.get('itmakers-language'), 'be');
  }
});
