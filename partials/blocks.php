<?php
/**
 * Общие блоки страниц Forge Meridian AI.
 * Тексты берутся из locales/*.json, разметка и стили - здесь и в styles/forge.css.
 */
declare(strict_types=1);

function fm_arr(string $key): array
{
    $value = fm_path($key, []);
    return is_array($value) ? $value : [];
}

function fm_s(mixed $value): string
{
    return fm_e(fm_interpolate((string)$value));
}

function fm_arrow(): string
{
    return '<svg class="dir-flip" viewBox="0 0 24 24"><use href="#arrow"/></svg>';
}

function fm_cta_button(string $label = ''): string
{
    $label = $label !== '' ? $label : fm_t('ui.discuss');
    return '<button class="button button-accent" type="button" data-open-contact><span>' . fm_e($label) . '</span>' . fm_arrow() . '</button>';
}

function fm_link_button(string $href, string $label, string $class = 'button-primary'): string
{
    return '<a class="button ' . fm_e($class) . '" href="' . fm_e($href) . '"><span>' . fm_e($label) . '</span>' . fm_arrow() . '</a>';
}

function fm_head_block(string $eyebrow, string $title, string $lead = '', bool $light = false): string
{
    $out = '<div class="fm-head reveal"><div>';
    if ($eyebrow !== '') {
        $out .= '<p class="eyebrow' . ($light ? ' light' : '') . '"><span></span><b>' . fm_s($eyebrow) . '</b></p>';
    }
    $out .= '<h2>' . fm_s($title) . '</h2></div>';
    if ($lead !== '') {
        $out .= '<p>' . fm_s($lead) . '</p>';
    }
    return $out . '</div>';
}

/** Шапка внутренней страницы с фоном-фотографией. */
function fm_page_hero(array $h, string $image, string $extraButtons = ''): string
{
    $out = '<section class="fm-page-hero"><img src="' . fm_e(fm_v($image)) . '" alt=""><div class="fm-page-hero-shade"></div>';
    $out .= '<div class="fm-page-hero-copy reveal">';
    $out .= '<p class="eyebrow light"><span></span><b>' . fm_s($h['kicker'] ?? '') . '</b></p>';
    $out .= '<h1>' . fm_s($h['title'] ?? '') . '</h1>';
    if (!empty($h['lead'])) {
        $out .= '<p>' . fm_s($h['lead']) . '</p>';
    }
    $out .= '<div class="fm-hero-buttons">' . fm_cta_button() . $extraButtons . '</div>';
    return $out . '</div></section>';
}

/**
 * Сетка карточек. $items: [[заголовок, текст, (список строк)], ...]
 * $mode: light | dark | plain
 */
function fm_cards(array $items, string $mode = 'light', array $icons = [], int $cols = 3): string
{
    $out = '<div class="fm-cards fm-cards-' . fm_e($mode) . ' fm-cols-' . $cols . '">';
    foreach ($items as $i => $row) {
        if (!is_array($row)) {
            continue;
        }
        $n = str_pad((string)((int)$i + 1), 2, '0', STR_PAD_LEFT);
        $out .= '<article class="fm-card reveal"><div class="fm-card-top"><b>' . $n . '</b>';
        if (!empty($icons[$i])) {
            $out .= '<svg><use href="#' . fm_e($icons[$i]) . '"/></svg>';
        }
        $out .= '</div><h3>' . fm_s($row[0] ?? '') . '</h3>';
        if (!empty($row[1])) {
            $out .= '<p>' . fm_s($row[1]) . '</p>';
        }
        if (!empty($row[2]) && is_array($row[2])) {
            $out .= '<ul>';
            foreach ($row[2] as $li) {
                $out .= '<li>' . fm_s($li) . '</li>';
            }
            $out .= '</ul>';
        }
        $out .= '</article>';
    }
    return $out . '</div>';
}

/** Пронумерованные шаги в одну колонку номеров. */
function fm_steps(array $items, bool $dark = false): string
{
    $out = '<ol class="fm-steps' . ($dark ? ' fm-steps-dark' : '') . '">';
    foreach ($items as $i => $row) {
        if (!is_array($row)) {
            continue;
        }
        $n = str_pad((string)((int)$i + 1), 2, '0', STR_PAD_LEFT);
        $out .= '<li class="reveal"><span>' . $n . '</span><div><h3>' . fm_s($row[0] ?? '') . '</h3><p>' . fm_s($row[1] ?? '') . '</p>';
        if (!empty($row[2]) && is_array($row[2])) {
            $out .= '<ul>';
            foreach ($row[2] as $li) {
                $out .= '<li>' . fm_s($li) . '</li>';
            }
            $out .= '</ul>';
        }
        $out .= '</div></li>';
    }
    return $out . '</ol>';
}

/** Список с галочками. */
function fm_checks(array $items, bool $light = false): string
{
    $out = '<ul class="fm-checks' . ($light ? ' fm-checks-light' : '') . '">';
    foreach ($items as $item) {
        if (is_array($item)) {
            $out .= '<li><svg><use href="#check"/></svg><div><b>' . fm_s($item[0] ?? '') . '</b><span>' . fm_s($item[1] ?? '') . '</span></div></li>';
        } else {
            $out .= '<li><svg><use href="#check"/></svg><div><span>' . fm_s($item) . '</span></div></li>';
        }
    }
    return $out . '</ul>';
}

/** Схема платформы: источники, слой инженерной аналитики, результат. */
function fm_platform_diagram(array $d): string
{
    $col = static function (array $items, string $class): string {
        $o = '<div class="fm-diagram-col ' . $class . '">';
        foreach ($items as $it) {
            $o .= '<span>' . fm_s($it) . '</span>';
        }
        return $o . '</div>';
    };
    $out = '<div class="fm-diagram reveal" role="img" aria-label="' . fm_s($d['aria'] ?? '') . '">';
    $out .= $col((array)($d['inputs'] ?? []), 'fm-diagram-in');
    $out .= '<div class="fm-diagram-core"><small>' . fm_s($d['coreKicker'] ?? '') . '</small><b>' . fm_s($d['core'] ?? '') . '</b><em>' . fm_s($d['coreItems'] ?? '') . '</em></div>';
    $out .= $col((array)($d['outputs'] ?? []), 'fm-diagram-out');
    $out .= '</div>';
    if (!empty($d['note'])) {
        $out .= '<p class="fm-diagram-note">' . fm_s($d['note']) . '</p>';
    }
    return $out;
}

/** Каталог кейсов: порядок, группы. */
function fm_cases(): array
{
    $items = fm_arr('experience.items');
    $order = fm_arr('experience.order');
    $out = [];
    foreach ($order as $id) {
        if (isset($items[$id]) && is_array($items[$id])) {
            $out[$id] = $items[$id];
        }
    }
    return $out;
}

function fm_case_card(string $id, array $c, bool $dark = false): string
{
    $v = (array)($c['visual'] ?? []);
    $img = (string)($v['image'] ?? '');
    $icon = (string)($v['icon'] ?? 'layers');
    $out = '<a class="fm-case-card' . ($dark ? ' dark' : '') . ' reveal" href="/experience/' . fm_e($id) . '">';
    if ($img !== '') {
        $out .= '<div class="fm-case-media"><img src="' . fm_e(fm_v($img)) . '" alt="' . fm_e(fm_t('experience.common.illustration')) . '"><span><svg><use href="#' . fm_e($icon) . '"/></svg></span><em>' . fm_e(fm_t('experience.common.illustration')) . '</em></div>';
    } else {
        $out .= '<div class="fm-case-media fm-case-media-graphic"><i></i><span><svg><use href="#' . fm_e($icon) . '"/></svg></span></div>';
    }
    $out .= '<div class="fm-case-inner">';
    $out .= '<div class="fm-case-meta"><span>' . fm_s($c['sector'] ?? '') . '</span><b>' . fm_s($c['n'] ?? '') . '</b></div>';
    $out .= '<h3>' . fm_s($c['title'] ?? '') . '</h3>';
    $out .= '<p>' . fm_s($c['summary'] ?? '') . '</p>';
    $out .= '<div class="fm-case-foot"><small>' . fm_s($c['org'] ?? '') . '</small><small>' . fm_s($c['stage'] ?? '') . '</small></div>';
    $out .= '<span class="fm-case-link"><span>' . fm_e(fm_t('experience.common.open')) . '</span>' . fm_arrow() . '</span>';
    return $out . '</div></a>';
}

/** Схема кейса: chain (этапы) или flow (вход, ядро, выход). */
function fm_scheme(array $sc): string
{
    $type = (string)($sc['type'] ?? 'flow');
    $out = '<figure class="fm-scheme fm-scheme-' . fm_e($type) . ' reveal">';
    if (!empty($sc['title'])) {
        $out .= '<figcaption>' . fm_s($sc['title']) . '</figcaption>';
    }
    if ($type === 'chain') {
        $cnt = count((array)($sc['items'] ?? []));
        $out .= '<ol class="fm-n' . ($cnt > 4 ? '3' : (string)max(1, $cnt)) . '">';
        foreach ((array)($sc['items'] ?? []) as $i => $it) {
            $out .= '<li><b>' . str_pad((string)($i + 1), 2, '0', STR_PAD_LEFT) . '</b><span>' . fm_s($it) . '</span></li>';
        }
        $out .= '</ol>';
    } else {
        $col = static function (array $items, string $cls): string {
            $o = '<div class="fm-scheme-col ' . $cls . '">';
            foreach ($items as $it) {
                $o .= '<span>' . fm_s($it) . '</span>';
            }
            return $o . '</div>';
        };
        $out .= '<div class="fm-scheme-grid">' . $col((array)($sc['in'] ?? []), 'in') . '<div class="fm-scheme-core"><span>' . fm_s($sc['core'] ?? '') . '</span></div>' . $col((array)($sc['out'] ?? []), 'out') . '</div>';
    }
    return $out . '</figure>';
}

/** Блок компетенций: три направления с фактами. */
function fm_competence(string $key): string
{
    $out = '<div class="fm-comp">';
    foreach (fm_arr($key) as $i => $c) {
        $out .= '<article class="fm-comp-item reveal"><b>' . str_pad((string)($i + 1), 2, '0', STR_PAD_LEFT) . '</b><h3>' . fm_s($c['t'] ?? '') . '</h3><p>' . fm_s($c['p'] ?? '') . '</p><ul>';
        foreach ((array)($c['facts'] ?? []) as $f) {
            $out .= '<li>' . fm_s($f) . '</li>';
        }
        $out .= '</ul>';
        if (!empty($c['link'])) {
            $out .= '<a href="' . fm_e((string)$c['link']) . '"><span>' . fm_e(fm_t('home.compMore')) . '</span>' . fm_arrow() . '</a>';
        }
        $out .= '</article>';
    }
    return $out . '</div>';
}

/** Блок ценности для собственника. */
function fm_value_block(bool $dark = true): string
{
    $items = fm_arr('home.value');
    $out = '<div class="fm-value">';
    foreach ($items as $i => $row) {
        $out .= '<article class="reveal"><span>' . str_pad((string)($i + 1), 2, '0', STR_PAD_LEFT) . '</span><h3>' . fm_s($row[0] ?? '') . '</h3><p>' . fm_s($row[1] ?? '') . '</p></article>';
    }
    return $out . '</div>';
}

function fm_cta_section(string $kicker, string $title, string $button = ''): string
{
    return '<section class="cta-section section reveal"><div><p class="eyebrow light"><span></span><b>' . fm_s($kicker) . '</b></p><h2>' . fm_s($title) . '</h2></div>' . fm_cta_button($button) . '</section>';
}
