<?php
/**
 * SEO: metaetiquetas, Open Graph y datos estructurados JSON-LD.
 *
 * Cada página define $page antes de incluir el layout:
 *   $page = [
 *     'title'       => 'Título de la página',        // sin " | DevLine"
 *     'description' => 'Entre 120 y 160 caracteres.',
 *     'path'        => '/servicios',                 // ruta canónica
 *     'image'       => '/assets/img/...',            // opcional
 *     'breadcrumbs' => [['Servicios', '/servicios']], // opcional
 *     'schema'      => [ ...nodos JSON-LD extra... ], // opcional
 *     'noindex'     => false,                         // opcional
 *   ];
 */

function org_id(): string
{
    return cfg('site_url') . '/#organization';
}

/** Nodo Organization reutilizado por todas las páginas. */
function schema_organization(): array
{
    return [
        '@type'       => ['Organization', 'ProfessionalService'],
        '@id'         => org_id(),
        'name'        => cfg('name'),
        'url'         => cfg('site_url') . '/',
        'logo'        => abs_url('/assets/img/brand/devline-mark.png'),
        'image'       => abs_url(cfg('og_image')),
        'description' => cfg('description'),
        'email'       => cfg('email'),
        'telephone'   => cfg('phone_e164'),
        'address'     => [
            '@type'           => 'PostalAddress',
            'addressLocality' => cfg('city'),
            'addressCountry'  => cfg('country'),
        ],
        'areaServed'  => [
            ['@type' => 'Country', 'name' => 'Perú'],
            ['@type' => 'Place', 'name' => 'Latinoamérica'],
        ],
        'contactPoint' => [
            '@type'             => 'ContactPoint',
            'contactType'       => 'sales',
            'telephone'         => cfg('phone_e164'),
            'email'             => cfg('email'),
            'availableLanguage' => ['es'],
        ],
        'sameAs'      => array_values(cfg('social')),
    ];
}

function schema_breadcrumbs(array $crumbs): array
{
    $items = [['Inicio', '/']];
    foreach ($crumbs as $c) {
        $items[] = $c;
    }
    $list = [];
    foreach ($items as $i => [$name, $path]) {
        $list[] = [
            '@type'    => 'ListItem',
            'position' => $i + 1,
            'name'     => $name,
            'item'     => abs_url($path),
        ];
    }
    return ['@type' => 'BreadcrumbList', 'itemListElement' => $list];
}

/** Imprime <title>, metas, canonical, Open Graph y JSON-LD. */
function render_seo(array $page): void
{
    $name  = cfg('name');
    $title = isset($page['title']) && $page['title'] !== ''
        ? $page['title'] . ' | ' . $name
        : $name . ' — ' . cfg('tagline');
    $desc  = $page['description'] ?? cfg('description');
    $path  = $page['path'] ?? '/';
    $canon = abs_url($path);
    $image = abs_url($page['image'] ?? cfg('og_image'));
    $type  = $page['og_type'] ?? 'website';

    $graph = [
        schema_organization(),
        [
            '@type'      => 'WebSite',
            '@id'        => cfg('site_url') . '/#website',
            'url'        => cfg('site_url') . '/',
            'name'       => $name,
            'inLanguage' => 'es-PE',
            'publisher'  => ['@id' => org_id()],
        ],
        [
            '@type'      => 'WebPage',
            '@id'        => $canon . '#webpage',
            'url'        => $canon,
            'name'       => $title,
            'description'=> $desc,
            'inLanguage' => 'es-PE',
            'isPartOf'   => ['@id' => cfg('site_url') . '/#website'],
            'about'      => ['@id' => org_id()],
        ],
    ];
    if (!empty($page['breadcrumbs'])) {
        $graph[] = schema_breadcrumbs($page['breadcrumbs']);
    }
    foreach ($page['schema'] ?? [] as $node) {
        $graph[] = $node;
    }

    $robots = !empty($page['noindex']) ? 'noindex, follow' : 'index, follow, max-image-preview:large';
    ?>
    <title><?= e($title) ?></title>
    <meta name="description" content="<?= e($desc) ?>">
    <meta name="robots" content="<?= $robots ?>">
    <link rel="canonical" href="<?= e($canon) ?>">

    <meta property="og:type" content="<?= e($type) ?>">
    <meta property="og:site_name" content="<?= e($name) ?>">
    <meta property="og:locale" content="<?= e(cfg('locale')) ?>">
    <meta property="og:title" content="<?= e($title) ?>">
    <meta property="og:description" content="<?= e($desc) ?>">
    <meta property="og:url" content="<?= e($canon) ?>">
    <meta property="og:image" content="<?= e($image) ?>">
    <meta property="og:image:width" content="1200">
    <meta property="og:image:height" content="630">
    <meta name="twitter:card" content="summary_large_image">
    <meta name="twitter:title" content="<?= e($title) ?>">
    <meta name="twitter:description" content="<?= e($desc) ?>">
    <meta name="twitter:image" content="<?= e($image) ?>">

    <script type="application/ld+json"><?= json_encode(
        ['@context' => 'https://schema.org', '@graph' => $graph],
        JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE | JSON_HEX_TAG
    ) ?></script>
    <?php
}
