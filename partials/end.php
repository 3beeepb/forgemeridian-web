<?php
declare(strict_types=1);

$tokens = fm_tokens();
$clean = [];
foreach ($tokens as $key => $value) {
    $clean[trim($key, '{}')] = $value;
}
?>
<?php if (!$fmCookieConsentSaved): ?>
<section class="cookie-consent" aria-label="<?= fm_e(fm_t('ui.cookieConsent.label')) ?>">
  <p><?= fm_e(fm_t('ui.cookieConsent.text')) ?> <a href="/cookies"><?= fm_e(fm_t('ui.cookiePolicy')) ?></a></p>
  <form class="cookie-consent-actions" method="post">
    <button class="button button-primary" name="cookie_consent" value="accepted"><?= fm_e(fm_t('ui.cookieConsent.accept')) ?></button>
    <button class="button button-ghost" name="cookie_consent" value="essential"><?= fm_e(fm_t('ui.cookieConsent.essential')) ?></button>
  </form>
</section>
<?php endif; ?>
<div class="toast" role="status" aria-live="polite"></div>
<script>window.GM=<?= json_encode(['lang' => fm_lang(), 'langCookie' => (string)fm_cfg('lang_cookie', 'forge-lang'), 'langCookieDays' => (int)fm_cfg('lang_cookie_days', 365), 'v' => (string)fm_cfg('asset_v', '1'), 'page' => $fmPage, 'doc' => $fmDoc ?? '', 'tokens' => $clean, 'toasts' => fm_path('toasts', [])], JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES) ?>;</script>
<script src="<?= fm_e(fm_v('js/settings.js')) ?>"></script>
<script src="<?= fm_e(fm_v('js/main.js')) ?>"></script>
<script src="<?= fm_e(fm_v('widget/forge-meridian-widget.js')) ?>" defer data-page="home" data-api-origin="https://intake.forge-meridian.com"></script>
</body>
</html>

