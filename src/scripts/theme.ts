/**
 * Modo claro / oscuro del sitio. El tema inicial lo fija el script en línea de Base.astro
 * (antes de pintar): la elección guardada o la preferencia del sistema. Aquí se conecta el
 * botón de la cabecera y, si la persona no eligió nada, se sigue al sistema en vivo.
 * Cada cambio emite `devline:theme` (detail: 'light' | 'dark') para quien quiera seguirlo.
 */
export type Theme = 'light' | 'dark';

const KEY = 'devline-theme';
const root = document.documentElement;
const buttons = document.querySelectorAll<HTMLButtonElement>('[data-theme-toggle]');
const system = window.matchMedia('(prefers-color-scheme: dark)');

const saved = (): Theme | null => {
    try {
        const v = localStorage.getItem(KEY);
        return v === 'light' || v === 'dark' ? v : null;
    } catch {
        return null;
    }
};

const apply = (theme: Theme) => {
    root.dataset.theme = theme;
    buttons.forEach((b) => {
        b.setAttribute('aria-pressed', String(theme === 'dark'));
        b.title = theme === 'dark' ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro';
    });
    // La barra del navegador sigue al tema elegido, no solo al del sistema.
    const color = theme === 'dark' ? '#0B0F1A' : '#F3F3F0';
    document.querySelectorAll<HTMLMetaElement>('meta[data-theme-color]').forEach((m) => { m.content = color; });
    window.dispatchEvent(new CustomEvent<Theme>('devline:theme', { detail: theme }));
};

apply(root.dataset.theme === 'dark' ? 'dark' : 'light');

buttons.forEach((b) =>
    b.addEventListener('click', () => {
        const next: Theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
        // Transición suave de colores solo durante el cambio (no al cargar).
        root.classList.add('theme-switching');
        apply(next);
        window.setTimeout(() => root.classList.remove('theme-switching'), 350);
        try { localStorage.setItem(KEY, next); } catch { /* sin almacenamiento: solo esta visita */ }
    }),
);

system.addEventListener('change', (e) => {
    if (!saved()) apply(e.matches ? 'dark' : 'light');
});
