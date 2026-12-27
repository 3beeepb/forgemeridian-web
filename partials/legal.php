<?php
declare(strict_types=1);

require_once dirname(__DIR__) . '/api/bootstrap.php';

$doc = isset($fmLegalDoc) ? (string)$fmLegalDoc : '';
if (!in_array($doc, fm_legal_ids(), true)) {
    require dirname(__DIR__) . '/404.php';
    return;
}

$block = fm_path('legal.docs.' . $doc);
if (!is_array($block)) {
    require dirname(__DIR__) . '/404.php';
    return;
}

$fmPage = 'legal';
$fmDoc = $doc;
$fmBodyClass = 'subpage';
$docTitle = (string)($block['title'] ?? '');
$updatedKey = isset($block['updated']) ? 'legal.docs.' . $doc . '.updated' : 'legal.updated';
$fmTitle = $docTitle . ' | ' . (string)fm_cfg('site_name');
$fmDescription = (string)($block['intro'] ?? $docTitle);
$fmCanonicalPath = '/' . $doc;
$fmRobots = 'index, follow';

$nav = [
    'privacy' => ['icon' => 'shield', 'key' => 'ui.privacyPolicy'],
    'personal-data' => ['icon' => 'document', 'key' => 'ui.personalData'],
    'terms' => ['icon' => 'document', 'key' => 'ui.termsUse'],
    'cookies' => ['icon' => 'cookie', 'key' => 'ui.cookiePolicy'],
];

require __DIR__ . '/head.php';
require __DIR__ . '/header.php';
?>
<main class="legal-shell">
  <aside class="legal-nav" aria-label="<?= fm_e(fm_t('ui.legalNavAria')) ?>" data-i18n-aria="ui.legalNavAria">
<?php foreach ($nav as $id => $item): ?>
    <a class="<?= $id === $doc ? 'active' : '' ?>" href="/<?= fm_e($id) ?>" data-document="<?= fm_e($id) ?>">
      <svg><use href="#<?= fm_e($item['icon']) ?>"/></svg>
      <span data-i18n="<?= fm_e($item['key']) ?>"><?= fm_e(fm_t($item['key'])) ?></span>
      <svg class="last dir-flip" viewBox="0 0 24 24"><use href="#chevron"/></svg>
    </a>
<?php endforeach; ?>
  </aside>
  <article class="legal-content">
    <label class="legal-select-label">
      <span class="visually-hidden" data-i18n="ui.selectDoc"><?= fm_e(fm_t('ui.selectDoc')) ?></span>
      <select class="legal-mobile-select" aria-label="<?= fm_e(fm_t('ui.selectDoc')) ?>" data-i18n-aria="ui.selectDoc">
<?php foreach ($nav as $id => $item): ?>
        <option value="<?= fm_e($id) ?>"<?= $id === $doc ? ' selected' : '' ?> data-i18n="<?= fm_e($item['key']) ?>"><?= fm_e(fm_t($item['key'])) ?></option>
<?php endforeach; ?>
      </select>
    </label>
    <div class="legal-head">
      <div>
        <p class="eyebrow"><span></span><b data-i18n="ui.legal"><?= fm_e(fm_t('ui.legal')) ?></b></p>
        <h1 id="legal-title"><?= fm_e($docTitle) ?></h1>
        <p id="legal-updated" data-i18n="<?= fm_e($updatedKey) ?>"><?= fm_e(fm_t($updatedKey)) ?></p>
      </div>
      <div class="legal-actions">
        <button type="button" data-print><svg><use href="#print"/></svg><span data-i18n="ui.print"><?= fm_e(fm_t('ui.print')) ?></span></button>
        <button type="button" data-pdf><svg><use href="#download"/></svg><span data-i18n="ui.savePdf"><?= fm_e(fm_t('ui.savePdf')) ?></span></button>
      </div>
    </div>
    <p class="legal-intro" id="legal-intro"><?= fm_e((string)($block['intro'] ?? '')) ?></p>
    <div class="legal-sections" id="legal-sections">
<?php foreach (($block['sections'] ?? []) as $index => $section): ?>
      <article>
        <span><?= (int)$index + 1 ?></span>
        <div>
          <h2><?= fm_e((string)($section['title'] ?? '')) ?></h2>
          <p><?= fm_e(fm_interpolate((string)($section['body'] ?? ''))) ?></p>
        </div>
      </article>
<?php endforeach; ?>
    </div>
  </article>
</main>
<?php require __DIR__ . '/footer.php'; ?>
<?php require __DIR__ . '/menu.php'; ?>
<?php require __DIR__ . '/contact-dialog.php'; ?>
<?php require __DIR__ . '/end.php'; ?>
