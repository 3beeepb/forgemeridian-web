# Forge Meridian AI Web

Сайт компании **Forge Meridian AI** (forge-meridian.com). PHP 8 без сборки, тексты в `locales/*.json`, карточки людей в `data/people/*.json`.

## Запуск локально

```
php -S 127.0.0.1:8080 router.php
```

`router.php` повторяет правила `.htaccess` для встроенного сервера. На Apache работает `.htaccess`.

## Структура

- `index.php` - главная
- `solutions.php`, `technology.php`, `approach.php`, `security.php`, `careers.php` - разделы
- `power-generation.php`, `renewables.php`, `industrial.php` - отрасли (шаблон `partials/industry.php`)
- `experience.php` - каталог кейсов, `experience-case.php` - страница кейса (`/experience/{id}`)
- `company.php` - о компании, команда, реквизиты; `person.php` - профиль специалиста (`/ceo`, `/cto` и т. д.)
- `privacy.php`, `personal-data.php`, `terms.php`, `cookies.php` - юридические документы (`partials/legal.php`)
- `partials/blocks.php` - общие блоки страниц, `styles/forge.css` - стили этих блоков поверх `styles/main.css`

## Тексты и языки

Языки: EN, RU и UZ (латиница) (`api/config.php` -> `languages`). Язык выбирается параметром `?lang=` и запоминается в cookie `forge-lang`. Страницы рендерятся на сервере.

Кейсы: `experience.items` в локалях, порядок - `experience.order`, на главной - `home.featured`.

## Настройки

`api/config.php` - реквизиты, почта, команда. Секреты (токен Telegram) задаются переменными окружения `FORGE_TELEGRAM_TOKEN`, `FORGE_TELEGRAM_CHAT_ID` или в `api/config.local.php` (в git не попадает).

После правок `js/` или `styles/` увеличьте `asset_v` в конфиге.

## 3D-блок платформы на главной

- Сцена: `js/platform3d.js`, тексты - раздел `p3d` в `locales/*.json`. Схема условная, без привязки к реальной станции.
- Библиотека Three.js r128 (MIT) лежит локально: `assets/vendor/three.min.js`, `OrbitControls.js`, лицензия `three-LICENSE.txt`. Внешние CDN не нужны.
- Скрипты загружаются только когда блок появляется на экране. `three.min.js` весит около 600 КБ, после gzip около 150 КБ, поэтому на сервере включить сжатие (Apache mod_deflate или `gzip on` в nginx для js).
- Живая сцена работает на экранах от 900 px с мышью и WebGL. На телефонах, планшетах, при «уменьшении движения» и без WebGL показывается кадр `assets/images/platform-3d-{ru,en,uz}.webp`, шаги переключают текст.
- После правок сцены кадры обновляются скриптом `tools/p3d_static.py` (описание внутри), затем увеличить `asset_v`.

## Требования к серверу

- PHP 8.1+ с расширениями json, openssl (random_bytes), mbstring (без mbstring сайт работает на запасных функциях, но расширение лучше включить), curl (для Telegram; без него используется HTTP-поток).
- Apache с mod_rewrite или nginx с правилами, аналогичными `.htaccess`. Запросы на www перенаправляются на основной домен; переход на HTTPS включается в `.htaccess` после установки сертификата.
- Настроенная отправка почты из PHP (`mail()` через sendmail или SMTP-релей сервера).
- Папка `api/storage` доступна PHP на запись и закрыта от веба (`.htaccess` внутри, правило `^api/` в корневом `.htaccess`). Для nginx закрыть `/api/` кроме `/api/lead.php` отдельно.
- Cron для обслуживания заявок (см. ниже).

## Переменные окружения

- `FORGE_FORM_SECRET` - секрет подписи формы, 32+ случайных символа. Если не задан, при первом запросе создается случайный файл `api/storage/form_secret` (права 600).
- `FORGE_TELEGRAM_TOKEN`, `FORGE_TELEGRAM_CHAT_ID` - уведомления в Telegram, по желанию.

Значения можно задать и в `api/config.local.php` (в git не попадает).

## Заявки с сайта

`api/lead.php` принимает форму и:
1. сохраняет заявку в `api/storage/leads/leads-ГГГГ-ММ.jsonl`;
2. отправляет уведомление на `leads_email` через `mail()`;
3. отправляет уведомление в Telegram, если он настроен.

Заявка принята, если сработал хотя бы один канал. Недоставленное уведомление ставится в очередь `api/storage/outbox`, cron повторяет отправку; после 48 неудачных попыток файл переносится в `outbox/failed` и пишется в журнал сервера.

IP-адрес в заявке не сохраняется. Для ограничения частоты (5 заявок за 15 минут с одного адреса) хранится хеш IP в `api/storage/rate_*.json`, файлы старше суток удаляются. IP берется из REMOTE_ADDR; X-Forwarded-For учитывается только от адресов из `trusted_proxies`.

Ссылки в сообщении допустимы. Подозрительные обращения (три и более ссылок, спам-слова) сохраняются с пометкой и без автоответа. Заявка с чужого домена отклоняется с ошибкой и записью в журнал; www и основной домен принимаются. Заполненное поле-ловушка для ботов отбрасывает заявку молча. Устаревшая форма возвращает понятную ошибку.

## Cron

```
0,30 * * * * php /path/to/site/api/cron.php
```

Повтор недоставленных уведомлений, удаление заявок старше `leads_retention_months` (24 месяца), файлов rate limit старше суток и неотправленных уведомлений в `outbox/failed` старше `outbox_failed_days` (90 дней). Параллельный запуск блокируется через `api/storage/cron.lock`. Через веб скрипт недоступен.

## Сроки хранения персональных данных

| Где | Срок | Чем обеспечено |
| --- | --- | --- |
| Заявки `api/storage/leads` | 24 месяца | cron |
| Очередь `api/storage/outbox` | до отправки | cron |
| `api/storage/outbox/failed` | 90 дней | cron |
| Хеши IP `api/storage/rate_*.json` | 1 сутки | cron |
| Почтовый ящик hello@ | 24 месяца | настроить на почтовом сервере |
| Telegram-чат уведомлений | 24 месяца | чистить вручную или ботом |
| Резервные копии сервера | не дольше 24 месяцев | настроить у хостинга |

Последние три строки настраиваются при развертывании и должны совпадать с политикой конфиденциальности.

## Команда

Состав и порядок: `api/config.php` -> `team` и `team_groups`. Профили: `data/people/{id}.json` (EN, RU). Адреса профилей: `/gd`, `/ceo`, `/coo`, `/cto`, `/haide`, `/hpo`, `/ptel`.

## Почтовые адреса

hello@, careers@, security@, privacy@, legal@, director@, ceo@, coo@, cto@, infrastructure@, engineering@, industrial@ на forge-meridian.com. Часть можно сделать алиасами.

## Фотографии

Фото на страницах кейсов и отраслей иллюстративные и подписаны как изображения, а не объекты проектов. Права на них подтвердить до публикации.
