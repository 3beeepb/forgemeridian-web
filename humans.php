<?php
declare(strict_types=1);

require_once __DIR__ . '/api/bootstrap.php';

header('Content-Type: text/plain; charset=utf-8');

$siteUrl = rtrim((string)fm_cfg('site_url'), '/');

echo "/* SITE */\n";
echo 'Site: ' . (string)fm_cfg('site_name') . "\n";
echo 'URL: ' . $siteUrl . "\n";
echo 'Email: ' . (string)fm_cfg('email') . "\n";
echo 'Privacy: ' . (string)fm_cfg('privacy_email') . "\n";
echo 'Last update: ' . date('Y-m-d') . "\n";
echo 'Languages: ' . implode(', ', fm_lang_codes()) . "\n";
echo "Standards: HTML5, CSS3, JS, PHP\n";
echo "Doctype: HTML5\n";
