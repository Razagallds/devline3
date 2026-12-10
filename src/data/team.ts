/**
 * Equipo (el orden es el de la página). `photo` apunta a
 * public/assets/img/team/{photo}-{400|800}.webp. `github` es opcional.
 */
export interface Member {
    name: string;
    role: string;
    photo: string;
    github?: string;
}

export const team: Member[] = [
    {
        name: 'Leandro M. Pando Quinde',
        role: 'Desarrollador Full Stack',
        photo: 'leandro',
        github: 'https://github.com/LeandroP3012',
    },
    {
        name: 'Mishal Guzmán Olazábal',
        role: 'Asesora Comercial y Marketing',
        photo: 'mishal',
    },
    {
        name: 'David Salvatierra Quinde',
        role: 'Desarrollador Full Stack',
        photo: 'david',
        github: 'https://github.com/Razagallds',
    },
];
