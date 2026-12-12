<?php
declare(strict_types=1);

$homePrefix = $fmPage === 'home' ? '' : '/';
$contactsHref = ($fmPage === 'home' ? '' : '/') . '#contacts';
$casesHref = ($fmPage === 'home' ? '' : '/') . '#cases';
?>
<div class="mobile-menu" aria-hidden="true">
  <button class="mobile-menu-close" type="button" aria-label="<?= fm_e(fm_t('ui.closeMenu')) ?>" data-i18n-aria="ui.closeMenu">
    <svg viewBox="0 0 24 24"><use href="#close"/></svg>
  </button>
  <nav aria-label="<?= fm_e(fm_t('ui.navAria')) ?>" data-i18n-aria="ui.navAria">
    <a href="/solutions" data-i18n="ui.navSolutions"><?= fm_e(fm_t('ui.navSolutions')) ?></a>
    <a href="<?= fm_e($homePrefix) ?>#industries" data-i18n="ui.navIndustries"><?= fm_e(fm_t('ui.navIndustries')) ?></a>
    <a href="/technology" data-i18n="ui.navTechnology"><?= fm_e(fm_t('ui.navTechnology')) ?></a>
    <a href="/experience" data-i18n="ui.navExperience"><?= fm_e(fm_t('ui.navExperience')) ?></a>
    <a href="/company" data-i18n="ui.navCompany"><?= fm_e(fm_t('ui.navCompany')) ?></a>
    <a href="<?= fm_e($homePrefix) ?>#contacts" data-i18n="ui.navContact"><?= fm_e(fm_t('ui.navContact')) ?></a>
  </nav>
<?php if ($fmPage !== 'legal' && $fmPage !== 'person' && $fmPage !== 'company'): ?>
  <button class="button button-accent" type="button" data-open-contact>
    <span data-i18n="ui.discuss"><?= fm_e(fm_t('ui.discuss')) ?></span>
    <svg class="dir-flip"><use href="#arrow"/></svg>
  </button>
<?php endif; ?>
</div>
