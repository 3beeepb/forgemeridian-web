<?php
/**
 * Хранение заявок и отправка уведомлений. Используется api/lead.php и api/cron.php.
 */
declare(strict_types=1);

function fm_lead_store(array $lead): bool
{
    $dir = __DIR__ . '/storage/leads';
    if (!is_dir($dir)) {
        @mkdir($dir, 0750, true);
    }
    if (!is_dir($dir) || !is_writable($dir)) {
        return false;
    }
    $line = json_encode($lead, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES) . "\n";
    return @file_put_contents($dir . '/leads-' . date('Y-m') . '.jsonl', $line, FILE_APPEND | LOCK_EX) !== false;
}

function fm_outbox_put(string $id, array $item): bool
{
    $dir = __DIR__ . '/storage/outbox';
    if (!is_dir($dir)) {
        @mkdir($dir, 0750, true);
    }
    return @file_put_contents($dir . '/' . preg_replace('/[^a-z0-9-]/i', '', $id) . '.json', json_encode($item, JSON_UNESCAPED_UNICODE), LOCK_EX) !== false;
}

function fm_lead_mail(string $to, string $subject, string $body, string $replyTo): bool
{
    $siteName = (string)fm_cfg('site_name');
    $headers = implode("\r\n", [
        'MIME-Version: 1.0',
        'Content-Type: text/plain; charset=UTF-8',
        'From: ' . $siteName . ' <' . $to . '>',
        'Reply-To: ' . $replyTo,
    ]);
    return @mail($to, '=?UTF-8?B?' . base64_encode($subject) . '?=', $body, $headers);
}

function fm_lead_telegram(string $token, string $chatId, string $text): bool
{
    $payload = http_build_query(['chat_id' => $chatId, 'text' => $text, 'parse_mode' => 'HTML', 'disable_web_page_preview' => '1']);
    $url = 'https://api.telegram.org/bot' . $token . '/sendMessage';
    if (function_exists('curl_init')) {
        $ch = curl_init($url);
        curl_setopt_array($ch, [CURLOPT_POST => true, CURLOPT_POSTFIELDS => $payload, CURLOPT_RETURNTRANSFER => true, CURLOPT_TIMEOUT => 12]);
        $response = curl_exec($ch);
        $json = is_string($response) ? json_decode($response, true) : null;
        return !empty($json['ok']);
    }
    $ctx = stream_context_create(['http' => ['method' => 'POST', 'header' => "Content-Type: application/x-www-form-urlencoded\r\n", 'content' => $payload, 'timeout' => 12, 'ignore_errors' => true]]);
    $response = @file_get_contents($url, false, $ctx);
    $json = is_string($response) ? json_decode($response, true) : null;
    return !empty($json['ok']);
}


/** Удаляет файлы заявок старше срока хранения (leads_retention_months). */
function fm_leads_cleanup(): int
{
    $limit = (int)fm_cfg('leads_retention_months', 24);
    $cutoff = date('Y-m', strtotime('-' . $limit . ' months'));
    $n = 0;
    foreach (glob(__DIR__ . '/storage/leads/leads-*.jsonl') ?: [] as $file) {
        if (preg_match('/leads-(\d{4}-\d{2})\.jsonl$/', $file, $m) && $m[1] < $cutoff && @unlink($file)) {
            $n++;
        }
    }
    return $n;
}

/** Повторная отправка недоставленных уведомлений. Возвращает [отправлено, осталось, отложено навсегда]. */
function fm_outbox_retry(int $maxAttempts = 48): array
{
    $sent = $left = $dead = 0;
    $dir = __DIR__ . '/storage/outbox';
    $token = trim((string)fm_cfg('telegram_token', ''));
    $chatId = trim((string)fm_cfg('telegram_chat_id', ''));
    foreach (glob($dir . '/*.json') ?: [] as $file) {
        $item = json_decode((string)file_get_contents($file), true);
        if (!is_array($item)) {
            continue;
        }
        $ok = false;
        if (($item['channel'] ?? '') === 'mail') {
            $ok = fm_lead_mail((string)$item['to'], (string)$item['subject'], (string)$item['body'], (string)($item['reply_to'] ?? $item['to']));
        } elseif (($item['channel'] ?? '') === 'telegram' && $token !== '' && $chatId !== '') {
            $ok = fm_lead_telegram($token, $chatId, '<b>' . htmlspecialchars((string)fm_cfg('site_name'), ENT_QUOTES, 'UTF-8') . '</b>' . "\n" . htmlspecialchars((string)$item['body'], ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8'));
        }
        if ($ok) {
            @unlink($file);
            $sent++;
            continue;
        }
        $item['attempts'] = (int)($item['attempts'] ?? 1) + 1;
        $item['last_try'] = date('c');
        if ($item['attempts'] >= $maxAttempts) {
            @mkdir($dir . '/failed', 0750, true);
            @file_put_contents($dir . '/failed/' . basename($file), json_encode($item, JSON_UNESCAPED_UNICODE), LOCK_EX);
            @unlink($file);
            $dead++;
        } else {
            @file_put_contents($file, json_encode($item, JSON_UNESCAPED_UNICODE), LOCK_EX);
            $left++;
        }
    }
    return [$sent, $left, $dead];
}

/** Удаляет неотправленные уведомления из outbox/failed старше outbox_failed_days. */
function fm_outbox_failed_cleanup(): int
{
    $days = (int)fm_cfg('outbox_failed_days', 90);
    $n = 0;
    foreach (glob(__DIR__ . '/storage/outbox/failed/*.json') ?: [] as $file) {
        if (filemtime($file) < time() - $days * 86400 && @unlink($file)) {
            $n++;
        }
    }
    return $n;
}
