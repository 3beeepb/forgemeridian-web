<?php
declare(strict_types=1);
/**
 * Начало внутренней страницы. Перед подключением задать $fmPage, $fmPageKey, $fmCanonicalPath.
 */
require_once dirname(__DIR__) . '/api/bootstrap.php';
require_once __DIR__ . '/blocks.php';

$fmBodyClass = $fmBodyClass ?? 'fm-subpage';
$fmPageTitle = $fmPageTitle ?? fm_t('pages.' . $fmPageKey . '.metaTitle');
$fmTitle = $fmPageTitle . ' | ' . (string)fm_cfg('site_name');
$fmDescription = $fmDescription ?? fm_t('pages.' . $fmPageKey . '.hero.lead');
$fmRobots = $fmRobots ?? 'index, follow';
$fmP = 'pages.' . $fmPageKey;

require __DIR__ . '/head.php';
require __DIR__ . '/header.php';
