<?php
declare(strict_types=1);

require_once __DIR__ . '/api/bootstrap.php';
require_once __DIR__ . '/partials/blocks.php';

header('Content-Type: application/xml; charset=utf-8');

$siteUrl = rtrim((string)fm_cfg('site_url'), '/');
$today = date('Y-m-d');
$pages = [
    ['path' => '/', 'changefreq' => 'weekly', 'priority' => '1.0'],
    ['path' => '/solutions', 'changefreq' => 'monthly', 'priority' => '0.9'],
    ['path' => '/technology', 'changefreq' => 'monthly', 'priority' => '0.9'],
    ['path' => '/approach', 'changefreq' => 'monthly', 'priority' => '0.8'],
    ['path' => '/experience', 'changefreq' => 'monthly', 'priority' => '0.8'],
    ['path' => '/company', 'changefreq' => 'monthly', 'priority' => '0.8'],
    ['path' => '/security', 'changefreq' => 'monthly', 'priority' => '0.6'],
    ['path' => '/careers', 'changefreq' => 'monthly', 'priority' => '0.6'],
    ['path' => '/power-generation', 'changefreq' => 'monthly', 'priority' => '0.7'],
    ['path' => '/renewables', 'changefreq' => 'monthly', 'priority' => '0.7'],
    ['path' => '/industrial', 'changefreq' => 'monthly', 'priority' => '0.7'],
];

foreach (fm_legal_ids() as $doc) {
    $pages[] = ['path' => '/' . $doc, 'changefreq' => 'yearly', 'priority' => '0.3'];
}
foreach (array_keys(fm_cases()) as $cid) {
    $pages[] = ['path' => '/experience/' . $cid, 'changefreq' => 'yearly', 'priority' => '0.5'];
}

foreach (fm_people_ids() as $id) {
    $pages[] = ['path' => fm_person_public_path($id), 'changefreq' => 'monthly', 'priority' => '0.6'];
}

$langs = fm_languages();
$defaultLang = (string)fm_cfg('default_lang', 'en');
if (!isset($langs[$defaultLang])) {
    $defaultLang = (string)array_key_first($langs);
}

echo '<?xml version="1.0" encoding="UTF-8"?>' . "\n";
echo '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">' . "\n";

foreach ($pages as $page) {
    $path = $page['path'] === '/' ? '/' : $page['path'];
    $base = $siteUrl . $path;
    $loc = $base . '?lang=' . rawurlencode($defaultLang);
    echo "  <url>\n";
    echo '    <loc>' . htmlspecialchars($loc, ENT_XML1 | ENT_QUOTES, 'UTF-8') . "</loc>\n";
    foreach ($langs as $code => $meta) {
        $href = $base . '?lang=' . rawurlencode($code);
        $hl = (string)($meta['html'] ?? $code);
        echo '    <xhtml:link rel="alternate" hreflang="' . htmlspecialchars($hl, ENT_XML1 | ENT_QUOTES, 'UTF-8') . '" href="' . htmlspecialchars($href, ENT_XML1 | ENT_QUOTES, 'UTF-8') . "\"/>\n";
    }
    $xdefault = $base . '?lang=' . rawurlencode($defaultLang);
    echo '    <xhtml:link rel="alternate" hreflang="x-default" href="' . htmlspecialchars($xdefault, ENT_XML1 | ENT_QUOTES, 'UTF-8') . "\"/>\n";
    echo '    <lastmod>' . $today . "</lastmod>\n";
    echo '    <changefreq>' . $page['changefreq'] . "</changefreq>\n";
    echo '    <priority>' . $page['priority'] . "</priority>\n";
    echo "  </url>\n";
}

echo "</urlset>\n";
