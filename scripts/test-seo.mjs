/**
 * @file Регрессии публичного SEO-контракта на собранном HTML, без сети и браузера.
 * Проверяем доступность страниц и ресурсов, самоссылочные canonical, языковые пары,
 * индексируемое содержимое, разметку и исключение интерактивных примеров из sitemap.
 */
import fs from 'node:fs/promises';
import path from 'node:path';
import assert from 'node:assert/strict';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../dist');
const origin = 'https://itmakers.by';
const verification = JSON.parse(
  await fs.readFile(new URL('../data/search-verification.json', import.meta.url), 'utf8'),
);
const read = (file) => fs.readFile(path.join(root, file), 'utf8');
const attrs = (tag) =>
  Object.fromEntries(
    [...tag.matchAll(/([\w:-]+)="([^"]*)"/g)].map((match) => [match[1], match[2]]),
  );
const tags = (html, name) =>
  [...html.matchAll(new RegExp('<' + name + '\\b[^>]*>', 'g'))].map((match) => attrs(match[0]));
const toFile = (url) => new URL(url).pathname.replace(/^\//, '') + 'index.html';
const sitemap = await read('sitemap.xml');
const urls = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1]);

test('contact pages use business contacts and require a receipt before showing success', async () => {
  for (const locale of ['ru', 'be', 'en']) {
    const home = await read(locale + '/index.html');
    const contact = await read(locale + '/contact/index.html');
    const result = await read(locale + '/thank-you/index.html');
    for (const html of [home, contact, result]) {
      assert.ok(html.includes('https://t.me/itmakersby'));
      assert.ok(html.includes('tel:+375259984974'));
      assert.ok(!/galoperidools|375298189887|kirill\.volkov\.by@gmail\.com/.test(html));
      assert.ok(tags(html, 'script').some((tag) => tag.src === '/contact-form.js'));
    }
    for (const [page, html] of [
      ['contact/', contact],
      ['thank-you/', result],
    ]) {
      assert.equal(
        tags(html, 'meta').find((tag) => tag.name === 'robots')?.content,
        'noindex,follow',
      );
      assert.equal(
        tags(html, 'link').find((tag) => tag.rel === 'canonical')?.href,
        origin + '/' + locale + '/' + page,
      );
      assert.ok(!urls.includes(origin + '/' + locale + '/' + page));
    }
    assert.ok(tags(home, 'a').some((tag) => tag.href === '/' + locale + '/contact/'));
    const config = JSON.parse(
      contact.match(/<script type="application\/json" id="contact-config">([\s\S]*?)<\/script>/)[1],
    );
    assert.equal(config.email, 'itmakers.by@gmail.com');
    assert.equal(config.locale, locale);
    for (const html of [home, contact]) {
      assert.equal(tags(html, 'input').filter((tag) => tag.name === 'contact').length, 1);
      assert.match(
        html,
        /<input\b(?=[^>]*\bname="contact")(?=[^>]*\btype="email")(?=[^>]*\brequired\b)[^>]*>/,
      );
      assert.equal(
        tags(html, 'input').find((tag) => tag.name === 'contact')?.autocomplete,
        'email',
      );
    }
    if (locale === 'ru') assert.equal(config.words.contact, 'Ваш email для контакта');
    const emailPattern = new RegExp(config.emailPattern);
    for (const email of [
      'user@example.com',
      'First.Last+project@sub.example.by',
      "o'hara@example.com",
      'user@xn--d1acufc.xn--p1ai',
      'USER@XN--D1ACUFC.XN--P1AI',
    ])
      assert.ok(emailPattern.test(email), email);
    for (const email of [
      '',
      '@itmakersby',
      '+375259984974',
      'user@',
      'user@example',
      '.user@example.com',
      'user..name@example.com',
      'user@example..com',
      'user@-example.com',
      'user@example-.com',
      'user name@example.com',
      'a'.repeat(65) + '@example.com',
    ])
      assert.ok(!emailPattern.test(email), email);
    assert.ok(
      tags(contact, 'form').some((tag) => tag.action === '/api/contact' && tag.method === 'post'),
    );
    assert.equal(
      result.match(/<h1 data-receipt-title>([^<]+)<\/h1>/)[1],
      config.words.neutralTitle,
    );
    assert.ok(!contact.includes('mailto:'));
  }
});

test('sitemap contains only the 18 canonical home and service pages', async () => {
  assert.equal(new Set(urls).size, 18);
  assert.equal(urls.length, 18);
  for (const url of urls) {
    assert.match(url, /^https:\/\/itmakers\.by\/(ru|be|en)\/(?:services\/[a-z-]+\/)?$/);
    assert.ok(!url.includes('/projects/'));
    await fs.access(path.join(root, toFile(url)));
  }
  const robots = await read('robots.txt');
  assert.match(robots, /^User-agent: \*/m);
  assert.match(robots, /^Sitemap: https:\/\/itmakers\.by\/sitemap\.xml$/m);
  assert.ok(!/^Disallow:\s*\/$/m.test(robots));
  assert.ok(!/^Disallow:.*(?:projects|\.js|\.css)/m.test(robots));
});

test('every search page has a unique title, description, H1 and a self canonical', async () => {
  const titles = new Set(),
    descriptions = new Set();
  for (const url of urls) {
    const html = await read(toFile(url));
    const title = html.match(/<title>([^<]+)<\/title>/)?.[1];
    const description = tags(html, 'meta').filter((tag) => tag.name === 'description');
    assert.ok(title?.includes('itmakers'), url);
    assert.equal(description.length, 1, url);
    assert.ok(description[0].content.length > 70, url);
    assert.equal([...html.matchAll(/<h1\b/g)].length, 1, url);
    assert.deepEqual(
      tags(html, 'link')
        .filter((tag) => tag.rel === 'canonical')
        .map((tag) => tag.href),
      [url],
    );
    assert.ok(
      !tags(html, 'meta')
        .find((tag) => tag.name === 'robots')
        .content.includes('noindex'),
      url,
    );
    assert.ok(!html.includes('<!--PROJECT_CARDS-->') && !html.includes('<!--SERVICE_LINKS-->'));
    titles.add(title);
    descriptions.add(description[0].content);
  }
  assert.equal(titles.size, urls.length);
  assert.equal(descriptions.size, urls.length);
});

test('language alternates are reachable, reciprocal and agree with the sitemap', async () => {
  for (const url of urls) {
    const html = await read(toFile(url));
    const links = tags(html, 'link').filter((tag) => tag.rel === 'alternate');
    assert.deepEqual(
      new Set(links.map((tag) => tag.hreflang)),
      new Set(['ru', 'be', 'en', 'x-default']),
    );
    for (const link of links.filter((item) => item.hreflang !== 'x-default')) {
      assert.ok(urls.includes(link.href), url + ' -> ' + link.href);
      const target = await read(toFile(link.href));
      assert.match(target, new RegExp('<html lang="' + link.hreflang + '"'));
      assert.ok(tags(target, 'link').some((item) => item.rel === 'alternate' && item.href === url));
      assert.ok(sitemap.includes('hreflang="' + link.hreflang + '" href="' + link.href + '"'));
    }
  }
});

test('search pages contain valid JSON-LD and complete social sharing metadata', async () => {
  for (const url of urls) {
    const html = await read(toFile(url));
    const graph = JSON.parse(
      html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1],
    );
    assert.equal(graph['@context'], 'https://schema.org');
    assert.ok(
      graph['@graph'].some(
        (item) =>
          item['@type'] === 'Organization' &&
          item.telephone === '+375259984974' &&
          item.email === 'itmakers.by@gmail.com',
      ),
    );
    assert.ok(graph['@graph'].some((item) => item['@type'] === 'WebPage' && item.url === url));
    if (url.includes('/services/')) {
      assert.ok(graph['@graph'].some((item) => item['@type'] === 'Service' && item.url === url));
      assert.ok(graph['@graph'].some((item) => item['@type'] === 'BreadcrumbList'));
    }
    const metadata = tags(html, 'meta');
    if (!url.includes('/services/')) {
      for (const [provider, value] of Object.entries(verification)) {
        if (!value) continue;
        const name = provider === 'google' ? 'google-site-verification' : 'yandex-verification';
        assert.equal(metadata.find((tag) => tag.name === name)?.content, value, url);
      }
    }
    assert.equal(metadata.find((tag) => tag.property === 'og:url')?.content, url);
    assert.equal(
      metadata.find((tag) => tag.name === 'twitter:card')?.content,
      'summary_large_image',
    );
    const image = metadata.find((tag) => tag.property === 'og:image')?.content;
    assert.equal(image, origin + '/assets/itmakers-social.png');
    assert.ok((await fs.stat(path.join(root, new URL(image).pathname))).size > 1000);
  }
});

test('content, navigation and portfolio are present before JavaScript executes', async () => {
  for (const locale of ['ru', 'be', 'en']) {
    const home = await read(locale + '/index.html');
    assert.equal([...home.matchAll(/class="project-card"/g)].length, 6);
    assert.ok(home.includes('data-project="lumi"'));
    assert.ok(home.includes('/' + locale + '/services/web-development/'));
    for (const url of urls.filter((item) => item.includes('/' + locale + '/services/'))) {
      const html = await read(toFile(url));
      assert.equal([...html.matchAll(/<details>/g)].length, 5);
      assert.ok(html.includes('https://t.me/itmakersby'));
      assert.ok(!tags(html, 'script').some((tag) => tag.src?.endsWith('/app.js')));
    }
  }
});

test('home service links open the matching format in every locale', async () => {
  for (const locale of ['ru', 'be', 'en']) {
    const home = await read(locale + '/index.html');
    const links = tags(home, 'a').filter((tag) => tag.class === 'service-home-link');
    assert.equal(links.length, 15);
    for (const link of links) {
      const target = new URL(link.href, origin + '/' + locale + '/');
      assert.ok(target.pathname.startsWith('/' + locale + '/services/'));
      assert.ok(target.hash.length > 1);
      const html = await read(toFile(target));
      assert.ok(
        tags(html, 'article').some((tag) => tag.id === target.hash.slice(1)),
        link.href,
      );
    }
  }
});

test('service visitors can inspect relevant work and open a contextual enquiry form', async () => {
  for (const url of urls.filter((item) => item.includes('/services/'))) {
    const html = await read(toFile(url));
    const links = tags(html, 'a');
    const exampleLinks = links.filter((tag) => tag['data-project']);
    if (/\/(web-development|mobile-apps)\/$/.test(url)) {
      assert.equal(new Set(exampleLinks.map((tag) => tag['data-project'])).size, 4);
      for (const link of exampleLinks) {
        assert.ok(link.href.startsWith(new URL(url).pathname.slice(0, 4) + 'projects/'));
      }
    } else {
      assert.equal(
        tags(html, 'article').filter((tag) => tag.class === 'service-scenario').length,
        3,
      );
      assert.equal(
        tags(html, 'button').filter(
          (tag) => 'data-service-scene' in tag || tag['data-service-scene'] === '0',
        ).length,
        3,
      );
      const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map((match) => match[1]);
      assert.equal(new Set(ids).size, ids.length, 'SVG and section IDs must be unique: ' + url);
    }
    const locale = new URL(url).pathname.split('/')[1];
    const mail = links.find((tag) => tag.href?.startsWith('/' + locale + '/contact/?'));
    assert.ok(mail);
    const params = new URL(mail.href.replaceAll('&amp;', '&'), origin).searchParams;
    assert.ok(params.get('service'));
    assert.equal(params.get('from'), new URL(url).pathname);
    for (const link of links.filter((tag) => tag.href?.startsWith('#'))) {
      assert.ok(html.includes('id="' + link.href.slice(1) + '"'), url + ' -> ' + link.href);
    }
  }
});

test('all internal hyperlinks, scripts, stylesheets and images on search pages exist', async () => {
  for (const url of urls) {
    const html = await read(toFile(url));
    for (const tag of ['a', 'script', 'link', 'img'].flatMap((name) => tags(html, name))) {
      const value = tag.href || tag.src;
      if (!value || /^(?:mailto:|tel:|data:)/.test(value)) continue;
      const target = new URL(value.replaceAll('&amp;', '&'), url);
      if (target.origin !== origin) continue;
      const file = target.pathname.endsWith('/') ? target.pathname + 'index.html' : target.pathname;
      await assert.doesNotReject(
        fs.access(path.join(root, decodeURIComponent(file))),
        url + ' -> ' + value,
      );
    }
  }
});

test('business examples stay noindex, while legacy routes and 404 remain usable', async () => {
  for (const locale of ['ru', 'be', 'en']) {
    const project = await read(locale + '/projects/lumi/index.html');
    assert.equal(
      tags(project, 'meta').find((tag) => tag.name === 'robots')?.content,
      'noindex,follow',
    );
    assert.ok(!project.includes('/app-experience.js'));
    for (const id of ['maki', 'lapa', 'nestra', 'market', 'finance']) {
      const app = await read(locale + '/projects/' + id + '/index.html');
      const scripts = tags(app, 'script')
        .map((tag) => tag.src)
        .filter(Boolean);
      assert.equal(
        tags(app, 'meta').find((tag) => tag.name === 'robots')?.content,
        'noindex,follow',
      );
      assert.ok(
        scripts.indexOf('/app-experience.js') > scripts.indexOf('/' + locale + '/cases.js'),
      );
      assert.ok(
        scripts.indexOf('/app-experience.js') <
          scripts.findIndex((src) => /\/(mobile-demo|business-apps)\.js$/.test(src)),
      );
      for (const asset of [
        ...scripts,
        ...tags(app, 'link')
          .filter((tag) => tag.rel === 'stylesheet')
          .map((tag) => tag.href),
      ]) {
        await fs.access(path.join(root, asset.replace(/^\//, '')));
      }
    }
  }
  assert.ok((await fs.stat(path.join(root, 'assets/cases/lapa-luna.jpg'))).size > 1000);
  const entry = await read('index.html');
  for (const [provider, value] of Object.entries(verification)) {
    if (!value) continue;
    const name = provider === 'google' ? 'google-site-verification' : 'yandex-verification';
    assert.equal(tags(entry, 'meta').find((tag) => tag.name === name)?.content, value);
  }
  assert.equal(tags(entry, 'link').find((tag) => tag.rel === 'canonical')?.href, origin + '/ru/');
  assert.ok((await read('projects/lumi/index.html')).includes('/ru/demo.js'));
  assert.match(await read('404.html'), /name="robots" content="noindex,follow"/);
});
