<?php
$faq = require ROOT . '/includes/data/faq.php';

$page = [
    'title'       => 'Desarrollo de software a medida en Perú',
    'description' => 'Empresa peruana de desarrollo de software. Creamos sistemas a medida, páginas web, tiendas online, apps móviles y software de escritorio para empresas.',
    'path'        => '/',
    'body_class'  => 'page-home',
    'schema'      => [[
        '@type'      => 'FAQPage',
        'mainEntity' => array_map(fn ($f) => [
            '@type'          => 'Question',
            'name'           => $f['q'],
            'acceptedAnswer' => ['@type' => 'Answer', 'text' => $f['a']],
        ], $faq),
    ]],
];

$steps = [
    ['Descubrimiento', 'Entendemos tu negocio, tus procesos y el objetivo del proyecto. Definimos el alcance, el cronograma y el costo.'],
    ['Diseño', 'Diseñamos la experiencia y las pantallas clave. Validas el diseño antes de escribir una línea de código.'],
    ['Desarrollo', 'Construimos por etapas, con entregas parciales que puedes probar y comentar durante todo el proyecto.'],
    ['Lanzamiento y soporte', 'Publicamos, capacitamos a tu equipo y seguimos contigo con mantenimiento y mejoras.'],
];

$stack = ['PHP', 'Laravel', 'JavaScript', 'TypeScript', 'React', 'Vue', 'Node.js', 'Python', 'C# / .NET', 'Flutter', 'MySQL', 'PostgreSQL', 'SQLite', 'Firebase', 'AWS', 'Git'];

partial('top', ['page' => $page]);
?>

<!-- ============================== HERO ============================== -->
<section class="hero" aria-labelledby="hero-title" data-hero>
    <svg class="hero__orbits" viewBox="0 0 1440 900" fill="none" preserveAspectRatio="xMidYMid slice" aria-hidden="true" data-parallax="-1">
        <ellipse class="draw" pathLength="1" cx="720" cy="590" rx="560" ry="140" transform="rotate(-10 720 590)" />
        <ellipse class="draw draw--soft" pathLength="1" cx="710" cy="610" rx="520" ry="118" transform="rotate(8 710 610)" />
        <path class="draw draw--faint" pathLength="1" d="M60 330C130 250 300 236 440 290" />
        <line class="draw" pathLength="1" x1="84" y1="180" x2="84" y2="300" />
        <line class="draw" pathLength="1" x1="1352" y1="170" x2="1352" y2="290" />
        <line class="draw" pathLength="1" x1="54" y1="610" x2="54" y2="770" />
        <path class="star" d="M84 222c.2 5.4 2.9 8.1 8.3 8.3-5.4.2-8.1 2.9-8.3 8.3-.2-5.4-2.9-8.1-8.3-8.3 5.4-.2 8.1-2.9 8.3-8.3Z" />
        <path class="star" d="M1352 212c.2 5.4 2.9 8.1 8.3 8.3-5.4.2-8.1 2.9-8.3 8.3-.2-5.4-2.9-8.1-8.3-8.3 5.4-.2 8.1-2.9 8.3-8.3Z" />
        <circle class="star" cx="54" cy="660" r="2.6" />
        <circle class="star star--muted" cx="262" cy="262" r="2" />
        <circle class="star star--muted" cx="1300" cy="430" r="2" />
        <circle class="star star--muted" cx="560" cy="726" r="1.8" />
    </svg>

    <div class="container hero__content" data-parallax="-0.4">
        <p class="eyebrow" data-anim style="--d: .1s"><span>Diseño &nbsp;·&nbsp; Desarrollo &nbsp;·&nbsp; Soporte</span></p>

        <h1 class="hero__title" id="hero-title">
            <span class="line"><span data-anim="up" style="--d: .25s">Convertimos ideas</span></span>
            <span class="line"><span data-anim="up" style="--d: .4s">en <em>software.</em></span></span>
        </h1>

        <p class="hero__lead" data-anim style="--d: .6s">
            Sistemas a medida, aplicaciones web y móviles para empresas en Perú y Latinoamérica.
            Diseñados con cuidado y construidos para durar.
        </p>

        <div class="hero__actions" data-anim style="--d: .72s">
            <a class="btn btn--primary" href="<?= e(url('/contacto')) ?>">
                <span>Cotizar proyecto</span>
                <svg class="btn__arrow" viewBox="0 0 16 16" aria-hidden="true"><path d="M3.3 8h9.4M8.7 4l4 4-4 4"/></svg>
            </a>
            <a class="btn btn--ghost" href="<?= e(url('/portafolio')) ?>"><span>Ver portafolio</span></a>
        </div>

        <ul class="hero__side hero__side--right mono" data-anim style="--d: .9s" aria-hidden="true">
            <li>Sistemas</li><li>Web</li><li>Móvil</li>
        </ul>
        <ul class="hero__side hero__side--left mono" data-anim style="--d: .95s" aria-hidden="true">
            <li>Software</li><li>hecho en</li><li>Perú</li>
        </ul>
    </div>

    <!-- Escena: brazo robótico + brazo humano que se encuentran en el centro -->
    <div class="hero__stage" aria-hidden="true">
        <div class="hero__arms">
            <div class="hero__arm hero__arm--robot" data-anim="left" style="--d: .5s">
                <img src="<?= e(url('/assets/img/hero/robot-950.webp')) ?>"
                     srcset="<?= e(url('/assets/img/hero/robot-523.webp')) ?> 523w, <?= e(url('/assets/img/hero/robot-950.webp')) ?> 950w"
                     sizes="(min-width: 600px) 56vw, 80vw" width="950" height="600" alt="" fetchpriority="high" data-parallax="1">
            </div>
            <div class="hero__arm hero__arm--human" data-anim="right" style="--d: .5s">
                <img src="<?= e(url('/assets/img/hero/human-970.webp')) ?>"
                     srcset="<?= e(url('/assets/img/hero/human-534.webp')) ?> 534w, <?= e(url('/assets/img/hero/human-970.webp')) ?> 970w"
                     sizes="(min-width: 600px) 56vw, 80vw" width="970" height="600" alt="" data-parallax="-1">
            </div>
            <div class="hero__spark-anchor" data-parallax="spark"><div class="hero__spark" data-anim="spark" style="--d: 1.45s"></div></div>
        </div>
    </div>

    <div class="container hero__clients" data-anim style="--d: 1.1s">
        <p class="eyebrow eyebrow--wide"><span>Empresas que confían en nosotros</span></p>
        <ul class="clients">
            <li class="clients__item clients__item--cces">CCES Salud</li>
            <li class="clients__item clients__item--lancaster">Lancaster</li>
            <li class="clients__item clients__item--perlita">Perlita</li>
            <li class="clients__item clients__item--resiland">Resiland</li>
        </ul>
    </div>
</section>

<!-- ============================== SERVICIOS ============================== -->
<section class="section" id="servicios" aria-labelledby="servicios-title">
    <div class="container">
        <header class="section-head" data-reveal>
            <p class="section-head__index mono">01 <span>/</span> Servicios</p>
            <h2 class="section-head__title" id="servicios-title">Software para cada etapa de tu empresa.</h2>
            <p class="section-head__lead">Desde tu primera web hasta el sistema que ordena toda tu operación. Un mismo equipo diseña, desarrolla y da soporte.</p>
        </header>

        <ol class="service-list">
            <?php $i = 0; foreach (services() as $slug => $s): $i++; ?>
                <li data-reveal>
                    <a class="service-row" href="<?= e(url('/servicios/' . $slug)) ?>">
                        <span class="service-row__num mono"><?= sprintf('%02d', $i) ?></span>
                        <h3 class="service-row__name"><?= e($s['name']) ?></h3>
                        <p class="service-row__text"><?= e($s['summary']) ?></p>
                        <span class="service-row__go" aria-hidden="true">
                            <svg viewBox="0 0 24 24"><path d="M7 17 17 7M8 7h9v9"/></svg>
                        </span>
                    </a>
                </li>
            <?php endforeach; ?>
        </ol>
    </div>
</section>

<!-- ============================== PORTAFOLIO ============================== -->
<section class="section section--tint" id="trabajo" aria-labelledby="trabajo-title">
    <div class="container">
        <header class="section-head" data-reveal>
            <p class="section-head__index mono">02 <span>/</span> Portafolio</p>
            <h2 class="section-head__title" id="trabajo-title">Proyectos que ya están funcionando.</h2>
            <p class="section-head__lead">Plataformas, tiendas online, apps y software que usan nuestros clientes todos los días.</p>
        </header>

        <div class="work-grid">
            <?php partial('project-card', ['slug' => 'ccessalud', 'variant' => 'lg', 'sizes' => '(min-width: 1000px) 60vw, 100vw']); ?>
            <?php partial('project-card', ['slug' => 'ccessalud-app', 'variant' => 'sm', 'sizes' => '(min-width: 1000px) 36vw, 100vw']); ?>
            <?php partial('project-card', ['slug' => 'lancaster', 'sizes' => '(min-width: 1000px) 48vw, 100vw']); ?>
            <?php partial('project-card', ['slug' => 'resiland', 'sizes' => '(min-width: 1000px) 48vw, 100vw']); ?>
        </div>

        <div class="section-foot" data-reveal>
            <a class="btn btn--ghost" href="<?= e(url('/portafolio')) ?>">
                <span>Ver todo el portafolio</span>
                <svg class="btn__arrow" viewBox="0 0 16 16" aria-hidden="true"><path d="M3.3 8h9.4M8.7 4l4 4-4 4"/></svg>
            </a>
        </div>
    </div>
</section>

<!-- ============================== NOVA POS ============================== -->
<section class="product-band" aria-labelledby="nova-title">
    <div class="container product-band__inner">
        <div class="product-band__copy" data-reveal>
            <p class="eyebrow eyebrow--light"><span>Producto propio</span></p>
            <h2 class="product-band__title" id="nova-title">Nova POS. El punto de venta hecho para negocios peruanos.</h2>
            <p>Vende rápido, controla tu inventario y emite boletas y facturas electrónicas SUNAT desde una sola aplicación, incluso sin internet.</p>
            <ul class="check-list check-list--light">
                <li>Facturación electrónica SUNAT</li>
                <li>Inventario con alertas de stock</li>
                <li>Control y arqueo de caja</li>
                <li>Compatible con ticketeras térmicas</li>
            </ul>
            <div class="product-band__actions">
                <a class="btn btn--light" href="<?= e(url('/nova-pos')) ?>">
                    <span>Conocer Nova POS</span>
                    <svg class="btn__arrow" viewBox="0 0 16 16" aria-hidden="true"><path d="M3.3 8h9.4M8.7 4l4 4-4 4"/></svg>
                </a>
                <p class="product-band__price mono">Desde <strong>S/ 45</strong> al mes</p>
            </div>
        </div>
        <div class="product-band__media" data-reveal>
            <div class="frame frame--dark">
                <div class="frame__bar" aria-hidden="true"><i></i><i></i><i></i><span>Nova POS</span></div>
                <?= work_img('nova-pos', 1, '(min-width: 1000px) 56vw, 100vw') ?>
            </div>
        </div>
    </div>
</section>

<!-- ============================== PROCESO ============================== -->
<section class="section" id="proceso" aria-labelledby="proceso-title">
    <div class="container">
        <header class="section-head" data-reveal>
            <p class="section-head__index mono">03 <span>/</span> Cómo trabajamos</p>
            <h2 class="section-head__title" id="proceso-title">Un proceso claro, sin sorpresas.</h2>
            <p class="section-head__lead">Sabes en todo momento qué estamos haciendo, cuánto falta y cuánto cuesta. Hablas directamente con quienes construyen tu proyecto.</p>
        </header>

        <ol class="steps">
            <?php foreach ($steps as $i => [$name, $text]): ?>
                <li class="step" data-reveal style="--i: <?= $i ?>">
                    <span class="step__num mono"><?= sprintf('%02d', $i + 1) ?></span>
                    <h3 class="step__name"><?= e($name) ?></h3>
                    <p class="step__text"><?= e($text) ?></p>
                </li>
            <?php endforeach; ?>
        </ol>

        <div class="stack" data-reveal>
            <p class="stack__label mono">Tecnologías</p>
            <ul class="stack__list">
                <?php foreach ($stack as $t): ?><li><?= e($t) ?></li><?php endforeach; ?>
            </ul>
        </div>
    </div>
</section>

<!-- ============================== FAQ ============================== -->
<section class="section section--tint" id="preguntas" aria-labelledby="faq-title">
    <div class="container faq">
        <header class="section-head section-head--stack" data-reveal>
            <p class="section-head__index mono">04 <span>/</span> Preguntas frecuentes</p>
            <h2 class="section-head__title" id="faq-title">Lo que suelen preguntarnos.</h2>
            <p class="section-head__lead">¿Tienes otra duda? <a class="link" href="<?= e(url('/contacto')) ?>">Escríbenos</a> y te respondemos.</p>
        </header>
        <div class="faq__list">
            <?php foreach ($faq as $f): ?>
                <details class="faq__item" data-reveal>
                    <summary><h3><?= e($f['q']) ?></h3><span class="faq__icon" aria-hidden="true"></span></summary>
                    <p><?= e($f['a']) ?></p>
                </details>
            <?php endforeach; ?>
        </div>
    </div>
</section>

<?php partial('cta'); ?>
<?php partial('bottom'); ?>
