/**
 * Servicios. Cada entrada genera su página /servicios/{slug}, su entrada
 * en el sitemap y su Schema "Service". El orden es el de la web.
 */
export interface Service {
    name: string;
    kicker: string;
    /** <h1> de la página del servicio. */
    title: string;
    /** <title> si el <h1> es largo: máximo 50 caracteres (se le suma " | DevLine"). */
    seoTitle?: string;
    /** Meta descripción (120–160 caracteres). */
    meta: string;
    summary: string;
    intro: string;
    includes: string[];
    stack: string[];
    /** Slugs de proyectos relacionados (ver projects.ts). */
    projects: string[];
    /** Precios referenciales "desde" en soles: [qué, monto]. Opcional; el primero es el que se muestra en la lista. */
    prices?: [what: string, from: number][];
}

/** Monto en soles con separador de miles: 1190 -> "S/ 1,190". */
export const formatSoles = (n: number): string => `S/ ${n.toLocaleString('en-US')}`;

export const services = {
    'sistemas-a-medida': {
        name: 'Sistemas a medida',
        kicker: 'Software empresarial',
        title: 'Desarrollo de sistemas a medida para empresas en Perú',
        seoTitle: 'Desarrollo de sistemas a medida en Perú',
        meta: 'Desarrollamos sistemas web a medida: ERP, CRM, paneles administrativos, facturación electrónica SUNAT e integraciones. Software que se adapta a tu operación.',
        summary: 'Software que se adapta a cómo trabaja tu empresa, y no al revés. Paneles, flujos internos, reportes e integraciones en una sola plataforma.',
        intro: 'Cuando las hojas de cálculo y las herramientas genéricas ya no alcanzan, un sistema propio ordena la operación. Analizamos tus procesos, diseñamos la arquitectura y construimos una plataforma web segura que tu equipo puede usar desde el primer día.',
        includes: [
            'Paneles administrativos y gestión de usuarios con roles',
            'Módulos de ventas, inventario, caja, clientes y reportes',
            'Facturación electrónica SUNAT y consulta RUC/DNI',
            'Integraciones con APIs, pasarelas de pago y sistemas existentes',
            'Despliegue en la nube, copias de seguridad y monitoreo',
        ],
        stack: ['PHP / Laravel', 'Node.js', 'MySQL', 'PostgreSQL', 'Vue', 'React'],
        projects: ['nova-pos', 'ccessalud'],
        prices: [['Sistema a medida', 5000]],
    },
    'desarrollo-web': {
        name: 'Desarrollo web',
        kicker: 'Webs y e-commerce',
        title: 'Desarrollo de páginas web y tiendas online profesionales',
        seoTitle: 'Desarrollo de páginas web y tiendas online',
        meta: 'Diseño y desarrollo de páginas web corporativas, landing pages y tiendas online rápidas, optimizadas para SEO y para convertir visitas en clientes.',
        summary: 'Sitios corporativos, landing pages y tiendas online rápidas, fáciles de administrar y preparadas para aparecer en Google.',
        intro: 'Tu web es el primer contacto con muchos clientes. La diseñamos a partir de tu marca y tus objetivos comerciales, con una estructura pensada para posicionar en buscadores y para que el visitante encuentre lo que busca y te contacte.',
        includes: [
            'Diseño UX/UI a medida, sin plantillas',
            'Sitios corporativos, landing pages y catálogos',
            'Tiendas online con pasarelas de pago locales',
            'SEO técnico desde el inicio: velocidad, estructura y datos estructurados',
            'Panel para que actualices tu contenido',
        ],
        stack: ['HTML / CSS', 'JavaScript', 'PHP', 'WordPress', 'Next.js'],
        projects: ['lancaster', 'perlita', 'resiland'],
        prices: [['Landing page', 690], ['Web corporativa', 1190], ['Tienda virtual', 1990]],
    },
    'aplicaciones-moviles': {
        name: 'Aplicaciones móviles',
        kicker: 'iOS y Android',
        title: 'Desarrollo de aplicaciones móviles iOS y Android',
        meta: 'Desarrollamos aplicaciones móviles multiplataforma para iOS y Android: apps para clientes, plataformas de cursos, reservas y herramientas internas.',
        summary: 'Apps multiplataforma para iOS y Android conectadas a tu sistema, con una experiencia cuidada en cada pantalla.',
        intro: 'Llevamos tu servicio al bolsillo de tus clientes. Desarrollamos una sola base de código para iOS y Android, conectada a tu plataforma web, y te acompañamos en la publicación en App Store y Google Play.',
        includes: [
            'Apps multiplataforma con una sola base de código',
            'Autenticación, perfiles y notificaciones push',
            'Conexión con tu sistema web o API',
            'Publicación en App Store y Google Play',
            'Mantenimiento y nuevas versiones',
        ],
        stack: ['Flutter', 'React Native', 'Firebase', 'REST APIs'],
        projects: ['ccessalud-app'],
        prices: [['App iOS y Android', 15000]],
    },
    'software-de-escritorio': {
        name: 'Software de escritorio',
        kicker: 'Windows y offline',
        title: 'Desarrollo de software de escritorio para Windows',
        meta: 'Aplicaciones de escritorio para Windows que funcionan sin internet: puntos de venta, control de inventario y sistemas que se conectan con impresoras y periféricos.',
        summary: 'Aplicaciones instalables que funcionan sin internet y se conectan con impresoras, lectores y otros periféricos.',
        intro: 'Hay operaciones que no pueden detenerse si se cae la conexión. Construimos software de escritorio rápido, con base de datos local y sincronización con la nube, ideal para puntos de venta y operaciones en tienda.',
        includes: [
            'Funcionamiento sin conexión con base de datos local',
            'Integración con ticketeras, lectores de código y cajones',
            'Sincronización con la nube cuando hay conexión',
            'Instaladores y actualizaciones automáticas',
            'Roles, permisos y registro de actividad',
        ],
        stack: ['C# / .NET', 'Electron', 'SQLite', 'MySQL'],
        projects: ['nova-pos'],
    },
    'automatizacion-e-ia': {
        name: 'Automatización e IA',
        kicker: 'Procesos inteligentes',
        title: 'Automatización de procesos e inteligencia artificial para empresas',
        seoTitle: 'Automatización de procesos e IA para empresas',
        meta: 'Automatizamos tareas repetitivas e integramos inteligencia artificial en tus procesos: asistentes entrenados con tu información, flujos automáticos y reportes.',
        summary: 'Flujos automáticos y asistentes con inteligencia artificial para que tu equipo dedique su tiempo a lo importante.',
        intro: 'Identificamos las tareas que consumen horas a tu equipo y las automatizamos: desde la carga de datos y la generación de reportes hasta asistentes que responden con la información de tu empresa.',
        includes: [
            'Asistentes y chatbots entrenados con tu información',
            'Automatización de flujos entre tus herramientas',
            'Procesamiento de documentos y extracción de datos',
            'Reportes y alertas automáticas',
            'Integración con modelos de IA líderes',
        ],
        stack: ['Python', 'Node.js', 'APIs de IA', 'n8n'],
        projects: [],
    },
} satisfies Record<string, Service>;

export type ServiceSlug = keyof typeof services;

/** Servicios como lista ordenada de [slug, servicio]. */
export const serviceEntries = Object.entries(services) as [ServiceSlug, Service][];
