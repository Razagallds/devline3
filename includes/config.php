<?php
/**
 * Datos de la empresa. Todo lo que se muestra en la web y en los datos
 * estructurados (Schema.org) sale de aquí: cámbialo en un solo lugar.
 */
return [
    // URL pública definitiva (canonical, sitemap, Open Graph). Sin barra final.
    'site_url'    => 'https://dev-line.net',
    'name'        => 'DevLine',
    'legal_name'  => 'DevLine',
    'tagline'     => 'Desarrollo de software a medida',
    'description' => 'Empresa peruana de desarrollo de software. Diseñamos y construimos sistemas a medida, aplicaciones web y móviles, y software de escritorio para empresas.',
    'locale'      => 'es_PE',
    'lang'        => 'es',

    'email'       => 'soporte@dev-line.net',
    'phone'       => '+51 912 868 588',
    'phone_e164'  => '+51912868588',
    'whatsapp'    => 'https://wa.me/51912868588',
    'country'     => 'PE',
    'country_name'=> 'Perú',
    'city'        => 'Lima',

    'social' => [
        'facebook' => 'https://www.facebook.com/devline26',
    ],

    // Correo que recibe los formularios de contacto
    'contact_to'  => 'soporte@dev-line.net',
    // Remitente técnico (debe pertenecer al dominio para no caer en spam)
    'mail_from'   => 'noreply@dev-line.net',

    // Imagen por defecto para compartir en redes (1200x630)
    'og_image'    => '/assets/img/brand/og-default.jpg',
];
