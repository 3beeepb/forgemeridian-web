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
header('Vary: Cookie', false);
fm_redirect_without_lang_query();
$fmCookieConsentName = (string)fm_cfg('cookie_consent_name');
$fmCookieConsentChoices = ['accepted', 'essential'];
$fmCookieConsentSaved = in_array($_COOKIE[$fmCookieConsentName] ?? null, $fmCookieConsentChoices, true);
$fmCookieConsentChoice = $_POST['cookie_consent'] ?? null;
if (($_SERVER['REQUEST_METHOD'] ?? '') === 'POST' && in_array($fmCookieConsentChoice, $fmCookieConsentChoices, true)) {
    setcookie($fmCookieConsentName, $fmCookieConsentChoice, [
        'expires' => time() + (int)fm_cfg('cookie_consent_days') * 86400,
        'path' => '/',
        'secure' => !empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off',
        'httponly' => true,
        'samesite' => 'Lax',
    ]);
    $fmReturnUrl = parse_url($_SERVER['REQUEST_URI'] ?? '/');
    $fmReturnPath = '/' . ltrim($fmReturnUrl['path'] ?? '', '/\\');
    $fmReturnQuery = isset($fmReturnUrl['query']) ? '?' . $fmReturnUrl['query'] : '';
    header('Location: ' . $fmReturnPath . $fmReturnQuery, true, 303);
    exit;
}
$canonicalBase = fm_url($fmCanonicalPath);
$canonical = $canonicalBase;
$ogLocales = ['en' => 'en_US', 'ru' => 'ru_RU', 'uz' => 'uz_UZ', 'ar' => 'ar_AR', 'zh' => 'zh_CN'];
$ogImage = fm_url('assets/brand/fm-horizontal-on-light-2048.png');
$profileImage = fm_public(fm_img('profile', 'src', 'assets/images/contact-valley.webp'));
$logo = $ogImage;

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
  <link rel="alternate" hreflang="x-default" href="<?= fm_e($canonicalBase) ?>">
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
  <link rel="icon" href="/favicon.ico" sizes="any">
  <link rel="icon" href="<?= fm_e(fm_v('assets/brand/favicon.svg')) ?>" type="image/svg+xml">
  <link rel="apple-touch-icon" href="<?= fm_e(fm_v('assets/brand/apple-touch-icon.png')) ?>">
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
