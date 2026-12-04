<?php
declare(strict_types=1);

define('ROOT', dirname(__DIR__));
date_default_timezone_set('America/Lima');

$GLOBALS['config']   = require ROOT . '/includes/config.php';
$GLOBALS['services'] = require ROOT . '/includes/data/services.php';
$GLOBALS['projects'] = require ROOT . '/includes/data/projects.php';

/** Valor de configuración. */
function cfg(string $key)
{
    return $GLOBALS['config'][$key] ?? null;
}

function services(): array
{
    return $GLOBALS['services'];
}

function projects(): array
{
    return $GLOBALS['projects'];
}

/** Escapa texto para HTML. */
function e(?string $value): string
{
    return htmlspecialchars((string) $value, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
}

/**
 * Prefijo de la instalación: '' en producción (raíz del dominio) o
 * '/DEVLINE3' en local. Se detecta solo, no hay que configurarlo.
 */
function base_path(): string
{
    static $base = null;
    if ($base === null) {
        $base = rtrim(str_replace('\\', '/', dirname($_SERVER['SCRIPT_NAME'] ?? '/')), '/');
    }
    return $base;
}

/** URL interna relativa a la instalación: url('/servicios'). */
function url(string $path = '/'): string
{
    return base_path() . '/' . ltrim($path, '/');
}

/** URL absoluta pública (canonical, sitemap, Open Graph). */
function abs_url(string $path = '/'): string
{
    return cfg('site_url') . '/' . ltrim($path, '/');
}

/** Recurso estático con versión para caché larga: asset('css/app.css'). */
function asset(string $path): string
{
    $file = ROOT . '/assets/' . ltrim($path, '/');
    $v = is_file($file) ? filemtime($file) : 0;
    return url('/assets/' . ltrim($path, '/')) . '?v=' . $v;
}

/** Ruta actual normalizada, sin prefijo ni barras: '' | 'servicios' | 'portafolio/lancaster'. */
function current_route(): string
{
    $path = parse_url($_SERVER['REQUEST_URI'] ?? '/', PHP_URL_PATH) ?: '/';
    $path = rawurldecode($path);
    $base = base_path();
    if ($base !== '' && strpos($path, $base) === 0) {
        $path = substr($path, strlen($base));
    }
    return trim($path, '/');
}

function is_active(string $section): bool
{
    $route = current_route();
    return $section === '' ? $route === '' : ($route === $section || strpos($route, $section . '/') === 0);
}

/**
 * <img> responsive de un proyecto.
 * $n = número de captura; $sizes = atributo sizes.
 */
function work_img(string $slug, int $n, string $sizes, string $class = '', bool $eager = false): string
{
    $p = projects()[$slug];
    [$big, $small] = $p['widths'];
    $alt = $p['images'][$n] ?? $p['name'];
    $src = fn (int $w) => url("/assets/img/work/$slug/$n-$w.webp");

    $file = ROOT . "/assets/img/work/$slug/$n-$big.webp";
    [$w, $h] = is_file($file) ? getimagesize($file) : [$big, (int) ($big / 2)];

    return sprintf(
        '<img src="%s" srcset="%s %dw, %s %dw" sizes="%s" width="%d" height="%d" alt="%s"%s%s decoding="async">',
        e($src($small)),
        e($src($small)), $small,
        e($src($big)), $big,
        e($sizes),
        $w, $h,
        e($alt),
        $class !== '' ? ' class="' . e($class) . '"' : '',
        $eager ? ' fetchpriority="high"' : ' loading="lazy"'
    );
}

/** URL de la página de un proyecto (algunos, como Nova POS, tienen página propia). */
function project_url(string $slug): string
{
    return url(projects()[$slug]['page'] ?? '/portafolio/' . $slug);
}

/** Número de la captura de portada (la primera de la lista). */
function cover_of(string $slug): int
{
    return (int) array_key_first(projects()[$slug]['images']);
}

/** Renderiza un parcial pasando variables. */
function partial(string $name, array $vars = []): void
{
    extract($vars, EXTR_SKIP);
    require ROOT . '/includes/partials/' . $name . '.php';
}

/** Responde 404 con la página de error. */
function not_found(): void
{
    http_response_code(404);
    require ROOT . '/pages/404.php';
    exit;
}

function redirect(string $path, int $code = 301): void
{
    header('Location: ' . url($path), true, $code);
    exit;
}

require ROOT . '/includes/seo.php';
