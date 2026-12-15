/**
 * Datos de la empresa. Todo lo que se muestra en la web y en los datos
 * estructurados (Schema.org) sale de aquí: cámbialo en un solo lugar.
 */
export const site = {
    /** URL pública definitiva (canonical, sitemap, Open Graph). Sin barra final. */
    url: 'https://devline.com.pe',
    name: 'DevLine',
    legalName: 'DevLine',
    tagline: 'Desarrollo de software a medida',
    description:
        'Empresa peruana de desarrollo de software. Diseñamos y construimos sistemas a medida, aplicaciones web y móviles, y software de escritorio para empresas.',
    locale: 'es_PE',
    lang: 'es',

    email: 'devline.net@gmail.com',
    phone: '+51 912 868 588',
    phoneE164: '+51912868588',
    whatsapp: 'https://wa.me/51912868588',
    country: 'PE',
    countryName: 'Perú',
    city: 'Lima',

    /**
     * Enlace para agendar una llamada de 20 minutos (Cal.com, Calendly o Google Calendar).
     * PENDIENTE: pega aquí el enlace cuando tengan la cuenta, p. ej. 'https://cal.com/devline/20min'.
     * Mientras esté vacío, los botones de "Agendar llamada" abren WhatsApp con un mensaje para coordinarla.
     */
    booking: '' as string,

    social: {
        facebook: 'https://www.facebook.com/devline26',
    },

    /** Correo que recibe los formularios (se puede cambiar con la variable CONTACT_TO). */
    contactTo: 'devline.net@gmail.com',
    /** Remitente (dominio verificado en Resend; variable CONTACT_FROM). */
    mailFrom: 'DevLine Web <noreply@devline.com.pe>',

    /**
     * Google Analytics 4 (opcional, gratis) para los eventos de clic (WhatsApp, Nova POS, etc.).
     * Pega el ID de medición, p. ej. 'G-XXXXXXXXXX'. Vacío = no se carga. Las visitas ya las cuenta
     * Cloudflare Web Analytics (panel de Cloudflare Pages → Metrics).
     */
    ga4: '' as string,

    /** Imagen por defecto para compartir en redes (1200x630). */
    ogImage: '/assets/img/brand/og-default.jpg',
} as const;

export type Site = typeof site;
