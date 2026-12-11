/**
 * Mensaje prellenado de WhatsApp según la página. Lo usan el botón flotante, el menú móvil,
 * el pie y el bloque final (Cta), para que cada conversación llegue con su contexto.
 */
import { projects } from '../data/projects';
import { services } from '../data/services';
import { team } from '../data/team';
import { cleanPath } from './urls';

const DEFAULT = 'Hola, vengo de la web de DevLine y quiero cotizar un proyecto.';

/** Textos fijos por ruta exacta. */
const BY_PATH: Record<string, string> = {
    '/': DEFAULT,
    '/servicios': 'Hola, vengo de la web de DevLine y quiero información sobre sus servicios.',
    '/portafolio': 'Hola, vi el portafolio de DevLine y quiero cotizar un proyecto.',
    '/nova-pos': 'Hola, quiero una demo gratis de Nova POS.',
    '/nosotros': 'Hola, vengo de la web de DevLine y quiero conversar sobre un proyecto.',
    '/contacto': DEFAULT,
    '/blog': 'Hola, leí el blog de DevLine y tengo una consulta.',
};

export function waTextFor(pathname: string): string {
    const path = cleanPath(pathname);
    if (BY_PATH[path]) return BY_PATH[path];

    const [, section, slug = ''] = path.split('/');
    if (section === 'servicios') {
        const s = services[slug as keyof typeof services];
        if (s) return `Hola, vengo de la web de DevLine y me interesa el servicio «${s.name}».`;
    }
    if (section === 'portafolio') {
        const p = projects[slug as keyof typeof projects];
        if (p) return `Hola, vi el proyecto ${p.name} en la web de DevLine y quiero cotizar algo parecido.`;
    }
    if (section === 'equipo') {
        const m = team.find((t) => t.slug === slug);
        if (m) return `Hola, vi el perfil de ${m.short} en la web de DevLine y quiero conversar sobre un proyecto.`;
    }
    if (section === 'blog') return BY_PATH['/blog']!;
    return DEFAULT;
}
