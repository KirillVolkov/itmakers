#!/usr/bin/env python3
"""Extract Belarus CIDRs from a downloaded DB-IP Country Lite CSV archive.

No visitor addresses are submitted to DB-IP. Refresh the monthly snapshot with:
python3 scripts/update-country-ranges.py --csv /path/to/dbip-country-lite.csv.gz \
  --release YYYY-MM --caddyfile deploy/hoster-by/Caddyfile
"""
import argparse
import csv
import gzip
import hashlib
import ipaddress
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
BEGIN = '    # BEGIN itmakers country detection'
END = '    # END itmakers country detection'


def render(networks):
    """Собрать один управляемый блок Caddy; маркеры нужны для последующего обновления."""
    lines = [BEGIN, '    handle /_country {',
             '        header Content-Type application/json',
             '        header Cache-Control "no-store"', '        @belarus {']
    lines += ['            client_ip ' + network for network in networks]
    lines += ['        }', '        respond @belarus `{ "country": "BY" }` 200',
              '        respond `{ "country": null }` 200', '    }', END]
    return '\n'.join(lines)


def main():
    """Свернуть BY-диапазоны в CIDR и записать метаданные базы и конфигурацию сервера."""
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--csv', type=Path, required=True)
    parser.add_argument('--release', required=True)
    parser.add_argument('--caddyfile', type=Path, required=True)
    args = parser.parse_args()
    networks = {4: [], 6: []}
    with gzip.open(args.csv, 'rt') as source:
        for first, last, country in csv.reader(source):
            if country != 'BY':
                continue
            start, end = ipaddress.ip_address(first), ipaddress.ip_address(last)
            networks[start.version].extend(ipaddress.summarize_address_range(start, end))
    cidrs = [str(network) for version in (4, 6)
             for network in ipaddress.collapse_addresses(networks[version])]
    assert len(cidrs) > 100, 'Incomplete Belarus country data'
    payload = {'provider': 'DB-IP Country Lite', 'release': args.release,
               'source': 'https://download.db-ip.com/free/dbip-country-lite-' + args.release + '.csv.gz',
               'source_sha256': hashlib.sha256(args.csv.read_bytes()).hexdigest(),
               'license': 'CC-BY-4.0', 'attribution': 'IP Geolocation by DB-IP',
               'attribution_url': 'https://db-ip.com', 'networks': cidrs}
    data = ROOT / 'data/belarus-networks.json'
    data.parent.mkdir(parents=True, exist_ok=True)
    data.write_text(json.dumps(payload, indent=2) + '\n')
    caddy = args.caddyfile.read_text()
    block = render(cidrs)
    if BEGIN in caddy:
        start, end = caddy.index(BEGIN), caddy.index(END) + len(END)
        caddy = caddy[:start] + block + caddy[end:]
    else:
        caddy = caddy.replace('    file_server', block + '\n    file_server')
    args.caddyfile.write_text(caddy)
    print(json.dumps({'release': args.release, 'belarus_networks': len(cidrs)}))


if __name__ == '__main__':
    main()
