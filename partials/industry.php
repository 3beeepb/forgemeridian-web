<?php
declare(strict_types=1);

$catalog = [
    'power-generation' => ['key' => 'thermal', 'path' => '/power-generation', 'image' => '/assets/images/industry-thermal.webp', 'icon' => '/assets/icons/thermal.svg', 'area' => 'thermal'],
    'renewables' => ['key' => 'renewables', 'path' => '/renewables', 'image' => '/assets/images/industry-solar.webp', 'icon' => '/assets/icons/solar.svg', 'area' => 'solar'],
    'industrial' => ['key' => 'industrial', 'path' => '/industrial', 'image' => '/assets/images/industry-industrial-energy.webp', 'icon' => '/assets/icons/industrial-energy.svg', 'area' => 'industrial'],
];

$slug = (string)($fmIndustry ?? '');
$industry = $catalog[$slug] ?? null;
if ($industry === null) {
    http_response_code(404);
    require __DIR__ . '/../404.php';
    return;
}

$key = $industry['key'];
$fmIndustry = $key;
$fmIndustryArea = $industry['area'];
$fmPage = 'industry';
$fmBodyClass = 'industry-page';
$fmTitle = fm_t('industry.' . $key . '.title') . ' | ' . (string)fm_cfg('site_name');
$fmDescription = fm_t('industry.' . $key . '.lead');
$fmCanonicalPath = $industry['path'];
$fmRobots = 'index, follow';

$field = static function (string $name) use ($key): string {
    return 'industry.' . $key . '.' . $name;
};

require __DIR__ . '/head.php';
require __DIR__ . '/header.php';
?>
<main>
  <section class="industry-detail-hero">
    <img class="industry-detail-image" src="<?= fm_e($industry['image']) ?>" alt="<?= fm_e(fm_t($field('title'))) ?>" data-i18n-alt="<?= fm_e($field('title')) ?>">
    <div class="industry-detail-overlay"></div>
    <div class="section">
      <div class="industry-detail-copy reveal">
        <a class="industry-back" href="/industries"><svg viewBox="0 0 24 24"><use href="#arrow"/></svg><span data-i18n="industry.common.back"><?= fm_e(fm_t('industry.common.back')) ?></span></a>
        <img class="industry-detail-icon" src="<?= fm_e($industry['icon']) ?>" alt="">
        <p class="eyebrow light"><span></span><b data-i18n="industry.common.kicker"><?= fm_e(fm_t('industry.common.kicker')) ?></b></p>
        <h1 data-i18n="<?= fm_e($field('title')) ?>"><?= fm_e(fm_t($field('title'))) ?></h1>
        <p data-i18n="<?= fm_e($field('lead')) ?>"><?= fm_e(fm_t($field('lead'))) ?></p>
        <button class="button button-accent" type="button" data-open-contact><span data-i18n="ui.discuss"><?= fm_e(fm_t('ui.discuss')) ?></span><svg class="dir-flip" viewBox="0 0 24 24"><use href="#arrow"/></svg></button>
      </div>
    </div>
  </section>
  <section class="industry-overview section">
    <div>
      <p class="eyebrow"><span></span><b data-i18n="industry.common.overviewKicker"><?= fm_e(fm_t('industry.common.overviewKicker')) ?></b></p>
      <h2 data-i18n="<?= fm_e($field('overviewTitle')) ?>"><?= fm_e(fm_t($field('overviewTitle'))) ?></h2>
      <p data-i18n="<?= fm_e($field('overviewText')) ?>"><?= fm_e(fm_t($field('overviewText'))) ?></p>
    </div>
    <div class="industry-outcomes">
<?php for ($i = 1; $i <= 3; $i++): ?>
      <article><span>0<?= $i ?></span><strong data-i18n="<?= fm_e($field('o' . $i)) ?>"><?= fm_e(fm_t($field('o' . $i))) ?></strong><p data-i18n="<?= fm_e($field('o' . $i . 'Text')) ?>"><?= fm_e(fm_t($field('o' . $i . 'Text'))) ?></p></article>
<?php endfor; ?>
    </div>
  </section>
  <section class="industry-solutions-section">
    <div class="section">
      <div class="section-heading">
        <p class="eyebrow light"><span></span><b data-i18n="industry.common.solutionsKicker"><?= fm_e(fm_t('industry.common.solutionsKicker')) ?></b></p>
        <h2 data-i18n="industry.common.solutionsTitle"><?= fm_e(fm_t('industry.common.solutionsTitle')) ?></h2>
        <p data-i18n="industry.common.solutionsLead"><?= fm_e(fm_t('industry.common.solutionsLead')) ?></p>
      </div>
      <div class="industry-solution-grid">
<?php for ($i = 1; $i <= 4; $i++): ?>
        <article class="industry-solution-card"><span>0<?= $i ?></span><h3 data-i18n="<?= fm_e($field('s' . $i)) ?>"><?= fm_e(fm_t($field('s' . $i))) ?></h3><p data-i18n="<?= fm_e($field('s' . $i . 'Text')) ?>"><?= fm_e(fm_t($field('s' . $i . 'Text'))) ?></p></article>
<?php endfor; ?>
      </div>
    </div>
  </section>
  <section class="industry-delivery section">
    <div>
      <p class="eyebrow"><span></span><b data-i18n="industry.common.deliveryKicker"><?= fm_e(fm_t('industry.common.deliveryKicker')) ?></b></p>
      <h2 data-i18n="industry.common.deliveryTitle"><?= fm_e(fm_t('industry.common.deliveryTitle')) ?></h2>
      <p data-i18n="industry.common.deliveryLead"><?= fm_e(fm_t('industry.common.deliveryLead')) ?></p>
    </div>
    <ol>
<?php for ($i = 1; $i <= 3; $i++): ?>
      <li><span>0<?= $i ?></span><div><b data-i18n="industry.common.step<?= $i ?>"><?= fm_e(fm_t('industry.common.step' . $i)) ?></b><p data-i18n="industry.common.step<?= $i ?>Text"><?= fm_e(fm_t('industry.common.step' . $i . 'Text')) ?></p></div></li>
<?php endfor; ?>
    </ol>
  </section>
  <section class="cta-section section">
    <div>
      <p class="eyebrow light"><span></span><b data-i18n="industry.common.ctaKicker"><?= fm_e(fm_t('industry.common.ctaKicker')) ?></b></p>
      <h2 data-i18n="<?= fm_e($field('cta')) ?>"><?= fm_e(fm_t($field('cta'))) ?></h2>
    </div>
    <button class="button button-accent" type="button" data-open-contact><span data-i18n="ui.discuss"><?= fm_e(fm_t('ui.discuss')) ?></span><svg class="dir-flip" viewBox="0 0 24 24"><use href="#arrow"/></svg></button>
  </section>
</main>
<?php require __DIR__ . '/footer.php'; ?>
<?php require __DIR__ . '/menu.php'; ?>
<?php require __DIR__ . '/contact-dialog.php'; ?>
<?php require __DIR__ . '/end.php'; ?>
