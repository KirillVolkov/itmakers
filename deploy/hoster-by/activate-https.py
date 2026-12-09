#!/usr/bin/env python3
"""Activate itmakers HTTPS after DNS resolves to this server; keep a rollback."""
import argparse
from datetime import datetime, timezone
import fcntl
import hashlib
import ipaddress
import json
from pathlib import Path
import re
import shutil
import subprocess
import time

parser = argparse.ArgumentParser()
parser.add_argument('--wait-dns', type=int, default=0)
parser.add_argument('--check-dns', action='store_true')
args = parser.parse_args()
root = Path('/opt/itmakers')
ingress = Path('/opt/prayer/Caddyfile')
proxy = 'prayer-cloud-proxy-1'
domains = ['itmakers.by', 'www.itmakers.by']
dns_servers = ['u1.hoster.by', 'u2.hoster.by']


def command(argv, payload=None):
    """Выполняет процесс с аргументами без shell; stderr включается в диагностическую ошибку."""
    result = subprocess.run(argv, input=payload, capture_output=True, timeout=30)
    if result.returncode:
        raise RuntimeError('Command failed: ' + ' '.join(argv[:4]) + '\n' + result.stderr.decode(errors='replace')[-1800:])
    return result.stdout


def dns_state():
    """Читает A и AAAA непосредственно с обоих DNS-серверов зоны; ошибки запросов не считаются готовностью."""
    values = {}
    for server in dns_servers:
        for domain in domains:
            records = {'query_ok': True}
            for kind in ['A', 'AAAA']:
                try:
                    result = subprocess.run(['dig', '-4', '@' + server, '+time=2', '+tries=1',
                                             '+noall', '+answer', '+comments', domain, kind],
                                            capture_output=True, text=True, timeout=5)
                except subprocess.TimeoutExpired:
                    records[kind] = []
                    records['query_ok'] = False
                    continue
                addresses = set()
                query_ok = result.returncode == 0 and bool(re.search(r'status:\s*NOERROR', result.stdout))
                records['query_ok'] = records['query_ok'] and query_ok
                if query_ok:
                    for line in result.stdout.splitlines():
                        fields = line.split()
                        if len(fields) != 5 or fields[2:4] != ['IN', kind]:
                            continue
                        try:
                            address = ipaddress.ip_address(fields[4])
                            if address.version == (4 if kind == 'A' else 6):
                                addresses.add(str(address))
                        except ValueError:
                            pass
                records[kind] = sorted(addresses)
            values[domain + '@' + server] = records
    return values


def request(domain, path='/', *, port=443, redirect=False):
    """Проверяет локальный входящий прокси с исходным доменом и проверкой TLS, когда HTTPS включён."""
    scheme = 'https' if port == 443 else 'http'
    argv = ['curl', '--silent', '--show-error', '--max-time', '10', '--resolve',
            f'{domain}:{port}:127.0.0.1']
    if redirect:
        argv += ['--output', '/dev/null', '--write-out', '%{http_code} %{redirect_url}']
    else:
        argv += ['--fail']
    return command(argv + [f'{scheme}://{domain}{path}'])


def prayer_health():
    """Проверяет соседний сервис перед изменениями и после применения конфигурации."""
    assert request('prayer.by', '/healthz').strip() == b'ok', 'Prayer health check failed'


def wait_prayer():
    """Ожидает восстановления входящего прокси с ограниченным числом повторов."""
    for attempt in range(20):
        try:
            prayer_health()
            return
        except (RuntimeError, AssertionError):
            if attempt == 19:
                raise
            time.sleep(1)


# Сначала готовность DNS. --check-dns заканчивает работу до блокировки и записи файлов.
deadline = time.monotonic() + args.wait_dns
previous = None
while True:
    state = dns_state()
    ready = all(d['query_ok'] and d['A'] == ['178.172.173.9'] and not d['AAAA'] for d in state.values())
    if args.check_dns:
        print(json.dumps({'status': 'dns-ready' if ready else 'waiting-dns', 'records': state}), flush=True)
        raise SystemExit(0 if ready else 2)
    if ready:
        print('DNS points to the itmakers server; activating HTTPS', flush=True)
        break
    if state != previous:
        print(json.dumps({'status': 'waiting-dns', 'records': state}), flush=True)
        previous = state
    if time.monotonic() >= deadline:
        print(json.dumps({'status': 'dns-not-ready', 'records': state}), flush=True)
        raise SystemExit(2)
    time.sleep(15)

# Та же блокировка, что у deploy.py: активация HTTPS и обновление сайта не пересекаются.
lock = open(root / '.deployment.lock', 'w')
fcntl.flock(lock, fcntl.LOCK_EX)
prayer_health()
original = ingress.read_text()
pattern = r'(?ms)^# BEGIN itmakers managed block\n.*?^# END itmakers managed block\n?'
assert len(re.findall(pattern, original)) == 1, 'Expected one managed itmakers route'
block = (root / 'ingress-https.caddy').read_text().strip()
candidate = re.sub(pattern, lambda _: block + '\n', original)
stamp = datetime.now(timezone.utc).strftime('%Y%m%dT%H%M%SZ')
backup = root / 'backups' / ('https-' + stamp)
backup.mkdir(mode=0o700, parents=True)
shutil.copy2(ingress, backup / 'Prayer.Caddyfile')
(backup / 'Prayer.Caddyfile.candidate').write_text(candidate)
changed = False
try:
    temporary = '/tmp/itmakers-https-' + stamp
    command(['docker', 'exec', '-i', proxy, 'tee', temporary], candidate.encode())
    command(['docker', 'exec', proxy, 'caddy', 'validate', '--config', temporary, '--adapter', 'caddyfile'])
    assert ingress.read_text() == original, 'Ingress changed during preparation'
    if candidate != original:
        ingress.write_text(candidate)
        changed = True
        command(['docker', 'restart', '--time', '10', proxy])
    wait_prayer()
    expected = hashlib.sha256((root / 'site/current/index.html').read_bytes()).digest()
    deadline = time.monotonic() + 180
    print('Ingress validated; waiting for trusted TLS certificates', flush=True)
    while True:
        try:
            assert hashlib.sha256(request('itmakers.by')).digest() == expected
            assert request('www.itmakers.by', redirect=True).decode() == '308 https://itmakers.by/'
            assert request('itmakers.by', port=80, redirect=True).decode() == '308 https://itmakers.by/'
            break
        except (RuntimeError, AssertionError):
            if time.monotonic() >= deadline:
                raise
            time.sleep(3)
    prayer_health()
    report_path = root / 'deployment.json'
    report = json.loads(report_path.read_text())
    report.update({'status': 'active', 'mode': 'https', 'https_enabled': True,
                   'https_verified_at': datetime.now(timezone.utc).isoformat(),
                   'dns_nameservers': dns_servers, 'dns_verified': True,
                   'https_backup': str(backup), 'www_redirect': 'https://itmakers.by/',
                   'prayer_health': 'ok'})
    report_path.write_text(json.dumps(report, indent=2) + '\n')
    print(json.dumps(report), flush=True)
# При ошибке сертификата или маршрута возвращается сохранённая конфигурация прокси.
except BaseException:
    if changed:
        ingress.write_text(original)
        command(['docker', 'restart', '--time', '10', proxy])
        wait_prayer()
    raise
