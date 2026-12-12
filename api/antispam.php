<?php
/**
 * Антиспам заявок: токен формы, rate-limit, эвристики.
 */
declare(strict_types=1);

function fm_client_ip(): string
{
    // X-Forwarded-For учитывается только от доверенного прокси (trusted_proxies в конфиге).
    $remote = (string)($_SERVER['REMOTE_ADDR'] ?? '');
    $trusted = (array)fm_cfg('trusted_proxies', []);
    if ($remote !== '' && in_array($remote, $trusted, true)) {
        $chain = array_reverse(array_map('trim', explode(',', (string)($_SERVER['HTTP_X_FORWARDED_FOR'] ?? ''))));
        foreach ($chain as $ip) {
            if ($ip !== '' && !in_array($ip, $trusted, true) && filter_var($ip, FILTER_VALIDATE_IP)) {
                return $ip;
            }
        }
    }
    return $remote;
}

function fm_form_secret(): string
{
    static $secret = null;
    if ($secret !== null) {
        return $secret;
    }
    // 1. FORGE_FORM_SECRET из окружения или config.local.php.
    $configured = trim((string)fm_cfg('form_secret', ''));
    if (strlen($configured) >= 32) {
        return $secret = hash('sha256', $configured, true);
    }
    // 2. Случайный секрет, созданный один раз и сохраненный в api/storage.
    $file = __DIR__ . '/storage/form_secret';
    if (is_file($file)) {
        $raw = (string)@file_get_contents($file);
        if (strlen($raw) === 64 && ctype_xdigit($raw)) {
            return $secret = hex2bin($raw);
        }
    }
    $new = bin2hex(random_bytes(32));
    if (is_dir(__DIR__ . '/storage') && @file_put_contents($file, $new, LOCK_EX) !== false) {
        @chmod($file, 0600);
        return $secret = hex2bin($new);
    }
    error_log('forge: form secret is not configured and api/storage is not writable');
    return $secret = hex2bin($new);
}

function fm_issue_form_token(): string
{
    $ts = (string)time();
    $sig = hash_hmac('sha256', $ts, fm_form_secret());
    return $ts . '.' . $sig;
}

function fm_verify_form_token(?string $token, int $minAgeSec = 3, int $maxAgeSec = 7200): bool
{
    $token = trim((string)$token);
    if ($token === '' || strpos($token, '.') === false) {
        return false;
    }

    [$tsRaw, $sig] = explode('.', $token, 2);
    if ($tsRaw === '' || $sig === '' || !ctype_digit($tsRaw)) {
        return false;
    }

    $ts = (int)$tsRaw;
    $age = time() - $ts;
    if ($age < $minAgeSec || $age > $maxAgeSec) {
        return false;
    }

    $expect = hash_hmac('sha256', $tsRaw, fm_form_secret());
    return hash_equals($expect, $sig);
}

function fm_spam_silent_ok(): void
{
    echo json_encode(['ok' => true], JSON_UNESCAPED_UNICODE);
    exit;
}

function fm_comment_is_spam(string $comment): bool
{
    if ($comment === '') {
        return false;
    }

    $lower = mb_strtolower($comment, 'UTF-8');

    // Ссылки сами по себе допустимы: клиент может прислать сайт компании. Подозрительно от трех ссылок и [url].
    if (preg_match('~\[url~iu', $comment) || preg_match_all('~https?://|www\.~iu', $comment) >= 3) {
        return true;
    }

    $needles = [
        'backlink',
        'guest post',
        'index now',
        'search index',
        'unsubscribe',
        'video marketing',
        'helpindex',
        'crypto',
        'casino',
        'казино',
        'крипт',
    ];

    foreach ($needles as $needle) {
        if (mb_strpos($lower, $needle) !== false) {
            return true;
        }
    }

    return false;
}

function fm_rate_limited(string $ip, int $maxHits = 2, int $windowSec = 900): bool
{
    if ($ip === '' || $ip === '0.0.0.0') {
        return false;
    }

    $dir = __DIR__ . '/storage';
    if (!is_dir($dir)) {
        @mkdir($dir, 0750, true);
    }
    if (!is_dir($dir) || !is_writable($dir)) {
        return false;
    }

    $file = $dir . '/rate_' . hash('sha256', $ip) . '.json';
    $now = time();
    $hits = [];

    if (is_file($file)) {
        $raw = @file_get_contents($file);
        $decoded = is_string($raw) ? json_decode($raw, true) : null;
        if (is_array($decoded)) {
            foreach ($decoded as $t) {
                if (is_int($t) || ctype_digit((string)$t)) {
                    $t = (int)$t;
                    if ($now - $t < $windowSec) {
                        $hits[] = $t;
                    }
                }
            }
        }
    }

    if (count($hits) >= $maxHits) {
        return true;
    }

    $hits[] = $now;
    @file_put_contents($file, json_encode($hits), LOCK_EX);
    return false;
}

function fm_origin_is_foreign(): bool
{
    $allowed = ['127.0.0.1', 'localhost'];
    $siteHost = parse_url((string)fm_cfg('site_url'), PHP_URL_HOST);
    if (is_string($siteHost) && $siteHost !== '') {
        $siteHost = strtolower($siteHost);
        $allowed[] = $siteHost;
        $allowed[] = str_starts_with($siteHost, 'www.') ? substr($siteHost, 4) : 'www.' . $siteHost;
    }
    foreach ((array)fm_cfg('extra_hosts', []) as $h) {
        $allowed[] = strtolower((string)$h);
    }
    // Запрос с того же хоста, на котором открыт сайт, всегда свой.
    $requestHost = strtolower((string)preg_replace('/:\d+$/', '', (string)($_SERVER['HTTP_HOST'] ?? '')));
    if ($requestHost !== '') {
        $allowed[] = $requestHost;
    }

    foreach (['HTTP_ORIGIN', 'HTTP_REFERER'] as $header) {
        $val = trim((string)($_SERVER[$header] ?? ''));
        if ($val === '') {
            continue;
        }
        $host = parse_url($val, PHP_URL_HOST);
        if (!is_string($host) || !in_array(strtolower($host), $allowed, true)) {
            return true;
        }
    }

    return false;
}


/** Очистка служебных файлов: rate limit старше суток. */
function fm_rate_cleanup(int $maxAgeSec = 86400): int
{
    $n = 0;
    foreach (glob(__DIR__ . '/storage/rate_*.json') ?: [] as $file) {
        if (filemtime($file) < time() - $maxAgeSec && @unlink($file)) {
            $n++;
        }
    }
    return $n;
}
