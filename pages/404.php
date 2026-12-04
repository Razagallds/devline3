<?php
$page = [
    'title'       => 'Página no encontrada',
    'description' => 'La página que buscas no existe o fue movida.',
    'path'        => '/' . current_route(),
    'noindex'     => true,
];
partial('top', ['page' => $page]);
?>
<section class="error-page">
    <div>
        <p class="error-page__code" aria-hidden="true">404</p>
        <h1>Esta página no existe.</h1>
        <p>Puede que el enlace esté roto o que la página haya cambiado de dirección.</p>
        <a class="btn btn--primary" href="<?= e(url('/')) ?>">
            <span>Volver al inicio</span>
            <svg class="btn__arrow" viewBox="0 0 16 16" aria-hidden="true"><path d="M3.3 8h9.4M8.7 4l4 4-4 4"/></svg>
        </a>
    </div>
</section>
<?php partial('bottom'); ?>
