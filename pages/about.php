<?php
$team = require ROOT . '/includes/data/team.php';

$values = [
    ['Calidad', 'Código limpio, revisado y documentado. Construimos software que se puede mantener y hacer crecer.'],
    ['Transparencia', 'Alcance, cronograma y costos claros desde el inicio. Sabes siempre en qué etapa está tu proyecto.'],
    ['Cercanía', 'Hablas directamente con quienes diseñan y desarrollan tu proyecto, sin intermediarios.'],
    ['Acompañamiento', 'El lanzamiento no es el final. Damos soporte y seguimos mejorando tu producto contigo.'],
];

$page = [
    'title'       => 'Nosotros: equipo de desarrollo de software en Perú',
    'description' => 'Conoce a DevLine, empresa peruana de desarrollo de software. Un equipo que diseña, desarrolla y da soporte a sistemas, webs y apps para empresas.',
    'path'        => '/nosotros',
    'breadcrumbs' => [['Nosotros', '/nosotros']],
    'schema'      => array_map(fn ($m) => array_filter([
        '@type'    => 'Person',
        'name'     => $m['name'],
        'jobTitle' => $m['role'],
        'worksFor' => ['@id' => org_id()],
        'image'    => abs_url('/assets/img/team/' . $m['photo'] . '-800.webp'),
        'sameAs'   => isset($m['github']) ? [$m['github']] : null,
    ]), $team),
];
partial('top', ['page' => $page]);
partial('page-hero', [
    'crumbs' => [['Nosotros', null]],
    'title'  => 'Tecnología con <em>criterio</em> de negocio.',
    'lead'   => 'DevLine es una empresa peruana de desarrollo de software. Ayudamos a empresas a digitalizar su operación con sistemas, webs y aplicaciones hechas a su medida.',
]);
?>

<section class="section">
    <div class="container split">
        <div class="split__aside" data-reveal>
            <p class="split__label mono">Quiénes somos</p>
        </div>
        <div>
            <p class="statement" data-reveal>Creemos que el buen software <em>se nota</em> en el día a día: procesos más simples, menos errores y equipos que trabajan mejor.</p>
            <div class="prose" data-reveal style="margin-top: 40px">
                <p>Combinamos diseño, ingeniería y conocimiento del negocio para construir soluciones que resuelven problemas reales. Trabajamos con empresas de salud, retail, gastronomía y servicios, desde su primera página web hasta sistemas que soportan toda su operación.</p>
                <p>Nuestra misión es digitalizar y hacer crecer la operación de las empresas con software confiable. Nuestra visión es ser el socio tecnológico de referencia para las empresas del Perú.</p>
            </div>
        </div>
    </div>
</section>

<section class="section section--tint">
    <div class="container">
        <header class="section-head" data-reveal>
            <p class="section-head__index mono">01 <span>/</span> Cómo trabajamos</p>
            <h2 class="section-head__title">Lo que nos define.</h2>
        </header>
        <div class="values">
            <?php foreach ($values as $i => [$name, $text]): ?>
                <div class="value" data-reveal style="--i: <?= $i % 2 ?>">
                    <span class="mono"><?= sprintf('%02d', $i + 1) ?></span>
                    <h3><?= e($name) ?></h3>
                    <p><?= e($text) ?></p>
                </div>
            <?php endforeach; ?>
        </div>
    </div>
</section>

<section class="section">
    <div class="container">
        <header class="section-head" data-reveal>
            <p class="section-head__index mono">02 <span>/</span> Equipo</p>
            <h2 class="section-head__title">Las personas detrás de DevLine.</h2>
            <p class="section-head__lead">Un equipo pequeño y cercano, con experiencia en desarrollo de software, diseño y estrategia comercial.</p>
        </header>
        <div class="team">
            <?php foreach ($team as $i => $m): ?>
                <article class="member" data-reveal style="--i: <?= $i ?>">
                    <div class="member__photo">
                        <img src="<?= e(url('/assets/img/team/' . $m['photo'] . '-400.webp')) ?>"
                             srcset="<?= e(url('/assets/img/team/' . $m['photo'] . '-400.webp')) ?> 400w, <?= e(url('/assets/img/team/' . $m['photo'] . '-800.webp')) ?> 800w"
                             sizes="(min-width: 700px) 30vw, 100vw" width="800" height="800"
                             alt="<?= e($m['name'] . ', ' . $m['role'] . ' en DevLine') ?>" loading="lazy" decoding="async">
                    </div>
                    <h3><?= e($m['name']) ?></h3>
                    <p><?= e($m['role']) ?></p>
                    <?php if (!empty($m['github'])): ?>
                        <a class="member__link mono" href="<?= e($m['github']) ?>" target="_blank" rel="noopener">
                            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.44 9.8 8.2 11.39.6.1.83-.26.83-.58v-2.23c-3.34.73-4.04-1.42-4.04-1.42-.55-1.39-1.33-1.76-1.33-1.76-1.09-.74.08-.73.08-.73 1.2.09 1.84 1.24 1.84 1.24 1.07 1.83 2.8 1.3 3.49.99.1-.78.42-1.3.76-1.6-2.66-.3-5.47-1.33-5.47-5.93 0-1.31.47-2.38 1.24-3.22-.13-.3-.54-1.52.12-3.18 0 0 1-.32 3.3 1.23a11.5 11.5 0 0 1 6 0c2.3-1.55 3.3-1.23 3.3-1.23.66 1.66.25 2.88.12 3.18.77.84 1.24 1.91 1.24 3.22 0 4.61-2.81 5.62-5.49 5.92.43.37.82 1.1.82 2.22v3.29c0 .32.22.69.83.57A12 12 0 0 0 24 12c0-6.63-5.37-12-12-12Z"/></svg>
                            GitHub
                        </a>
                    <?php endif; ?>
                </article>
            <?php endforeach; ?>
        </div>
    </div>
</section>

<?php partial('cta', ['title' => 'Construyamos algo <em>juntos.</em>']); ?>
<?php partial('bottom'); ?>
