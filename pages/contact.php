<?php
$sent = $_GET['estado'] ?? '';

$page = [
    'title'       => 'Contacto: cotiza tu proyecto de software o página web',
    'description' => 'Cuéntanos tu proyecto y recibe una propuesta de DevLine. Escríbenos a soporte@dev-line.net o por WhatsApp al +51 912 868 588.',
    'path'        => '/contacto',
    'breadcrumbs' => [['Contacto', '/contacto']],
    'schema'      => [[
        '@type' => 'ContactPage',
        'url'   => abs_url('/contacto'),
        'about' => ['@id' => org_id()],
    ]],
];
partial('top', ['page' => $page]);
partial('page-hero', [
    'crumbs' => [['Contacto', null]],
    'title'  => 'Hablemos de tu <em>proyecto.</em>',
    'lead'   => 'Cuéntanos qué necesitas construir. Te respondemos en menos de 24 horas hábiles con los siguientes pasos.',
]);
?>

<section class="section">
    <div class="container contact">
        <div data-reveal>
            <div class="contact-info">
                <a href="mailto:<?= e(cfg('email')) ?>">
                    <span class="mono">Correo</span>
                    <strong><?= e(cfg('email')) ?></strong>
                </a>
                <a href="<?= e(cfg('whatsapp')) ?>" target="_blank" rel="noopener">
                    <span class="mono">WhatsApp</span>
                    <strong><?= e(cfg('phone')) ?></strong>
                </a>
                <div>
                    <span class="mono">Ubicación</span>
                    <strong><?= e(cfg('city')) ?>, <?= e(cfg('country_name')) ?></strong>
                </div>
            </div>

            <div class="contact-steps">
                <h2 class="mono">Qué pasa después</h2>
                <ol class="numbered">
                    <li>Revisamos tu mensaje y te respondemos en menos de 24 horas hábiles.</li>
                    <li>Agendamos una reunión para entender tu negocio y tus objetivos.</li>
                    <li>Te enviamos una propuesta con alcance, cronograma y costo.</li>
                </ol>
            </div>
        </div>

        <form class="form" action="<?= e(url('/api/contacto')) ?>" method="post" data-contact-form data-reveal novalidate>
            <div class="form__grid">
                <div class="field">
                    <label class="mono" for="f-nombre">Nombre</label>
                    <input id="f-nombre" name="nombre" type="text" autocomplete="name" required maxlength="100">
                </div>
                <div class="field">
                    <label class="mono" for="f-email">Correo</label>
                    <input id="f-email" name="email" type="email" autocomplete="email" required maxlength="150">
                </div>
                <div class="field">
                    <label class="mono" for="f-empresa">Empresa <span class="opt">(opcional)</span></label>
                    <input id="f-empresa" name="empresa" type="text" autocomplete="organization" maxlength="120">
                </div>
                <div class="field">
                    <label class="mono" for="f-telefono">Teléfono <span class="opt">(opcional)</span></label>
                    <input id="f-telefono" name="telefono" type="tel" autocomplete="tel" maxlength="30">
                </div>
                <div class="field field--full">
                    <label class="mono" for="f-tipo">Tipo de proyecto</label>
                    <select id="f-tipo" name="tipo" required>
                        <option value="" disabled selected>Selecciona una opción</option>
                        <?php foreach (services() as $slug => $s): ?>
                            <option value="<?= e($slug) ?>"><?= e($s['name']) ?></option>
                        <?php endforeach; ?>
                        <option value="nova-pos">Nova POS</option>
                        <option value="otro">Otro</option>
                    </select>
                </div>
                <div class="field field--full">
                    <label class="mono" for="f-mensaje">Cuéntanos tu proyecto</label>
                    <textarea id="f-mensaje" name="mensaje" rows="6" required minlength="10" maxlength="5000"
                              placeholder="¿Qué necesitas construir y qué objetivo quieres lograr?"></textarea>
                </div>
            </div>

            <!-- Campo trampa para bots: los humanos no lo ven -->
            <div class="form__hp" aria-hidden="true">
                <label for="f-web">No completar</label>
                <input id="f-web" name="web" type="text" tabindex="-1" autocomplete="off">
            </div>
            <input type="hidden" name="t" value="<?= time() ?>">

            <div class="form__foot">
                <p class="form__legal">Usaremos tus datos solo para responder a tu consulta.</p>
                <button class="btn btn--primary" type="submit">
                    <span>Enviar mensaje</span>
                    <svg class="btn__arrow" viewBox="0 0 16 16" aria-hidden="true"><path d="M3.3 8h9.4M8.7 4l4 4-4 4"/></svg>
                </button>
            </div>

            <p class="form__status<?= $sent === 'ok' ? ' form__status--ok' : ($sent === 'error' ? ' form__status--error' : '') ?>"
               role="status" aria-live="polite" data-form-status<?= $sent ? '' : ' hidden' ?>>
                <?= $sent === 'ok' ? 'Mensaje enviado. Te responderemos muy pronto.' : ($sent === 'error' ? 'No pudimos enviar tu mensaje. Revisa los datos o escríbenos por WhatsApp.' : '') ?>
            </p>
        </form>
    </div>
</section>

<?php partial('bottom'); ?>
