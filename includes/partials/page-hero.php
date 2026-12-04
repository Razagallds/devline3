<?php
/**
 * Cabecera de páginas internas.
 * @var array  $crumbs  [['Servicios', '/servicios'], ['Desarrollo web', null]]
 * @var string $title   HTML permitido (<em> para el acento)
 * @var string $lead
 * @var string $eyebrow (opcional)
 * @var string $actions (opcional, HTML)
 */
?>
<section class="page-hero">
    <svg class="page-hero__orbit" viewBox="0 0 1440 600" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <ellipse cx="1040" cy="420" rx="560" ry="120" transform="rotate(-9 1040 420)" />
        <ellipse cx="1060" cy="440" rx="500" ry="96" transform="rotate(7 1060 440)" />
        <line x1="1352" y1="150" x2="1352" y2="270" />
        <path class="star" d="M1352 192c.2 5.4 2.9 8.1 8.3 8.3-5.4.2-8.1 2.9-8.3 8.3-.2-5.4-2.9-8.1-8.3-8.3 5.4-.2 8.1-2.9 8.3-8.3Z" />
        <circle class="star star--accent" cx="760" cy="512" r="3" />
    </svg>
    <div class="container">
        <nav class="breadcrumbs mono" aria-label="Ruta de navegación">
            <ol>
                <li><a href="<?= e(url('/')) ?>">Inicio</a></li>
                <?php foreach ($crumbs as $i => [$label, $href]): ?>
                    <li>
                        <?php if ($href && $i < count($crumbs) - 1): ?>
                            <a href="<?= e(url($href)) ?>"><?= e($label) ?></a>
                        <?php else: ?>
                            <span aria-current="page"><?= e($label) ?></span>
                        <?php endif; ?>
                    </li>
                <?php endforeach; ?>
            </ol>
        </nav>
        <h1 class="page-hero__title<?= !empty($size) ? ' page-hero__title--' . e($size) : '' ?>" data-reveal><?= $title ?></h1>
        <?php if (!empty($lead)): ?>
            <p class="page-hero__lead" data-reveal style="--i: 1"><?= e($lead) ?></p>
        <?php endif; ?>
        <?php if (!empty($actions)): ?>
            <div class="page-hero__actions" data-reveal style="--i: 2"><?= $actions ?></div>
        <?php endif; ?>
    </div>
</section>
