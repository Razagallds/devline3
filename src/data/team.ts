/**
 * Equipo (el orden es el de la página). Cada persona tiene su perfil en /equipo/{slug}.
 * `photo` apunta a public/assets/img/team/{photo}-{400|800}.webp y es también el id de
 * autor del blog. `github` y `linkedin` son opcionales: cada perfil que se agregue suma
 * a `sameAs` y ayuda a Google a relacionar a la persona con DevLine.
 */
export interface Member {
    /** URL del perfil: nombre y apellido, para que el nombre aparezca en la dirección. */
    slug: string;
    name: string;
    /** Nombre corto para títulos y enlaces. */
    short: string;
    role: string;
    photo: string;
    /** Biografía: 1 o 2 párrafos en tercera persona. */
    bio: string[];
    /** Temas que domina (Schema.org knowsAbout y etiquetas del perfil). */
    skills: string[];
    github?: string;
    linkedin?: string;
}

export const team: Member[] = [
    {
        slug: 'leandro-pando',
        name: 'Leandro M. Pando Quinde',
        short: 'Leandro Pando',
        role: 'Desarrollador Full Stack',
        photo: 'leandro',
        bio: [
            'Leandro es desarrollador full stack en DevLine. Participa en el diseño y la construcción de sistemas a medida, aplicaciones web y software de escritorio para empresas del Perú.',
            'Trabaja de principio a fin en cada proyecto: desde la base de datos y la lógica de negocio hasta la interfaz que usan los equipos todos los días.',
        ],
        skills: ['Desarrollo web', 'Sistemas a medida', 'Bases de datos', 'APIs', 'Software de escritorio'],
        github: 'https://github.com/LeandroP3012',
    },
    {
        slug: 'mishal-guzman',
        name: 'Mishal Guzmán Olazábal',
        short: 'Mishal Guzmán',
        role: 'Asesora Comercial y Marketing',
        photo: 'mishal',
        bio: [
            'Mishal es asesora comercial y de marketing en DevLine. Es el primer contacto de las empresas que buscan digitalizar su operación y las acompaña hasta definir la solución que necesitan.',
            'También lidera la comunicación de la marca y la estrategia digital de DevLine.',
        ],
        skills: ['Asesoría comercial', 'Marketing digital', 'Estrategia de marca', 'Atención al cliente'],
    },
    {
        slug: 'david-salvatierra',
        name: 'David Salvatierra Quinde',
        short: 'David Salvatierra',
        role: 'Desarrollador Full Stack',
        photo: 'david',
        bio: [
            'David es desarrollador full stack en DevLine. Construye sistemas a medida, aplicaciones web y móviles, y productos propios como Nova POS, el punto de venta con facturación electrónica.',
            'Se enfoca en software confiable y fácil de mantener, que acompañe el crecimiento de cada negocio.',
        ],
        skills: ['Desarrollo web', 'Aplicaciones móviles', 'Sistemas a medida', 'Facturación electrónica', 'Automatización'],
        github: 'https://github.com/Razagallds',
    },
];

export const memberPath = (m: Member): string => `/equipo/${m.slug}`;

/** Perfiles externos de la persona (Schema.org sameAs). */
export const memberSameAs = (m: Member): string[] =>
    [m.github, m.linkedin].filter((u): u is string => Boolean(u));
