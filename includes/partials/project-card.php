<?php
/**
 * Tarjeta de proyecto.
 * @var string $slug
 * @var string $sizes   atributo sizes de la imagen
 * @var string $variant 'lg' | '' (opcional)
 * @var string $heading 'h2' | 'h3' (opcional)
 */
$p = projects()[$slug];
$variant = $variant ?? '';
$heading = $heading ?? 'h3';
?>
<article class="work-card<?= $variant ? ' work-card--' . e($variant) : '' ?><?= $p['format'] === 'mobile' ? ' work-card--mobile' : '' ?>" data-reveal>
    <a class="work-card__link" href="<?= e(project_url($slug)) ?>">
        <div class="work-card__media">
            <?php if ($p['format'] === 'mobile'): ?>
                <div class="phone-row">
                    <?php foreach (array_slice(array_keys($p['images']), 0, 3) as $n): ?>
                        <div class="phone"><?= work_img($slug, $n, '(min-width: 900px) 14vw, 30vw') ?></div>
                    <?php endforeach; ?>
                </div>
            <?php else: ?>
                <div class="frame">
                    <div class="frame__bar" aria-hidden="true"><i></i><i></i><i></i></div>
                    <?= work_img($slug, cover_of($slug), $sizes) ?>
                </div>
            <?php endif; ?>
        </div>
        <div class="work-card__meta">
            <<?= $heading ?> class="work-card__title"><?= e($p['name']) ?></<?= $heading ?>>
            <p class="work-card__tags mono"><?= e($p['category']) ?> <span aria-hidden="true">/</span> <?= e($p['sector']) ?></p>
            <svg class="work-card__arrow" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 17 17 7M8 7h9v9"/></svg>
        </div>
        <p class="work-card__summary"><?= e($p['summary']) ?></p>
    </a>
</article>
