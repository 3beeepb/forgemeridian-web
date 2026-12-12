<?php
declare(strict_types=1);
$fmPage = 'solutions';
$fmPageKey = 'solutions';
$fmCanonicalPath = '/solutions';
require __DIR__ . '/partials/page-start.php';
$items = fm_arr($fmP . '.items');
?>
<main>
<?= fm_page_hero(fm_arr($fmP . '.hero'), 'assets/images/industry-thermal.webp') ?>
  <section class="section fm-pad">
<?= fm_head_block(fm_t($fmP . '.listKicker'), fm_t($fmP . '.listTitle'), fm_t($fmP . '.listLead')) ?>
    <div class="fm-sol-list">
<?php foreach ($items as $i => $it): $n = str_pad((string)($i + 1), 2, '0', STR_PAD_LEFT); ?>
      <article class="fm-sol reveal" id="s<?= $n ?>">
        <div class="fm-sol-head"><b><?= $n ?></b><h3><?= fm_s($it['t'] ?? '') ?></h3><p><small><?= fm_e(fm_t($fmP . '.labelProblem')) ?></small><?= fm_s($it['p'] ?? '') ?></p></div>
        <div class="fm-sol-what"><small><?= fm_e(fm_t($fmP . '.labelWhat')) ?></small><ul><?php foreach ((array)($it['w'] ?? []) as $w): ?><li><?= fm_s($w) ?></li><?php endforeach; ?></ul></div>
        <div class="fm-sol-meta"><div><small><?= fm_e(fm_t($fmP . '.labelData')) ?></small><p><?= fm_s($it['d'] ?? '') ?></p></div><div><small><?= fm_e(fm_t($fmP . '.labelCheck')) ?></small><p><?= fm_s($it['c'] ?? '') ?></p></div></div>
      </article>
<?php endforeach; ?>
    </div>
  </section>
  <section class="fm-band fm-pad">
    <div class="section">
<?= fm_head_block(fm_t($fmP . '.intKicker'), fm_t($fmP . '.intTitle'), fm_t($fmP . '.intLead'), true) ?>
<?= fm_cards(fm_arr($fmP . '.integrations'), 'dark', ['chart', 'gear', 'document'], 3) ?>
    </div>
  </section>
<?= fm_cta_section(fm_t($fmP . '.ctaKicker'), fm_t($fmP . '.ctaTitle')) ?>
</main>
<?php require __DIR__ . '/partials/page-end.php'; ?>
