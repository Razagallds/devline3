</main>

<footer class="site-footer">
    <div class="container">
        <div class="site-footer__top">
            <div class="site-footer__brand">
                <a class="brand brand--light" href="<?= e(url('/')) ?>" aria-label="DevLine, ir al inicio">
                    <?php partial('logo'); ?>
                    <span class="brand__word">Dev<span>Line</span></span>
                </a>
                <p>Desarrollo de software a medida para empresas en Perú y Latinoamérica.</p>
            </div>

            <nav class="site-footer__col" aria-label="Servicios">
                <h2 class="eyebrow-sm">Servicios</h2>
                <ul>
                    <?php foreach (services() as $slug => $s): ?>
                        <li><a href="<?= e(url('/servicios/' . $slug)) ?>"><?= e($s['name']) ?></a></li>
                    <?php endforeach; ?>
                </ul>
            </nav>

            <nav class="site-footer__col" aria-label="Empresa">
                <h2 class="eyebrow-sm">Empresa</h2>
                <ul>
                    <li><a href="<?= e(url('/portafolio')) ?>">Portafolio</a></li>
                    <li><a href="<?= e(url('/nova-pos')) ?>">Nova POS</a></li>
                    <li><a href="<?= e(url('/nosotros')) ?>">Nosotros</a></li>
                    <li><a href="<?= e(url('/contacto')) ?>">Contacto</a></li>
                </ul>
            </nav>

            <div class="site-footer__col">
                <h2 class="eyebrow-sm">Contacto</h2>
                <ul>
                    <li><a href="mailto:<?= e(cfg('email')) ?>"><?= e(cfg('email')) ?></a></li>
                    <li><a href="<?= e(cfg('whatsapp')) ?>" rel="noopener" target="_blank"><?= e(cfg('phone')) ?></a></li>
                    <li><a href="<?= e(cfg('social')['facebook']) ?>" rel="noopener" target="_blank">Facebook</a></li>
                    <li><span><?= e(cfg('city')) ?>, <?= e(cfg('country_name')) ?></span></li>
                </ul>
            </div>
        </div>

        <div class="site-footer__word" aria-hidden="true">DevLine</div>

        <div class="site-footer__bottom">
            <span>© <?= date('Y') ?> DevLine. Todos los derechos reservados.</span>
            <span class="mono">Hecho en Perú</span>
        </div>
    </div>
</footer>

<a class="wa-float" href="<?= e(cfg('whatsapp')) ?>" target="_blank" rel="noopener" aria-label="Escríbenos por WhatsApp">
    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M17.47 14.38c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.16-.17.2-.35.22-.64.07-.3-.15-1.26-.46-2.39-1.47-.88-.79-1.48-1.76-1.65-2.06-.17-.3-.02-.46.13-.6.13-.14.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.03-.52-.07-.15-.67-1.61-.92-2.2-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48s1.07 2.88 1.21 3.07c.15.2 2.1 3.2 5.08 4.49.71.31 1.26.49 1.7.63.71.22 1.36.19 1.87.12.57-.09 1.76-.72 2-1.41.25-.7.25-1.29.18-1.41-.08-.13-.27-.2-.57-.35M12.05 21.8h-.01a9.87 9.87 0 0 1-5.03-1.38l-.36-.21-3.74.98 1-3.65-.24-.37a9.86 9.86 0 0 1-1.51-5.26c0-5.45 4.44-9.88 9.89-9.88 2.64 0 5.12 1.03 6.99 2.9a9.82 9.82 0 0 1 2.89 6.99c0 5.45-4.44 9.88-9.88 9.88m8.41-18.3A11.82 11.82 0 0 0 12.05 0C5.5 0 .16 5.34.16 11.89c0 2.1.55 4.14 1.59 5.95L.06 24l6.3-1.65a11.88 11.88 0 0 0 5.68 1.45h.01c6.55 0 11.89-5.34 11.89-11.9 0-3.17-1.24-6.16-3.48-8.4Z"/></svg>
    <span>WhatsApp</span>
</a>

<script src="<?= e(asset('js/main.js')) ?>" defer></script>
</body>
</html>
