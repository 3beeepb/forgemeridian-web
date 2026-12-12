<?php
declare(strict_types=1);

$email = (string)fm_cfg('email');
$area = (string)($fmIndustryArea ?? '');
?>
<dialog class="contact-dialog">
  <button class="dialog-close" type="button" aria-label="<?= fm_e(fm_t('ui.close')) ?>" data-i18n-aria="ui.close"><svg viewBox="0 0 24 24"><use href="#close"/></svg></button>
  <div class="dialog-intro">
    <p class="eyebrow light"><span></span><b data-i18n="ui.contactLabel"><?= fm_e(fm_t('ui.contactLabel')) ?></b></p>
    <h2 data-i18n="ui.formTitle"><?= fm_e(fm_t('ui.formTitle')) ?></h2>
    <p data-i18n="ui.formLead"><?= fm_e(fm_t('ui.formLead')) ?></p>
<?php if ($email !== ''): ?>
    <a class="dialog-intro-mail" href="mailto:<?= fm_e($email) ?>"><svg><use href="#mail"/></svg><span><?= fm_e($email) ?></span></a>
<?php endif; ?>
  </div>
  <form class="contact-form" action="/api/lead.php" method="post" data-email="<?= fm_e($email) ?>">
    <div class="hp-field" aria-hidden="true">
      <label>Website<input type="text" name="website" tabindex="-1" autocomplete="off"></label>
    </div>
    <input type="hidden" name="form_token" value="<?= fm_e(fm_issue_form_token()) ?>">
    <label><span data-i18n="ui.formName"><?= fm_e(fm_t('ui.formName')) ?></span><input name="name" autocomplete="name" required></label>
    <label><span data-i18n="ui.formEmail"><?= fm_e(fm_t('ui.formEmail')) ?></span><input type="email" name="email" autocomplete="email" required></label>
    <label><span data-i18n="ui.formCompany"><?= fm_e(fm_t('ui.formCompany')) ?></span><input name="company" autocomplete="organization" required></label>
    <label><span data-i18n="ui.formArea"><?= fm_e(fm_t('ui.formArea')) ?></span>
      <select name="area">
        <option value="general" data-i18n="ui.areaGeneral"<?= $area === '' ? ' selected' : '' ?>><?= fm_e(fm_t('ui.areaGeneral')) ?></option>
        <option value="thermal" data-i18n="ui.thermal"<?= $area === 'thermal' ? ' selected' : '' ?>><?= fm_e(fm_t('ui.thermal')) ?></option>
        <option value="solar" data-i18n="ui.solar"<?= $area === 'solar' ? ' selected' : '' ?>><?= fm_e(fm_t('ui.solar')) ?></option>
        <option value="gas" data-i18n="ui.gas"<?= $area === 'gas' ? ' selected' : '' ?>><?= fm_e(fm_t('ui.gas')) ?></option>
        <option value="industrial" data-i18n="ui.industrial"<?= $area === 'industrial' ? ' selected' : '' ?>><?= fm_e(fm_t('ui.industrial')) ?></option>
        <option value="software" data-i18n="ui.areaSoftware"<?= $area === 'software' ? ' selected' : '' ?>><?= fm_e(fm_t('ui.areaSoftware')) ?></option>
      </select>
    </label>
    <label class="full"><span data-i18n="ui.formMessage"><?= fm_e(fm_t('ui.formMessage')) ?></span><textarea name="message" rows="4" required></textarea></label>
    <label class="consent full"><input type="checkbox" name="consent" value="1" required><span><span data-i18n="ui.consentBefore"><?= fm_e(fm_t('ui.consentBefore')) ?></span> <a href="/privacy" data-i18n="ui.privacyPolicy"><?= fm_e(fm_t('ui.privacyPolicy')) ?></a>.</span></label>
    <p class="form-status full" data-form-status hidden></p>
    <button class="button button-primary full" type="submit"><span data-i18n="ui.sendRequest"><?= fm_e(fm_t('ui.sendRequest')) ?></span><svg class="dir-flip" viewBox="0 0 24 24"><use href="#arrow"/></svg></button>
  </form>
</dialog>
