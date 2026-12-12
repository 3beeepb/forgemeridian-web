<?php
declare(strict_types=1);

require_once __DIR__ . '/api/bootstrap.php';
require_once __DIR__ . '/partials/blocks.php';

$fmPage = 'home';
$fmBodyClass = '';
$fmTitle = fm_t('meta.homeTitle');
$fmDescription = fm_t('meta.homeDescription');
$fmCanonicalPath = '/';
$fmRobots = 'index, follow';
$email = (string)fm_cfg('email');
$phoneDisplay = (string)fm_cfg('phone_display');
$phoneTel = (string)fm_cfg('phone_tel');
$mapLat = (float)fm_cfg('map_lat', 0);
$mapLng = (float)fm_cfg('map_lng', 0);
$mapZoom = (int)fm_cfg('map_zoom', 12);
$mapHl = fm_lang();
$mapQuery = rawurlencode($mapLat . ',' . $mapLng);
$mapLink = 'https://www.google.com/maps/search/?api=1&query=' . $mapQuery;
// Фрейм Google Maps тянет скрипт с maps.gstatic.com. Этот хост здесь резолвится в локальный адрес, и Chrome скрипт блокирует — карта пустая.
// Тайлы mt*.google.com открываются напрямую и рисуются как картинки.
$mapTiles = [];
$mapCols = 0;
$mapPinX = 0.0;
$mapPinY = 0.0;
if ($mapLat !== 0.0 && $mapLng !== 0.0) {
    $mapZoom = max(1, min(18, $mapZoom));
    $mapN = 2 ** $mapZoom;
    $mapX = ($mapLng + 180.0) / 360.0 * $mapN;
    $mapLatRad = deg2rad($mapLat);
    $mapY = (1.0 - log(tan($mapLatRad) + 1 / cos($mapLatRad)) / M_PI) / 2.0 * $mapN;
    $tileX = (int)floor($mapX);
    $tileY = (int)floor($mapY);
    $colFrom = -4;
    $colTo = 4;
    $rowFrom = -1;
    $rowTo = 1;
    $mapCols = $colTo - $colFrom + 1;
    $mapPinX = (-$colFrom + ($mapX - $tileX)) * 256;
    $mapPinY = (-$rowFrom + ($mapY - $tileY)) * 256;
    for ($dy = $rowFrom; $dy <= $rowTo; $dy++) {
        for ($dx = $colFrom; $dx <= $colTo; $dx++) {
            $x = $tileX + $dx;
            $y = $tileY + $dy;
            $mapTiles[] = 'https://mt' . (($x + $y) & 3) . '.google.com/vt/lyrs=m&hl=' . rawurlencode($mapHl) . '&x=' . $x . '&y=' . $y . '&z=' . $mapZoom;
        }
    }
}
$socials = [];
foreach ([
    'social_telegram' => ['icon' => 'telegram', 'label' => 'Telegram'],
    'social_linkedin' => ['icon' => 'linkedin', 'label' => 'LinkedIn'],
    'social_x' => ['icon' => 'message', 'label' => 'X.com'],
	'social_facebook' => ['icon' => 'message', 'label' => 'Facebook'],
] as $key => $meta) {
    $url = trim((string)fm_cfg($key, ''));
    if ($url === '' || preg_match('#^https?://(t\.me|linkedin\.com|x\.com|facebook\.com)/?$#i', $url)) {
        continue;
    }
    $socials[] = ['url' => $url, 'icon' => $meta['icon'], 'label' => $meta['label']];
}

require __DIR__ . '/partials/head.php';
require __DIR__ . '/partials/header.php';
?>
<main>
  <section class="hero" id="platform">
    <img class="hero-image" src="<?= fm_e(fm_v(fm_img('hero', 'src'))) ?>" alt="<?= fm_e(fm_img('hero', 'alt')) ?>" data-i18n-img="images.hero">
    <div class="hero-scrim"></div>
    <div class="contour-lines" aria-hidden="true"></div>
    <div class="hero-copy reveal">
      <p class="eyebrow"><span></span><b data-i18n="ui.eyebrow"><?= fm_e(fm_t('ui.eyebrow')) ?></b></p>
      <h1><span data-i18n="ui.heroLine1"><?= fm_e(fm_t('ui.heroLine1')) ?></span><br><em data-i18n="ui.heroLine2"><?= fm_e(fm_t('ui.heroLine2')) ?></em></h1>
      <p class="hero-lead" data-i18n="ui.heroLead"><?= fm_e(fm_t('ui.heroLead')) ?></p>
      <div class="hero-buttons">
        <button class="button button-accent" type="button" data-open-contact><span data-i18n="ui.discuss"><?= fm_e(fm_t('ui.discuss')) ?></span><svg class="dir-flip" viewBox="0 0 24 24"><use href="#arrow"/></svg></button>
        <a class="button button-ghost" href="/how-we-work"><svg><use href="#play"/></svg><span data-i18n="ui.seeHow"><?= fm_e(fm_t('ui.seeHow')) ?></span></a>
      </div>
      <div class="value-strip">
        <div><svg><use href="#chart"/></svg><span data-i18n="ui.value1"><?= fm_e(fm_t('ui.value1')) ?></span></div>
        <div><svg><use href="#leaf"/></svg><span data-i18n="ui.value2"><?= fm_e(fm_t('ui.value2')) ?></span></div>
        <div><svg><use href="#shield"/></svg><span data-i18n="ui.value3"><?= fm_e(fm_t('ui.value3')) ?></span></div>
      </div>
    </div>

    <div class="ops-panel reveal" aria-label="<?= fm_e(fm_t('ui.opsLabel')) ?>" data-i18n-aria="ui.opsLabel">
      <div class="ops-top">
        <div><span class="live-dot"></span><span data-i18n="ui.liveOperation"><?= fm_e(fm_t('ui.liveOperation')) ?></span></div>
        <span class="fm-ops-tag"><span data-i18n="demo.plant"><?= fm_e(fm_t('demo.plant')) ?></span></span>
      </div>
      <div class="metrics">
        <article><span class="metric-icon"><svg><use href="#bolt"/></svg></span><div><small data-i18n="ui.generation"><?= fm_e(fm_t('ui.generation')) ?></small><strong data-i18n="demo.gen"><?= fm_e(fm_t('demo.gen')) ?></strong><em data-i18n="demo.genDelta"><?= fm_e(fm_t('demo.genDelta')) ?></em></div></article>
        <article><span class="metric-icon"><svg><use href="#gauge"/></svg></span><div><small data-i18n="ui.efficiency"><?= fm_e(fm_t('ui.efficiency')) ?></small><strong data-i18n="demo.eff"><?= fm_e(fm_t('demo.eff')) ?></strong><em data-i18n="demo.effDelta"><?= fm_e(fm_t('demo.effDelta')) ?></em></div></article>
        <article><span class="metric-icon"><svg><use href="#chart"/></svg></span><div><small data-i18n="ui.forecast"><?= fm_e(fm_t('ui.forecast')) ?></small><strong data-i18n="demo.forecastValue"><?= fm_e(fm_t('demo.forecastValue')) ?></strong><em class="neutral" data-i18n="ui.vsPlan"><?= fm_e(fm_t('ui.vsPlan')) ?></em></div></article>
      </div>
      <div class="chart-card">
        <div class="chart-head">
          <span data-i18n="ui.gridLoad"><?= fm_e(fm_t('ui.gridLoad')) ?></span>
          <div>
            <span class="fm-ops-tag active"><?= fm_e(fm_t('demo.h24')) ?></span>
          </div>
        </div>
        <svg class="live-chart" width="100%" height="120" viewBox="0 0 720 180" role="img" aria-label="<?= fm_e(fm_t('ui.chartLabel')) ?>" data-i18n-aria="ui.chartLabel">
          <defs><linearGradient id="area" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#ffbd17" stop-opacity=".55"/><stop offset="1" stop-color="#ffbd17" stop-opacity="0"/></linearGradient></defs>
          <g class="grid"><path d="M0 30H720M0 70H720M0 110H720M0 150H720"/><path d="M90 0V160M180 0V160M270 0V160M360 0V160M450 0V160M540 0V160M630 0V160"/></g>
          <path class="area" d="M0 130C50 90 80 100 120 124S190 110 230 85 300 104 350 74 420 48 465 82 540 100 590 62 660 38 720 69V160H0Z"/>
          <path class="line" d="M0 130C50 90 80 100 120 124S190 110 230 85 300 104 350 74 420 48 465 82 540 100 590 62 660 38 720 69"/>
          <path class="forecast-line" d="M590 62C660 38 690 48 720 69"/>
          <circle class="pulse-point" cx="465" cy="82" r="5"/>
        </svg>
        <div class="chart-labels"><span>00:00</span><span>04:00</span><span>08:00</span><span>12:00</span><span>16:00</span><span>20:00</span><span>24:00</span></div>
      </div>
      <div class="ops-bottom">
        <div class="equipment">
          <div class="subhead"><span data-i18n="ui.equipment"><?= fm_e(fm_t('ui.equipment')) ?></span></div>
          <div class="equipment-grid">
            <span><i></i><span data-i18n="demo.equip1"><?= fm_e(fm_t('demo.equip1')) ?></span> <b>96%</b></span>
            <span><i></i><span data-i18n="demo.equip2"><?= fm_e(fm_t('demo.equip2')) ?></span> <b>89%</b></span>
            <span class="warning"><i></i><span data-i18n="demo.equip3"><?= fm_e(fm_t('demo.equip3')) ?></span> <b>76%</b></span>
            <span><i></i><span data-i18n="demo.equip4"><?= fm_e(fm_t('demo.equip4')) ?></span> <b>93%</b></span>
          </div>
        </div>
        <div class="incident">
          <div class="subhead"><span data-i18n="ui.incident"><?= fm_e(fm_t('ui.incident')) ?></span><b data-i18n="demo.incidentCount"><?= fm_e(fm_t('demo.incidentCount')) ?></b></div>
          <div class="fm-incident-row">
            <span data-i18n="demo.incidentLevel"><?= fm_e(fm_t('demo.incidentLevel')) ?></span>
            <div><strong data-i18n="ui.incidentTitle"><?= fm_e(fm_t('ui.incidentTitle')) ?></strong><small data-i18n="ui.incidentTime"><?= fm_e(fm_t('ui.incidentTime')) ?></small></div>
          </div>
        </div>
      </div>
      <p class="fm-demo-note"><b><?= fm_e(fm_t('demoDisclaimer.eyebrow')) ?></b> <?= fm_e(fm_t('demoDisclaimer.text')) ?></p>
    </div>
  </section>

  <section class="industry-cards fm-ind3" id="industries" aria-label="<?= fm_e(fm_t('home.industriesAria')) ?>">
<?php foreach ([['/power-generation', 'thermal', 'thermal', 'ind1'], ['/renewables', 'solar', 'solar', 'ind2'], ['/industrial', 'industrial', 'industrial-energy', 'ind3']] as [$href, $cls, $icon, $key]): ?>
    <a class="industry-card industry-<?= fm_e($cls) ?> reveal" href="<?= fm_e($href) ?>"><img class="industry-icon" src="/assets/icons/<?= fm_e($icon) ?>.svg" alt=""><div><h3><?= fm_e(fm_t('home.' . $key)) ?></h3><p><?= fm_e(fm_t('home.' . $key . 'Text')) ?></p></div><span class="industry-arrow" aria-hidden="true"><?= fm_arrow() ?></span></a>
<?php endforeach; ?>
  </section>

  <section class="section fm-pad" id="competence">
<?= fm_head_block(fm_t('home.compKicker'), fm_t('home.compTitle'), fm_t('home.compLead')) ?>
<?= fm_competence('home.comp') ?>
  </section>

  <section class="fm-soft fm-pad" id="losses"><div class="section">
<?= fm_head_block(fm_t('home.lossKicker'), fm_t('home.lossTitle'), fm_t('home.lossLead')) ?>
<?= fm_cards(fm_arr('home.loss'), 'light', ['bolt', 'gauge', 'alert', 'clock', 'document', 'layers'], 3) ?>
    <div class="fm-more reveal"><?= fm_link_button('/solutions', fm_t('home.lossCta')) ?></div>
  </div></section>

  <section class="fm-band fm-pad" id="chain">
    <div class="section">
<?= fm_head_block(fm_t('home.chainKicker'), fm_t('home.chainTitle'), fm_t('home.chainLead'), true) ?>
      <ol class="fm-chain">
<?php foreach (fm_arr('home.chain') as $i => $row): ?>
        <li class="reveal"><span><?= str_pad((string)($i + 1), 2, '0', STR_PAD_LEFT) ?></span><h3><?= fm_s($row[0]) ?></h3><p><?= fm_s($row[1]) ?></p></li>
<?php endforeach; ?>
      </ol>
    </div>
  </section>

  <section class="p3d-band" id="platform-overview">
    <div class="p3d" id="p3d" data-v="<?= fm_e((string)fm_cfg('asset_v')) ?>">
      <div class="p3d-copy">
        <span class="fm-status"><i></i><?= fm_e(fm_t('home.platformStatus')) ?></span>
        <h2><?= fm_e(fm_t('home.platformTitle')) ?></h2>
        <p><?= fm_e(fm_t('home.platformLead')) ?></p>
        <?= fm_link_button('/technology', fm_t('home.platformMore'), 'button-accent') ?>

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
    <div class="section p3d-points">
<?php foreach (fm_arr('home.platformPoints') as $pt): ?>
      <div><svg aria-hidden="true"><use href="#check"/></svg><span><?= fm_s($pt) ?></span></div>
<?php endforeach; ?>
    </div>
    <p class="section p3d-note"><?= fm_e(fm_t('p3d.note')) ?></p>
    <script type="application/json" id="p3d-i18n"><?= json_encode(fm_arr('p3d'), JSON_UNESCAPED_UNICODE | JSON_HEX_TAG | JSON_HEX_AMP) ?></script>
    <script src="<?= fm_e(fm_v('js/platform3d.js')) ?>" defer></script>
  </section>

  <section class="fm-band fm-pad" id="value">
    <div class="section">
<?= fm_head_block(fm_t('home.valueKicker'), fm_t('home.valueTitle'), fm_t('home.valueLead'), true) ?>
<?= fm_value_block() ?>
    </div>
  </section>

  <section class="fm-soft fm-pad" id="how-we-work">
    <div class="section">
<?= fm_head_block(fm_t('home.approachKicker'), fm_t('home.approachTitle'), fm_t('home.approachLead')) ?>
      <ol class="fm-route">
<?php foreach (fm_arr('home.approach') as $i => $row): ?>
        <li class="reveal"><span><?= str_pad((string)($i + 1), 2, '0', STR_PAD_LEFT) ?></span><h3><?= fm_s($row[0]) ?></h3><p><?= fm_s($row[1]) ?></p></li>
<?php endforeach; ?>
      </ol>
      <div class="fm-more reveal"><?= fm_link_button('/approach', fm_t('home.approachMore')) ?></div>
    </div>
  </section>

  <section class="section fm-pad" id="plant-rules">
<?= fm_head_block(fm_t('home.securityKicker'), fm_t('home.securityTitle'), fm_t('home.securityLead')) ?>
<?= fm_cards(fm_arr('home.security'), 'plain', ['monitor', 'factory', 'lock', 'users'], 4) ?>
    <div class="fm-more reveal"><?= fm_link_button('/security', fm_t('home.securityMore')) ?></div>
  </section>

  <section class="fm-band fm-pad" id="cases">
    <div class="section">
<?= fm_head_block(fm_t('home.expKicker'), fm_t('home.expTitle'), fm_t('home.expLead'), true) ?>
      <div class="fm-case-grid">
<?php $allCases = fm_cases(); foreach (fm_arr('home.featured') as $cid): if (!isset($allCases[$cid])) { continue; } ?>
        <?= fm_case_card((string)$cid, $allCases[$cid], true) ?>

<?php endforeach; ?>
      </div>
      <div class="fm-more reveal"><?= fm_link_button('/experience', fm_t('home.expMore'), 'button-accent') ?></div>
    </div>
  </section>

  <section class="section fm-pad" id="team">
<?= fm_head_block(fm_t('home.teamKicker'), fm_t('home.teamTitle'), fm_t('home.teamLead')) ?>
<?php $teamById = []; foreach (fm_team() as $tp) { $teamById[(string)$tp['id']] = $tp; } foreach ((array)fm_cfg('team_groups', []) as $groupId => $groupIds): ?>
    <p class="fm-team-label"><?= fm_e(fm_t('pages.company.group.' . $groupId)) ?></p>
    <div class="fm-team-strip fm-team-<?= fm_e((string)$groupId) ?>">
<?php foreach ($groupIds as $pid): if (!isset($teamById[$pid])) { continue; } $person = $teamById[$pid]; $copy = fm_person_i18n($person); $photo = fm_person_photo($person); ?>
      <a class="reveal" href="<?= fm_e(fm_person_public_path((string)$person['id'])) ?>"><?php if ($photo): ?><img src="<?= fm_e($photo) ?>" alt=""><?php else: ?><i></i><?php endif; ?><div><b><?= fm_e((string)($copy['name'] ?? '')) ?></b><span><?= fm_e((string)($copy['role'] ?? '')) ?></span></div></a>
<?php endforeach; ?>
    </div>
<?php endforeach; ?>
    <div class="fm-more reveal"><?= fm_link_button('/company', fm_t('home.teamMore')) ?></div>
  </section>

<?= fm_cta_section(fm_t('home.ctaKicker'), fm_t('home.ctaTitle')) ?>

  <section class="contacts section" id="contacts">
    <div class="section-heading reveal">
      <p class="eyebrow"><span></span><b data-i18n="ui.navContact"><?= fm_e(fm_t('ui.navContact')) ?></b></p>
      <h2 data-i18n="ui.contactsTitle"><?= fm_e(fm_t('ui.contactsTitle')) ?></h2>
      <p data-i18n="ui.legalAddress"><?= fm_e(fm_t('ui.legalAddress')) ?></p>
    </div>
    <div class="contacts-ways reveal">
<?php /* телефон временно скрыт
<?php if ($phoneDisplay !== '' && $phoneTel !== ''): ?>
      <a class="contacts-way" href="tel:<?= fm_e($phoneTel) ?>"><svg><use href="#phone"/></svg><span><?= fm_e($phoneDisplay) ?></span></a>
<?php endif; ?>
*/ ?>
<?php if ($email !== ''): ?>
      <a class="contacts-way" href="mailto:<?= fm_e($email) ?>"><svg><use href="#mail"/></svg><span><?= fm_e($email) ?></span></a>
<?php endif; ?>
    </div>
<?php if ($mapLat !== 0.0 && $mapLng !== 0.0): ?>
    <div class="map-meta reveal">
      <a href="<?= fm_e($mapLink) ?>" target="_blank" rel="noopener noreferrer" data-i18n="ui.openMap"><?= fm_e(fm_t('ui.openMap')) ?></a>
    </div>
    <div class="map-frame reveal">
      <div class="map-mosaic" role="img" aria-label="<?= fm_e(fm_t('ui.legalAddress')) ?>" style="--cols:<?= (int)$mapCols ?>;--pin-x:<?= fm_e(number_format($mapPinX, 2, '.', '')) ?>px;--pin-y:<?= fm_e(number_format($mapPinY, 2, '.', '')) ?>px">
<?php foreach ($mapTiles as $tile): ?>
        <img src="<?= fm_e($tile) ?>" alt="" width="256" height="256" decoding="async" referrerpolicy="no-referrer">
<?php endforeach; ?>
      </div>
      <div class="map-balloon" id="map-balloon" role="dialog" aria-label="<?= fm_e(fm_t('ui.addressLabel')) ?>">
        <button type="button" class="map-balloon-close" id="map-balloon-close" aria-label="<?= fm_e(fm_t('ui.hideAddress')) ?>" data-i18n-aria="ui.hideAddress">
          <svg viewBox="0 0 24 24"><use href="#close"/></svg>
        </button>
        <p class="map-balloon-brand" data-i18n="ui.legalName"><?= fm_e(fm_t('ui.legalName')) ?></p>
        <p class="map-balloon-address" data-i18n="ui.legalAddress"><?= fm_e(fm_t('ui.legalAddress')) ?></p>
<?php /* телефон временно скрыт
<?php if ($phoneDisplay !== '' && $phoneTel !== ''): ?>
        <a class="map-balloon-phone" href="tel:<?= fm_e($phoneTel) ?>"><?= fm_e($phoneDisplay) ?></a>
<?php endif; ?>
*/ ?>
<?php if ($email !== ''): ?>
        <a class="map-balloon-mail" href="mailto:<?= fm_e($email) ?>"><?= fm_e($email) ?></a>
<?php endif; ?>
      </div>
      <button type="button" class="map-balloon-show" id="map-balloon-show" hidden aria-label="<?= fm_e(fm_t('ui.showAddress')) ?>" data-i18n-aria="ui.showAddress">
        <svg><use href="#location"/></svg>
        <span class="visually-hidden" data-i18n="ui.showAddress"><?= fm_e(fm_t('ui.showAddress')) ?></span>
      </button>
    </div>
<?php endif; ?>
<?php if ($socials): ?>
    <div class="contacts-social reveal">
<?php foreach ($socials as $social): ?>
      <a href="<?= fm_e($social['url']) ?>" target="_blank" rel="noopener noreferrer" aria-label="<?= fm_e($social['label']) ?>"><svg><use href="#<?= fm_e($social['icon']) ?>"/></svg></a>
<?php endforeach; ?>
    </div>
<?php endif; ?>
  </section>
</main>
<?php require __DIR__ . '/partials/page-end.php'; ?>
