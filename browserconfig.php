<?php
declare(strict_types=1);

require_once __DIR__ . '/api/bootstrap.php';

header('Content-Type: application/xml; charset=utf-8');

$color = (string)fm_cfg('theme_color', '#064e47');

echo '<?xml version="1.0" encoding="utf-8"?>' . "\n";
echo "<browserconfig>\n";
echo "  <msapplication>\n";
echo "    <tile>\n";
echo '      <square150x150logo src="/assets/brand/forge-meridian-mark-app-512.png"/>' . "\n";
echo '      <TileColor>' . htmlspecialchars($color, ENT_XML1 | ENT_QUOTES, 'UTF-8') . "</TileColor>\n";
echo "    </tile>\n";
echo "  </msapplication>\n";
echo "</browserconfig>\n";
