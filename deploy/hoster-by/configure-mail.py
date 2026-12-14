#!/usr/bin/env python3
"""Интерактивная настройка Gmail на облачном сервере; пароль не передаётся в аргументах.

Запуск от root: python3 /opt/itmakers/configure-mail.py
Сначала проверяет TLS и авторизацию, затем атомарно сохраняет секрет вне сайта.
API перечитывает конфигурацию при каждой заявке, перезапуск не требуется.
"""
import getpass
import json
import os
from pathlib import Path
import smtplib
import ssl
import sys


def main():
    username = input('Gmail для отправки [itmakers.by@gmail.com]: ').strip() or 'itmakers.by@gmail.com'
    if '\n' in username or '\r' in username or '@' not in username:
        raise ValueError('Некорректный адрес')
    password = getpass.getpass('Пароль приложения Gmail (ввод скрыт): ').replace(' ', '')
    if not password:
        raise ValueError('Пустой пароль')
    with smtplib.SMTP_SSL('smtp.gmail.com', 465, context=ssl.create_default_context(), timeout=20) as smtp:
        smtp.login(username, password)
    directory = Path('/opt/itmakers/mail')
    directory.mkdir(mode=0o750, parents=True, exist_ok=True)
    os.chown(directory, 0, 10001)
    directory.chmod(0o750)
    temporary = directory / '.config.next'
    fd = os.open(temporary, os.O_WRONLY | os.O_CREAT | os.O_TRUNC, 0o600)
    try:
        with os.fdopen(fd, 'w') as stream:
            json.dump({'host': 'smtp.gmail.com', 'port': 465, 'username': username, 'password': password}, stream)
        os.chown(temporary, 0, 10001)
        temporary.chmod(0o640)
        os.replace(temporary, directory / 'config.json')
    finally:
        temporary.unlink(missing_ok=True)
    print('SMTP настроен. Теперь отправьте проверочную заявку через сайт и проверьте входящие.')


if __name__ == '__main__':
    try:
        main()
    except (OSError, ValueError, smtplib.SMTPException, EOFError, KeyboardInterrupt):
        print('Настройка не завершена. Проверьте двухэтапную аутентификацию, пароль приложения и доступ к smtp.gmail.com:465. Секрет не изменён.', file=sys.stderr)
        sys.exit(1)
