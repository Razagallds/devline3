/**
 * Video de demostración de Nova POS: se reproduce solo (sin sonido) cuando entra en pantalla
 * y se pausa al salir. Con "reducir movimiento" no arranca solo: queda el póster y los controles.
 */
const video = document.querySelector<HTMLVideoElement>('[data-demo-video]');
const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');

if (video && !reduce.matches && 'IntersectionObserver' in window) {
    let userPaused = false;
    video.addEventListener('pause', () => { if (video.dataset.autoPausing !== '1') userPaused = true; });
    video.addEventListener('play', () => { userPaused = false; });

    new IntersectionObserver(([entry]) => {
        if (!entry) return;
        if (entry.isIntersecting) {
            if (!userPaused) video.play().catch(() => { /* el navegador bloqueó el autoplay: quedan los controles */ });
        } else if (!video.paused) {
            video.dataset.autoPausing = '1';
            video.pause();
            delete video.dataset.autoPausing;
        }
    }, { threshold: 0.5 }).observe(video);
}
