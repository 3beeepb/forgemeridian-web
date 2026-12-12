<?php
declare(strict_types=1);

$homePrefix = $fmPage === 'home' ? '' : '/';
$contactsHref = ($fmPage === 'home' ? '' : '/') . '#contacts';
$casesHref = ($fmPage === 'home' ? '' : '/') . '#cases';
$logoSrc = fm_v(fm_img('logo', 'src'));
$logoAlt = fm_t('images.logo.alt', (string)fm_cfg('site_name'));
$lang = fm_lang();
$langMeta = fm_languages()[$lang] ?? ['short' => strtoupper($lang)];
?>
<header class="site-header">
  <a class="brand" href="/" aria-label="<?= fm_e($logoAlt) ?>">
    <img src="<?= fm_e($logoSrc) ?>" alt="<?= fm_e($logoAlt) ?>" data-i18n-img="images.logo">
  </a>
  <nav class="desktop-nav" aria-label="<?= fm_e(fm_t('ui.navAria')) ?>" data-i18n-aria="ui.navAria">
    <a href="/solutions" data-i18n="ui.navSolutions"><?= fm_e(fm_t('ui.navSolutions')) ?></a>
    <a href="<?= fm_e($homePrefix) ?>#industries" data-i18n="ui.navIndustries"><?= fm_e(fm_t('ui.navIndustries')) ?></a>
    <a href="/technology" data-i18n="ui.navTechnology"><?= fm_e(fm_t('ui.navTechnology')) ?></a>
    <a href="/experience" data-i18n="ui.navExperience"><?= fm_e(fm_t('ui.navExperience')) ?></a>
    <a href="/company" data-i18n="ui.navCompany"><?= fm_e(fm_t('ui.navCompany')) ?></a>
    <a href="<?= fm_e($homePrefix) ?>#contacts" data-i18n="ui.navContact"><?= fm_e(fm_t('ui.navContact')) ?></a>
  </nav>
  <div class="header-actions">
    <div class="language-picker">
      <button class="language-button" type="button" aria-expanded="false" aria-label="<?= fm_e(fm_t('ui.langAria')) ?>" data-i18n-aria="ui.langAria">
        <svg viewBox="0 0 24 24"><use href="#globe"/></svg>
        <span class="current-lang"><?= fm_e((string)$langMeta['short']) ?></span>
        <svg class="mini" viewBox="0 0 24 24"><use href="#chevron"/></svg>
      </button>
      <div class="language-menu" role="menu">
<?php foreach (fm_languages() as $code => $meta): ?>
        <button type="button" data-lang="<?= fm_e($code) ?>" class="<?= $code === $lang ? 'active' : '' ?>"><?= fm_e((string)$meta['label']) ?> <span><?= fm_e((string)$meta['short']) ?></span></button>
<?php endforeach; ?>
      </div>
    </div>
<?php if ($fmPage !== 'legal' && $fmPage !== 'person' && $fmPage !== 'company'): ?>
    <button class="button button-accent desktop-cta" type="button" data-open-contact>
      <span data-i18n="ui.discuss"><?= fm_e(fm_t('ui.discuss')) ?></span>
      <svg class="dir-flip"><use href="#arrow"/></svg>
    </button>
<?php elseif ($fmPage === 'person' && ($person['email'] ?? '') !== ''): ?>
    <a class="button button-primary desktop-cta" href="mailto:<?= fm_e((string)$person['email']) ?>">
      <span data-i18n="ui.bookDemo"><?= fm_e(fm_t('ui.bookDemo')) ?></span>
      <svg class="dir-flip"><use href="#arrow"/></svg>
    </a>
<?php else: ?>
    <a class="button button-primary desktop-cta" href="/#contacts">
      <span data-i18n="ui.getInTouch"><?= fm_e(fm_t('ui.getInTouch')) ?></span>
      <svg class="dir-flip"><use href="#arrow"/></svg>
    </a>
<?php endif; ?>
    <button class="menu-button" type="button" aria-label="<?= fm_e(fm_t('ui.openMenu')) ?>" data-i18n-aria="ui.openMenu" aria-expanded="false">
      <svg viewBox="0 0 24 24"><use href="#menu"/></svg>
    </button>
  </div>
</header>
