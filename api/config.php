<?php
/**
 * Единые настройки сайта Forge Meridian AI.
 * Секреты (токен Telegram-бота) в репозиторий не кладем: они читаются из переменных окружения
 * FORGE_TELEGRAM_TOKEN и FORGE_TELEGRAM_CHAT_ID или из api/config.local.php (в .gitignore).
 */

$local = is_file(__DIR__ . '/config.local.php') ? (require __DIR__ . '/config.local.php') : [];
$local = is_array($local) ? $local : [];

return array_merge([
    /* ========== САЙТ ========== */
    'site_name' => 'Forge Meridian AI',
    'site_url' => 'https://forge-meridian.com',
    'theme_color' => '#064e47',

    // Cache-bust для CSS/JS (?v=…). Инкрементировать при любом изменении styles/*.css или js/*.js
    'asset_v' => 27,

    'default_lang' => 'en',
    'lang_cookie' => 'forge-lang',
    'lang_cookie_days' => 365,
    'cookie_consent_name' => 'forge-cookie-consent',
    'cookie_consent_days' => 365,
    'team' => ['davron', 'dmitriy', 'danil', 'pavel', 'aidar', 'evgeny-amindzhanov', 'evgeny', 'alexander-ponomarev'],
    'team_groups' => ['executive' => ['davron', 'dmitriy', 'danil', 'pavel'], 'engineering' => ['aidar', 'evgeny-amindzhanov', 'evgeny', 'alexander-ponomarev']],

    'languages' => [
        'en' => ['label' => 'English', 'short' => 'EN', 'dir' => 'ltr', 'html' => 'en'],
        'ru' => ['label' => 'Русский', 'short' => 'RU', 'dir' => 'ltr', 'html' => 'ru'],
        'uz' => ['label' => 'Oʻzbekcha', 'short' => 'UZ', 'dir' => 'ltr', 'html' => 'uz'],
    ],

    /* ========== КОНТАКТЫ ========== */
    'phone_display' => '',
    'phone_tel' => '',
    'email' => 'hello@forge-meridian.com',
    'careers_email' => 'careers@forge-meridian.com',
    'privacy_email' => 'privacy@forge-meridian.com',
    'legal_email' => 'legal@forge-meridian.com',
    'security_email' => 'security@forge-meridian.com',
    'leads_email' => 'hello@forge-meridian.com',
    'leads_retention_months' => 24,
    // Сколько дней хранить уведомления, которые так и не удалось отправить (outbox/failed).
    'outbox_failed_days' => 90,
    // Секрет подписи формы: задать FORGE_FORM_SECRET (32+ случайных символа). Без него создается случайный файл api/storage/form_secret.
    'form_secret' => (string)(getenv('FORGE_FORM_SECRET') ?: ''),
    // IP обратных прокси, которым можно доверять X-Forwarded-For. Пусто - используется REMOTE_ADDR.
    'trusted_proxies' => [],
    // Дополнительные домены, с которых принимается форма (кроме site_url и www).
    'extra_hosts' => [],
    'legal_name' => 'FORGE MERIDIAN AI LLC, Uzbekistan',
    'legal_name_full' => '“FORGE MERIDIAN AI” MChJ (FORGE MERIDIAN AI LLC, Uzbekistan)',
    'legal_stir' => '313 532 439',
    'legal_reg' => '3435582',
    'legal_reg_date' => '04.12.2026',
    'legal_issuer' => 'TOSHKENT SHAHRI, MIROBOD TUMANI DXM',

    'city' => 'Tashkent',
    'address_short' => 'Afrosiyob street, 12/1, 119',
    'address_full' => 'Tashkent, Mirobod district, Afrosiyob street, 12/1, 119',
    'address_street' => 'Afrosiyob street, 12/1, 119',
    'address_region' => 'Mirobod district',
    'postal_code' => '',

    /* ========== КАРТА ========== */
    'map_lat' => 41.30018552297682,
    'map_lng' => 69.27120790674648,
    'map_zoom' => 16,

    /* ========== СОЦСЕТИ ========== */
    'social_telegram' => '',
    'social_linkedin' => '',
    'social_x' => '',
    'social_youtube' => '',
    'social_instagram' => '',
    'social_facebook' => '',

    /* ========== ПРАВОВЫЕ СТРАНИЦЫ ========== */
    'legal_docs' => ['privacy', 'personal-data', 'terms', 'cookies'],

    /* ========== ЗАЯВКИ В TELEGRAM ========== */
    'telegram_token' => (string)(getenv('FORGE_TELEGRAM_TOKEN') ?: ''),
    'telegram_chat_id' => (string)(getenv('FORGE_TELEGRAM_CHAT_ID') ?: ''),
    'send_telegram' => (bool)(getenv('FORGE_TELEGRAM_TOKEN') ?: false),
], $local);
