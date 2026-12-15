/**
 * Marca si el usuario está haciendo scroll. Los fondos animados (constelaciones, aurora)
 * se congelan mientras tanto y siguen 160 ms después de soltar: así el scroll queda fluido
 * incluso en celulares modestos.
 */
let scrolling = false;
let timer = 0;
const listeners = new Set<() => void>();

window.addEventListener('scroll', () => {
    scrolling = true;
    window.clearTimeout(timer);
    timer = window.setTimeout(() => {
        scrolling = false;
        listeners.forEach((fn) => fn());
    }, 160);
}, { passive: true });

export const isScrolling = (): boolean => scrolling;
/** Avisa cuando el scroll se detiene (para reanudar animaciones). */
export const onScrollIdle = (fn: () => void): void => { listeners.add(fn); };
