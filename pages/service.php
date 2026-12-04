<?php
/** @var string $slug */
$s = services()[$slug];
$all = array_keys(services());
$related = array_values(array_filter($s['projects'], fn ($p) => isset(projects()[$p])));

$page = [
    'title'       => $s['title'],
    'description' => $s['meta'],
    'path'        => '/servicios/' . $slug,
    'breadcrumbs' => [['Servicios', '/servicios'], [$s['name'], '/servicios/' . $slug]],
    'schema'      => [[
        '@type'       => 'Service',
        'name'        => $s['name'],
        'serviceType' => $s['name'],
        'description' => $s['meta'],
        'url'         => abs_url('/servicios/' . $slug),
        'provider'    => ['@id' => org_id()],
        'areaServed'  => ['@type' => 'Country', 'name' => 'Perú'],
    ]],
];
partial('top', ['page' => $page]);
partial('page-hero', [
    'crumbs'  => [['Servicios', '/servicios'], [$s['name'], null]],
    'title'   => e($s['title']) . '<em>.</em>',
    'size'    => 'sm',
    'lead'    => $s['intro'],
    'actions' => '<a class="btn btn--primary" href="' . e(url('/contacto')) . '"><span>Cotizar este servicio</span><svg class="btn__arrow" viewBox="0 0 16 16" aria-hidden="true"><path d="M3.3 8h9.4M8.7 4l4 4-4 4"/></svg></a>',
]);
?>

<section class="section">
    <div class="container split">
        <div class="split__aside" data-reveal>
            <p class="split__label mono"><?= e($s['kicker']) ?></p>
            <h2 class="split__title">Qué incluye.</h2>
        </div>
        <div>
            <ul class="numbered" data-reveal>
                <?php foreach ($s['includes'] as $item): ?>
                    <li><?= e($item) ?></li>
                <?php endforeach; ?>
            </ul>
            <div class="stack" data-reveal>
                <p class="stack__label mono">Tecnologías</p>
                <ul class="stack__list">
                    <?php foreach ($s['stack'] as $t): ?><li><?= e($t) ?></li><?php endforeach; ?>
                </ul>
            </div>
        </div>
    </div>
</section>

<?php if ($related): ?>
<section class="section section--tint">
    <div class="container">
        <header class="section-head" data-reveal>
            <p class="section-head__index mono">Casos <span>/</span> <?= e($s['name']) ?></p>
            <h2 class="section-head__title">Proyectos relacionados.</h2>
        </header>
        <div class="work-grid">
            <?php foreach ($related as $p): ?>
                <?php partial('project-card', ['slug' => $p, 'sizes' => '(min-width: 1000px) 48vw, 100vw']); ?>
            <?php endforeach; ?>
        </div>
    </div>
</section>
<?php endif; ?>

<?php
$next = $all[(array_search($slug, $all, true) + 1) % count($all)];
?>
<div class="container">
    <a class="next-project" href="<?= e(url('/servicios/' . $next)) ?>">
        <span class="next-project__label mono">Siguiente servicio</span>
        <span class="next-project__name">
            <?= e(services()[$next]['name']) ?>
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 17 17 7M8 7h9v9"/></svg>
        </span>
    </a>
</div>

<?php partial('cta'); ?>
<?php partial('bottom'); ?>
