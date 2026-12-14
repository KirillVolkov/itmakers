#!/usr/bin/env python3
"""Проверяет реальный HTTP endpoint с подменённой доставкой: внешние письма не отправляются."""
import importlib.util
import json
from pathlib import Path
import smtplib
import ssl
import tempfile
import threading
import unittest
from unittest.mock import patch, MagicMock
import urllib.error
import urllib.request
import uuid

ROOT = Path(__file__).resolve().parents[1]
spec = importlib.util.spec_from_file_location('contact_api', ROOT / 'deploy/hoster-by/contact-api.py')
api = importlib.util.module_from_spec(spec)
spec.loader.exec_module(api)
CONTACTS = json.loads((ROOT / 'data/contact.json').read_text())
ORIGIN = 'http://127.0.0.1:4173'


class ContactHTTPTests(unittest.TestCase):
    def setUp(self):
        self.temporary = tempfile.TemporaryDirectory()
        self.settings = Path(self.temporary.name) / 'mail.json'
        self.settings.write_text('{}')
        self.delivered = []
        self.mailer = lambda payload, contacts, settings: self.delivered.append((payload, contacts['email']))
        self.service = api.ContactService(CONTACTS, self.settings, lambda *args: self.mailer(*args))
        self.server = api.ContactHTTPServer(('127.0.0.1', 0), api.handler_for(self.service, {ORIGIN}))
        self.thread = threading.Thread(target=self.server.serve_forever, daemon=True)
        self.thread.start()
        self.base = 'http://127.0.0.1:' + str(self.server.server_address[1])

    def tearDown(self):
        self.server.shutdown()
        self.server.server_close()
        self.thread.join()
        self.temporary.cleanup()

    def payload(self, **updates):
        return dict({'requestId': str(uuid.uuid4()), 'locale': 'be', 'name': 'Проверка формы', 'contact': 'test@example.com', 'type': 'web-development', 'idea': 'Проверочная заявка, доставка подменена тестом.', 'source': '/be/services/web-development/', 'website': ''}, **updates)

    def request(self, payload=None, origin=ORIGIN, path='/api/contact', body=None):
        content = json.dumps(payload).encode() if payload is not None else body
        request = urllib.request.Request(self.base + path, data=content, headers={'Origin': origin, 'Content-Type': 'application/json'})
        try:
            response = urllib.request.urlopen(request, timeout=5)
        except urllib.error.HTTPError as error:
            response = error
        with response:
            return response.status, json.loads(response.read()), response.headers

    def test_delivery_fixed_recipient_and_private_receipt(self):
        payload = self.payload(to='someone-else@example.com')
        status, result, headers = self.request(payload)
        self.assertEqual(status, 200)
        self.assertEqual(result, {'ok': True, 'requestId': payload['requestId']})
        self.assertEqual(self.delivered[0][1], 'itmakers.by@gmail.com')
        self.assertNotIn('to', self.delivered[0][0])
        self.assertEqual(headers['Cache-Control'], 'no-store')
        self.assertEqual(headers['Access-Control-Allow-Origin'], ORIGIN)
        status, result, _ = self.request(path='/api/contact/receipt/' + payload['requestId'])
        self.assertEqual((status, result), (200, {'ok': True, 'requestId': payload['requestId']}))

    def test_network_retry_does_not_send_twice(self):
        payload = self.payload()
        self.assertEqual(self.request(payload)[0], 200)
        self.assertEqual(self.request(payload)[0], 200)
        self.assertEqual(len(self.delivered), 1)
        self.assertEqual(self.request({**payload, 'idea': 'Другое содержание'})[0], 409)

    def test_smtp_failure_is_not_reported_as_success(self):
        def fail(*_):
            raise api.ContactError(502, 'unavailable')
        self.mailer = fail
        payload = self.payload()
        self.assertEqual(self.request(payload)[:2], (502, {'ok': False, 'error': 'unavailable'}))
        self.assertEqual(self.request(path='/api/contact/receipt/' + payload['requestId'])[0], 404)

    def test_missing_secret_has_no_success(self):
        self.settings.unlink()
        self.assertEqual(self.request(self.payload())[:2], (503, {'ok': False, 'error': 'unavailable'}))
        self.assertEqual(self.delivered, [])

    def test_reply_email_is_required_and_format_checked(self):
        missing = self.payload()
        missing.pop('contact')
        self.assertEqual(self.request(missing)[0], 400)
        invalid = ['', '   ', '@itmakersby', '+375259984974', 'plain-text', 'user@', 'user@example', 'user name@example.com', '.user@example.com', 'user.@example.com', 'user..name@example.com', 'user@example..com', 'user@-example.com', 'user@example-.com', 'user@example.c', 'user@example.com\r\nBcc: other@example.com', 'a' * 65 + '@example.com', 'user@' + 'a' * 64 + '.com', 'a' * 64 + '@' + ('b' * 63 + '.') * 3 + 'cc']
        for value in invalid:
            with self.subTest(value=value):
                self.assertEqual(self.request(self.payload(contact=value))[0], 400)
        self.assertEqual(self.delivered, [])
        for value in ['user@example.com', 'First.Last+project@sub.example.by', "o'hara@example.com", 'user@xn--d1acufc.xn--p1ai', 'USER@XN--D1ACUFC.XN--P1AI']:
            with self.subTest(value=value):
                result = api.validate(self.payload(contact=value), self.service.types, CONTACTS['emailPattern'])
                self.assertEqual(result['contact'], value)
        self.assertEqual(self.request(self.payload(contact='  reply@example.com  '))[0], 200)
        self.assertEqual(self.delivered[0][0]['contact'], 'reply@example.com')

    def test_validation_honeypot_and_header_injection(self):
        for update in [{'name': '   '}, {'idea': ''}, {'contact': 'a@example.com\r\nBcc: other@example.com'}, {'website': 'spam'}, {'type': 'unknown'}, {'source': 'https://other.example/'}]:
            self.assertEqual(self.request(self.payload(**update))[0], 400)
        self.assertEqual(self.delivered, [])

    def test_disallowed_origin_and_oversized_body(self):
        self.assertEqual(self.request(self.payload(), origin='https://other.example')[0], 403)
        self.assertEqual(self.request(body=b'x' * (api.MAX_BODY + 1))[0], 413)
        self.assertEqual(self.request(body=b'not JSON')[0], 400)
        self.assertEqual(self.delivered, [])

    def test_per_client_rate_limit(self):
        for _ in range(3):
            self.assertEqual(self.request(self.payload())[0], 200)
        self.assertEqual(self.request(self.payload())[:2], (429, {'ok': False, 'error': 'rate_limit'}))
        self.assertEqual(len(self.delivered), 3)

    def test_unknown_or_expired_receipt_is_not_success(self):
        self.assertEqual(self.request(path='/api/contact/receipt/' + str(uuid.uuid4()))[0], 404)
        payload = self.payload()
        self.request(payload)
        self.service.receipts[payload['requestId']]['time'] -= api.RECEIPT_TTL + 1
        self.assertEqual(self.request(path='/api/contact/receipt/' + payload['requestId'])[0], 404)

    def test_concurrent_retry_waits_for_first_delivery(self):
        entered, release = threading.Event(), threading.Event()
        def slow(*args):
            entered.set()
            release.wait(5)
            self.delivered.append(args)
        self.mailer = slow
        payload = self.payload()
        result = []
        thread = threading.Thread(target=lambda: result.append(self.request(payload)[0]))
        thread.start()
        try:
            self.assertTrue(entered.wait(3))
            self.assertEqual(self.request(payload)[:2], (409, {'ok': False, 'error': 'pending'}))
        finally:
            release.set()
            thread.join()
        self.assertEqual(result, [200])
        self.assertEqual(len(self.delivered), 1)


class SMTPTests(unittest.TestCase):
    def test_gmail_tls_recipient_and_reply_to(self):
        payload = api.validate({'requestId': str(uuid.uuid4()), 'locale': 'ru', 'name': 'Проверка', 'contact': 'reply@example.com', 'type': 'ai', 'idea': 'Текст обращения', 'source': '/ru/'}, {item['id'] for item in CONTACTS['types']}, CONTACTS['emailPattern'])
        connection = MagicMock()
        connection.__enter__.return_value = connection
        connection.send_message.return_value = {}
        with patch.object(api.smtplib, 'SMTP_SSL', return_value=connection) as smtp:
            api.send_mail(payload, CONTACTS, {'username': CONTACTS['email'], 'password': 'test-fixture'})
        self.assertEqual(smtp.call_args.kwargs['context'].verify_mode, ssl.CERT_REQUIRED)
        message = connection.send_message.call_args.args[0]
        self.assertEqual(message['To'], CONTACTS['email'])
        self.assertEqual(message['Reply-To'], 'reply@example.com')
        self.assertIn('Текст обращения', message.get_content())
        self.assertEqual(connection.send_message.call_args.kwargs['to_addrs'], [CONTACTS['email']])

    def test_auth_failure_returns_public_error_only(self):
        connection = MagicMock()
        connection.__enter__.return_value = connection
        connection.login.side_effect = smtplib.SMTPAuthenticationError(535, b'private server response')
        payload = {'type': 'ai', 'locale': 'ru', 'name': 'Test', 'contact': 'reply@example.com', 'idea': 'test', 'requestId': str(uuid.uuid4()), 'source': '/ru/'}
        with patch.object(api.smtplib, 'SMTP_SSL', return_value=connection):
            with self.assertRaises(api.ContactError) as error:
                api.send_mail(payload, CONTACTS, {'username': CONTACTS['email'], 'password': 'test-fixture'})
        self.assertEqual((error.exception.status, error.exception.code), (502, 'unavailable'))
        connection.send_message.assert_not_called()


if __name__ == '__main__':
    unittest.main(verbosity=2)
