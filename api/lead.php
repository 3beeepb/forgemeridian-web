<?php
/**
 * POST → заявка: сохранение на сервере, уведомление на почту и (если настроено) в Telegram.
 */
declare(strict_types=1);

header('Content-Type: application/json; charset=utf-8');
header('X-Content-Type-Options: nosniff');

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['ok' => false, 'error' => 'Method not allowed'], JSON_UNESCAPED_UNICODE);
    exit;
}

require_once __DIR__ . '/bootstrap.php';
require_once __DIR__ . '/leads.php';

function fm_lead_fail(int $code, string $key): void
{
    http_response_code($code);
    echo json_encode([
        'ok' => false,
        'error' => fm_t('toasts.' . $key, 'Could not send the request'),
    ], JSON_UNESCAPED_UNICODE);
    exit;
}

function fm_lead_line(string $value): string
{
    $value = trim(str_replace(["\r", "\n"], ' ', $value));
    return $value;
}

$raw = file_get_contents('php://input');
$data = [];
$contentType = $_SERVER['CONTENT_TYPE'] ?? '';

if (stripos($contentType, 'application/json') !== false && $raw !== '') {
    $decoded = json_decode($raw, true);
    if (is_array($decoded)) {
        $data = $decoded;
    }
} else {
    $data = $_POST;
}

$lang = (string)($data['lang'] ?? '');
if (in_array($lang, fm_lang_codes(), true)) {
    $GLOBALS['fm_lang'] = $lang;
}

if (!empty($data['website'])) {
    fm_spam_silent_ok();
}

if (fm_origin_is_foreign()) {
    error_log('forge lead rejected: foreign origin ' . substr((string)($_SERVER['HTTP_ORIGIN'] ?? $_SERVER['HTTP_REFERER'] ?? ''), 0, 120));
    fm_lead_fail(403, 'formErrorSend');
}

if (!fm_verify_form_token(isset($data['form_token']) ? (string)$data['form_token'] : null)) {
    fm_lead_fail(422, 'formErrorExpired');
}


$ip = fm_client_ip();
if (fm_rate_limited($ip, 5, 900)) {
    fm_lead_fail(429, 'formErrorRate');
}

$name = fm_lead_line((string)($data['name'] ?? ''));
$email = fm_lead_line((string)($data['email'] ?? ''));
$company = fm_lead_line((string)($data['company'] ?? ''));
$area = fm_lead_line((string)($data['area'] ?? ''));
$message = trim((string)($data['message'] ?? ''));
$page = fm_lead_line((string)($data['page'] ?? ''));
$consent = $data['consent'] ?? '';

if ($name === '' || mb_strlen($name) > 120) {
    fm_lead_fail(422, 'formErrorName');
}

if ($email === '' || mb_strlen($email) > 160 || !filter_var($email, FILTER_VALIDATE_EMAIL)) {
    fm_lead_fail(422, 'formErrorEmail');
}

if ($company === '' || mb_strlen($company) > 160) {
    fm_lead_fail(422, 'formErrorCompany');
}

$areas = [
    'general' => 'Общие вопросы',
    'thermal' => 'Тепловая энергетика',
    'solar' => 'Солнечная энергетика',
    'gas' => 'Газовые турбины',
    'industrial' => 'Промышленная энергетика',
    'software' => 'Программное обеспечение',
];
if (!isset($areas[$area])) {
    fm_lead_fail(422, 'formErrorSend');
}

if ($message === '') {
    fm_lead_fail(422, 'formErrorMessage');
}
if (mb_strlen($message) > 3500) {
    $message = mb_substr($message, 0, 3500);
}
// Ссылки и домены допустимы: заявка сохраняется и доставляется, подозрительная только помечается.
$suspect = fm_comment_is_spam($message);

if ($consent !== true && $consent !== 1 && $consent !== '1' && $consent !== 'on') {
    fm_lead_fail(422, 'formErrorConsent');
}

if ($page === '' || strlen($page) > 200 || !preg_match('#^/[a-z0-9/_-]*$#', $page)) {
    $page = '/';
}

$siteUrl = rtrim((string)fm_cfg('site_url'), '/');
$siteName = (string)fm_cfg('site_name');
$langLabel = $lang !== '' ? $lang : fm_lang();
$now = date('Y-m-d H:i:s');

$lead = [
    'id' => date('YmdHis') . '-' . bin2hex(random_bytes(4)),
    'time' => date('c'),
    'name' => $name,
    'email' => $email,
    'company' => $company,
    'area' => $area,
    'page' => $page,
    'lang' => $langLabel,
    'message' => $message,
    'suspect' => $suspect,
];

// 1. Сохранение заявки на сервере (основной канал, хранение 24 месяца).
$stored = fm_lead_store($lead);
if (random_int(1, 50) === 1) {
    fm_leads_cleanup();
    fm_rate_cleanup();
}

$bodyLines = [
    ($suspect ? '[Проверить: возможен спам]' : 'Новая заявка'),
    'Имя: ' . $name,
    'Email: ' . $email,
    'Компания: ' . $company,
    'Направление: ' . $areas[$area],
    'Страница: ' . $page,
    'Язык: ' . $langLabel,
    'Время: ' . $now,
    '',
    $message,
];
$body = implode("\n", $bodyLines);

// 2. Уведомление на почту.
$mailTo = trim((string)fm_cfg('leads_email', (string)fm_cfg('email')));
$notifyMail = false;
if ($mailTo !== '') {
    $notifyMail = fm_lead_mail($mailTo, $siteName . ': ' . ($suspect ? '[?] ' : '') . $company, $body, $email);
}

// 3. Уведомление в Telegram, если настроено.
$notifyTg = false;
$token = trim((string)fm_cfg('telegram_token', ''));
$chatId = trim((string)fm_cfg('telegram_chat_id', ''));
if (!empty(fm_cfg('send_telegram')) && $token !== '' && $chatId !== '') {
    $notifyTg = fm_lead_telegram($token, $chatId, '<b>' . htmlspecialchars($siteName, ENT_QUOTES, 'UTF-8') . '</b>' . "\n" . htmlspecialchars($body, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8'));
}

error_log(sprintf('forge lead time=%s stored=%s mail=%s telegram=%s suspect=%s', date('c'), $stored ? 'yes' : 'no', $notifyMail ? 'yes' : 'no', $notifyTg ? 'yes' : 'no', $suspect ? 'yes' : 'no'));

// Недоставленное уведомление ставится в очередь: api/cron.php повторит отправку.
if (!$notifyMail && $mailTo !== '') {
    fm_outbox_put($lead['id'], ['channel' => 'mail', 'to' => $mailTo, 'subject' => $siteName . ': ' . ($suspect ? '[?] ' : '') . $company, 'body' => $body, 'reply_to' => $email, 'attempts' => 1, 'created' => date('c')]);
}
if (!$notifyTg && !empty(fm_cfg('send_telegram')) && $token !== '' && $chatId !== '') {
    fm_outbox_put($lead['id'] . '-tg', ['channel' => 'telegram', 'body' => $body, 'attempts' => 1, 'created' => date('c')]);
}

if (!$stored && !$notifyMail && !$notifyTg) {
    fm_lead_fail(502, 'formErrorSend');
}

$replyLang = in_array($langLabel, fm_lang_codes(), true) ? $langLabel : (string)fm_cfg('default_lang', 'en');
$GLOBALS['fm_lang'] = $replyLang;
$policyVersion = fm_t('legal.updated');
$privacyUrl = $siteUrl . '/privacy?lang=' . rawurlencode($replyLang);
$replySubject = fm_t('ui.autoreplySubject', 'Forge Meridian AI: enquiry received');
$replyBody = fm_t('ui.autoreplyBody', '', ['{privacy_url}' => $privacyUrl]);
$from = trim((string)fm_cfg('legal_email'));
$mailOk = false;
if ($from !== '' && $replyBody !== '' && !$suspect) {
    $encodedSubject = '=?UTF-8?B?' . base64_encode($replySubject) . '?=';
    $headers = implode("\r\n", [
        'MIME-Version: 1.0',
        'Content-Type: text/plain; charset=UTF-8',
        'From: Forge Meridian AI <' . $from . '>',
        'Reply-To: ' . $from,
    ]);
    $mailOk = @mail($email, $encodedSubject, $replyBody, $headers);
}
error_log(sprintf(
    'forge lead autoreply time=%s lang=%s policy=%s result=%s',
    date('c'),
    $replyLang,
    str_replace(["\r", "\n"], ' ', $policyVersion),
    $mailOk ? 'sent' : 'failed'
));

echo json_encode(['ok' => true], JSON_UNESCAPED_UNICODE);
