<?php
declare(strict_types=1);
$fmPage = 'approach';
$fmPageKey = 'approach';
$fmCanonicalPath = '/approach';
require __DIR__ . '/partials/page-start.php';
?>
<main>
<?= fm_page_hero(fm_arr($fmP . '.hero'), 'assets/images/industry-gas-turbines.webp') ?>
  <section class="section fm-pad">
<?= fm_head_block(fm_t($fmP . '.stepsKicker'), fm_t($fmP . '.stepsTitle')) ?>
<?= fm_steps(fm_arr($fmP . '.steps')) ?>
    <div class="fm-note reveal"><svg><use href="#alert"/></svg><div><b><?= fm_e(fm_t($fmP . '.pilotTitle')) ?></b><br><?= fm_e(fm_t($fmP . '.pilotText')) ?></div></div>
  </section>
  <section class="fm-band fm-pad">
    <div class="section">
<?= fm_head_block(fm_t($fmP . '.measureKicker'), fm_t($fmP . '.measureTitle'), '', true) ?>
<?= fm_cards(fm_arr($fmP . '.measure'), 'dark', [], 4) ?>
    </div>
  </section>
  <section class="section fm-pad">
<?= fm_head_block(fm_t($fmP . '.needKicker'), fm_t($fmP . '.needTitle')) ?>
<?= fm_checks(fm_arr($fmP . '.need')) ?>
  </section>
<?= fm_cta_section(fm_t($fmP . '.ctaKicker'), fm_t($fmP . '.ctaTitle')) ?>
</main>
<?php require __DIR__ . '/partials/page-end.php'; ?>
