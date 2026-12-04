<?php
/**
 * Front controller: todas las URLs pasan por aquí (ver .htaccess).
 * Mapea rutas limpias a páginas y redirige (301) las URLs del sitio anterior.
 */
// Servidor de desarrollo de PHP (php -S localhost:8765 index.php): servir archivos reales tal cual
if (PHP_SAPI === 'cli-server') {
    $file = __DIR__ . parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH);
    if (is_file($file) && !preg_match('#/(includes|pages|api|storage|tools|docs)/#', $file)) {
        return false;
    }
    $_SERVER['SCRIPT_NAME'] = '/index.php';
}

require __DIR__ . '/includes/bootstrap.php';

$route = current_route();

// Redirección de barra final: /servicios/ -> /servicios
$rawPath = parse_url($_SERVER['REQUEST_URI'] ?? '/', PHP_URL_PATH) ?: '/';
if ($route !== '' && substr($rawPath, -1) === '/') {
    redirect('/' . $route);
}

// URLs del sitio anterior -> nuevas (conserva el posicionamiento ganado)
$legacy = [
    'index'            => '/',
    'index.html'       => '/',
    'index.php'        => '/',
    'servicios.html'   => '/servicios',
    'portafolio.html'  => '/portafolio',
    'proyectos'        => '/portafolio',
    'demos'            => '/portafolio',
    'demos.html'       => '/portafolio',
    'ver-demos'        => '/portafolio',
    'ver-demos.html'   => '/portafolio',
    'nosotros.html'    => '/nosotros',
    'contacto.html'    => '/contacto',
    'nova-pos.html'    => '/nova-pos',
];
if (isset($legacy[$route]) && $legacy[$route] !== '/' . $route) {
    redirect($legacy[$route]);
}

$segments = $route === '' ? [] : explode('/', $route);

switch ($segments[0] ?? '') {
    case '':
        require ROOT . '/pages/home.php';
        break;

    case 'servicios':
        if (count($segments) === 1) {
            require ROOT . '/pages/services.php';
        } elseif (count($segments) === 2 && isset(services()[$segments[1]])) {
            $slug = $segments[1];
            require ROOT . '/pages/service.php';
        } else {
            not_found();
        }
        break;

    case 'portafolio':
        if (count($segments) === 1) {
            require ROOT . '/pages/portfolio.php';
        } elseif (count($segments) === 2 && isset(projects()[$segments[1]])) {
            $slug = $segments[1];
            if (isset(projects()[$slug]['page'])) {
                redirect(projects()[$slug]['page']);
            }
            require ROOT . '/pages/project.php';
        } else {
            not_found();
        }
        break;

    case 'nova-pos':
        count($segments) === 1 ? require ROOT . '/pages/nova-pos.php' : not_found();
        break;

    case 'nosotros':
        count($segments) === 1 ? require ROOT . '/pages/about.php' : not_found();
        break;

    case 'contacto':
        count($segments) === 1 ? require ROOT . '/pages/contact.php' : not_found();
        break;

    case 'sitemap.xml':
        require ROOT . '/pages/sitemap.php';
        break;

    case 'api':
        ($segments[1] ?? '') === 'contacto' && count($segments) === 2
            ? require ROOT . '/api/contact.php'
            : not_found();
        break;

    default:
        not_found();
}
