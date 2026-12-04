<?php
/** sitemap.xml generado a partir de los datos: siempre al día. */
$urls = [
    ['/', '1.0'],
    ['/servicios', '0.9'],
    ['/portafolio', '0.9'],
    ['/nova-pos', '0.8'],
    ['/nosotros', '0.6'],
    ['/contacto', '0.7'],
];
foreach (array_keys(services()) as $s) {
    $urls[] = ['/servicios/' . $s, '0.8'];
}
foreach (projects() as $p => $data) {
    if (!isset($data['page'])) {
        $urls[] = ['/portafolio/' . $p, '0.7'];
    }
}

$lastmod = date('Y-m-d', max(
    filemtime(ROOT . '/includes/data/services.php'),
    filemtime(ROOT . '/includes/data/projects.php'),
    filemtime(ROOT . '/pages/home.php')
));

header('Content-Type: application/xml; charset=utf-8');
echo '<?xml version="1.0" encoding="UTF-8"?>', "\n";
?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
<?php foreach ($urls as [$path, $prio]): ?>
  <url>
    <loc><?= e(abs_url($path)) ?></loc>
    <lastmod><?= $lastmod ?></lastmod>
    <priority><?= $prio ?></priority>
  </url>
<?php endforeach; ?>
</urlset>
