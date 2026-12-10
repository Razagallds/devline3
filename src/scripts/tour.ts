/**
 * Nova POS, sección "Recorrido": en escritorio la pantalla queda fija a la derecha
 * y cambia de captura según el paso que se está leyendo a la izquierda.
 *
 * Solo se activa en pantallas anchas y si el usuario no pidió reducir el movimiento;
 * en cualquier otro caso cada paso muestra su propia captura (ver app.css).
 */
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const tour = document.querySelector<HTMLElement>('[data-tour]');

if (tour) {
    const mm = gsap.matchMedia();

    mm.add('(min-width: 1000px) and (prefers-reduced-motion: no-preference)', () => {
        const steps = gsap.utils.toArray<HTMLElement>('[data-tour-step]', tour);
        const screens = gsap.utils.toArray<HTMLElement>('.tour__screen', tour);
        const bar = tour.querySelector<HTMLElement>('[data-tour-bar]');
        const count = tour.querySelector<HTMLElement>('[data-tour-count]');
        const labels = steps.map((s) => s.querySelector('.frame__bar span')?.textContent ?? '');

        tour.classList.add('is-enhanced');
        // Las capturas fijas del modo visible se cargan ya (estaban ocultas y diferidas)
        tour.querySelectorAll<HTMLImageElement>('.tour__screen img').forEach((img) => {
            if (img.offsetParent !== null) img.loading = 'eager';
        });

        let current = -1;
        const show = (index: number) => {
            if (index === current) return;
            const previous = current;
            current = index;
            steps.forEach((s, i) => s.classList.toggle('is-active', i === index));
            if (bar) bar.textContent = labels[index] ?? '';
            if (count) count.textContent = String(index + 1).padStart(2, '0');
            screens.forEach((screen, i) => {
                if (i === index) {
                    // Entra desde abajo o desde arriba según el sentido del scroll
                    const from = previous === -1 ? 0 : index > previous ? 24 : -24;
                    gsap.fromTo(screen, { autoAlpha: 0, y: from, scale: 1.02 },
                        { autoAlpha: 1, y: 0, scale: 1, duration: 0.7, ease: 'power3.out', overwrite: true });
                } else {
                    gsap.to(screen, { autoAlpha: 0, duration: 0.4, ease: 'power2.out', overwrite: true });
                }
            });
        };

        gsap.set(screens, { autoAlpha: 0 });
        show(0);

        const triggers = steps.map((step, i) =>
            ScrollTrigger.create({
                trigger: step,
                start: 'top center',
                end: 'bottom center',
                onToggle: (self) => self.isActive && show(i),
            }),
        );
        ScrollTrigger.refresh();

        return () => {
            triggers.forEach((t) => t.kill());
            tour.classList.remove('is-enhanced');
            steps.forEach((s) => s.classList.remove('is-active'));
            gsap.set(screens, { clearProps: 'all' });
        };
    });
}
