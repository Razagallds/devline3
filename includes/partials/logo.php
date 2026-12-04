<?php
/** Marca DevLine: hexágono de contorno + núcleo sólido en color de acento. */
$class = $class ?? 'logo-mark';
?>
<svg class="<?= e($class) ?>" viewBox="0 0 40 40" fill="none" aria-hidden="true" focusable="false">
    <path d="M20 4.5L35.5 12.25V27.75L20 35.5L4.5 27.75V12.25L20 4.5Z" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round"/>
    <path class="logo-core" d="M20 15.5L27.5 19.75V28.25L20 32.5L12.5 28.25V19.75L20 15.5Z"/>
</svg>
