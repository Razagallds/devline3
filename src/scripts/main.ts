/* DevLine — interacciones. Astro lo empaqueta como módulo (diferido). */
import './loader'; // primero: pausa las animaciones mientras está la pantalla de carga
import { trackEvent } from './analytics';

interface ParallaxLayer {
    el: HTMLElement;
    depth: number;
    x: number;
    y: number;
    spark: boolean;
    /** 1 = brazo robot, -1 = brazo humano, 0 = resto. */
    magnet: number;
}

interface ContactResponse {
    success: boolean;
    message: string;
}

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

/* ---------- Header: estado al hacer scroll ---------- */
const header = document.querySelector<HTMLElement>('[data-header]');
const onScroll = () => header?.classList.toggle('is-scrolled', window.scrollY > 8);
onScroll();
window.addEventListener('scroll', onScroll, { passive: true });

/* ---------- Menú móvil ---------- */
const toggle = document.querySelector<HTMLButtonElement>('[data-menu-toggle]');
const menu = document.querySelector<HTMLElement>('[data-menu]');
if (toggle && menu) {
    const label = toggle.querySelector<HTMLElement>('.sr-only');
    const setOpen = (open: boolean) => {
        toggle.setAttribute('aria-expanded', String(open));
        if (label) label.textContent = open ? 'Cerrar menú' : 'Abrir menú';
        menu.hidden = !open;
        header?.classList.toggle('is-open', open);
        document.body.style.overflow = open ? 'hidden' : '';
    };
    toggle.addEventListener('click', () => setOpen(toggle.getAttribute('aria-expanded') !== 'true'));
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && !menu.hidden) {
            setOpen(false);
            toggle.focus();
        }
    });
    window.matchMedia('(min-width: 1081px)').addEventListener('change', (e) => e.matches && setOpen(false));
}

/* ---------- Entrada del hero ---------- */
const hero = document.querySelector<HTMLElement>('[data-hero]');
if (hero) {
    // Doble rAF: garantiza que el estado inicial se pinte antes de animar
    const start = () => hero.classList.add('is-ready');
    if (hero.hasAttribute('data-hero-motion') && !reduceMotion) {
        // La portada tiene su propia animación (hero-motion.ts, con GSAP). Respaldo por si no carga.
        setTimeout(() => { if (!hero.classList.contains('is-gsap')) start(); }, 1200);
    } else {
        requestAnimationFrame(() => requestAnimationFrame(start));
        setTimeout(start, 250); // respaldo si rAF está pausado (pestañas en segundo plano, iframes)
    }
}

/* ---------- Aparición al hacer scroll ---------- */
const revealables = document.querySelectorAll<HTMLElement>('[data-reveal]');
if ('IntersectionObserver' in window && !reduceMotion) {
    const io = new IntersectionObserver(
        (entries) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('is-in');
                    io.unobserve(entry.target);
                }
            });
        },
        { rootMargin: '0px 0px -8% 0px', threshold: 0.08 },
    );
    revealables.forEach((el) => io.observe(el));
} else {
    revealables.forEach((el) => el.classList.add('is-in'));
}

/* ---------- Parallax con el cursor (solo hero, solo escritorio) ---------- */
if (hero && finePointer && !reduceMotion) {
    // data-parallax="d": se mueve con el cursor (d negativo = sentido vertical opuesto).
    // Los brazos además se acercan entre sí cuando el cursor se acerca al centro.
    const layers: ParallaxLayer[] = [...hero.querySelectorAll<HTMLElement>('[data-parallax]')].map((el) => ({
        el,
        depth: parseFloat(el.dataset.parallax ?? '') || 0,
        x: 0,
        y: 0,
        spark: el.dataset.parallax === 'spark',
        magnet: el.closest('.hero__arm--robot') ? 1 : el.closest('.hero__arm--human') ? -1 : 0,
    }));
    let tx = 0;
    let ty = 0;
    let near = 0;
    let raf = 0;
    const tick = () => {
        let moving = false;
        layers.forEach((l) => {
            // La chispa sigue el punto medio entre ambos brazos
            const gx = l.spark ? tx * 16 : l.magnet ? tx * 16 + l.magnet * near * 8 : tx * l.depth * 14;
            const gy = l.spark ? 0 : ty * l.depth * (l.magnet ? 10 : 9);
            l.x += (gx - l.x) * 0.08;
            l.y += (gy - l.y) * 0.08;
            if (Math.abs(gx - l.x) > 0.05 || Math.abs(gy - l.y) > 0.05) moving = true;
            l.el.style.transform = `translate3d(${l.x.toFixed(2)}px, ${l.y.toFixed(2)}px, 0)`;
        });
        raf = moving ? requestAnimationFrame(tick) : 0;
    };
    hero.addEventListener('pointermove', (e) => {
        const r = hero.getBoundingClientRect();
        tx = ((e.clientX - r.left) / r.width - 0.5) * 2;
        ty = ((e.clientY - r.top) / r.height - 0.5) * 2;
        near = 1 - Math.min(1, Math.hypot(tx, ty));
        if (!raf) raf = requestAnimationFrame(tick);
    });
    hero.addEventListener('pointerleave', () => {
        tx = 0;
        ty = 0;
        near = 0;
        if (!raf) raf = requestAnimationFrame(tick);
    });
}

/* ---------- Formularios (contacto y demo de Nova POS) ---------- */
document.querySelectorAll<HTMLFormElement>('[data-contact-form]').forEach((form) => {
    // Anti-spam: momento en que se abrió el formulario (los bots envían en menos de 3 s)
    const opened = form.querySelector<HTMLInputElement>('input[name="t"]');
    if (opened) opened.value = String(Math.floor(Date.now() / 1000));

    const status = form.querySelector<HTMLElement>('[data-form-status]');
    const show = (ok: boolean, msg: string) => {
        if (!status) return;
        status.hidden = false;
        status.className = `form__status ${ok ? 'form__status--ok' : 'form__status--error'}`;
        status.textContent = msg;
    };
    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        if (!form.reportValidity()) return;
        form.classList.add('is-sending');
        if (status) status.hidden = true;
        if (location.hash) history.replaceState(null, '', location.pathname); // oculta avisos sin JS
        try {
            const res = await fetch(form.action, {
                method: 'POST',
                headers: { Accept: 'application/json' },
                body: new FormData(form),
            });
            const data = (await res.json()) as ContactResponse;
            show(data.success, data.message);
            if (data.success) {
                trackEvent('Formulario enviado', { tipo: String(new FormData(form).get('tipo') ?? '') });
                form.reset();
                if (opened) opened.value = String(Math.floor(Date.now() / 1000));
            }
        } catch {
            show(false, 'No pudimos enviar tu mensaje. Escríbenos por WhatsApp o a nuestro correo.');
        } finally {
            form.classList.remove('is-sending');
        }
    });
});
