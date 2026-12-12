<?php
declare(strict_types=1);

$fmRobots = $fmRobots ?? 'index, follow';
$fmCanonicalPath = $fmCanonicalPath ?? '/';
$fmJsonLd = $fmJsonLd ?? ($fmRobots !== 'noindex, follow');
$fmBodyClass = $fmBodyClass ?? '';
$fmDoc = $fmDoc ?? '';
$fmIndustry = $fmIndustry ?? '';
$fmCase = $fmCase ?? '';
$lang = fm_lang();
$canonicalBase = fm_url($fmCanonicalPath);
$canonical = $canonicalBase . (str_contains($canonicalBase, '?') ? '&' : '?') . 'lang=' . rawurlencode($lang);
$ogLocales = ['en' => 'en_US', 'ru' => 'ru_RU', 'uz' => 'uz_UZ', 'ar' => 'ar_AR', 'zh' => 'zh_CN'];
$ogImage = fm_url(fm_img('logo', 'src', 'assets/brand/forge-meridian-ai-primary-horizontal-2048.png'));
$profileImage = fm_public(fm_img('profile', 'src', 'assets/images/contact-valley.webp'));
$mark = fm_v(fm_img('mark', 'src', 'assets/brand/forge-meridian-mark-64.png'));
$logo = fm_url(fm_img('logo', 'src', 'assets/brand/forge-meridian-ai-primary-horizontal-2048.png'));

$jsonLd = [
    '@context' => 'https://schema.org',
    '@type' => 'Organization',
    'name' => (string)fm_cfg('site_name'),
    'url' => fm_url('/'),
    'logo' => $logo,
    'email' => (string)fm_cfg('email'),
    'legalName' => (string)fm_cfg('legal_name'),
    'taxID' => (string)fm_cfg('legal_stir'),
    'description' => $fmDescription,
    'address' => [
        '@type' => 'PostalAddress',
        'streetAddress' => (string)fm_cfg('address_street'),
        'addressLocality' => (string)fm_cfg('city'),
        'addressRegion' => (string)fm_cfg('address_region'),
        'addressCountry' => 'UZ',
    ],
];
?>
<!doctype html>
<html lang="<?= fm_e(fm_html_lang()) ?>" dir="<?= fm_e(fm_dir()) ?>" style="--profile-image: url('<?= fm_e($profileImage) ?>')">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="theme-color" content="<?= fm_e((string)fm_cfg('theme_color')) ?>">
  <title><?= fm_e($fmTitle) ?></title>
  <meta name="description" content="<?= fm_e($fmDescription) ?>">
  <meta name="robots" content="<?= fm_e($fmRobots) ?>">
  <link rel="canonical" href="<?= fm_e($canonical) ?>">
<?php foreach (fm_languages() as $code => $meta): ?>
  <link rel="alternate" hreflang="<?= fm_e((string)$meta['html']) ?>" href="<?= fm_e($canonicalBase . '?lang=' . $code) ?>">
<?php endforeach; ?>
  <link rel="alternate" hreflang="x-default" href="<?= fm_e($canonicalBase . '?lang=' . (string)fm_cfg('default_lang')) ?>">
  <meta property="og:type" content="website">
  <meta property="og:site_name" content="<?= fm_e((string)fm_cfg('site_name')) ?>">
  <meta property="og:title" content="<?= fm_e($fmTitle) ?>">
  <meta property="og:description" content="<?= fm_e($fmDescription) ?>">
  <meta property="og:url" content="<?= fm_e($canonical) ?>">
  <meta property="og:image" content="<?= fm_e($ogImage) ?>">
  <meta property="og:locale" content="<?= fm_e($ogLocales[$lang] ?? 'en_US') ?>">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="<?= fm_e($fmTitle) ?>">
  <meta name="twitter:description" content="<?= fm_e($fmDescription) ?>">
  <meta name="twitter:image" content="<?= fm_e($ogImage) ?>">
  <link rel="icon" href="<?= fm_e($mark) ?>">
  <link rel="apple-touch-icon" href="<?= fm_e(fm_v('assets/brand/forge-meridian-mark-app-512.png')) ?>">
  <link rel="manifest" href="/site.webmanifest">
  <meta name="msapplication-config" content="/browserconfig.xml">
  <link rel="author" href="/humans.txt">
  <link rel="stylesheet" href="<?= fm_e(fm_v('styles/main.css')) ?>">
  <link rel="stylesheet" href="<?= fm_e(fm_v('styles/forge.css')) ?>">
<?php if ($fmJsonLd): ?>
  <script type="application/ld+json"><?= json_encode($jsonLd, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_HEX_TAG) ?></script>
<?php endif; ?>
</head>
<body class="<?= fm_e($fmBodyClass) ?>" data-page="<?= fm_e($fmPage) ?>"<?php if ($fmDoc !== ''): ?> data-doc="<?= fm_e($fmDoc) ?>"<?php endif; ?><?php if ($fmIndustry !== ''): ?> data-industry="<?= fm_e($fmIndustry) ?>"<?php endif; ?><?php if ($fmCase !== ''): ?> data-case="<?= fm_e($fmCase) ?>"<?php endif; ?>>
<?php
$fmSprite = file_get_contents(dirname(__DIR__) . '/assets/icons.svg');
if (is_string($fmSprite) && $fmSprite !== '') {
    echo preg_replace('/^<svg\b[^>]*>/', '<svg class="icon-sprite" aria-hidden="true" focusable="false">', $fmSprite, 1);
}
?>
