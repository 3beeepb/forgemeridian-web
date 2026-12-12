<?php
declare(strict_types=1);
$fmPage = 'careers';
$fmPageKey = 'careers';
$fmCanonicalPath = '/careers';
require __DIR__ . '/partials/page-start.php';
$mail = (string)fm_cfg('careers_email');
$applyBtn = '<a class="button button-ghost" href="mailto:' . fm_e($mail) . '"><span>' . fm_e(fm_t($fmP . '.apply')) . '</span>' . fm_arrow() . '</a>';
?>
<main>
<?= fm_page_hero(fm_arr($fmP . '.hero'), 'assets/images/energy-region.webp', $applyBtn) ?>
  <section class="section fm-pad">
<?= fm_head_block(fm_t($fmP . '.whyKicker'), fm_t($fmP . '.whyTitle')) ?>
<?= fm_cards(fm_arr($fmP . '.why'), 'light', ['bolt', 'factory', 'users'], 3) ?>
  </section>
  <section class="fm-soft fm-pad">
    <div class="section">
<?= fm_head_block(fm_t($fmP . '.rolesKicker'), fm_t($fmP . '.rolesTitle'), fm_t($fmP . '.rolesLead')) ?>
      <div class="fm-roles">
<?php foreach (fm_arr($fmP . '.roles') as $r): ?>
        <article class="fm-role reveal"><div><small><?= fm_s($r[0] ?? '') ?></small><h3><?= fm_s($r[1] ?? '') ?></h3></div><p><?= fm_s($r[2] ?? '') ?></p><a href="mailto:<?= fm_e($mail) ?>?subject=<?= rawurlencode((string)($r[1] ?? '')) ?>"><span><?= fm_e(fm_t($fmP . '.apply')) ?></span><?= fm_arrow() ?></a></article>
<?php endforeach; ?>
      </div>
    </div>
  </section>
  <section class="cta-section cta-apply section reveal">
    <div>
      <p class="eyebrow light"><span></span><b><?= fm_e(fm_t($fmP . '.applyTitle')) ?></b></p>
      <p class="cta-apply-text"><?= str_replace(fm_e($mail), '<a class="cta-mail" href="mailto:' . fm_e($mail) . '">' . fm_e($mail) . '</a>', fm_e(fm_t($fmP . '.applyText'))) ?></p>
    </div>
    <a class="button button-accent" href="mailto:<?= fm_e($mail) ?>"><span><?= fm_e(fm_t($fmP . '.apply')) ?></span><?= fm_arrow() ?></a>
  </section>
</main>
<?php require __DIR__ . '/partials/page-end.php'; ?>
