<?php
declare(strict_types=1);
$fmPage = 'security';
$fmPageKey = 'security';
$fmCanonicalPath = '/security';
require __DIR__ . '/partials/page-start.php';
$secMail = (string)fm_cfg('security_email');
?>
<main>
<?= fm_page_hero(fm_arr($fmP . '.hero'), 'assets/images/industry-industrial-energy.webp') ?>
  <section class="section fm-pad">
<?= fm_head_block(fm_t($fmP . '.principlesKicker'), fm_t($fmP . '.principlesTitle')) ?>
<?= fm_cards(fm_arr($fmP . '.principles'), 'light', ['monitor', 'gear', 'lock', 'layers', 'users', 'document'], 3) ?>
  </section>
  <section class="fm-band fm-pad">
    <div class="section">
<?= fm_head_block(fm_t($fmP . '.devKicker'), fm_t($fmP . '.devTitle'), '', true) ?>
<?= fm_checks(fm_arr($fmP . '.dev'), true) ?>
    </div>
  </section>
  <section class="section fm-pad fm-split">
    <div class="reveal">
      <h2><?= fm_e(fm_t($fmP . '.standardsTitle')) ?></h2>
      <p><?= fm_e(fm_t($fmP . '.standardsText')) ?></p>
    </div>
    <div class="fm-report reveal" id="report">
      <svg><use href="#shield"/></svg>
      <h3><?= fm_e(fm_t($fmP . '.reportTitle')) ?></h3>
      <p><?= fm_e(fm_t($fmP . '.reportText')) ?></p>
<?php if ($secMail !== ''): ?>
      <a class="button button-primary" href="mailto:<?= fm_e($secMail) ?>"><span><?= fm_e($secMail) ?></span><?= fm_arrow() ?></a>
<?php endif; ?>
    </div>
  </section>
<?= fm_cta_section(fm_t($fmP . '.ctaKicker'), fm_t($fmP . '.ctaTitle')) ?>
</main>
<?php require __DIR__ . '/partials/page-end.php'; ?>
