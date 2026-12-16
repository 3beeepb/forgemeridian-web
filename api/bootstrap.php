<?php
/**
 * Загрузка настроек, локали и карточек людей.
 */
declare(strict_types=1);

require_once __DIR__ . '/antispam.php';

// Запасные функции, если на сервере нет расширения mbstring (основной вариант - включить mbstring).
if (!function_exists('mb_strlen')) {
    function mb_strlen(string $s, ?string $enc = null): int { return (int)preg_match_all('/./us', $s); }
}
if (!function_exists('mb_substr')) {
    function mb_substr(string $s, int $start, ?int $length = null, ?string $enc = null): string
    {
        preg_match_all('/./us', $s, $m);
        return implode('', array_slice($m[0], $start, $length));
    }
}
if (!function_exists('mb_strtolower')) {
    function mb_strtolower(string $s, ?string $enc = null): string { return strtolower($s); }
}
if (!function_exists('mb_strtoupper')) {
    function mb_strtoupper(string $s, ?string $enc = null): string { return strtoupper($s); }
}
if (!function_exists('mb_strpos')) {
    function mb_strpos(string $h, string $n, int $o = 0, ?string $enc = null): int|false
    {
        $p = strpos($h, $n);
        return $p === false ? false : (int)preg_match_all('/./us', substr($h, 0, $p));
    }
}


function fm_root(): string
{
    return dirname(__DIR__);
}

function fm_config(): array
{
    static $config = null;
    if ($config !== null) {
        return $config;
    }

    $path = __DIR__ . '/config.php';
    if (!is_file($path)) {
        throw new RuntimeException('Site config not found');
    }

    $loaded = require $path;
    $config = is_array($loaded) ? $loaded : [];
    return $config;
}

function fm_cfg(string $key, mixed $default = null): mixed
{
    $config = fm_config();
    return $config[$key] ?? $default;
}

function fm_e(?string $value): string
{
    return htmlspecialchars((string)$value, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
}

function fm_languages(): array
{
    $languages = fm_cfg('languages', []);
    return is_array($languages) ? $languages : [];
}

function fm_lang_codes(): array
{
    return array_keys(fm_languages());
}

function fm_boot_lang(): string
{
    if (isset($GLOBALS['fm_lang']) && is_string($GLOBALS['fm_lang'])) {
        return $GLOBALS['fm_lang'];
    }

    $supported = fm_lang_codes();
    $default = (string)fm_cfg('default_lang', 'en');
    if (!in_array($default, $supported, true)) {
        $default = $supported[0] ?? 'en';
    }

    $chosen = $default;
    $query = isset($_GET['lang']) ? (string)$_GET['lang'] : '';
    $cookieName = (string)fm_cfg('lang_cookie', 'forge-lang');
    $cookieDays = (int)fm_cfg('lang_cookie_days', 365);
    $cookieRaw = isset($_COOKIE[$cookieName]) ? (string)$_COOKIE[$cookieName] : '';
    $cookie = str_starts_with($cookieRaw, '2.') ? substr($cookieRaw, 2) : '';

    if (in_array($query, $supported, true)) {
        $chosen = $query;
        $stored = '2.' . $chosen;
        if ($cookieRaw !== $stored && !headers_sent()) {
            setcookie($cookieName, $stored, [
                'expires' => time() + $cookieDays * 24 * 3600,
                'path' => '/',
                'secure' => !empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off',
                'httponly' => false,
                'samesite' => 'Lax',
            ]);
            $_COOKIE[$cookieName] = $stored;
        }
    } elseif (in_array($cookie, $supported, true)) {
        $chosen = $cookie;
    }

    $GLOBALS['fm_lang'] = $chosen;
    return $chosen;
}

function fm_redirect_without_lang_query(): void
{
    if (!isset($_GET['lang']) || headers_sent()) {
        return;
    }
    $query = $_GET;
    unset($query['lang']);
    $path = parse_url((string)($_SERVER['REQUEST_URI'] ?? '/'), PHP_URL_PATH) ?: '/';
    $target = $path . ($query === [] ? '' : '?' . http_build_query($query));
    header('Location: ' . $target, true, 302);
    exit;
}

function fm_lang(): string
{
    return fm_boot_lang();
}

function fm_locale(?string $lang = null): array
{
    static $cache = [];
    $lang = $lang ?? fm_lang();
    if (isset($cache[$lang])) {
        return $cache[$lang];
    }

    $path = fm_root() . '/locales/' . $lang . '.json';
    if (!is_file($path)) {
        $cache[$lang] = [];
        return $cache[$lang];
    }

    $data = json_decode((string)file_get_contents($path), true);
    $cache[$lang] = is_array($data) ? $data : [];
    return $cache[$lang];
}

function fm_dir(?string $lang = null): string
{
    $locale = fm_locale($lang);
    $dir = (string)($locale['dir'] ?? 'ltr');
    return $dir === 'rtl' ? 'rtl' : 'ltr';
}

function fm_html_lang(?string $lang = null): string
{
    $lang = $lang ?? fm_lang();
    $meta = fm_languages()[$lang] ?? [];
    $html = (string)($meta['html'] ?? $lang);
    return $html !== '' ? $html : $lang;
}

function fm_path(string $key, mixed $default = null, ?string $lang = null): mixed
{
    $value = fm_locale($lang);
    foreach (explode('.', $key) as $part) {
        if (!is_array($value)) {
            return $default;
        }
        if (array_key_exists($part, $value)) {
            $value = $value[$part];
            continue;
        }
        if (ctype_digit($part) && array_key_exists((int)$part, $value)) {
            $value = $value[(int)$part];
            continue;
        }
        return $default;
    }
    return $value;
}

function fm_tokens(array $extra = []): array
{
    $base = [
        '{site}' => (string)fm_cfg('site_name'),
        '{year}' => date('Y'),
        '{email}' => (string)fm_cfg('email'),
        '{phone}' => (string)fm_cfg('phone_display'),
        '{address}' => (static function (): string {
            $localized = fm_path('ui.legalAddress', null);
            if (is_string($localized) && $localized !== '') {
                return $localized;
            }
            return (string)fm_cfg('address_full');
        })(),
        '{city}' => (string)fm_cfg('city'),
        '{privacy_email}' => (string)fm_cfg('privacy_email'),
        '{legal_email}' => (string)fm_cfg('legal_email'),
        '{security_email}' => (string)fm_cfg('security_email'),
        '{careers_email}' => (string)fm_cfg('careers_email'),
        '{site_url}' => rtrim((string)fm_cfg('site_url'), '/'),
    ];
    return array_merge($base, $extra);
}

function fm_interpolate(string $value, array $extra = []): string
{
    return strtr($value, fm_tokens($extra));
}

function fm_t(string $key, string $default = '', array $extra = []): string
{
    $value = fm_path($key, null);
    if (!is_string($value) || $value === '') {
        return fm_interpolate($default, $extra);
    }
    return fm_interpolate($value, $extra);
}

function fm_html(string $key, string $default = '', array $extra = []): string
{
    return nl2br(fm_e(fm_t($key, $default, $extra)), false);
}

function fm_nav_on(string ...$pages): string
{
    $current = (string)($GLOBALS['fmPage'] ?? '');
    if (!in_array($current, $pages, true)) {
        return '';
    }
    return ' class="is-current" aria-current="page"';
}

function fm_public(string $path): string
{
    if ($path === '' || preg_match('#^(https?:)?//#', $path) || str_starts_with($path, '/')) {
        return $path;
    }
    return '/' . ltrim($path, '/');
}

function fm_v(string $path): string
{
    $public = fm_public($path);
    if ($public === '' || preg_match('#^(https?:)?//#', $public)) {
        return $public;
    }
    $join = str_contains($public, '?') ? '&' : '?';
    return $public . $join . 'v=' . (int)fm_cfg('asset_v', 1);
}

function fm_url(string $path = '/'): string
{
    $base = rtrim((string)fm_cfg('site_url'), '/');
    if ($path === '' || $path === '/') {
        return $base . '/';
    }
    return $base . '/' . ltrim($path, '/');
}

function fm_role_map(): array
{
    return [
        'ceo' => 'dmitriy',
        'coo' => 'danil',
        'cto' => 'pavel',
        'gd' => 'davron',
        'haide' => 'aidar',
        'hai' => 'evgeny-amindzhanov',
        'hpo' => 'evgeny',
        'ptel' => 'alexander-ponomarev',
    ];
}

function fm_person_role(string $id): ?string
{
    $role = array_search($id, fm_role_map(), true);
    return $role === false ? null : $role;
}

function fm_person_public_path(string $id): string
{
    $role = fm_person_role($id);
    return '/' . ($role ?? $id);
}

function fm_people_ids(): array
{
    $ids = [];
    foreach (glob(fm_root() . '/data/people/*.json') ?: [] as $file) {
        $id = basename($file, '.json');
        if (preg_match('/^[a-z0-9-]+$/', $id)) {
            $ids[] = $id;
        }
    }
    sort($ids);
    return $ids;
}

function fm_person(string $id): ?array
{
    if (!preg_match('/^[a-z0-9-]+$/', $id)) {
        return null;
    }
    $path = fm_root() . '/data/people/' . $id . '.json';
    if (!is_file($path)) {
        return null;
    }
    $data = json_decode((string)file_get_contents($path), true);
    if (!is_array($data)) {
        return null;
    }
    $data['id'] = $id;
    return $data;
}

function fm_team(): array
{
    $ids = fm_cfg('team', []);
    if (!is_array($ids)) {
        return [];
    }
    $people = [];
    foreach ($ids as $id) {
        $person = fm_person((string)$id);
        if ($person !== null) {
            $people[] = $person;
        }
    }
    return $people;
}

function fm_person_i18n(array $person, ?string $lang = null): array
{
    $lang = $lang ?? fm_lang();
    $all = $person['i18n'] ?? [];
    if (!is_array($all)) {
        return [];
    }
    $fallback = (string)fm_cfg('default_lang', 'en');
    $block = $all[$lang] ?? $all[$fallback] ?? [];
    return is_array($block) ? $block : [];
}

function fm_person_photo(array $person): ?string
{
    $id = (string)($person['id'] ?? '');
    if (!preg_match('/^[a-z0-9-]+$/', $id)) {
        return null;
    }
    $rel = 'assets/images/people/' . $id . '.jpg';
    if (!is_file(fm_root() . '/' . $rel)) {
        return null;
    }
    return fm_v($rel);
}

function fm_person_qr(array $person): ?string
{
    $rel = trim((string)($person['qr'] ?? ''));
    if ($rel === '' || preg_match('#^(https?:)?//#', $rel)) {
        return null;
    }
    $full = fm_root() . '/' . ltrim($rel, '/');
    if (!is_file($full)) {
        return null;
    }
    return fm_v($rel);
}

function fm_legal_ids(): array
{
    $docs = fm_cfg('legal_docs', []);
    return is_array($docs) ? array_values($docs) : [];
}

function fm_img(string $key, string $field, string $default = ''): string
{
    $value = fm_path('images.' . $key . '.' . $field, $default);
    return is_string($value) ? $value : $default;
}
