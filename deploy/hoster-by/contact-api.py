#!/usr/bin/env python3
"""Почтовый endpoint itmakers: JSON → проверка → SMTP → подтверждение.

Использует только стандартную библиотеку Python. Публичные контакты читаются из
CONTACT_SITE_CONFIG; секрет SMTP — из CONTACT_MAIL_CONFIG вне публичного dist.
Не сохраняет текст заявок и не выводит персональные данные в журналы. Успешный
ответ возвращается только после принятия письма SMTP-сервером. Короткий кеш
идемпотентности хранит ID и хеш, без содержимого заявки, в течение 30 минут.
"""
from collections import defaultdict, deque
from email.message import EmailMessage
from email.utils import formatdate, make_msgid
import hashlib
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
import json
import os
from pathlib import Path
import re
import smtplib
import socketserver
import ssl
import threading
import time
from urllib.parse import urlsplit

MAX_BODY = 16384
RECEIPT_TTL = 1800
ORIGINS = {
    'https://itmakers.by', 'https://www.itmakers.by',
    'https://itmakers.majesticlemur32.chatgpt.site',
}
ID = re.compile(r'^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$')


class ContactError(Exception):
    """Ожидаемая ошибка содержит только публичный код, без ответа SMTP или секретов."""
    def __init__(self, status, code):
        self.status, self.code = status, code


class ContactHTTPServer(ThreadingHTTPServer):
    """Старт и loopback-healthcheck не требуют обратного DNS имени контейнера."""
    def server_bind(self):
        socketserver.TCPServer.server_bind(self)
        self.server_name = 'itmakers-contact'
        self.server_port = self.server_address[1]


def load_json(path):
    return json.loads(Path(path).read_text(encoding='utf-8'))


def validate(payload, types, email_pattern):
    """Ограничивает поля и не принимает адрес получателя, From или заголовки от клиента."""
    if not isinstance(payload, dict) or payload.get('website'):
        raise ContactError(400, 'validation')
    result = {}
    for key, maximum in [('name', 80), ('contact', 254), ('type', 80), ('idea', 2000)]:
        value = payload.get(key)
        if not isinstance(value, str) or not value.strip() or len(value) > maximum:
            raise ContactError(400, 'validation')
        if any(ord(char) < 32 and (key != 'idea' or char not in '\n\r\t') for char in value):
            raise ContactError(400, 'validation')
        result[key] = value.strip()
    if not re.fullmatch(email_pattern, result['contact']):
        raise ContactError(400, 'validation')
    if result['type'] not in types or payload.get('locale') not in ('ru', 'be', 'en'):
        raise ContactError(400, 'validation')
    request_id = payload.get('requestId', '')
    if not isinstance(request_id, str) or not ID.fullmatch(request_id):
        raise ContactError(400, 'validation')
    source = payload.get('source', '')
    if not isinstance(source, str) or not re.fullmatch(r'/(?:ru/|be/|en/)?(?:services/[a-z-]+/|contact/)?', source):
        raise ContactError(400, 'validation')
    result.update(requestId=request_id, locale=payload['locale'], source=source)
    return result


def send_mail(payload, contacts, settings):
    """TLS и авторизация выполняются сервером; получатель фиксирован в конфигурации сайта."""
    if not settings.get('username') or not settings.get('password'):
        raise ContactError(503, 'unavailable')
    username = settings['username']
    if not re.fullmatch(contacts['emailPattern'], username):
        raise ContactError(503, 'unavailable')
    names = {item['id']: item['source'] for item in contacts['types']}
    message = EmailMessage()
    message['From'] = 'itmakers <' + username + '>'
    message['To'] = contacts['email']
    message['Subject'] = 'Заявка с itmakers.by · ' + names[payload['type']]
    message['Date'] = formatdate(localtime=False)
    message['Message-ID'] = make_msgid(domain=username.split('@')[1])
    message['Reply-To'] = payload['contact']
    message.set_content(
        'Новая заявка с itmakers.by\n\n'
        + 'Имя: ' + payload['name'] + '\nEmail: ' + payload['contact']
        + '\nФормат: ' + names[payload['type']] + '\nЯзык: ' + payload['locale']
        + '\nСтраница: https://itmakers.by' + payload['source']
        + '\nНомер обращения: ' + payload['requestId']
        + '\n\nЗадача:\n' + payload['idea'] + '\n'
    )
    context = ssl.create_default_context()
    host, port = settings.get('host', 'smtp.gmail.com'), int(settings.get('port', 465))
    try:
        if port == 465:
            smtp = smtplib.SMTP_SSL(host, port, timeout=15, context=context)
        else:
            smtp = smtplib.SMTP(host, port, timeout=15)
        with smtp:
            if port != 465:
                smtp.ehlo()
                smtp.starttls(context=context)
                smtp.ehlo()
            smtp.login(username, settings['password'])
            if smtp.send_message(message, from_addr=username, to_addrs=[contacts['email']]):
                raise ContactError(502, 'unavailable')
    except ContactError:
        raise
    except (OSError, smtplib.SMTPException, ValueError):
        # Ответ Gmail может содержать сведения об аккаунте; в HTTP и журналы он не попадает.
        raise ContactError(502, 'unavailable') from None


class ContactService:
    """Синхронизирует повторные запросы и ограничивает нагрузку на почтовый аккаунт."""
    def __init__(self, contacts, mail_config, mailer=send_mail):
        self.contacts, self.mail_config, self.mailer = contacts, mail_config, mailer
        self.types = {item['id'] for item in contacts['types']}
        self.lock = threading.Lock()
        self.receipts = {}
        self.attempts = defaultdict(deque)
        self.global_attempts = deque()

    def prune(self, now):
        self.receipts = {key: value for key, value in self.receipts.items() if now - value['time'] < RECEIPT_TTL}
        for key in list(self.attempts):
            while self.attempts[key] and now - self.attempts[key][0] > 600:
                self.attempts[key].popleft()
            if not self.attempts[key]:
                del self.attempts[key]
        while self.global_attempts and now - self.global_attempts[0] > 3600:
            self.global_attempts.popleft()

    def has_receipt(self, request_id):
        with self.lock:
            self.prune(time.monotonic())
            return self.receipts.get(request_id, {}).get('done', False)

    def submit(self, raw, client):
        payload = validate(raw, self.types, self.contacts['emailPattern'])
        digest = hashlib.sha256(json.dumps(payload, sort_keys=True).encode()).hexdigest()
        request_id = payload['requestId']
        now = time.monotonic()
        with self.lock:
            self.prune(now)
            previous = self.receipts.get(request_id)
            if previous:
                if previous['digest'] != digest:
                    raise ContactError(409, 'validation')
                if not previous['done']:
                    raise ContactError(409, 'pending')
                return {'ok': True, 'requestId': request_id}
            if len(self.attempts) >= 4096 or len(self.attempts[client]) >= 3 or len(self.global_attempts) >= 60:
                raise ContactError(429, 'rate_limit')
            self.attempts[client].append(now)
            self.global_attempts.append(now)
            self.receipts[request_id] = {'time': now, 'digest': digest, 'done': False}
        try:
            try:
                settings = load_json(self.mail_config)
            except (OSError, ValueError):
                raise ContactError(503, 'unavailable') from None
            self.mailer(payload, self.contacts, settings)
        except Exception:
            with self.lock:
                self.receipts.pop(request_id, None)
            raise
        with self.lock:
            self.receipts[request_id]['done'] = True
        return {'ok': True, 'requestId': request_id}


def handler_for(service, origins=None):
    allowed = ORIGINS if origins is None else origins

    class Handler(BaseHTTPRequestHandler):
        """Endpoint не принимает cookies и не предоставляет доступ к содержимому заявок."""
        def setup(self):
            super().setup()
            self.connection.settimeout(15)

        def log_message(self, *_):
            pass

        def reply(self, status, value):
            body = json.dumps(value).encode()
            self.send_response(status)
            self.send_header('Content-Type', 'application/json; charset=utf-8')
            self.send_header('Cache-Control', 'no-store')
            self.send_header('X-Content-Type-Options', 'nosniff')
            self.send_header('Content-Length', str(len(body)))
            origin = self.headers.get('Origin')
            if origin in allowed:
                self.send_header('Access-Control-Allow-Origin', origin)
                self.send_header('Vary', 'Origin')
            self.end_headers()
            self.wfile.write(body)

        def do_GET(self):
            route = urlsplit(self.path).path
            if route == '/healthz':
                self.reply(200, {'ok': True})
                return
            request_id = route.removeprefix('/api/contact/receipt/')
            if route.startswith('/api/contact/receipt/') and ID.fullmatch(request_id) and service.has_receipt(request_id):
                self.reply(200, {'ok': True, 'requestId': request_id})
            else:
                self.reply(404, {'ok': False})

        def do_OPTIONS(self):
            if self.headers.get('Origin') not in allowed:
                self.reply(403, {'ok': False})
                return
            self.send_response(204)
            self.send_header('Access-Control-Allow-Origin', self.headers['Origin'])
            self.send_header('Vary', 'Origin')
            self.send_header('Access-Control-Allow-Methods', 'POST, GET, OPTIONS')
            self.send_header('Access-Control-Allow-Headers', 'Content-Type')
            self.end_headers()

        def do_POST(self):
            try:
                if urlsplit(self.path).path != '/api/contact':
                    raise ContactError(404, 'not_found')
                if self.headers.get('Origin') not in allowed:
                    raise ContactError(403, 'forbidden')
                if self.headers.get('Content-Type', '').split(';')[0] != 'application/json':
                    raise ContactError(415, 'validation')
                try:
                    size = int(self.headers.get('Content-Length', '0'))
                except ValueError:
                    raise ContactError(400, 'validation') from None
                if not 0 < size <= MAX_BODY:
                    raise ContactError(413, 'validation')
                try:
                    payload = json.loads(self.rfile.read(size))
                except (ValueError, UnicodeError):
                    raise ContactError(400, 'validation') from None
                # Caddy перезаписывает этот заголовок; напрямую API не публикуется.
                client = self.headers.get('X-Real-IP', self.client_address[0])
                self.reply(200, service.submit(payload, client))
            except ContactError as error:
                self.reply(error.status, {'ok': False, 'error': error.code})
            except Exception:
                self.reply(503, {'ok': False, 'error': 'unavailable'})
    return Handler


if __name__ == '__main__':
    contacts = load_json(os.environ.get('CONTACT_SITE_CONFIG', '/app/contact.json'))
    service = ContactService(contacts, os.environ.get('CONTACT_MAIL_CONFIG', '/run/mail/config.json'))
    ContactHTTPServer(('0.0.0.0', 8081), handler_for(service)).serve_forever()
