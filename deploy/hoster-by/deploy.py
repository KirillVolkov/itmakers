#!/usr/bin/env python3
"""Применить подготовленный статический пакет на существующем сервере Prayer.

Вход: --bundle с dist, manifest.json и конфигурациями. Использует /opt/itmakers,
/opt/prayer/Caddyfile и сеть prayer-cloud_web. Проверяет файлы, сохраняет backup,
атомарно переключает release и проверяет itmakers/Prayer. DNS не меняется.
Режим HTTPS сохраняется из deployment.json. См. docs/DEPLOYMENT.md и OPERATIONS.md.
"""
import argparse
from datetime import datetime, timezone
import fcntl
import hashlib
import json
import os
from pathlib import Path
import re
import shutil
import subprocess
import time

parser = argparse.ArgumentParser()
parser.add_argument('--bundle', required=True, type=Path)
args = parser.parse_args()
bundle = args.bundle.resolve()
root = Path('/opt/itmakers')
prayer = Path('/opt/prayer')
proxy = 'prayer-cloud-proxy-1'
ingress = prayer / 'Caddyfile'
compose = ['docker', 'compose', '--project-directory', str(root)]
previous_report = {}
https_active = False


def command(argv, *, check=True, payload=None):
    """Выполняет процесс с аргументами без shell; stderr включается в диагностическую ошибку."""
    result = subprocess.run(argv, capture_output=True, input=payload)
    if check and result.returncode:
        raise RuntimeError('Command failed: ' + ' '.join(argv[:4]) + '\n' + result.stderr.decode(errors='replace')[-2000:])
    return result


def text(argv):
    """Возвращает текст успешной команды, убирая завершающий перевод строки."""
    return command(argv).stdout.decode().strip()


def request(path, host='itmakers.by', expected_status=200):
    """Проверяет локальный входящий прокси с исходным доменом и проверкой TLS, когда HTTPS включён."""
    if host == 'prayer.by' or https_active:
        url = 'https://' + host + path
        extra = ['--resolve', host + ':443:127.0.0.1']
    else:
        url = 'http://127.0.0.1' + path
        extra = ['--header', 'Host: ' + host]
    result = command(['curl', '--silent', '--show-error', '--max-time', '10', *extra,
                      '--write-out', '\n%{http_code}', url])
    body, status = result.stdout.rsplit(b'\n', 1)
    if int(status) != expected_status:
        raise RuntimeError(f'{host}{path}: HTTP {status.decode()}')
    return body


def prayer_health():
    """Проверяет соседний сервис перед изменениями и после применения конфигурации."""
    if request('/healthz', 'prayer.by').strip() != b'ok':
        raise RuntimeError('Prayer health check failed')
    request('/', 'prayer.by')


def wait_prayer():
    """Ожидает восстановления входящего прокси с ограниченным числом повторов."""
    for attempt in range(20):
        try:
            prayer_health()
            return
        except (RuntimeError, ValueError):
            if attempt == 19:
                raise
            time.sleep(1)


def snapshot():
    """Фиксирует ID, время запуска и healthcheck контейнеров Prayer для сравнения после обновления."""
    ids = text(['docker', 'ps', '-q', '--filter', 'label=com.docker.compose.project=prayer-cloud']).split()
    data = json.loads(command(['docker', 'inspect', *ids]).stdout)
    return {d['Name'].lstrip('/'): {'id': d['Id'], 'started': d['State']['StartedAt'],
            'health': d['State'].get('Health', {}).get('Status', 'running')} for d in data}


def switch_release(target):
    """Атомарно заменяет относительную ссылку site/current через os.replace."""
    temporary = root / 'site/.next-release'
    temporary.unlink(missing_ok=True)
    temporary.symlink_to(target)
    os.replace(temporary, root / 'site/current')


# Этап 1: эксклюзивная блокировка и проверка манифеста до изменения конфигурации.
root.mkdir(mode=0o755, parents=True, exist_ok=True)
lock = open(root / '.deployment.lock', 'w')
fcntl.flock(lock, fcntl.LOCK_EX | fcntl.LOCK_NB)
previous_report = json.loads((root / 'deployment.json').read_text()) if (root / 'deployment.json').exists() else {}
https_active = previous_report.get('mode') == 'https'
manifest = json.loads((bundle / 'manifest.json').read_text())
files = manifest['files']
actual = {p.relative_to(bundle / 'dist').as_posix() for p in (bundle / 'dist').rglob('*') if p.is_file()}
assert actual == set(files), 'Static bundle file list mismatch'
for name, digest in files.items():
    path = bundle / 'dist' / name
    assert not path.is_symlink() and hashlib.sha256(path.read_bytes()).hexdigest() == digest, name
for name, digest in manifest.get('runtime_files', {}).items():
    assert Path(name).name == name, 'Invalid runtime file path'
    path = bundle / name
    assert path.is_file() and not path.is_symlink() and hashlib.sha256(path.read_bytes()).hexdigest() == digest, name
has_contact = (bundle / 'contact-api.py').is_file()
prayer_health()
before = snapshot()
assert proxy in before and 'prayer-cloud_web' in json.loads(text(['docker', 'inspect', proxy]))[0]['NetworkSettings']['Networks']
stamp = datetime.now(timezone.utc).strftime('%Y%m%dT%H%M%SZ')
release_id = manifest['source_commit'][:12] + '-' + stamp
backup = root / 'backups' / stamp
backup.mkdir(mode=0o700, parents=True)
# Этап 2: резервная копия, базовое состояние и кандидат только управляемого маршрута.
original_ingress = ingress.read_text()
shutil.copy2(ingress, backup / 'Prayer.Caddyfile')
(backup / 'baseline.json').write_text(json.dumps(before, indent=2) + '\n')
old_current = os.readlink(root / 'site/current') if (root / 'site/current').is_symlink() else None
assert old_current is not None or not (root / 'site/current').exists(), 'Unknown current directory layout'
old_files = {}
for name in ['Caddyfile', 'compose.yml', 'contact-api.py', 'configure-mail.py']:
    path = root / name
    old_files[name] = path.read_bytes() if path.exists() else None
    if path.exists():
        shutil.copy2(path, backup / ('itmakers.' + name))
had_contact = b'  contact:' in (old_files.get('compose.yml') or b'')

block = (bundle / ('ingress-https.caddy' if https_active else 'ingress-http.caddy')).read_text().strip()
pattern = r'(?ms)^# BEGIN itmakers managed block\n.*?^# END itmakers managed block\n?'
if re.search(pattern, original_ingress):
    assert len(re.findall(pattern, original_ingress)) == 1
    candidate = re.sub(pattern, lambda _: block + '\n', original_ingress)
else:
    assert 'itmakers.by' not in original_ingress, 'Existing unmanaged itmakers domain configuration'
    candidate = original_ingress.rstrip() + '\n\n' + block + '\n'
candidate_path = backup / 'Prayer.Caddyfile.candidate'
candidate_path.write_text(candidate)
ingress_changed = False
web_started = False

# Этап 3: новая версия, собственный контейнер, валидация входящего прокси и проверки.
try:
    release = root / 'site/releases' / release_id
    shutil.copytree(bundle / 'dist', release)
    for directory, _, filenames in os.walk(root / 'site'):
        Path(directory).chmod(0o755)
        for filename in filenames:
            (Path(directory) / filename).chmod(0o644)
    switch_release('releases/' + release_id)
    runtime_names = ['Caddyfile', 'compose.yml', 'ingress-http.caddy', 'ingress-https.caddy']
    if has_contact:
        runtime_names += ['contact-api.py', 'configure-mail.py']
        # Секреты не входят в пакет, не заменяются релизом и не копируются в публичный dist.
        mail_directory = root / 'mail'
        mail_directory.mkdir(mode=0o750, exist_ok=True)
        os.chown(mail_directory, 0, 10001)
        mail_directory.chmod(0o750)
    for name in runtime_names:
        shutil.copyfile(bundle / name, root / name)
        (root / name).chmod(0o644)
    command(compose + ['config', '--quiet'])
    web_started = True
    services = ['contact', 'web'] if has_contact else ['web']
    command(compose + ['up', '--pull', 'never', '--no-build', '--force-recreate', '-d', '--wait', '--wait-timeout', '45', *services])
    assert text(['docker', 'exec', proxy, 'wget', '-q', '-O', '-', 'http://itmakers-web:8080/healthz']) == 'ok'
    print('itmakers container healthy; checking ingress candidate', flush=True)
    container_candidate = '/tmp/itmakers-Caddyfile-' + stamp
    command(['docker', 'exec', '-i', proxy, 'tee', container_candidate], payload=candidate.encode())
    command(['docker', 'exec', proxy, 'caddy', 'validate', '--config', container_candidate, '--adapter', 'caddyfile'])
    assert ingress.read_text() == original_ingress, 'Prayer ingress changed during deployment; refusing overwrite'
    if candidate != original_ingress:
        ingress.write_text(candidate)
        ingress_changed = True
        command(['docker', 'restart', '--time', '10', proxy])
    wait_prayer()
    for route, filename in [('/', 'index.html'), ('/projects/lumi/', 'projects/lumi/index.html'),
                            ('/projects/market/', 'projects/market/index.html'), ('/projects/finance/', 'projects/finance/index.html'),
                            ('/style.css', 'style.css'), ('/app.js', 'app.js'), ('/byday.js', 'byday.js'),
                            ('/assets/itmakers-mark.svg', 'assets/itmakers-mark.svg')]:
        assert hashlib.sha256(request(route)).hexdigest() == files[filename], route
    if has_contact:
        assert json.loads(request('/api/contact/receipt/00000000-0000-0000-0000-000000000000', expected_status=404)) == {'ok': False}
        for route in ['/ru/contact/', '/be/contact/', '/en/contact/', '/ru/thank-you/', '/be/thank-you/', '/en/thank-you/']:
            assert hashlib.sha256(request(route)).hexdigest() == files[route.lstrip('/') + 'index.html'], route
    if https_active:
        redirect = text(['curl', '--silent', '--show-error', '--max-time', '10', '--resolve',
                         'www.itmakers.by:443:127.0.0.1', '--output', '/dev/null',
                         '--write-out', '%{http_code} %{redirect_url}', 'https://www.itmakers.by/'])
        assert redirect == '308 https://itmakers.by/'
    else:
        assert hashlib.sha256(request('/', 'www.itmakers.by')).hexdigest() == files['index.html']
    after = snapshot()
    for name, state in before.items():
        assert name in after and after[name]['id'] == state['id'], 'Prayer container replaced: ' + name
        if name != proxy:
            assert after[name]['started'] == state['started'], 'Prayer service restarted: ' + name
            assert after[name]['health'] == state['health'], 'Prayer service health changed: ' + name
    report = {**previous_report, 'domain': 'itmakers.by', 'server_ipv4': '178.172.173.9', 'source_commit': manifest['source_commit'],
              'release': release_id, 'files': len(files), 'root': str(root), 'backup': str(backup),
              'status': 'active' if https_active else 'deployed-awaiting-dns', 'mode': 'https' if https_active else 'http-staging', 'dns_changed': False,
              'prayer_health': 'ok', 'prayer_services_preserved': True, 'itmakers_health': 'ok'}
    (root / 'deployment.json').write_text(json.dumps(report, indent=2) + '\n')
    print(json.dumps(report), flush=True)
# Любая ошибка запускает откат ссылки, настроек и изменённого входящего маршрута.
except BaseException:
    if ingress_changed:
        ingress.write_text(original_ingress)
        command(['docker', 'restart', '--time', '10', proxy])
        wait_prayer()
    if old_current:
        if has_contact and not had_contact and web_started:
            command(compose + ['stop', 'contact'], check=False)
        switch_release(old_current)
        for name, data in old_files.items():
            if data is not None:
                (root / name).write_bytes(data)
            elif name in ['contact-api.py', 'configure-mail.py']:
                (root / name).unlink(missing_ok=True)
        services = ['contact', 'web'] if had_contact else ['web']
        command(compose + ['up', '--pull', 'never', '--no-build', '--force-recreate', '-d', '--wait', '--wait-timeout', '45', *services])
    elif web_started:
        command(compose + ['stop', 'web'], check=False)
    raise
