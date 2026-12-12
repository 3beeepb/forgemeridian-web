<?php
declare(strict_types=1);
require_once __DIR__ . '/api/bootstrap.php';
require_once __DIR__ . '/partials/blocks.php';

$caseId = isset($_GET['id']) ? (string)$_GET['id'] : '';
$cases = fm_cases();
if (!preg_match('/^[a-z0-9-]+$/', $caseId) || !isset($cases[$caseId])) {
    http_response_code(404);
    require __DIR__ . '/404.php';
    return;
}
$c = $cases[$caseId];
$k = 'experience.common.';
$fmPage = 'experience-case';
$fmPageKey = 'experience';
$fmPageTitle = (string)$c['title'];
$fmDescription = (string)$c['summary'];
$fmCanonicalPath = '/experience/' . $caseId;
require __DIR__ . '/partials/page-start.php';

$facts = [[fm_t($k . 'org'), $c['org'] ?? ''], [fm_t($k . 'client'), $c['client'] ?? ''], [fm_t($k . 'period'), $c['period'] ?? ''], [fm_t($k . 'stage'), $c['stage'] ?? '']];
$facts = array_values(array_filter($facts, static fn($f) => (string)$f[1] !== ''));
$ids = array_keys($cases);
$pos = array_search($caseId, $ids, true);
$next = $ids[($pos + 1) % count($ids)];
?>
<main>
<?php $vis = (array)($c['visual'] ?? []); $heroImg = (string)($vis['image'] ?? ''); ?>
  <section class="fm-case-hero<?= $heroImg !== '' ? ' has-image' : ' is-graphic' ?>">
<?php if ($heroImg !== ''): ?>
    <img class="fm-case-hero-img" src="<?= fm_e(fm_v($heroImg)) ?>" alt="">
<?php endif; ?>
    <div class="section">
      <a class="fm-back" href="/experience"><?= fm_arrow() ?><span><?= fm_e(fm_t($k . 'back')) ?></span></a>
      <p class="eyebrow light"><span></span><b><?= fm_s($c['sector'] ?? '') ?></b></p>
      <h1><?= fm_s($c['title']) ?></h1>
      <p><?= fm_s($c['summary']) ?></p>
      <div class="fm-case-facts" style="--n:<?= count($facts) ?>">
<?php foreach ($facts as $f): ?>
        <div><small><?= fm_e($f[0]) ?></small><b><?= fm_s($f[1]) ?></b></div>
<?php endforeach; ?>
      </div>
<?php if ($heroImg !== ''): ?>
      <p class="fm-illustration"><?= fm_e(fm_t($k . 'illustration')) ?></p>
<?php endif; ?>
    </div>
  </section>
<?php if (!empty($c['relevance']) || !empty($c['scheme'])): ?>
  <section class="section fm-case-visual">
<?php if (!empty($c['relevance'])): ?>
    <div class="fm-relevance reveal"><small><?= fm_e(fm_t($k . 'relevance')) ?></small><p><?= fm_s($c['relevance']) ?></p></div>
<?php endif; ?>
<?php if (!empty($c['scheme'])): ?>
    <?= fm_scheme((array)$c['scheme']) ?>

<?php endif; ?>
  </section>
<?php endif; ?>
  <div class="section fm-case-body">
    <div>
      <section><h2><?= fm_e(fm_t($k . 'objective')) ?></h2><p><?= fm_s($c['objective'] ?? '') ?></p></section>
      <section><h2><?= fm_e(fm_t($k . 'work')) ?></h2><ul class="fm-dots"><?php foreach ((array)($c['work'] ?? []) as $w): ?><li><?= fm_s($w) ?></li><?php endforeach; ?></ul></section>
      <section><h2><?= fm_e(fm_t($k . 'result')) ?></h2><p><?= fm_s($c['result'] ?? '') ?></p></section>
    </div>
    <aside>
<?php if (!empty($c['facts'])): ?>
      <div class="fm-stats"><?php foreach ((array)$c['facts'] as $f): ?><div><b><?= fm_s($f[0]) ?></b><span><?= fm_s($f[1]) ?></span></div><?php endforeach; ?></div>
<?php endif; ?>
      <div class="fm-people"><h3><?= fm_e(fm_t($k . 'people')) ?></h3><?php foreach ((array)($c['people'] ?? []) as $p): ?><div><b><?= fm_s($p[0]) ?></b><span><?= fm_s($p[1]) ?></span></div><?php endforeach; ?></div>
    </aside>
  </div>
  <div class="section fm-attrib">
    <div class="fm-note"><svg><use href="#document"/></svg><div><?= fm_e(fm_t($k . 'attribution')) ?></div></div>
    <a class="fm-next reveal" href="/experience/<?= fm_e($next) ?>"><small><?= fm_s($cases[$next]['sector'] ?? '') ?></small><b><?= fm_s($cases[$next]['title'] ?? '') ?></b><?= fm_arrow() ?></a>
  </div>
<?= fm_cta_section(fm_t('home.ctaKicker'), fm_t('home.ctaTitle')) ?>
</main>
<?php require __DIR__ . '/partials/page-end.php'; ?>
