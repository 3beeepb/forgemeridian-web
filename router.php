<?php
declare(strict_types=1);

// Локальный аналог .htaccess для `php -S`. На Apache не используется.
$root = __DIR__;
$uri = parse_url($_SERVER['REQUEST_URI'] ?? '/', PHP_URL_PATH) ?: '/';
$path = rawurldecode($uri);

if ($path === '/api/lead.php') {
    require $root . '/api/lead.php';
    return true;
}

if (preg_match('#^/(api|data|partials|tools)(/|$)|^/(README|CHANGELOG)\.md$#', $path)) {
    http_response_code(403);
    echo 'Forbidden';
    return true;
}

if ($path === '/index.php') {
    header('Location: /', true, 301);
    return true;
}

$file = $root . $path;
if ($path !== '/' && is_file($file)) {
    return false;
}

$routes = [
    '#^/privacy/?$#' => '/privacy.php',
    '#^/personal-data/?$#' => '/personal-data.php',
    '#^/terms/?$#' => '/terms.php',
    '#^/cookies/?$#' => '/cookies.php',
    '#^/security/?$#' => '/security.php',
    '#^/company/?$#' => '/company.php',
    '#^/solutions/?$#' => '/solutions.php',
    '#^/technology/?$#' => '/technology.php',
    '#^/approach/?$#' => '/approach.php',
    '#^/experience/?$#' => '/experience.php',
    '#^/careers/?$#' => '/careers.php',
    '#^/power-generation/?$#' => '/power-generation.php',
    '#^/renewables/?$#' => '/renewables.php',
    '#^/industrial/?$#' => '/industrial.php',
    '#^/404/?$#' => '/404.php',
    '#^/humans\.txt$#' => '/humans.php',
    '#^/robots\.txt$#' => '/robots.php',
    '#^/sitemap\.xml$#' => '/sitemap.php',
    '#^/browserconfig\.xml$#' => '/browserconfig.php',
    '#^/site\.webmanifest$#' => '/site.webmanifest.php',
];

if ($path === '/favicon.ico') {
    header('Content-Type: image/x-icon');
    header('Content-Length: ' . (string)filesize($root . '/assets/brand/favicon.ico'));
    readfile($root . '/assets/brand/favicon.ico');
    return true;
}

foreach ($routes as $pattern => $target) {
    if (preg_match($pattern, $path)) {
        require $root . $target;
        return true;
    }
}

if (preg_match('#^/experience/([a-z0-9-]+)/?$#', $path, $match)) {
    $_GET['id'] = $match[1];
    require $root . '/experience-case.php';
    return true;
}

if (preg_match('#^/(gd|ceo|coo|cto|haide|hai|hpo|ptel)/?$#', $path, $match)) {
    $_GET['role'] = $match[1];
    require $root . '/person.php';
    return true;
}

if (preg_match('#^/([a-z0-9-]+)/?$#', $path, $match) && is_file($root . '/data/people/' . $match[1] . '.json')) {
    $_GET['id'] = $match[1];
    require $root . '/person.php';
    return true;
}

if (preg_match('#^/(industries|contacts|how-we-work|plant-rules|cases)/?$#', $path)) {
    require $root . '/index.php';
    return true;
}

if ($path === '/') {
    require $root . '/index.php';
    return true;
}

require $root . '/404.php';
return true;
