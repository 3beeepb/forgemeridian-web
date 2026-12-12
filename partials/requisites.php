<?php
declare(strict_types=1);

$fmRequisitesClass = $fmRequisitesClass ?? 'legal-requisites';
?>
<div class="<?= fm_e($fmRequisitesClass) ?>">
  <p data-i18n="ui.legalNameFull"><?= fm_e(fm_t('ui.legalNameFull')) ?></p>
  <p data-i18n="ui.legalEntity"><?= fm_e(fm_t('ui.legalEntity')) ?></p>
  <p data-i18n="ui.legalAddress"><?= fm_e(fm_t('ui.legalAddress')) ?></p>
  <p><span data-i18n="ui.legalRegDateLabel"><?= fm_e(fm_t('ui.legalRegDateLabel')) ?></span>: <?= fm_e((string)fm_cfg('legal_reg_date')) ?></p>
  <p><span data-i18n="ui.legalIssuerLabel"><?= fm_e(fm_t('ui.legalIssuerLabel')) ?></span>: <?= fm_e((string)fm_cfg('legal_issuer')) ?></p>
</div>
