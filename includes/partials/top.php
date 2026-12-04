<?php
/** @var array $page */
$nav = [
    ['Servicios', '/servicios', 'servicios'],
    ['Portafolio', '/portafolio', 'portafolio'],
    ['Nova POS', '/nova-pos', 'nova-pos'],
    ['Nosotros', '/nosotros', 'nosotros'],
    ['Contacto', '/contacto', 'contacto'],
];
$bodyClass = $page['body_class'] ?? '';
?>
<!DOCTYPE html>
<html lang="<?= e(cfg('lang')) ?>">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <script>document.documentElement.classList.add('js')</script>
    <?php render_seo($page); ?>

    <meta name="theme-color" content="#F3F3F0">
    <link rel="icon" href="<?= e(url('/favicon.svg')) ?>" type="image/svg+xml">
    <link rel="apple-touch-icon" href="<?= e(url('/assets/img/brand/apple-touch-icon.png')) ?>">

    <link rel="preload" href="<?= e(url('/assets/fonts/jakarta.woff2')) ?>" as="font" type="font/woff2" crossorigin>
    <link rel="stylesheet" href="<?= e(asset('css/app.css')) ?>">
    <?php foreach ($page['preload'] ?? [] as $img): ?>
        <link rel="preload" as="image" href="<?= e($img) ?>" fetchpriority="high">
    <?php endforeach; ?>
</head>
<body class="<?= e($bodyClass) ?>">
<a class="skip-link" href="#contenido">Saltar al contenido</a>

<div class="paper-grid" aria-hidden="true"></div>

<header class="site-header" data-header>
    <div class="container site-header__inner">
        <a class="brand" href="<?= e(url('/')) ?>" aria-label="DevLine, ir al inicio">
            <?php partial('logo'); ?>
            <span class="brand__word">Dev<span>Line</span></span>
        </a>

        <nav class="site-nav" aria-label="Principal">
            <ul>
                <?php foreach ($nav as $i => [$label, $href, $key]): ?>
                    <li>
                        <a href="<?= e(url($href)) ?>"<?= is_active($key) ? ' aria-current="page"' : '' ?>><?= e($label) ?></a>
                    </li>
                <?php endforeach; ?>
            </ul>
        </nav>

        <div class="site-header__actions">
            <a class="btn btn--primary btn--sm" href="<?= e(url('/contacto')) ?>">
                <span>Cotizar proyecto</span>
                <svg class="btn__arrow" viewBox="0 0 16 16" aria-hidden="true"><path d="M3.3 8h9.4M8.7 4l4 4-4 4"/></svg>
            </a>
            <button class="menu-toggle" type="button" aria-expanded="false" aria-controls="mobile-menu" data-menu-toggle>
                <span class="sr-only">Abrir menú</span>
                <span class="menu-toggle__bars" aria-hidden="true"></span>
            </button>
        </div>
    </div>

    <div class="mobile-menu" id="mobile-menu" hidden data-menu>
        <nav class="container" aria-label="Menú móvil">
            <ul>
                <li><a href="<?= e(url('/')) ?>"<?= is_active('') ? ' aria-current="page"' : '' ?>><span class="mono">00</span>Inicio</a></li>
                <?php foreach ($nav as $i => [$label, $href, $key]): ?>
                    <li><a href="<?= e(url($href)) ?>"<?= is_active($key) ? ' aria-current="page"' : '' ?>><span class="mono"><?= sprintf('%02d', $i + 1) ?></span><?= e($label) ?></a></li>
                <?php endforeach; ?>
            </ul>
            <div class="mobile-menu__foot">
                <a href="mailto:<?= e(cfg('email')) ?>"><?= e(cfg('email')) ?></a>
                <a href="<?= e(cfg('whatsapp')) ?>" rel="noopener" target="_blank">WhatsApp <?= e(cfg('phone')) ?></a>
            </div>
        </nav>
    </div>
</header>

<main id="contenido">
