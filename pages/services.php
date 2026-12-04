<?php
$page = [
    'title'       => 'Servicios de desarrollo de software, web y apps',
    'description' => 'Sistemas a medida, desarrollo web, aplicaciones móviles, software de escritorio y automatización con IA. Conoce los servicios de DevLine para empresas en Perú.',
    'path'        => '/servicios',
    'breadcrumbs' => [['Servicios', '/servicios']],
    'schema'      => [[
        '@type'           => 'ItemList',
        'name'            => 'Servicios de DevLine',
        'itemListElement' => array_values(array_map(
            fn ($slug, $s, $i) => [
                '@type'    => 'ListItem',
                'position' => $i + 1,
                'url'      => abs_url('/servicios/' . $slug),
                'name'     => $s['name'],
            ],
            array_keys(services()), services(), range(0, count(services()) - 1)
        )),
    ]],
];
partial('top', ['page' => $page]);
partial('page-hero', [
    'crumbs' => [['Servicios', null]],
    'title'  => 'Lo que <em>construimos</em> para tu empresa.',
    'lead'   => 'Un mismo equipo se encarga del diseño, el desarrollo y el soporte. Elige por dónde empezar: te ayudamos a definir el alcance correcto para tu negocio.',
]);
?>

<section class="section">
    <div class="container">
        <div class="service-cards">
            <?php $i = 0; foreach (services() as $slug => $s): $i++; ?>
                <article class="service-card" data-reveal>
                    <div class="service-card__top mono"><span><?= sprintf('%02d', $i) ?></span><span><?= e($s['kicker']) ?></span></div>
                    <h2 class="service-card__name"><?= e($s['name']) ?></h2>
                    <p><?= e($s['summary']) ?></p>
                    <ul class="numbered">
                        <?php foreach (array_slice($s['includes'], 0, 3) as $item): ?>
                            <li><?= e($item) ?></li>
                        <?php endforeach; ?>
                    </ul>
                    <span class="service-card__more">
                        Ver servicio
                        <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3.3 8h9.4M8.7 4l4 4-4 4"/></svg>
                    </span>
                    <a class="service-card__cover" href="<?= e(url('/servicios/' . $slug)) ?>" aria-label="<?= e($s['name']) ?>"></a>
                </article>
            <?php endforeach; ?>
            <article class="service-card service-card--cta" data-reveal>
                <div class="service-card__top mono"><span>—</span><span>A medida</span></div>
                <h2 class="service-card__name">¿Necesitas algo distinto?</h2>
                <p>Si tu proyecto no encaja en estas categorías, cuéntanos la idea. Evaluamos la viabilidad y te proponemos el mejor camino.</p>
                <span class="service-card__more">
                    Conversemos
                    <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3.3 8h9.4M8.7 4l4 4-4 4"/></svg>
                </span>
                <a class="service-card__cover" href="<?= e(url('/contacto')) ?>" aria-label="Contactar a DevLine"></a>
            </article>
        </div>
    </div>
</section>

<?php partial('cta'); ?>
<?php partial('bottom'); ?>
