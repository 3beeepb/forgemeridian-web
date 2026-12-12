<?php
declare(strict_types=1);

require_once __DIR__ . '/api/bootstrap.php';
require_once __DIR__ . '/partials/blocks.php';

$fmPage = 'company';
$fmBodyClass = 'company-page';
$fmTitle = fm_t('pages.company.metaTitle') . ' | ' . (string)fm_cfg('site_name');
$fmDescription = fm_t('pages.company.aboutText');
$fmCanonicalPath = '/company';
$fmRobots = 'index, follow';
$team = fm_team();
$siteHost = (string)parse_url((string)fm_cfg('site_url'), PHP_URL_HOST);
$tones = ['', ' team-avatar-alt', ' team-avatar-warm', ' team-avatar-deep'];
$publicTeam = [];

$chipOf = static function (array $copy): string {
    $tags = $copy['tags'] ?? [];
    if (!is_array($tags)) {
        return '';
    }
    $fallback = '';
    foreach ($tags as $tag) {
        if (!is_array($tag)) {
            continue;
        }
        $label = (string)($tag['label'] ?? '');
        if ($label === '') {
            continue;
        }
        if ($fallback === '') {
            $fallback = $label;
        }
        if (!empty($tag['accent'])) {
            return $label;
        }
    }
    return $fallback;
};

$initialsOf = static function (string $name, string $fallback): string {
    $parts = preg_split('/[\s·]+/u', trim($name)) ?: [];
    $letters = '';
    foreach ($parts as $part) {
        if ($part === '') {
            continue;
        }
        $letters .= mb_strtoupper(mb_substr($part, 0, 1));
        if (mb_strlen($letters) >= 2) {
            break;
        }
    }
    return $letters !== '' ? $letters : $fallback;
};

require __DIR__ . '/partials/head.php';
require __DIR__ . '/partials/header.php';
?>
<main>
  <section class="fm-case-hero fm-company-hero">
    <div class="section fm-split">
      <div class="reveal">
        <p class="eyebrow light"><span></span><b><?= fm_e(fm_t('pages.company.aboutKicker')) ?></b></p>
        <h1><?= fm_e(fm_t('pages.company.aboutTitle')) ?></h1>
      </div>
      <div class="reveal"><p><?= fm_e(fm_t('pages.company.aboutText')) ?></p></div>
    </div>
    <div class="section"><div class="fm-case-facts">
<?php foreach (fm_arr('pages.company.facts') as $f): ?>
      <div><small><?= fm_s($f[0]) ?></small><b><?= fm_s($f[1]) ?></b></div>
<?php endforeach; ?>
    </div></div>
  </section>
  <section class="section fm-pad-s">
<?= fm_head_block(fm_t('pages.company.valuesKicker'), fm_t('pages.company.valuesTitle')) ?>
<?= fm_cards(fm_arr('pages.company.values'), 'plain', [], 3) ?>
  </section>
  <section class="fm-soft fm-pad-s"><div class="section">
<?= fm_head_block(fm_t('pages.company.compKicker'), fm_t('home.compTitle'), fm_t('home.compLead')) ?>
<?= fm_competence('home.comp') ?>
  </div></section>
  <section class="section fm-team-head">
<?= fm_head_block(fm_t('pages.company.teamKicker'), fm_t('pages.company.teamTitle'), fm_t('pages.company.teamLead')) ?>
  </section>
<div class="team-main">
<?php
$teamById = [];
foreach ($team as $tp) { $teamById[(string)$tp['id']] = $tp; }
$index = 0;
foreach ((array)fm_cfg('team_groups', ['all' => array_keys($teamById)]) as $groupId => $groupIds):
?>
  <div class="fm-group-title reveal"><h3><?= fm_e(fm_t('pages.company.group.' . $groupId)) ?></h3><span><?= fm_e(fm_t('pages.company.group.' . $groupId . 'Lead')) ?></span></div>
  <div class="team-grid">
<?php foreach ($groupIds as $pid): if (!isset($teamById[$pid])) { continue; } $person = $teamById[$pid]; $index++;
    $copy = fm_person_i18n($person);
    $id = (string)$person['id'];
    $publicPath = fm_person_public_path($id);
    $name = (string)($copy['name'] ?? $person['name'] ?? '');
    $role = (string)($copy['role'] ?? '');
    $chip = $chipOf($copy);
    $initials = $initialsOf($name, (string)($person['initials'] ?? ''));
    $phone = (string)($person['phone'] ?? '');
    $phoneLabel = (string)($person['phoneLabel'] ?? '');
    if ($phoneLabel === '') {
        $phoneLabel = $phone;
    }
    $email = (string)($person['email'] ?? '');
    $website = (string)($person['website'] ?? '');
    $websiteLabel = (string)($person['websiteLabel'] ?? $website);
    $tone = $tones[$index % count($tones)];
    $photo = fm_person_photo($person);
    $langs = [];
    foreach (($person['i18n'] ?? []) as $code => $block) {
        if (!is_array($block)) {
            continue;
        }
        $langs[$code] = [
            'name' => (string)($block['name'] ?? $person['name'] ?? ''),
            'role' => (string)($block['role'] ?? ''),
            'chip' => $chipOf($block),
            'initials' => $initialsOf((string)($block['name'] ?? $person['name'] ?? ''), (string)($person['initials'] ?? '')),
        ];
    }
    $publicTeam[] = ['id' => $id, 'i18n' => $langs];
?>
    <article class="team-person">
      <div class="team-avatar<?= $photo ? ' has-photo' : fm_e($tone) ?>" aria-hidden="true">
<?php if ($photo): ?>
        <img src="<?= fm_e($photo) ?>" alt="">
<?php else: ?>
        <span data-card="initials" data-member="<?= fm_e($id) ?>"><?= fm_e($initials) ?></span>
<?php endif; ?>
      </div>
      <div class="team-body">
        <div class="team-person-head">
          <div>
            <h3 data-card="name" data-member="<?= fm_e($id) ?>"><?= fm_e($name) ?></h3>
            <span class="team-role" data-card="role" data-member="<?= fm_e($id) ?>"><?= fm_e($role) ?></span>
          </div>
<?php if ($chip !== ''): ?>
          <span class="team-chip" data-card="chip" data-member="<?= fm_e($id) ?>"><?= fm_e($chip) ?></span>
<?php endif; ?>
        </div>
<?php if ($phone !== '' || $email !== '' || $website !== ''): ?>
        <div class="team-details">
<?php if ($phone !== ''): ?>
          <a class="team-detail" href="tel:<?= fm_e($phone) ?>"><svg><use href="#phone"/></svg><span><?= fm_e($phoneLabel) ?></span></a>
<?php endif; ?>
<?php if ($email !== ''): ?>
          <a class="team-detail team-detail-mail" href="mailto:<?= fm_e($email) ?>"><svg><use href="#mail"/></svg><span><?= fm_e($email) ?></span></a>
<?php endif; ?>
<?php if ($phone === '' && $email === '' && $website !== ''): ?>
          <a class="team-detail" href="<?= fm_e($website) ?>"><svg><use href="#globe"/></svg><span><?= fm_e($websiteLabel) ?></span></a>
<?php endif; ?>
        </div>
<?php endif; ?>
        <a class="team-profile" href="<?= fm_e($publicPath) ?>"><small><?= fm_e($siteHost . $publicPath) ?></small><span><span data-i18n="ui.teamOpen"><?= fm_e(fm_t('ui.teamOpen')) ?></span><svg class="dir-flip"><use href="#arrow"/></svg></span></a>
      </div>
    </article>
<?php endforeach; ?>
  </div>
<?php endforeach; ?>
  <p class="team-note"><svg><use href="#shield"/></svg><span data-i18n="ui.teamNote"><?= fm_e(fm_t('ui.teamNote')) ?></span></p>
  <section class="company-contact">
    <h2 data-i18n="ui.getInTouch"><?= fm_e(fm_t('ui.getInTouch')) ?></h2>
    <div class="company-contact-body">
<?php $companyEmail = (string)fm_cfg('email'); if ($companyEmail !== ''): ?>
      <a class="company-contact-mail" href="mailto:<?= fm_e($companyEmail) ?>"><svg><use href="#mail"/></svg><span><?= fm_e($companyEmail) ?></span></a>
<?php endif; ?>
      <button class="button button-primary" type="button" data-open-contact>
        <span data-i18n="ui.discuss"><?= fm_e(fm_t('ui.discuss')) ?></span>
        <svg class="dir-flip" viewBox="0 0 24 24"><use href="#arrow"/></svg>
      </button>
    </div>
  </section>
  <section class="company-legal">
    <h2 data-i18n="ui.legalSectionTitle"><?= fm_e(fm_t('ui.legalSectionTitle')) ?></h2>
<?php $fmRequisitesClass = 'company-legal-body'; require __DIR__ . '/partials/requisites.php'; ?>
  </section>
</div>
</main>
<script type="application/json" id="team-data"><?= json_encode($publicTeam, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_HEX_TAG | JSON_HEX_AMP) ?></script>
<?php require __DIR__ . '/partials/footer.php'; ?>
<?php require __DIR__ . '/partials/menu.php'; ?>
<?php require __DIR__ . '/partials/contact-dialog.php'; ?>
<?php require __DIR__ . '/partials/end.php'; ?>
