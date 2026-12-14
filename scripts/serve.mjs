/**
 * @file Локальный HTTP-сервер для уже собранного каталога dist.
 *
 * Слушает только 127.0.0.1. PORT задаёт порт, PREVIEW_COUNTRY=BY имитирует ответ страны.
 * Сервер не собирает исходники и не наблюдает за изменениями: после правки нужен npm run
 * build.
 */
import http from 'node:http';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const directory = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../dist');
const types = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.jpg': 'image/jpeg',
  '.png': 'image/png',
  '.xml': 'application/xml; charset=utf-8',
  '.woff2': 'font/woff2',
  '.txt': 'text/plain; charset=utf-8',
};
const server = http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url, 'http://127.0.0.1');
    // Почтовый API запускается отдельно; без него локальная форма честно сообщает об ошибке.
    if (url.pathname === '/api/contact' || url.pathname.startsWith('/api/contact/')) {
      if (!process.env.CONTACT_API_ORIGIN) {
        res.writeHead(503, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' });
        res.end(JSON.stringify({ ok: false, error: 'unavailable' }));
        return;
      }
      const target = new URL(req.url, process.env.CONTACT_API_ORIGIN);
      if (
        target.protocol !== 'http:' ||
        !['127.0.0.1', 'localhost', '[::1]'].includes(target.hostname)
      )
        throw Error('Local API required');
      const upstream = http.request(
        target,
        { method: req.method, headers: req.headers },
        (response) => {
          res.writeHead(response.statusCode, response.headers);
          response.pipe(res);
        },
      );
      upstream.on('error', () => {
        if (!res.headersSent) res.writeHead(503, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ ok: false, error: 'unavailable' }));
      });
      req.pipe(upstream);
      return;
    }
    // Повторяем production-нормализацию адресов для локальной проверки SEO.
    if (url.pathname.endsWith('/index.html')) {
      res.writeHead(308, { Location: url.pathname.slice(0, -10) + url.search });
      res.end();
      return;
    }
    // В production ответ формируется Caddy по локальной GeoIP-базе, здесь — только эмуляция.
    if (url.pathname === '/_country') {
      res.writeHead(200, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' });
      res.end(JSON.stringify({ country: process.env.PREVIEW_COUNTRY === 'BY' ? 'BY' : null }));
      return;
    }
    // Нормализация и проверка границы не позволяют выйти за каталог dist через ../.
    let file = path.resolve(directory, '.' + decodeURIComponent(url.pathname));
    if (file !== directory && !file.startsWith(directory + path.sep)) {
      res.writeHead(403);
      res.end('Forbidden');
      return;
    }
    const stat = await fs.stat(file);
    if (stat.isDirectory()) file = path.join(file, 'index.html');
    const body = await fs.readFile(file);
    res.writeHead(200, {
      'Content-Type': types[path.extname(file)] || 'application/octet-stream',
      'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff',
    });
    res.end(body);
  } catch {
    res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' });
    res.end(await fs.readFile(path.join(directory, '404.html')));
  }
});
server.listen(Number(process.env.PORT) || 4173, '127.0.0.1', () =>
  console.log(`itmakers: http://127.0.0.1:${server.address().port}`),
);
