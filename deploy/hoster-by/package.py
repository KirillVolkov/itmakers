#!/usr/bin/env python3
"""Собрать проверяемый пакет публичного сайта для существующего сервера Prayer.

Запускается локально из чистого Git checkout после сборки и коммита.
Не подключается к серверу и не меняет DNS. Пример:
    python3 deploy/hoster-by/package.py --output /tmp/itmakers-release.tar.gz

В архив входят только отслеживаемые Git файлы dist и перечисленные конфигурации.
Исходники, документация, .openai, ключи SSH и локальный deployment.json исключены.
"""

import argparse
import hashlib
import json
from pathlib import Path
import shutil
import subprocess
import tarfile
import tempfile

ROOT = Path(__file__).resolve().parents[2]
CONFIG = Path(__file__).resolve().parent
DEPLOY_FILES = (
    'compose.yml',
    'Caddyfile',
    'ingress-http.caddy',
    'ingress-https.caddy',
    'deploy.py',
    'activate-https.py',
    'itmakers-https.service',
    'contact-api.py',
    'configure-mail.py',
)


def git(*args):
    """Выполнить Git в корне проекта, не полагаясь на текущий каталог shell."""
    return subprocess.check_output(['git', *args], cwd=ROOT, text=True).strip()


def package(output):
    """Зафиксировать SHA, скопировать публичные файлы и вернуть сведения об архиве."""
    output = output.expanduser().resolve()
    if output.is_relative_to(ROOT):
        raise ValueError('Укажите выходной архив вне репозитория, например /tmp/itmakers-release.tar.gz')
    if output.exists():
        raise ValueError('Выходной файл уже существует; выберите новое имя архива')
    if git('status', '--porcelain', '--untracked-files=normal'):
        raise ValueError('Сначала соберите сайт и сохраните все изменения в Git-коммите')
    commit = git('rev-parse', 'HEAD')
    # git ls-files исключает локальные игнорируемые файлы из публичного пакета.
    tracked = git('ls-files', '-z', '--', 'dist').split('\0')
    tracked = [name for name in tracked if name]
    if 'dist/index.html' not in tracked:
        raise ValueError('Нет отслеживаемого dist/index.html; выполните npm run build и сохраните сборку')
    output.parent.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory(prefix='itmakers-package-') as temporary:
        stage = Path(temporary)
        files = {}
        for name in tracked:
            source = ROOT / name
            if source.is_symlink() or not source.is_file():
                raise ValueError('Ожидался обычный публичный файл: ' + name)
            relative = source.relative_to(ROOT / 'dist')
            destination = stage / 'dist' / relative
            destination.parent.mkdir(parents=True, exist_ok=True)
            shutil.copyfile(source, destination)
            files[relative.as_posix()] = hashlib.sha256(destination.read_bytes()).hexdigest()
        runtime_files = {}
        for name in DEPLOY_FILES:
            shutil.copyfile(CONFIG / name, stage / name)
            runtime_files[name] = hashlib.sha256((stage / name).read_bytes()).hexdigest()
        (stage / 'manifest.json').write_text(
            json.dumps({'source_commit': commit, 'files': files, 'runtime_files': runtime_files}, indent=2) + '\n',
            encoding='utf-8',
        )
        # Повторная проверка не допускает архив из двух разных состояний checkout.
        if git('rev-parse', 'HEAD') != commit or git('status', '--porcelain', '--untracked-files=normal'):
            raise ValueError('Исходники изменились во время упаковки; повторите из чистого checkout')
        with tarfile.open(output, 'w:gz') as archive:
            for entry in sorted(stage.iterdir()):
                archive.add(entry, arcname=entry.name)
    return {
        'archive': str(output),
        'sha256': hashlib.sha256(output.read_bytes()).hexdigest(),
        'source_commit': commit,
        'files': len(files),
    }


def main():
    """CLI печатает JSON с SHA архива, который нужно сверить после передачи."""
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--output', required=True, type=Path, help='Новый .tar.gz вне репозитория')
    args = parser.parse_args()
    try:
        result = package(args.output)
    except (ValueError, OSError, subprocess.CalledProcessError) as error:
        parser.exit(1, str(error) + '\n')
    print(json.dumps(result, ensure_ascii=False, indent=2))


if __name__ == '__main__':
    main()
