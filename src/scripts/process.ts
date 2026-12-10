/**
 * Portada, sección "Cómo trabajamos": en escritorio el bloque queda fijo mientras
 * se hace scroll; la línea superior se dibuja y los cuatro pasos se activan uno a uno.
 *
 * Solo se activa con pantallas anchas y altas, y si el usuario no pidió reducir
 * el movimiento. En cualquier otro caso queda la aparición normal de main.ts.
 */
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const block = document.querySelector<HTMLElement>('[data-process]');

if (block) {
    const mm = gsap.matchMedia();

    mm.add('(min-width: 1100px) and (min-height: 720px) and (prefers-reduced-motion: no-preference)', () => {
        const steps = gsap.utils.toArray<HTMLElement>('.step', block);
        const fill = block.querySelector<HTMLElement>('.process__fill');
        const header = document.querySelector<HTMLElement>('[data-header]');
        const headerH = header?.offsetHeight ?? 76;

        block.classList.add('is-enhanced');
        // GSAP toma el control: los pasos ya no esperan a la aparición por scroll
        steps.forEach((step) => step.classList.add('is-in'));

        const parts = (step: HTMLElement) => step.querySelectorAll('.step__name, .step__text');
        gsap.set(fill, { scaleX: 0 });
        steps.forEach((step, i) => {
            gsap.set(parts(step), { opacity: i === 0 ? 1 : 0.22, y: i === 0 ? 0 : 14 });
            gsap.set(step.querySelector('.step__dot'), { scale: i === 0 ? 1 : 0 });
        });

        const tl = gsap.timeline({
            defaults: { ease: 'none' },
            scrollTrigger: {
                trigger: block,
                // Se fija cuando el bloque queda centrado bajo la cabecera
                start: () => `center ${(window.innerHeight + headerH) / 2}`,
                end: () => `+=${window.innerHeight * 1.6}`,
                pin: true,
                scrub: 0.6,
                anticipatePin: 1,
                invalidateOnRefresh: true,
            },
        });

        steps.forEach((step, i) => {
            const at = i; // cada paso ocupa una unidad de la línea de tiempo
            tl.to(fill, { scaleX: (i + 1) / steps.length, duration: 1 }, at);
            if (i === 0) return;
            tl.to(step.querySelector('.step__dot'), { scale: 1, duration: 0.3, ease: 'back.out(3)' }, at + 0.15)
                .to(parts(step), { opacity: 1, y: 0, duration: 0.5, stagger: 0.08, ease: 'power2.out' }, at + 0.1)
                // El paso anterior se atenúa un poco para que el foco avance
                .to(parts(steps[i - 1]!), { opacity: 0.55, duration: 0.4 }, at + 0.1);
        });
        // Al final, todos los pasos quedan legibles
        tl.to(steps.flatMap((s) => [...parts(s)]), { opacity: 1, duration: 0.4 }, steps.length - 0.2);

        return () => {
            block.classList.remove('is-enhanced');
        };
    });
}
