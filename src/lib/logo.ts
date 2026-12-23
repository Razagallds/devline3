/**
 * Logo de DevLine en vector (trazado del original de 2000 x 2000 px, sin fondo).
 * Única fuente del dibujo: la usan Logo.astro, las imágenes para redes (og.ts) y
 * tools/build-logo.ts, que genera el favicon y los PNG.
 */
export interface LogoColors {
    /** "Dev". */
    text: string;
    /** Degradado de "Line": inicio y fin. */
    from: string;
    to: string;
    /** Hexágono exterior. */
    line: string;
    /** Hexágono interior. */
    core: string;
}

/** Colores originales, para fondos oscuros. */
export const DARK: LogoColors = { text: '#ebebed', from: '#08cdfd', to: '#8b5cf6', line: '#11c2f2', core: '#2a4d63' };
/** Para fondos claros: "Dev" en tinta y tonos algo más profundos para que se lea. */
export const LIGHT: LogoColors = { text: '#0b0f1a', from: '#0098d1', to: '#7c3aed', line: '#0aa6d6', core: '#c3dbe6' };

export const VIEWBOX = '300 434 1504 1097';
export const RATIO = 1504 / 1097;

/** Hexágono exterior, abierto a los lados para dejar pasar el nombre. */
const OUTLINE = 'M503 771V707L993 451L1482.5 707V811M503 1160V1257L993 1514L1482.5 1257V1160';
const CORE = 'M999.5 834L1243 981V1220.5L999.5 1368L756.5 1220.5V981Z';
/** Letras: rectas exactas y curvas ajustadas al original (unos 2 px de diferencia sobre 2000). */
const DEV = 'M305.7 798.1H396.6C504.3 798.1 564.4 854.7 564.4 962.9C564.4 1065.7 500.9 1121.6 398.8 1121.6H305.7ZM354.8 843.7V1076.1H396.2C472.6 1076.1 515.3 1039.2 515.3 959.6C515.3 879.8 479.2 843.7 399.6 843.7ZM794.0 1022L795.9 1003C795.9 937.9 760.1 888.8 694.3 888.8C624.9 888.8 583.6 938.8 583.6 1006.7C583.6 1077.8 626.2 1126 695.7 1126C736.3 1126 758.7 1113.9 787.8 1086L755.8 1057C737.3 1074.8 723.2 1083 696.6 1083C661.5 1083 639.2 1065.2 634 1022ZM633.6 987.8C638.9 952.7 655 928.6 693.5 928.6C728 928.6 745.7 949.5 749.6 987.8ZM794.3 893.1H845.7L907.1 1059.4L968.9 893.1H1020L926.7 1121.6H887.8Z';
const LINE = 'M1046.8 798.1H1096V1075.1H1237.5V1121.6H1046.8ZM1261 798.1H1310.4V848.1H1261ZM1262.1 893.1H1309.4V1121.6H1262.1ZM1361.5 893.1H1408.5V924C1427.3 899 1449.3 888.6 1480.9 888.6C1535.2 888.6 1559.3 934.3 1559.3 988.2V1121.6H1512.1V990.0C1512.1 956.5 1497.3 932 1461.9 932C1429.1 932 1408.5 955.8 1408.5 990.6V1121.6H1361.5ZM1796.0 1022L1797.9 1003C1797.9 937.9 1762.1 888.8 1696.3 888.8C1626.9 888.8 1585.6 938.8 1585.6 1006.7C1585.6 1077.8 1628.2 1126 1697.7 1126C1738.3 1126 1760.7 1113.9 1789.8 1086L1757.8 1057C1739.3 1074.8 1725.2 1083 1698.6 1083C1663.5 1083 1641.2 1065.2 1636 1022ZM1635.6 987.8C1640.9 952.7 1657 928.6 1695.5 928.6C1730 928.6 1747.7 949.5 1751.6 987.8Z';

/** Contenido del <svg>. `id` debe ser único en la página (degradado). */
export function logoInner(c: LogoColors, id: string): string {
    return `<defs><linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="1047" y1="0" x2="1798" y2="0"><stop stop-color="${c.from}"/><stop offset="1" stop-color="${c.to}"/></linearGradient></defs>`
        + `<path d="${CORE}" fill="${c.core}"/><path d="${OUTLINE}" fill="none" stroke="${c.line}" stroke-width="20"/>`
        + `<path d="${DEV}" fill="${c.text}"/><path d="${LINE}" fill="url(#${id})"/>`;
}

/** SVG completo como texto (para sharp y satori). */
export const logoSvg = (c: LogoColors, width: number, viewBox = VIEWBOX): string => {
    const [, , w, h] = viewBox.split(' ').map(Number) as [number, number, number, number];
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${Math.round((width * h) / w)}" viewBox="${viewBox}">${logoInner(c, 'g')}</svg>`;
};

/** Solo los hexágonos (cerrados), para tamaños donde el nombre no se lee: pestaña del navegador. */
export const symbolInner = (line: string, core: string): string =>
    `<path d="M20 3.6L35.2 11.6V28.4L20 36.4L4.8 28.4V11.6Z" fill="none" stroke="${line}" stroke-width="3"/><path d="M20 12.2L27 16.4V24L20 28.2L13 24V16.4Z" fill="${core}"/>`;
