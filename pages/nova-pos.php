<?php
$features = [
    ['Punto de venta', ['Búsqueda rápida de productos', 'Múltiples métodos de pago', 'Cálculo automático de IGV', 'Cotizaciones']],
    ['Facturación SUNAT', ['Boletas y facturas electrónicas', 'Envío automático a SUNAT y CDR', 'Notas de crédito y anulaciones', 'Consulta RUC/DNI integrada']],
    ['Inventario', ['Stock en tiempo real', 'Alertas de stock bajo', 'Categorías e imágenes', 'Importación desde Excel']],
    ['Caja', ['Apertura y cierre de turno', 'Arqueo de caja detallado', 'Registro de gastos', 'Historial de sesiones']],
    ['Reportes', ['Dashboard con métricas clave', 'Ventas por método de pago', 'Historial de transacciones', 'Exportación a Excel']],
    ['Clientes', ['Base de datos de clientes', 'Historial de compras', 'Datos tributarios', 'Kardex por producto']],
    ['Seguridad', ['Roles: admin, supervisor y cajero', 'Contraseñas encriptadas', 'Registro de actividad (logs)', 'Control por usuario']],
    ['Hardware', ['Ticketeras térmicas de 80 mm', 'Lectores de código de barras', 'Tickets con tu logo', 'Funciona sin internet']],
];

$plans = [
    [
        'name' => 'Standard', 'price' => 45,
        'desc' => 'Funcionalidad completa, sin facturación electrónica.',
        'items' => ['1 dispositivo, usuarios ilimitados', 'Ventas, inventario y reportes', 'Clientes y sesiones de caja', 'Configuración de ticketera', 'Soporte por correo'],
        'ideal' => 'Food trucks, cafeterías pequeñas y tiendas de barrio.',
    ],
    [
        'name' => 'Plus', 'price' => 75, 'featured' => true,
        'desc' => 'Todo el sistema con facturación SUNAT incluida.',
        'items' => ['Todo lo del plan Standard', 'Boletas, facturas y notas de crédito', 'Envío automático a SUNAT + CDR', 'Consulta RUC/DNI integrada', 'Soporte prioritario por WhatsApp'],
        'ideal' => 'Restaurantes, pollerías, boutiques y ferreterías.',
    ],
    [
        'name' => 'Pro', 'price' => 85,
        'desc' => 'Máxima potencia, con API para integraciones.',
        'items' => ['Todo lo del plan Plus', 'API de consultas y webhooks', 'Integración con sistemas externos', 'Reportes avanzados exportables', 'Asesoría técnica mensual'],
        'ideal' => 'Cadenas, e-commerce y empresas con sistemas propios.',
    ],
];

$page = [
    'title'       => 'Nova POS: sistema de punto de venta con facturación SUNAT',
    'description' => 'Nova POS es el sistema de punto de venta para negocios peruanos: facturación electrónica SUNAT, inventario, control de caja y reportes. Desde S/ 45 al mes.',
    'path'        => '/nova-pos',
    'image'       => '/assets/img/work/nova-pos/1-1600.webp',
    'breadcrumbs' => [['Nova POS', '/nova-pos']],
    'schema'      => [[
        '@type'               => 'SoftwareApplication',
        'name'                => 'Nova POS',
        'applicationCategory' => 'BusinessApplication',
        'operatingSystem'     => 'Windows',
        'description'         => 'Sistema de punto de venta con facturación electrónica SUNAT, inventario, control de caja y reportes.',
        'url'                 => abs_url('/nova-pos'),
        'image'               => abs_url('/assets/img/work/nova-pos/1-1600.webp'),
        'publisher'           => ['@id' => org_id()],
        'offers'              => array_map(fn ($pl) => [
            '@type'         => 'Offer',
            'name'          => 'Plan ' . $pl['name'],
            'price'         => (string) $pl['price'],
            'priceCurrency' => 'PEN',
            'priceSpecification' => [
                '@type'         => 'UnitPriceSpecification',
                'price'         => (string) $pl['price'],
                'priceCurrency' => 'PEN',
                'unitCode'      => 'MON',
            ],
        ], $plans),
    ]],
];

$wa = cfg('whatsapp') . '?text=' . rawurlencode('Hola, quiero información sobre Nova POS');

partial('top', ['page' => $page]);
partial('page-hero', [
    'crumbs'  => [['Nova POS', null]],
    'title'   => 'El punto de venta hecho para <em>negocios peruanos.</em>',
    'size'    => 'sm',
    'lead'    => 'Vende rápido, controla tu inventario y emite comprobantes electrónicos SUNAT desde una sola aplicación. Funciona incluso sin internet.',
    'actions' => '<a class="btn btn--primary" href="#planes"><span>Ver planes</span><svg class="btn__arrow" viewBox="0 0 16 16" aria-hidden="true"><path d="M3.3 8h9.4M8.7 4l4 4-4 4"/></svg></a>'
               . '<a class="btn btn--ghost" href="' . e($wa) . '" target="_blank" rel="noopener"><span>Solicitar demostración</span></a>',
]);
?>

<section class="section" style="padding-top: clamp(40px, 5vw, 72px)">
    <div class="container">
        <div class="frame frame--shadow" data-reveal>
            <div class="frame__bar" aria-hidden="true"><i></i><i></i><i></i><span>Nova POS — Panel principal</span></div>
            <?= work_img('nova-pos', 1, '(min-width: 1400px) 1320px, 94vw', '', true) ?>
        </div>
    </div>
</section>

<section class="section" style="padding-top: 0">
    <div class="container">
        <header class="section-head" data-reveal>
            <p class="section-head__index mono">01 <span>/</span> Funciones</p>
            <h2 class="section-head__title">Todo lo que tu negocio necesita para vender.</h2>
            <p class="section-head__lead">Diseñado para restaurantes, cafeterías, minimarkets, boutiques y ferreterías. Fácil de usar desde el primer día.</p>
        </header>
        <div class="feature-grid">
            <?php foreach ($features as $i => [$name, $items]): ?>
                <div class="feature" data-reveal style="--i: <?= $i % 4 ?>">
                    <span class="mono"><?= sprintf('%02d', $i + 1) ?></span>
                    <h3><?= e($name) ?></h3>
                    <ul><?php foreach ($items as $it): ?><li><?= e($it) ?></li><?php endforeach; ?></ul>
                </div>
            <?php endforeach; ?>
        </div>
    </div>
</section>

<section class="section section--tint" id="planes">
    <div class="container">
        <header class="section-head" data-reveal>
            <p class="section-head__index mono">02 <span>/</span> Planes</p>
            <h2 class="section-head__title">Precios claros, sin letra pequeña.</h2>
            <p class="section-head__lead">Pago mensual en soles. Todos los planes incluyen la configuración de tu ticketera.</p>
        </header>
        <div class="pricing">
            <?php foreach ($plans as $i => $pl): ?>
                <article class="plan<?= !empty($pl['featured']) ? ' plan--featured' : '' ?>" data-reveal style="--i: <?= $i ?>">
                    <?php if (!empty($pl['featured'])): ?><span class="plan__badge mono">Más elegido</span><?php endif; ?>
                    <h3 class="plan__name mono">Plan <?= e($pl['name']) ?></h3>
                    <p class="plan__price">S/ <?= $pl['price'] ?><small>/ mes</small></p>
                    <p class="plan__desc"><?= e($pl['desc']) ?></p>
                    <ul class="check-list">
                        <?php foreach ($pl['items'] as $it): ?><li><?= e($it) ?></li><?php endforeach; ?>
                    </ul>
                    <p class="plan__ideal"><strong>Ideal para:</strong> <?= e($pl['ideal']) ?></p>
                    <a class="btn <?= !empty($pl['featured']) ? 'btn--light' : 'btn--primary' ?>"
                       href="<?= e(cfg('whatsapp') . '?text=' . rawurlencode('Hola, me interesa el plan ' . $pl['name'] . ' de Nova POS')) ?>"
                       target="_blank" rel="noopener"><span>Elegir <?= e($pl['name']) ?></span></a>
                </article>
            <?php endforeach; ?>
        </div>
        <div class="pricing-note" data-reveal>
            <p>Descuento por pago anticipado: 5% por 3 meses, 10% por 6 meses y 15% por 12 meses.</p>
        </div>
    </div>
</section>

<?php partial('cta', [
    'title' => '¿Quieres verlo <em>funcionando</em>?',
    'text'  => 'Escríbenos y te mostramos cómo funciona Nova POS con los productos de tu negocio.',
]); ?>
<?php partial('bottom'); ?>
