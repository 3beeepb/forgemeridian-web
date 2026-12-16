<?php
declare(strict_types=1);
$fmPage = 'technology';
$fmPageKey = 'technology';
$fmCanonicalPath = '/technology';
require __DIR__ . '/partials/page-start.php';
?>
<main>
<?= fm_page_hero(fm_arr($fmP . '.hero'), 'assets/images/contact-valley.webp') ?>
<?php
$p3dCopy = ['status' => fm_t($fmP . '.statusKicker'), 'title' => fm_t($fmP . '.statusTitle'), 'text' => fm_t($fmP . '.statusText')];
require __DIR__ . '/partials/platform3d.php';
?>
  <section class="section fm-pad">
<?= fm_head_block(fm_t($fmP . '.principlesKicker'), fm_t($fmP . '.principlesTitle')) ?>
<?= fm_cards(fm_arr($fmP . '.principles'), 'light', ['sliders', 'document', 'users', 'lock', 'layers', 'shield'], 3) ?>
  </section>
  <section class="fm-soft fm-pad">
    <div class="section">
<?= fm_head_block(fm_t($fmP . '.areasKicker'), fm_t($fmP . '.areasTitle'), fm_t($fmP . '.areasLead')) ?>
<?= fm_cards(fm_arr($fmP . '.areas'), 'light', ['share', 'sliders', 'clock', 'document', 'check', 'chart'], 3) ?>
    </div>
  </section>
  <section class="fm-band fm-pad">
    <div class="section">
<?= fm_head_block(fm_t('home.valueKicker'), fm_t('home.valueTitle'), fm_t('home.valueLead'), true) ?>
<?= fm_value_block() ?>
    </div>
  </section>
  <section class="section fm-pad">
<?= fm_head_block(fm_t($fmP . '.deployKicker'), fm_t($fmP . '.deployTitle')) ?>
<?= fm_cards(fm_arr($fmP . '.deploy'), 'plain', ['factory', 'layers', 'share'], 3) ?>
  </section>
  <section class="fm-soft fm-pad">
    <div class="section">
<?= fm_head_block(fm_t($fmP . '.aiKicker'), fm_t($fmP . '.aiTitle'), fm_t($fmP . '.aiLead')) ?>
<?= fm_cards(fm_arr($fmP . '.ai'), 'light', [], 3) ?>
    </div>
  </section>
  <section class="section fm-pad">
<?= fm_head_block(fm_t($fmP . '.stackKicker'), fm_t($fmP . '.stackTitle')) ?>
<?= fm_checks(fm_arr($fmP . '.stack')) ?>
  </section>
<?= fm_cta_section(fm_t($fmP . '.ctaKicker'), fm_t($fmP . '.ctaTitle')) ?>
</main>
<?php require __DIR__ . '/partials/page-end.php'; ?>
