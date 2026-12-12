<?php
declare(strict_types=1);

require_once __DIR__ . '/api/bootstrap.php';

http_response_code(404);

$fmPage = 'error';
$fmBodyClass = 'error-page';
$fmTitle = fm_t('error.title') . ' | ' . (string)fm_cfg('site_name');
$fmDescription = fm_t('error.text');
$fmCanonicalPath = '/404';
$fmRobots = 'noindex, follow';
$fmJsonLd = false;

require __DIR__ . '/partials/head.php';
require __DIR__ . '/partials/header.php';
?>
<main class="error-main" id="main">
  <p class="error-code" aria-hidden="true">404</p>
  <p class="eyebrow"><span></span><b data-i18n="error.kicker"><?= fm_e(fm_t('error.kicker')) ?></b></p>
  <h1 data-i18n="error.title"><?= fm_e(fm_t('error.title')) ?></h1>
  <p class="error-text" data-i18n="error.text"><?= fm_e(fm_t('error.text')) ?></p>
  <div class="error-actions">
    <a class="button button-accent" href="/"><span data-i18n="error.home"><?= fm_e(fm_t('error.home')) ?></span></a>
    <a class="button button-ghost" href="/contacts"><span data-i18n="error.contact"><?= fm_e(fm_t('error.contact')) ?></span></a>
  </div>
  <div class="error-links">
    <a href="/privacy" data-i18n="ui.privacy"><?= fm_e(fm_t('ui.privacy')) ?></a>
    <a href="/personal-data" data-i18n="ui.personalData"><?= fm_e(fm_t('ui.personalData')) ?></a>
    <a href="/terms" data-i18n="ui.terms"><?= fm_e(fm_t('ui.terms')) ?></a>
    <a href="/cookies" data-i18n="ui.cookiePolicy"><?= fm_e(fm_t('ui.cookiePolicy')) ?></a>
    <a href="/security" data-i18n="ui.security"><?= fm_e(fm_t('ui.security')) ?></a>
  </div>
</main>
<?php require __DIR__ . '/partials/footer.php'; ?>
<?php require __DIR__ . '/partials/menu.php'; ?>
<?php require __DIR__ . '/partials/contact-dialog.php'; ?>
<?php require __DIR__ . '/partials/end.php'; ?>
