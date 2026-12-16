<?php
/**
 * 3D-блок платформы (тот же, что на главной). Подключение:
 *   $p3dCopy = ['status' => '...', 'title' => '...', 'text' => '...', 'button' => ['href' => '/technology', 'label' => '...']];
 *   require __DIR__ . '/platform3d.php';
 * Кнопка необязательна. Скрипт js/platform3d.js подключается здесь же, на странице блок должен быть один.
 */
$p3dCopy = $p3dCopy ?? [];
?>
  <section class="p3d-band" id="platform-overview">
    <div class="p3d" id="p3d" data-v="<?= fm_e((string)fm_cfg('asset_v')) ?>">
      <div class="p3d-copy">
        <span class="fm-status"><i></i><?= fm_e((string)($p3dCopy['status'] ?? '')) ?></span>
        <h2><?= fm_e((string)($p3dCopy['title'] ?? '')) ?></h2>
        <p><?= fm_e((string)($p3dCopy['text'] ?? '')) ?></p>
<?php if (!empty($p3dCopy['button'])): ?>
        <?= fm_link_button((string)$p3dCopy['button']['href'], (string)$p3dCopy['button']['label'], 'button-accent') ?>
<?php endif; ?>
      </div>
      <div class="p3d-now" aria-live="polite"><small id="p3d-nowK"></small><b id="p3d-nowT"></b><p id="p3d-nowP"></p></div>
      <div class="p3d-box" id="p3d-box">
        <img class="p3d-static" src="<?= fm_e(fm_v('assets/images/platform-3d-' . fm_lang() . '.webp')) ?>" alt="<?= fm_e(fm_t('p3d.static')) ?>" width="1600" height="900" loading="lazy">
        <canvas id="p3d-c" aria-label="<?= fm_e(fm_t('p3d.aria')) ?>"></canvas>
        <div id="p3d-tags"></div>
        <div class="p3d-trend" id="p3d-trend"><small><span><?= fm_e((string)fm_arr('p3d.s')[54]) ?></span><b id="p3d-trV"></b></small><svg viewBox="0 0 160 40" preserveAspectRatio="none" aria-hidden="true"><polyline id="p3d-trL" fill="none" stroke-width="2.2" stroke-linejoin="round"/><line x1="0" x2="160" y1="14" y2="14" stroke="rgba(255,189,23,.55)" stroke-dasharray="3 3"/></svg></div>
        <div class="p3d-tip" id="p3d-tip"></div>
        <div class="p3d-hint" id="p3d-hint"><?= fm_e(fm_t('p3d.hint')) ?></div>
      </div>
      <nav class="p3d-steps" id="p3d-steps" aria-label="<?= fm_e(fm_t('home.chainTitle')) ?>"></nav>
    </div>
    <p class="section p3d-note"><?= fm_e(fm_t('p3d.note')) ?></p>
    <script type="application/json" id="p3d-i18n"><?= json_encode(fm_arr('p3d'), JSON_UNESCAPED_UNICODE | JSON_HEX_TAG | JSON_HEX_AMP) ?></script>
    <script src="<?= fm_e(fm_v('js/platform3d.js')) ?>" defer></script>
  </section>
