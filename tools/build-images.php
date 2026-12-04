<?php
/**
 * Convierte las capturas de proyectos y fotos del equipo a WebP en varios tamaños.
 *
 * Uso:  php tools/build-images.php "C:/Users/user/Desktop/devline2"
 *
 * Para agregar un proyecto nuevo: añade su carpeta a $projects (origen => slug),
 * vuelve a ejecutar el script y registra el proyecto en includes/data/projects.php.
 */

if (PHP_SAPI !== 'cli') {
    exit("Solo CLI\n");
}

$src = rtrim($argv[1] ?? '', '/\\');
if ($src === '' || !is_dir($src)) {
    exit("Indica la carpeta de origen (la raíz de devline2).\n");
}
$out = dirname(__DIR__) . '/assets/img';

// carpeta origen en PROYECTOS/ => [slug, anchos]
$projects = [
    'CCESSALUD'    => ['ccessalud', [1600, 900]],
    'CCESSALUDAPP' => ['ccessalud-app', [720, 360]],
    'LANCASTER'    => ['lancaster', [1600, 900]],
    'NOVAPOS'      => ['nova-pos', [1600, 900]],
    'PERLITAPE'    => ['perlita', [1600, 900]],
    'RESILAND'     => ['resiland', [1600, 900]],
];

// foto del equipo => [slug, anchos]
$team = [
    'Leandro.png' => ['leandro', [800, 400]],
    'Mishal.png'  => ['mishal', [800, 400]],
    'David.png'   => ['david', [800, 400]],
];

function to_webp(string $file, string $dest, int $width, int $quality = 80): void
{
    $img = @imagecreatefrompng($file) ?: @imagecreatefromjpeg($file);
    if (!$img) {
        fwrite(STDERR, "No se pudo leer $file\n");
        return;
    }
    $w = imagesx($img);
    $h = imagesy($img);
    $nw = min($width, $w);
    $nh = (int) round($h * $nw / $w);
    $res = imagecreatetruecolor($nw, $nh);
    imagecopyresampled($res, $img, 0, 0, 0, 0, $nw, $nh, $w, $h);
    if (!is_dir(dirname($dest))) {
        mkdir(dirname($dest), 0775, true);
    }
    imagewebp($res, $dest, $quality);
    echo sprintf("%-60s %4dx%-4d %5d KB\n", str_replace(dirname(__DIR__) . '/', '', $dest), $nw, $nh, filesize($dest) / 1024);
}

foreach ($projects as $folder => [$slug, $widths]) {
    $files = glob("$src/PROYECTOS/$folder/*.png");
    natsort($files);
    $i = 1;
    foreach ($files as $file) {
        foreach ($widths as $w) {
            to_webp($file, "$out/work/$slug/$i-$w.webp", $w);
        }
        $i++;
    }
}

foreach ($team as $file => [$slug, $widths]) {
    foreach ($widths as $w) {
        to_webp("$src/team/$file", "$out/team/$slug-$w.webp", $w, 82);
    }
}

// Hero: la imagen de los brazos se parte en dos mitades transparentes
// (robot / humano) para animarlas por separado. Recorte vertical: y=300..900.
$hero = dirname(__DIR__) . '/tools/source/hero-brazos.png';
if (is_file($hero)) {
    $srcImg = imagecreatefrompng($hero);
    $y0 = 300; $h = 600; $split = 950; // $split = columna entre ambos dedos
    foreach (['robot' => [0, $split], 'human' => [$split, imagesx($srcImg) - $split]] as $name => [$x, $w]) {
        foreach ([1, 0.55] as $scale) {
            $nw = (int) round($w * $scale); $nh = (int) round($h * $scale);
            $dst = imagecreatetruecolor($nw, $nh);
            imagealphablending($dst, false); imagesavealpha($dst, true);
            imagefill($dst, 0, 0, imagecolorallocatealpha($dst, 0, 0, 0, 127));
            imagecopyresampled($dst, $srcImg, 0, 0, $x, $y0, $nw, $nh, $w, $h);
            imagewebp($dst, "$out/hero/$name-$nw.webp", 82);
            echo "assets/img/hero/$name-$nw.webp\n";
        }
    }
}
