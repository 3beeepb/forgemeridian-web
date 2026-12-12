<?php
declare(strict_types=1);

require_once __DIR__ . '/api/bootstrap.php';

header('Content-Type: text/plain; charset=utf-8');

$siteUrl = rtrim((string)fm_cfg('site_url'), '/');

echo "User-agent: *\n";
echo "Allow: /\n";
echo "\n";
echo "Disallow: /api/\n";
echo "Disallow: /data/\n";
echo "Disallow: /partials/\n";
echo "Disallow: /t/\n";
echo "\n";
echo 'Sitemap: ' . $siteUrl . "/sitemap.xml\n";
echo "\n";
echo 'Host: ' . $siteUrl . "\n";
