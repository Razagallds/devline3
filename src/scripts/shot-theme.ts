/**
 * Capturas de Nova POS en modo claro u oscuro. El modo inicial lo fija un script en línea
 * de nova-pos.astro (antes de pintar, sin parpadeo): la elección guardada o, si no hay,
 * el tema del sitio. Aquí se conectan los botones; sin elección propia, las capturas
 * siguen al tema del sitio cuando cambia.
 */
const KEY = 'devline-shots';
type Mode = 'light' | 'dark';

const root = document.documentElement;
const buttons = document.querySelectorAll<HTMLButtonElement>('[data-shots-set]');

const sync = (mode: Mode) => {
    root.dataset.shots = mode;
    buttons.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.shotsSet === mode)));
};

sync(root.dataset.shots === 'dark' ? 'dark' : 'light');

buttons.forEach((b) =>
    b.addEventListener('click', () => {
        const mode: Mode = b.dataset.shotsSet === 'dark' ? 'dark' : 'light';
        sync(mode);
        try { localStorage.setItem(KEY, mode); } catch { /* sin almacenamiento: solo esta visita */ }
    }),
);

window.addEventListener('devline:theme', (e) => {
    let own: string | null = null;
    try { own = localStorage.getItem(KEY); } catch { /* nada */ }
    if (own !== 'light' && own !== 'dark') sync((e as CustomEvent<Mode>).detail === 'dark' ? 'dark' : 'light');
});
