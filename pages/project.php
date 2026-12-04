<?php
/** @var string $slug */
$p = projects()[$slug];
$cover = cover_of($slug);
$rest = array_values(array_filter(array_keys($p['images']), fn ($n) => $n !== $cover));
$isMobile = $p['format'] === 'mobile';
[$big] = $p['widths'];

$page = [
    'title'       => $p['name'] . ' — ' . $p['category'],
    'description' => $p['summary'] . ' Proyecto desarrollado por DevLine.',
    'path'        => '/portafolio/' . $slug,
    'image'       => '/assets/img/work/' . $slug . '/' . $cover . '-' . $big . '.webp',
    'og_type'     => 'article',
    'breadcrumbs' => [['Portafolio', '/portafolio'], [$p['name'], '/portafolio/' . $slug]],
    'schema'      => [array_filter([
        '@type'       => 'CreativeWork',
        'name'        => $p['name'],
        'description' => $p['summary'],
        'url'         => abs_url('/portafolio/' . $slug),
        'image'       => abs_url('/assets/img/work/' . $slug . '/' . $cover . '-' . $big . '.webp'),
        'creator'     => ['@id' => org_id()],
        'genre'       => $p['category'],
        'sameAs'      => $p['url'] ?: null,
    ])],
];

$serviceLinks = array_map(
    fn ($s) => '<a class="link" href="' . e(url('/servicios/' . $s)) . '">' . e(services()[$s]['name']) . '</a>',
    array_filter($p['services'], fn ($s) => isset(services()[$s]))
);

partial('top', ['page' => $page]);
?>

<?php partial('page-hero', [
    'crumbs' => [['Portafolio', '/portafolio'], [$p['name'], null]],
    'title'  => e($p['name']) . '<em>.</em>',
    'lead'   => $p['summary'],
]); ?>

<section class="section" style="padding-top: clamp(40px, 5vw, 64px)">
    <div class="container">
        <dl class="project-meta" data-reveal>
            <div><dt class="mono">Cliente</dt><dd><?= e($p['client']) ?></dd></div>
            <div><dt class="mono">Sector</dt><dd><?= e($p['sector']) ?></dd></div>
            <div><dt class="mono">Servicio</dt><dd><?= implode(', ', $serviceLinks) ?></dd></div>
            <div><dt class="mono">Sitio</dt><dd>
                <?php if ($p['url']): ?>
                    <a href="<?= e($p['url']) ?>" target="_blank" rel="noopener"><?= e(preg_replace('#^https?://|/.*$#', '', $p['url'])) ?> ↗</a>
                <?php else: ?>
                    <?= e($p['category']) ?>
                <?php endif; ?>
            </dd></div>
        </dl>

        <div class="project-cover" data-reveal>
            <?php if ($isMobile): ?>
                <div class="gallery gallery--phones">
                    <?php foreach (array_keys($p['images']) as $n): ?>
                        <div class="phone"><?= work_img($slug, $n, '(min-width: 1100px) 16vw, (min-width: 700px) 30vw, 45vw') ?></div>
                    <?php endforeach; ?>
                </div>
            <?php else: ?>
                <div class="frame">
                    <div class="frame__bar" aria-hidden="true"><i></i><i></i><i></i><?php if ($p['url']): ?><span><?= e(preg_replace('#^https?://|/$#', '', $p['url'])) ?></span><?php endif; ?></div>
                    <?= work_img($slug, $cover, '(min-width: 1400px) 1320px, 94vw', '', true) ?>
                </div>
            <?php endif; ?>
        </div>
    </div>
</section>

<section class="section" style="padding-top: 0">
    <div class="container split">
        <div class="split__aside" data-reveal>
            <p class="split__label mono">El proyecto</p>
            <h2 class="split__title">Qué construimos.</h2>
        </div>
        <div>
            <div class="prose" data-reveal>
                <?php foreach ($p['body'] as $para): ?><p><?= e($para) ?></p><?php endforeach; ?>
            </div>
            <ul class="numbered" data-reveal style="margin-top: 40px">
                <?php foreach ($p['scope'] as $item): ?><li><?= e($item) ?></li><?php endforeach; ?>
            </ul>
            <?php if (!empty($p['challenge'])): ?>
                <h3 class="split__title" style="margin-top: 56px">El reto.</h3>
                <div class="prose" style="margin-top: 16px"><p><?= e($p['challenge']) ?></p></div>
            <?php endif; ?>
            <?php if (!empty($p['results'])): ?>
                <h3 class="split__title" style="margin-top: 56px">Resultados.</h3>
                <ul class="numbered" style="margin-top: 16px">
                    <?php foreach ($p['results'] as $r): ?><li><?= e($r) ?></li><?php endforeach; ?>
                </ul>
            <?php endif; ?>
        </div>
    </div>
</section>

<?php if (!$isMobile && $rest): ?>
<section class="section section--tint">
    <div class="container">
        <div class="gallery gallery--2">
            <?php foreach ($rest as $n): ?>
                <div class="frame" data-reveal>
                    <div class="frame__bar" aria-hidden="true"><i></i><i></i><i></i></div>
                    <?= work_img($slug, $n, '(min-width: 900px) 46vw, 94vw') ?>
                </div>
            <?php endforeach; ?>
        </div>
    </div>
</section>
<?php endif; ?>

<?php
// Siguiente proyecto (saltando los que tienen página propia)
$keys = array_values(array_filter(array_keys(projects()), fn ($k) => !isset(projects()[$k]['page'])));
$next = $keys[(array_search($slug, $keys, true) + 1) % count($keys)];
?>
<div class="container">
    <a class="next-project" href="<?= e(project_url($next)) ?>">
        <span class="next-project__label mono">Siguiente proyecto</span>
        <span class="next-project__name">
            <?= e(projects()[$next]['name']) ?>
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 17 17 7M8 7h9v9"/></svg>
        </span>
    </a>
</div>

<?php partial('cta'); ?>
<?php partial('bottom'); ?>
