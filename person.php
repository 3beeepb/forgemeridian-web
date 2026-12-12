<?php
declare(strict_types=1);

require_once __DIR__ . '/api/bootstrap.php';

$role = strtolower(trim((string)($_GET['role'] ?? '')));
$roleMap = fm_role_map();
if ($role !== '') {
    $id = $roleMap[$role] ?? '';
} else {
    $id = trim((string)($_GET['id'] ?? ''));
    $knownRole = fm_person_role($id);
    if ($knownRole !== null) {
        $role = $knownRole;
    }
}
$person = $id === '' ? null : fm_person($id);
if ($person === null || ($role !== '' && !isset($roleMap[$role]))) {
    require __DIR__ . '/404.php';
    return;
}

$copy = fm_person_i18n($person);
$extra = ['{name}' => (string)($person['name'] ?? '')];
$fmPage = 'person';
$fmBodyClass = 'person-page';
$fmTitle = (string)($person['name'] ?? '') . ' | ' . (string)fm_cfg('site_name');
$fmDescription = (string)($copy['contactIntro'] ?? $fmTitle);
$fmCanonicalPath = $role !== '' ? '/' . $role : fm_person_public_path((string)$person['id']);
$fmRobots = 'index, follow';
$qr = fm_person_qr($person);
$photo = fm_person_photo($person);
$lang = fm_lang();
$fmHasBio = false;
$fmHasHighlights = false;
foreach (($person['i18n'] ?? []) as $block) {
    if (!is_array($block)) {
        continue;
    }
    if (trim((string)($block['bio'] ?? '')) !== '') {
        $fmHasBio = true;
    }
    if (!empty($block['highlights']) && is_array($block['highlights'])) {
        $fmHasHighlights = true;
    }
}
$fmHighlights = $copy['highlights'] ?? [];
if (!is_array($fmHighlights)) {
    $fmHighlights = [];
}

require __DIR__ . '/partials/head.php';
require __DIR__ . '/partials/header.php';
?>
<main class="person-shell">
  <section class="profile-panel">
    <div class="profile-topline">
      <span data-i18n="ui.peopleContact"><?= fm_e(fm_t('ui.peopleContact')) ?></span>
      <span><?= fm_e((string)($person['org'] ?? fm_cfg('site_name'))) ?></span>
    </div>
    <div class="profile-wave" aria-hidden="true"></div>
    <div class="profile-main">
      <div class="profile-avatar<?= $photo ? ' has-photo' : '' ?>"><?php if ($photo): ?><span><img src="<?= fm_e($photo) ?>" alt="<?= fm_e((string)($copy['name'] ?? $person['name'] ?? '')) ?>"></span><?php else: ?><?= fm_e((string)($person['initials'] ?? '')) ?><?php endif; ?><i></i></div>
      <h1 data-person="name"><?= fm_e((string)($copy['name'] ?? $person['name'] ?? '')) ?></h1>
      <p data-person="role"><?= fm_e((string)($copy['role'] ?? '')) ?></p>
      <div class="profile-langs">
<?php foreach (fm_languages() as $code => $meta): ?>
        <button type="button" data-lang="<?= fm_e($code) ?>" class="<?= $code === $lang ? 'active' : '' ?>"><?= fm_e((string)$meta['short']) ?></button>
<?php endforeach; ?>
      </div>
      <blockquote class="profile-quote" data-person="quote"><?= fm_e((string)($copy['quote'] ?? '')) ?></blockquote>
    </div>
    <div class="profile-foot" data-person-br="profileFoot"><?= nl2br(fm_e((string)($copy['profileFoot'] ?? '')), false) ?></div>
  </section>
  <section class="contact-panel">
    <div class="contact-kicker">
      <span data-i18n="ui.getInTouch"><?= fm_e(fm_t('ui.getInTouch')) ?></span>
      <span><?= fm_e((string)($person['org'] ?? fm_cfg('site_name'))) ?></span>
    </div>
    <h2 data-person="contactHero"><?= fm_e((string)($copy['contactHero'] ?? '')) ?></h2>
    <p class="contact-intro" data-person="contactIntro"><?= fm_e((string)($copy['contactIntro'] ?? '')) ?></p>
<?php if ($fmHasBio): ?>
    <div class="person-about" id="person-about"<?= trim((string)($copy['bio'] ?? '')) === '' ? ' hidden' : '' ?>>
      <p data-i18n="ui.personAbout"><?= fm_e(fm_t('ui.personAbout')) ?></p>
      <p data-person="bio"><?= fm_e((string)($copy['bio'] ?? '')) ?></p>
    </div>
<?php endif; ?>
<?php if ($fmHasHighlights): ?>
    <div class="person-highlights" id="person-highlights-wrap"<?= $fmHighlights === [] ? ' hidden' : '' ?>>
      <p data-i18n="ui.personHighlights"><?= fm_e(fm_t('ui.personHighlights')) ?></p>
      <div id="person-highlights">
<?php foreach ($fmHighlights as $item): ?>
<?php if (!is_array($item)) { continue; } ?>
        <article>
          <h3><?= fm_e((string)($item['title'] ?? '')) ?></h3>
<?php if (trim((string)($item['meta'] ?? '')) !== ''): ?>
          <small><?= fm_e((string)$item['meta']) ?></small>
<?php endif; ?>
          <p><?= fm_e((string)($item['text'] ?? '')) ?></p>
        </article>
<?php endforeach; ?>
      </div>
    </div>
<?php endif; ?>
    <div class="action-grid">
<?php if (($person['phone'] ?? '') !== ''): ?>
      <a class="action-card" href="tel:<?= fm_e((string)$person['phone']) ?>"><svg><use href="#phone"/></svg><strong data-i18n="ui.call"><?= fm_e(fm_t('ui.call')) ?></strong><small data-i18n="ui.callSmall"><?= fm_e(fm_t('ui.callSmall')) ?></small><svg class="circle-arrow dir-flip"><use href="#arrow"/></svg></a>
<?php endif; ?>
<?php if (($person['messageUrl'] ?? '') !== ''): ?>
      <a class="action-card" href="<?= fm_e((string)$person['messageUrl']) ?>" target="_blank" rel="noopener"><svg><use href="#message"/></svg><strong data-i18n="ui.message"><?= fm_e(fm_t('ui.message')) ?></strong><small data-i18n="ui.messageSmall"><?= fm_e(fm_t('ui.messageSmall')) ?></small><svg class="circle-arrow dir-flip"><use href="#arrow"/></svg></a>
<?php endif; ?>
<?php if (($person['email'] ?? '') !== ''): ?>
      <a class="action-card" href="mailto:<?= fm_e((string)$person['email']) ?>"><svg><use href="#mail"/></svg><strong data-i18n="ui.email"><?= fm_e(fm_t('ui.email')) ?></strong><small data-i18n="ui.emailSmall"><?= fm_e(fm_t('ui.emailSmall')) ?></small><svg class="circle-arrow dir-flip"><use href="#arrow"/></svg></a>
<?php endif; ?>
      <button class="action-card" type="button" data-vcard><svg><use href="#user-plus"/></svg><strong data-i18n="ui.saveContact"><?= fm_e(fm_t('ui.saveContact')) ?></strong><small data-i18n="ui.saveSmall"><?= fm_e(fm_t('ui.saveSmall')) ?></small><svg class="circle-arrow dir-flip"><use href="#arrow"/></svg></button>
    </div>
<?php
$fmPhoneDigits = preg_replace('/\D+/', '', (string)($person['phone'] ?? '')) ?? '';
$fmWhatsappUrl = trim((string)($person['whatsapp'] ?? ''));
if ($fmWhatsappUrl === '' && $fmPhoneDigits !== '') {
    $fmWhatsappUrl = 'https://wa.me/' . $fmPhoneDigits;
}
$fmSocialLinks = [];
$fmTelegramUrl = trim((string)($person['telegram'] ?? ''));
if ($fmTelegramUrl !== '') {
    $fmSocialLinks[] = ['url' => $fmTelegramUrl, 'icon' => 'telegram', 'i18n' => 'ui.telegram'];
}
if ($fmWhatsappUrl !== '') {
    $fmSocialLinks[] = ['url' => $fmWhatsappUrl, 'icon' => 'whatsapp', 'i18n' => 'ui.whatsapp'];
}
$fmLinkedinUrl = trim((string)($person['linkedin'] ?? ''));
if ($fmLinkedinUrl !== '') {
    $fmSocialLinks[] = ['url' => $fmLinkedinUrl, 'icon' => 'linkedin', 'i18n' => 'ui.linkedin'];
}
?>
<?php if ($fmSocialLinks): ?>
    <div class="person-social">
<?php foreach ($fmSocialLinks as $fmSocial): ?>
      <a href="<?= fm_e($fmSocial['url']) ?>" target="_blank" rel="noopener"><svg><use href="#<?= fm_e($fmSocial['icon']) ?>"/></svg><span data-i18n="<?= fm_e($fmSocial['i18n']) ?>"><?= fm_e(fm_t($fmSocial['i18n'])) ?></span></a>
<?php endforeach; ?>
    </div>
<?php endif; ?>
    <div class="responsibilities">
      <p data-i18n="ui.responsibilities"><?= fm_e(fm_t('ui.responsibilities')) ?></p>
      <div class="tags" id="person-tags">
<?php foreach (($copy['tags'] ?? []) as $tag): ?>
        <span class="tag<?= !empty($tag['accent']) ? ' accent' : '' ?>"><svg><use href="#<?= fm_e((string)($tag['icon'] ?? 'chart')) ?>"/></svg><span><?= fm_e((string)($tag['label'] ?? '')) ?></span></span>
<?php endforeach; ?>
      </div>
    </div>
    <div class="details">
      <p data-i18n="ui.contactDetails"><?= fm_e(fm_t('ui.contactDetails')) ?></p>
      <div class="details-grid">
        <div class="detail-column">
          <div class="detail-item"><svg><use href="#location"/></svg><div><strong data-person="region"><?= fm_e((string)($copy['region'] ?? '')) ?></strong><small data-person="regionSmall"><?= fm_e((string)($copy['regionSmall'] ?? '')) ?></small></div></div>
          <div class="detail-item"><svg><use href="#clock"/></svg><div><strong data-person="hours"><?= fm_e((string)($copy['hours'] ?? '')) ?></strong><small data-person="hoursSmall"><?= fm_e((string)($copy['hoursSmall'] ?? '')) ?></small></div></div>
        </div>
        <div class="detail-column">
<?php if (($person['email'] ?? '') !== ''): ?>
          <div class="detail-item"><svg><use href="#mail"/></svg><div><strong><?= fm_e((string)$person['email']) ?></strong><small data-person="emailDetail"><?= fm_e((string)($copy['emailDetail'] ?? '')) ?></small></div></div>
<?php endif; ?>
          <div class="detail-item"><svg><use href="#globe"/></svg><div><strong><a href="<?= fm_e((string)($person['website'] ?? '')) ?>"><?= fm_e((string)($person['websiteLabel'] ?? '')) ?></a></strong><small data-i18n="ui.companyWebsite"><?= fm_e(fm_t('ui.companyWebsite')) ?></small></div></div>
        </div>
<?php if ($qr): ?>
        <div class="qr-card">
          <img src="<?= fm_e($qr) ?>" alt="<?= fm_e(fm_t('ui.qrAlt', '', $extra)) ?>" data-i18n-alt="ui.qrAlt">
          <span data-i18n="ui.scanSave"><?= fm_e(fm_t('ui.scanSave')) ?></span>
        </div>
<?php endif; ?>
      </div>
    </div>
  </section>
</main>
<script type="application/json" id="person-data"><?= json_encode($person, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_HEX_TAG | JSON_HEX_AMP) ?></script>
<?php require __DIR__ . '/partials/menu.php'; ?>
<?php require __DIR__ . '/partials/end.php'; ?>
