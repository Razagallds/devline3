/** Video de los brazos del hero (tools/build-film.py). Tiempos en segundos; medidas en anchos o altos del video. */
export const FILM = {
    dir: '/assets/img/hero/film4',
    /** Alto / ancho. */
    ratio: 810 / 1920,
    /** Ancho en píxeles del video chico: hasta ahí no hace falta el grande. */
    small: 1440,
    end: 7.1,
    /** Hasta aquí los brazos se deslizan desde los lados. */
    enter: 0.8,
    /**
     * El plasma ya está formado: la animación llega sola hasta aquí y espera, con el plasma girando (el bucle que va
     * al final del video, ver tools/film_idle.py). Desde aquí manda el scroll. Es el cuadro REF de esa herramienta.
     */
    hold: 155 / 30,
    /** La esfera queda sola: el neutrón (neutron.ts) toma su lugar y la del video se borra. */
    handoff: 6.2,
    /** La página se suelta: la esfera ya va cayendo. */
    unpin: 6.7,
    /** Radio de la esfera suelta. */
    radius: 0.0583,
    /**
     * Imágenes sueltas para navegadores sin WebCodecs (sufijo del juego => cantidad, cuadros del bucle de
     * espera, que van después, cuadros por segundo y tamaño).
     */
    images: { '': { count: 107, idle: 42, fps: 15, w: 1440, h: 608 }, '-m': { count: 54, idle: 21, fps: 7.5, w: 960, h: 404 } },
    /**
     * Entrada: cuánto avanzan los brazos entre un cuadro del video (30 por segundo) y el siguiente, en píxeles de
     * 1920. Es un deslizamiento puro, así que se pueden dibujar las posiciones intermedias: se ve continuo aunque
     * el video solo tenga 30 cuadros por segundo. Índice = cuadro al que llegan.
     */
    slide: [0, 0, 100, 94, 88, 82, 76, 70, 64, 58, 52, 48, 42, 38, 34, 30],
} as const;

/** Caída de la esfera: [segundo, altura del centro]. Siempre en x = 0,5. */
const ORB = [[0, 0.649], [6.55, 0.649], [6.7, 0.713], [6.83, 0.84], [6.97, 1]] as const;

/** Altura de la esfera del video en el segundo `t`. */
export function orbAt(t: number): number {
    const k = ORB.findIndex((o) => o[0] > t);
    if (k <= 0) return k < 0 ? 1 : ORB[0][1];
    const a = ORB[k - 1]!;
    const b = ORB[k]!;
    return a[1] + (b[1] - a[1]) * ((t - a[0]) / (b[0] - a[0]));
}
