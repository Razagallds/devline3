/**
 * Video de demostración de Nova POS (narrado): no arranca solo, porque tiene voz.
 * Si se está reproduciendo y sale de la pantalla, se pausa para no hablar "de fondo".
 */
const video = document.querySelector<HTMLVideoElement>('[data-demo-video]');

if (video && 'IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
        if (entry && !entry.isIntersecting && !video.paused) video.pause();
    }, { threshold: 0.25 }).observe(video);
}
