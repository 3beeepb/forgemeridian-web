<?php
declare(strict_types=1);

require_once __DIR__ . '/api/bootstrap.php';

header('Content-Type: application/manifest+json; charset=utf-8');

$lang = (string)fm_cfg('default_lang', 'en');
$locale = fm_locale($lang);
$description = (string)($locale['meta']['homeDescription'] ?? fm_cfg('site_name'));

echo json_encode([
    'name' => (string)fm_cfg('site_name'),
    'short_name' => (string)fm_cfg('site_name'),
    'description' => $description,
    'start_url' => '/',
    'scope' => '/',
    'display' => 'standalone',
    'background_color' => '#f7faf8',
    'theme_color' => (string)fm_cfg('theme_color'),
    'lang' => $lang,
    'icons' => [
        [
            'src' => 'assets/brand/forge-meridian-mark-app-512.png',
            'sizes' => '512x512',
            'type' => 'image/png',
            'purpose' => 'any',
        ],
        [
            'src' => 'assets/brand/forge-meridian-mark-64.png',
            'sizes' => '64x64',
            'type' => 'image/png',
            'purpose' => 'any',
        ],
    ],
], JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_PRETTY_PRINT);
