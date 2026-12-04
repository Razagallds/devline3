<?php
/** Bloque de llamada a la acción al final de cada página. */
$title = $title ?? '¿Tienes un proyecto en mente?';
$text  = $text ?? 'Cuéntanos qué necesitas. Te respondemos en menos de 24 horas hábiles con los siguientes pasos.';
?>
<section class="cta" aria-labelledby="cta-title">
    <svg class="cta__orbit" viewBox="0 0 1440 520" fill="none" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <ellipse cx="720" cy="300" rx="640" ry="150" transform="rotate(-8 720 300)" />
        <ellipse cx="720" cy="300" rx="560" ry="110" transform="rotate(7 720 300)" />
        <line x1="720" y1="40" x2="720" y2="520" />
    </svg>
    <div class="container cta__inner">
        <p class="eyebrow eyebrow--light"><span>Hablemos</span></p>
        <h2 class="cta__title" id="cta-title" data-reveal><?= $title ?></h2>
        <p class="cta__text" data-reveal><?= e($text) ?></p>
        <div class="cta__actions" data-reveal>
            <a class="btn btn--light" href="<?= e(url('/contacto')) ?>">
                <span>Cotizar proyecto</span>
                <svg class="btn__arrow" viewBox="0 0 16 16" aria-hidden="true"><path d="M3.3 8h9.4M8.7 4l4 4-4 4"/></svg>
            </a>
            <a class="btn btn--outline-light" href="<?= e(cfg('whatsapp')) ?>" target="_blank" rel="noopener">
                <span>Escribir por WhatsApp</span>
            </a>
        </div>
    </div>
</section>
