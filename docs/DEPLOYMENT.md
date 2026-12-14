# Развёртывание itmakers

## Что и куда размещается

Production — [https://itmakers.by](https://itmakers.by). Сервер `178.172.173.9` уже обслуживает Prayer. itmakers работает отдельным Compose-проектом с сервисами web и contact и использует существующий входящий прокси. Настройка почты описана в [CONTACTS.md](CONTACTS.md).

| Объект                             | Значение                                                        |
| ---------------------------------- | --------------------------------------------------------------- |
| Каталог приложения                 | `/opt/itmakers`                                                 |
| Compose-проект / контейнер         | `itmakers` / `itmakers-web-1`                                   |
| Внутренний адрес                   | `http://itmakers-web:8080`                                      |
| Общая сеть                         | `prayer-cloud_web`                                              |
| Входящий прокси                    | `prayer-cloud-proxy-1`                                          |
| Его конфигурация                   | `/opt/prayer/Caddyfile`                                         |
| Домены                             | `itmakers.by`, `www.itmakers.by` с перенаправлением на основной |
| Текущий релиз и результат проверки | `/opt/itmakers/deployment.json`                                 |

`deploy.py` рассчитан на **эту инфраструктуру**. Он не устанавливает Prayer, Docker, DNS или SSH-доступ на пустой VPS. Для обычного статического хостинга достаточно содержимого `dist/`; дополнительные условия описаны ниже.

## Что находится в комплекте

Исходник комплекта — [deploy/hoster-by](../deploy/hoster-by/README.md), он сохраняется в Git вместе с сайтом.

| Файл                     | Назначение                                                                         |
| ------------------------ | ---------------------------------------------------------------------------------- |
| `package.py`             | Локальная упаковка чистого Git checkout с манифестом и SHA-256                     |
| `deploy.py`              | Серверное применение пакета, резервная копия, проверки и автоматический откат      |
| `compose.yml`            | Внутренний Caddy без публичных портов, ограничения ресурсов и healthcheck          |
| `Caddyfile`              | Статические файлы, `/healthz`, локальный GeoIP, политика кэширования               |
| `ingress-http.caddy`     | Первый HTTP-маршрут до подключения HTTPS                                           |
| `ingress-https.caddy`    | Постоянный HTTPS-маршрут и перенаправление www                                     |
| `activate-https.py`      | Проверка DNS, включение HTTPS, проверка сертификатов и возврат настроек при ошибке |
| `itmakers-https.service` | Необязательный одноразовый запуск ожидания DNS через systemd                       |

Старый workspace-каталог `../hosting/hoster-by` содержит совместимые ссылки на эти файлы и локальный снимок отчёта. Изменять конфигурацию следует в отслеживаемом `deploy/hoster-by`.

## Требования

На рабочем компьютере нужны Node.js 22+, Git, Python 3.9+ и SSH/SCP. npm-зависимости для сборки не устанавливаются. На сервере нужны Python 3, Docker с Compose v2 и поддержкой `up --wait`, `curl`, `dig`, `tar`, `sha256sum`, существующие контейнер/сеть Prayer и доступ к `/opt/itmakers` и входящей конфигурации.

Образы `caddy:2.11.8-alpine` и `python:3.13-alpine` должны уже находиться на сервере: развёртывание использует `--pull never --no-build`. При первоначальной подготовке администратор загружает его отдельно. При первом добавлении API предварительно загрузите `python:3.13-alpine`. SMTP-конфигурация хранится отдельно от релизов; без неё endpoint не подтверждает отправку.

## Обновление существующего сервера

### 1. Собрать и зафиксировать версию — рабочий компьютер

Все команды выполняются из корня клонированного репозитория `itmakers` (в исходном workspace каталог называется `bypass-studio`).

```sh
npm run check
npm test
npm run build
git diff --check
git add .
git commit -m "Describe the site change"
python3 deploy/hoster-by/package.py --output /tmp/itmakers-release.tar.gz
```

Если изменения уже закоммичены, повторный коммит не нужен. Выходной файл упаковщика должен быть новым и находиться вне репозитория. При повторном запуске выберите другое имя и используйте его в дальнейших командах.

Упаковщик требует чистый checkout. Он берёт отслеживаемые Git файлы `dist/`, добавляет серверные конфигурации и создаёт `manifest.json`:

```json
{
  "source_commit": "полный SHA коммита",
  "files": {
    "index.html": "SHA-256 файла",
    "assets/example.jpg": "SHA-256 файла"
  }
}
```

В выводе CLI есть `archive`, `sha256`, `source_commit`, `files`. Сохраните SHA-256 архива: его нужно проверить после передачи. Пакет исключает исходники, `.openai`, документацию, локальные отчёты и SSH-ключи. Фотографии и лицензии внутри публичного `dist/assets/` включаются.

### 2. Передать архив — рабочий компьютер

Рабочий маршрут: **Mac → Raspberry Pi `kirylvolkau@192.168.0.106` → облако `root@178.172.173.9`**. Прямое подключение из текущей VPN-сети может зависать до получения SSH-приветствия. Для публикации используйте `ProxyCommand` через Pi; VPN может оставаться включённым.

На Mac уже существует управляющий сокет `/Users/kir.volkov/.ssh/raspberry-control`. Сначала проверьте его:

```sh
ITMAKERS_PI=kirylvolkau@192.168.0.106
ITMAKERS_PI_SOCKET="$HOME/.ssh/raspberry-control"
ssh -S "$ITMAKERS_PI_SOCKET" -O check "$ITMAKERS_PI"
```

Если сокет отсутствует, владелец входит на Pi интерактивно и создаёт сеанс:

```sh
ssh -o ControlMaster=auto -o ControlPersist=600 \
  -o ControlPath="$ITMAKERS_PI_SOCKET" \
  -o StrictHostKeyChecking=yes "$ITMAKERS_PI"
```

После входа оставьте этот терминал открытым. При первом подключении с нового компьютера отпечатки Pi и облачного сервера получают у администратора и добавляют в проверенный `known_hosts`; проверку имени хоста не отключают.

В текущем workspace ключ хоста облака закреплён в `/Users/kir.volkov/Documents/Prayer/.state/cloud-ssh/known_hosts`. На другом компьютере укажите свой проверенный файл. Сокет Pi использует уже аутентифицированное соединение; ключ для облака остаётся на Mac.

```sh
ITMAKERS_HOST=root@178.172.173.9
ITMAKERS_KNOWN_HOSTS=/Users/kir.volkov/Documents/Prayer/.state/cloud-ssh/known_hosts
ITMAKERS_PROXY="ssh -S '$ITMAKERS_PI_SOCKET' -o BatchMode=yes -o StrictHostKeyChecking=yes -W %h:%p '$ITMAKERS_PI'"

scp -o ProxyCommand="$ITMAKERS_PROXY" \
  -o BatchMode=yes -o StrictHostKeyChecking=yes \
  -o UserKnownHostsFile="$ITMAKERS_KNOWN_HOSTS" \
  /tmp/itmakers-release.tar.gz "$ITMAKERS_HOST:/tmp/itmakers-release.tar.gz"

ssh -o ProxyCommand="$ITMAKERS_PROXY" \
  -o BatchMode=yes -o StrictHostKeyChecking=yes \
  -o UserKnownHostsFile="$ITMAKERS_KNOWN_HOSTS" "$ITMAKERS_HOST"
```

Если доступ к Pi работает только в открытом владельцем сеансе, обычный `ssh` без `-S` может завершаться `Permission denied`. Сначала проверьте управляющий сокет, затем `ProxyCommand`. Уже открытый владельцем master-сеанс не закрывайте при завершении публикации.

Следующие команды выполняются **в открытой SSH-сессии на сервере**.

### 3. Проверить и распаковать — сервер

Подставьте `sha256` из вывода упаковщика. `set -e` останавливает эту последовательность при ошибке проверки.

```sh
set -eu
ITMAKERS_ARCHIVE_SHA256='подставьте sha256 архива из package.py'
printf '%s  %s\n' "$ITMAKERS_ARCHIVE_SHA256" /tmp/itmakers-release.tar.gz | sha256sum --check

ITMAKERS_STAMP=$(date -u +%Y%m%dT%H%M%SZ)
ITMAKERS_BUNDLE="/opt/itmakers/incoming/$ITMAKERS_STAMP"
install -d -m 755 "$ITMAKERS_BUNDLE"
tar -xzf /tmp/itmakers-release.tar.gz -C "$ITMAKERS_BUNDLE"
python3 -m json.tool "$ITMAKERS_BUNDLE/manifest.json"
```

Проверяемый архив должен быть создан вашим `package.py`. Не распаковывайте произвольные чужие архивы под этим именем. Путь `incoming` сохраняется для аудита и последующего отката.

### 4. Применить пакет — сервер

```sh
python3 "$ITMAKERS_BUNDLE/deploy.py" --bundle "$ITMAKERS_BUNDLE"
```

Что делает сценарий:

1. Берёт `/opt/itmakers/.deployment.lock`, исключая параллельный deploy/активацию HTTPS.
2. Сверяет полный список публичных файлов и каждый SHA-256 с манифестом; проверяет Prayer до изменений.
3. Сохраняет входящую конфигурацию, настройки itmakers и исходное состояние контейнеров в `backups/<UTC-время>/`.
4. Создаёт `site/releases/<sha12>-<UTC-время>/` и атомарно заменяет относительную ссылку `site/current`.
5. Проверяет Compose и пересоздаёт только собственный сервис `web`; ждёт healthcheck.
6. Валидирует кандидат конфигурации входящего Caddy. Общий прокси перезапускается только при изменении управляемого маршрута. При обычном обновлении контента маршрут тот же.
7. Проверяет страницы и ресурсы, перенаправление www, доступность Prayer и сохранность его контейнеров.
8. Записывает `deployment.json`. При ошибке восстанавливает прежние ссылку, конфигурацию и изменённый входящий маршрут.

Режим `https` берётся из существующего отчёта и сохраняется. Сценарий не меняет DNS и не запрашивает новые сертификаты при каждом обновлении.

### 5. Проверить результат — сервер и браузер

```sh
cat /opt/itmakers/deployment.json
docker compose --project-directory /opt/itmakers ps
curl --fail --resolve itmakers.by:443:127.0.0.1 https://itmakers.by/healthz
curl --fail --resolve prayer.by:443:127.0.0.1 https://prayer.by/healthz
```

Ожидаются нужный `source_commit`, `status: active`, `mode: https`, `itmakers_health: ok`, `prayer_health: ok`. Затем откройте сайт с рабочего компьютера и проверьте изменённый экран. Серверный `--resolve` сохраняет проверку сертификата и имени, но отдельно не подтверждает публичный DNS.

Если проверка после успешного релиза выявила проблему, используйте [откат предыдущим пакетом](OPERATIONS.md#откат-на-предыдущую-версию). Старые релизы и входящие пакеты автоматически не удаляются.

## Первое размещение и подключение HTTPS

Эта процедура нужна для нового домена/сервера или восстановления инфраструктуры, а не для каждого обновления.

1. Подготовьте существующий Prayer: каталог `/opt/prayer`, прокси, сеть `prayer-cloud_web`, рабочий healthcheck `https://prayer.by/healthz` и образ Caddy. Скрипты рассчитаны на указанные имена.
2. Примените пакет через `deploy.py`. При отсутствии предыдущего отчёта используется `ingress-http.caddy`, статус станет `deployed-awaiting-dns`. Порт 8080 контейнера остаётся внутренним; 80/443 обслуживает общий прокси.
3. В авторитетной DNS-зоне задайте A для `itmakers.by` и `www` на `178.172.173.9`. Удалите прежние AAAA, если на сервере нет соответствующего IPv6. Проверьте CAA, если он задан. Для текущего домена используется расширенная зона hoster.by на `u1.hoster.by` / `u2.hoster.by`.
4. Установите скрипт активации из проверенного распакованного пакета:

```sh
install -m 755 "$ITMAKERS_BUNDLE/activate-https.py" /opt/itmakers/activate-https.py
python3 /opt/itmakers/activate-https.py --check-dns
python3 /opt/itmakers/activate-https.py --wait-dns 600
```

`--check-dns` только читает DNS и заканчивает работу до записи файлов. Код 0 означает готовность, 2 — ожидание или ошибку DNS. Активация требует, чтобы оба DNS-сервера отдавали для обоих доменов только правильную A и не отдавали AAAA. После этого она сохраняет backup, валидирует HTTPS-маршрут, при необходимости перезапускает прокси и ждёт доверенные сертификаты. Проверка TLS не отключается. При ошибке маршрут возвращается к прежнему.

Чтобы ожидание DNS пережило закрытие SSH-сессии, можно один раз установить systemd-unit:

```sh
install -m 644 "$ITMAKERS_BUNDLE/itmakers-https.service" /etc/systemd/system/itmakers-https.service
systemctl daemon-reload
systemctl start itmakers-https.service
journalctl -u itmakers-https.service -f
```

Unit ожидает до 10800 секунд; он не включается на каждую загрузку и не нужен для обычных релизов. На текущем сервере HTTPS уже активен.

## Другой статический хостинг

Загрузите содержимое `dist/` в корень сайта и сохраните вложенные каталоги `/projects`, `/be`, `/en`, `/assets`. Хостинг должен раздавать `index.html` внутри каталогов. SPA-перенаправление всех неизвестных URL на главную не требуется.

Файл `/_country` в статической сборке возвращает `{"country":null}`; без серверного GeoIP язык выбирается по браузеру. Не перенаправляйте этот путь на HTML. При публикации на другом домене обновите canonical/hreflang в `scripts/seo.mjs`. Если хостинг запрещает iframe на том же origin, просмотр портфолио нужно отдельно адаптировать.

## Дополнительное размещение в Sites

`.openai/hosting.json` связывает репозиторий с проектом `appgprj_6b1921dd82748191bdbbd1c2dcdd1bb7` и указывает `static.directory: dist`. Сохраните этот ID при обновлении существующего проекта.

Публикация выполняется штатным workflow Sites: получить текущую роль/аудиторию и временный Git credential, открыть исходники через source helper, выполнить оставшиеся проверки/сборку, сохранить commit и архив, затем передать их в native save/deploy. Credentials передаются через stdin, не аргументы или файлы. Существующая аудитория дополнительного размещения остаётся частной. Результат с `status: succeeded` подтверждает публикацию; незавершённый deployment продолжают по его ID.

Эта публикация **не обновляет VPS автоматически**. Для `itmakers.by` применяется отдельный серверный пакет с тем же SHA. Основной домен использует локальный GeoIP Caddy; статическая копия Sites — запасной выбор по браузеру.

## SEO после публикации

Проверьте `/robots.txt`, `/sitemap.xml`, `/ru/`, `/be/`, `/en/` и страницы услуг. Неизвестный адрес должен отвечать 404, а `index.html` — 308 с сохранением query. Для подтверждения поисковиков используйте отслеживаемый `data/search-verification.json` и новую сборку, чтобы коды сохранялись при каждом релизе. Пошаговое добавление в Google Search Console и Яндекс Вебмастер — [SEO.MD](../SEO.MD).

## Почтовый API и секрет SMTP

Комплект содержит contact-api.py и configure-mail.py, а манифест — контрольные суммы runtime_files. Deploy проверяет их, сохраняет предыдущие Python-файлы и пересоздаёт только собственные web/contact. Каталог /opt/itmakers/mail не включается в архив и не перезаписывается релизом. После первоначальной публикации выполните интерактивную настройку Gmail по [CONTACTS.md](CONTACTS.md). Статическая копия использует API основного домена; при отдельном переносе на другой хост нужен свой API или согласованное подключение к существующему.
