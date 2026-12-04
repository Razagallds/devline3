<?php
$page = [
    'title'       => 'Portafolio de proyectos de software y desarrollo web',
    'description' => 'Proyectos reales desarrollados por DevLine: plataformas web, tiendas online, aplicaciones móviles y software de punto de venta para empresas en Perú.',
    'path'        => '/portafolio',
    'breadcrumbs' => [['Portafolio', '/portafolio']],
    'schema'      => [[
        '@type'           => 'ItemList',
        'name'            => 'Portafolio de DevLine',
        'itemListElement' => array_values(array_map(
            fn ($slug, $i) => [
                '@type'    => 'ListItem',
                'position' => $i + 1,
                'url'      => cfg('site_url') . project_url($slug),
                'name'     => projects()[$slug]['name'],
            ],
            array_keys(projects()), range(0, count(projects()) - 1)
        )),
    ]],
];
partial('top', ['page' => $page]);
partial('page-hero', [
    'crumbs' => [['Portafolio', null]],
    'title'  => 'Proyectos <em>reales</em>, en producción.',
    'lead'   => 'Plataformas, tiendas online, apps y software que nuestros clientes usan todos los días. Cada proyecto empezó con una conversación.',
]);

$order = array_keys(projects());
?>

<section class="section">
    <div class="container">
        <div class="work-grid">
            <?php foreach ($order as $i => $slug): ?>
                <?php
                // Ritmo editorial: tarjetas grandes y medianas alternadas
                $variant = in_array($i % 4, [0, 3], true) ? 'lg' : 'sm';
                partial('project-card', [
                    'slug'    => $slug,
                    'variant' => $variant,
                    'heading' => 'h2',
                    'sizes'   => $variant === 'lg' ? '(min-width: 1000px) 58vw, 100vw' : '(min-width: 1000px) 40vw, 100vw',
                ]);
                ?>
            <?php endforeach; ?>
        </div>
    </div>
</section>

<?php partial('cta', ['title' => '¿Tu empresa será el <em>próximo</em> caso?']); ?>
<?php partial('bottom'); ?>
