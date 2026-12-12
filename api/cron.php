<?php
/**
 * Обслуживание заявок. Запуск только из командной строки, например раз в 30 минут:
 *   0,30 * * * * php /path/to/site/api/cron.php
 * Задачи: повтор недоставленных уведомлений, удаление заявок старше срока хранения,
 * удаление файлов rate limit старше суток, удаление outbox/failed старше outbox_failed_days.
 * Повторный запуск во время работы предыдущего блокируется (flock на api/storage/cron.lock).
 */
declare(strict_types=1);

if (PHP_SAPI !== 'cli') {
    http_response_code(404);
    exit;
}

require_once __DIR__ . '/bootstrap.php';
require_once __DIR__ . '/leads.php';

// Защита от параллельного запуска: второй экземпляр сразу завершается.
$lock = fopen(__DIR__ . '/storage/cron.lock', 'c');
if ($lock === false || !flock($lock, LOCK_EX | LOCK_NB)) {
    echo 'forge cron: already running', PHP_EOL;
    exit(0);
}

[$sent, $left, $dead] = fm_outbox_retry();
$leads = fm_leads_cleanup();
$rate = fm_rate_cleanup();
$failedRemoved = fm_outbox_failed_cleanup();

$failed = count(glob(__DIR__ . '/storage/outbox/failed/*.json') ?: []);
$line = sprintf('forge cron %s: resent=%d queued=%d gave_up=%d failed_total=%d leads_removed=%d rate_removed=%d failed_removed=%d', date('c'), $sent, $left, $dead, $failed, $leads, $rate, $failedRemoved);
echo $line, PHP_EOL;
if ($left > 0 || $dead > 0) {
    error_log($line);
}
