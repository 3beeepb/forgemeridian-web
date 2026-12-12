<?php
declare(strict_types=1);

$logoDark = fm_v(fm_img('logoDark', 'src'));
$logoAlt = fm_t('images.logoDark.alt', (string)fm_cfg('site_name'));
?>
<footer class="site-footer">
  <div class="footer-main">
    <a class="footer-brand" href="/">
      <img src="<?= fm_e($logoDark) ?>" alt="<?= fm_e($logoAlt) ?>" data-i18n-img="images.logoDark">
    </a>
    <p class="footer-tagline" data-i18n="ui.footerText"><?= fm_e(fm_t('ui.footerText')) ?></p>
    <div class="footer-links">
      <a href="/solutions"<?= fm_nav_on('solutions') ?> data-i18n="ui.navSolutions"><?= fm_e(fm_t('ui.navSolutions')) ?></a>
      <a href="/technology"<?= fm_nav_on('technology') ?> data-i18n="ui.navTechnology"><?= fm_e(fm_t('ui.navTechnology')) ?></a>
      <a href="/approach"<?= fm_nav_on('approach') ?> data-i18n="ui.navApproach"><?= fm_e(fm_t('ui.navApproach')) ?></a>
      <a href="/experience"<?= fm_nav_on('experience', 'experience-case') ?> data-i18n="ui.navExperience"><?= fm_e(fm_t('ui.navExperience')) ?></a>
      <a href="/company"<?= fm_nav_on('company') ?> data-i18n="ui.navCompany"><?= fm_e(fm_t('ui.navCompany')) ?></a>
      <a href="/careers"<?= fm_nav_on('careers') ?> data-i18n="ui.navCareers"><?= fm_e(fm_t('ui.navCareers')) ?></a>
      <a href="/security"<?= fm_nav_on('security') ?> data-i18n="ui.navSecurity"><?= fm_e(fm_t('ui.navSecurity')) ?></a>
      <a href="/contacts" data-i18n="ui.navContact"><?= fm_e(fm_t('ui.navContact')) ?></a>
    </div>
  </div>
  <div class="footer-bottom">
    <span data-i18n="ui.copyright"><?= fm_e(fm_t('ui.copyright')) ?></span>
    <a href="/privacy" data-i18n="ui.privacy"><?= fm_e(fm_t('ui.privacy')) ?></a>
    <a href="/personal-data" data-i18n="ui.personalData"><?= fm_e(fm_t('ui.personalData')) ?></a>
    <a href="/terms" data-i18n="ui.terms"><?= fm_e(fm_t('ui.terms')) ?></a>
    <a href="/cookies" data-i18n="ui.cookiePolicy"><?= fm_e(fm_t('ui.cookiePolicy')) ?></a>
  </div>
</footer>
