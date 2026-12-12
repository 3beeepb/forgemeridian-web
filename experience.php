<?php
declare(strict_types=1);
$fmPage = 'experience';
$fmPageKey = 'experience';
$fmCanonicalPath = '/experience';
require __DIR__ . '/partials/page-start.php';
$cases = fm_cases();
?>
<main>
<?= fm_page_hero(fm_arr($fmP . '.hero'), 'assets/images/energy-region.webp') ?>
  <section class="section fm-pad">
    <div class="fm-note reveal"><svg><use href="#document"/></svg><div><?= fm_e(fm_t($fmP . '.note')) ?></div></div>
<?php foreach (fm_arr('experience.groups') as $g):
    [$gid, $gtitle, $glead] = $g;
    $in = array_filter($cases, static fn($c) => ($c['group'] ?? '') === $gid);
    if (!$in) { continue; }
?>
    <div class="fm-group-title reveal" id="<?= fm_e((string)$gid) ?>"><h3><?= fm_s($gtitle) ?></h3><span><?= fm_s($glead) ?></span></div>
    <div class="fm-case-grid">
<?php foreach ($in as $id => $c): ?>
      <?= fm_case_card((string)$id, $c) ?>

<?php endforeach; ?>
    </div>
<?php endforeach; ?>
  </section>
<?= fm_cta_section(fm_t('home.ctaKicker'), fm_t('home.ctaTitle')) ?>
</main>
<?php require __DIR__ . '/partials/page-end.php'; ?>
