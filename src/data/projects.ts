/**
 * Portafolio. Cada proyecto genera su página /portafolio/{slug}, su entrada
 * en el sitemap y su Schema "CreativeWork". El orden es el de la web.
 *
 * Para agregar un proyecto:
 *  1. Registra la carpeta de capturas en tools/build-images.ts y ejecuta `npm run images -- "ruta/a/devline2"`.
 *  2. Añade una entrada aquí. `images` es una lista ordenada de [número de captura, texto alternativo]
 *     (public/assets/img/work/{slug}/{n}-{ancho}.webp). La primera es la portada.
 *
 * Campos opcionales: `challenge` y `results` (solo se muestran si existen;
 * escribe aquí datos reales del proyecto, nunca inventados).
 */
export interface Project {
    name: string;
    client: string;
    sector: string;
    category: string;
    /** Slugs de servicios (ver services.ts). */
    services: string[];
    url: string | null;
    /** Página propia: el proyecto enlaza aquí en vez de a /portafolio/{slug}. */
    page?: string;
    format: 'desktop' | 'mobile';
    /** [ancho grande, ancho pequeño] de las imágenes generadas. */
    widths: [number, number];
    images: [number, string][];
    summary: string;
    body: string[];
    scope: string[];
    challenge?: string;
    results?: string[];
    featured: boolean;
}

export const projects = {
    'nova-pos': {
        name: 'Nova POS',
        client: 'Producto DevLine',
        sector: 'Retail y restaurantes',
        category: 'Punto de venta web',
        services: ['software-de-escritorio', 'sistemas-a-medida'],
        url: null,
        page: '/nova-pos',
        format: 'desktop',
        widths: [1600, 900],
        images: [
            [1, 'Inicio de Nova POS con las ventas del día, los últimos 7 días, el ticket promedio y los métodos de pago'],
            [2, 'Pantalla de venta de Nova POS: carta de productos con fotos, orden en curso con IGV y total, y teclado de cantidades'],
            [3, 'Caja de Nova POS: efectivo esperado, cobros por método de pago, resumen del turno e historial de cajas'],
        ],
        summary: 'Sistema de punto de venta para negocios peruanos, con facturación electrónica SUNAT, inventario y control de caja.',
        body: [
            'Nova POS es nuestro producto propio: un punto de venta pensado para restaurantes, tiendas y minimarkets que necesitan vender rápido y tener sus números en orden.',
            'Se usa desde el navegador en las PCs, tablets y celulares del local, conectados a la red del negocio: no depende de internet, salvo para enviar los comprobantes a SUNAT. Se conecta con ticketeras térmicas y emite boletas y facturas electrónicas válidas ante SUNAT.',
        ],
        scope: [
            'Punto de venta con búsqueda rápida y múltiples métodos de pago',
            'Facturación electrónica SUNAT, notas de crédito y anulaciones',
            'Inventario con alertas de stock e importación desde Excel',
            'Apertura, cierre y arqueo de caja por turno',
            'Mesas, comandas y pantalla de cocina para restaurantes',
            'Roles de administrador, cajero, mozo y cocina',
        ],
        featured: true,
    },
    ccessalud: {
        name: 'CCES Salud',
        client: 'CCES Salud',
        sector: 'Salud y educación médica',
        category: 'Plataforma web',
        services: ['desarrollo-web', 'sistemas-a-medida'],
        url: 'https://cces-salud.com/',
        format: 'desktop',
        widths: [1600, 900],
        images: [
            [3, 'Página de inicio de CCES Salud con el congreso mundial de medicina de emergencias'],
            [1, 'Sección de cursos de la plataforma CCES Salud'],
            [2, 'Sección de eventos de la plataforma CCES Salud'],
        ],
        summary: 'Plataforma de cursos, congresos y eventos médicos internacionales, con venta en línea y cuentas de usuario.',
        body: [
            'CCES Salud organiza cursos, masterclasses y congresos médicos para profesionales de toda Latinoamérica.',
            'Desarrollamos su plataforma web para publicar eventos, vender inscripciones en línea y dar a cada alumno acceso a sus cursos.',
        ],
        scope: [
            'Catálogo de cursos, eventos y masterclasses',
            'Registro de usuarios, carrito y compra en línea',
            'Búsqueda de cursos y noticias',
            'Atención directa por WhatsApp',
        ],
        featured: true,
    },
    'ccessalud-app': {
        name: 'CCES Salud App',
        client: 'CCES Salud',
        sector: 'Salud y educación médica',
        category: 'Aplicación móvil',
        services: ['aplicaciones-moviles'],
        url: null,
        format: 'mobile',
        widths: [720, 360],
        images: [
            [2, 'Pantalla Mis Cursos de la app CCES Salud con el avance de cada curso'],
            [1, 'Pantalla de la app móvil CCES Salud'],
            [3, 'Pantalla de la app móvil CCES Salud'],
            [4, 'Pantalla de la app móvil CCES Salud'],
            [5, 'Pantalla de la app móvil CCES Salud'],
            [6, 'Pantalla de la app móvil CCES Salud'],
        ],
        summary: 'App para iOS y Android donde los alumnos siguen sus cursos, descargan certificados y revisan los próximos eventos.',
        body: [
            'Como complemento de la plataforma web, desarrollamos la aplicación móvil de CCES Salud para iOS y Android.',
            'Los alumnos acceden a sus cursos con su misma cuenta, ven su progreso, obtienen sus certificados y se enteran de los próximos eventos.',
        ],
        scope: [
            'Aplicación multiplataforma iOS y Android',
            'Mis cursos con porcentaje de avance',
            'Certificados digitales',
            'Agenda de eventos y perfil de usuario',
        ],
        featured: true,
    },
    lancaster: {
        name: 'Lancaster',
        client: 'Lancaster',
        sector: 'Moda y retail',
        category: 'E-commerce',
        services: ['desarrollo-web'],
        url: 'https://lancaster.pe/home',
        format: 'desktop',
        widths: [1600, 900],
        images: [
            [1, 'Página de inicio de la tienda online Lancaster con delivery a Lima y provincias'],
            [2, 'Catálogo de la tienda online Lancaster'],
            [3, 'Sección de la tienda online Lancaster'],
        ],
        summary: 'Tienda online con catálogo, carrito, cuentas de cliente y delivery a Lima y provincias.',
        body: [
            'Lancaster necesitaba una tienda online a la altura de su marca, que facilitara la compra y el delivery a todo el país.',
            'Construimos un e-commerce con catálogo, carrito, cuentas de cliente y una sección de ubicaciones de sus tiendas físicas.',
        ],
        scope: [
            'Tienda online con catálogo y carrito de compras',
            'Cuentas de cliente',
            'Información de delivery y ubicaciones de tienda',
            'Diseño adaptado a móviles',
        ],
        featured: false,
    },
    perlita: {
        name: 'Perlita',
        client: 'Perlita',
        sector: 'Textil',
        category: 'Web corporativa',
        services: ['desarrollo-web'],
        url: 'https://perlita.pe/',
        format: 'desktop',
        widths: [1600, 900],
        images: [
            [1, 'Página de inicio de Perlita, marca peruana de hilados'],
            [2, 'Catálogo de productos de Perlita'],
            [3, 'Sección de la web de Perlita'],
        ],
        summary: 'Web corporativa y catálogo de productos para una marca de hilados, con solicitud de cotización.',
        body: [
            'Perlita es una marca de hilados con una larga trayectoria. Su nueva web presenta el catálogo de productos y facilita que distribuidores y clientes soliciten una cotización.',
        ],
        scope: [
            'Web corporativa con identidad de marca',
            'Catálogo de productos con buscador',
            'Formulario de solicitud de cotización',
        ],
        featured: false,
    },
    resiland: {
        name: 'Resiland',
        client: 'Resiland',
        sector: 'Arte y decoración',
        category: 'E-commerce',
        services: ['desarrollo-web'],
        url: 'https://resiland.dev-line.net/',
        format: 'desktop',
        widths: [1600, 900],
        images: [
            [1, 'Página de inicio de Resiland, tienda de cuadros de resina epóxica'],
            [2, 'Catálogo de productos de Resiland'],
            [3, 'Sección de la tienda Resiland'],
        ],
        summary: 'Tienda online de cuadros en resina epóxica, con pedidos personalizados y carrito de compras.',
        body: [
            'Resiland vende cuadros artesanales en resina epóxica. Desarrollamos su tienda online con catálogo, pedidos a medida y atención por WhatsApp.',
        ],
        scope: [
            'Catálogo de productos y carrito de compras',
            'Sección de pedidos personalizados',
            'Panel de administración de productos',
            'Atención directa por WhatsApp',
        ],
        featured: false,
    },
} satisfies Record<string, Project>;

export type ProjectSlug = keyof typeof projects;

/** Proyectos como lista ordenada de [slug, proyecto]. */
export const projectEntries = Object.entries(projects) as [ProjectSlug, Project][];

export function getProject(slug: string): Project | undefined {
    return (projects as Record<string, Project>)[slug];
}

/** URL de la página de un proyecto (algunos, como Nova POS, tienen página propia). */
export function projectUrl(slug: string): string {
    return getProject(slug)?.page ?? `/portafolio/${slug}`;
}

/** Número de la captura de portada (la primera de la lista). */
export function coverOf(project: Project): number {
    return project.images[0]![0];
}
