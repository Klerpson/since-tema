/* Foco de luz del hero (referencia 21st: Marketing Hero 29522, HoverBg). Solo con ratón y sin «reducir movimiento».
   Mueve dos variables CSS; el contenido no depende de este archivo. */
(() => {
  const h = document.querySelector('.hero[data-luz]');
  if (!h || !matchMedia('(hover: hover) and (pointer: fine)').matches || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  let f = 0, x = 0, y = 0;
  h.addEventListener('pointermove', e => {
    const r = h.getBoundingClientRect(); x = e.clientX - r.left; y = e.clientY - r.top;
    if (!f) f = requestAnimationFrame(() => { h.style.setProperty('--x', x + 'px'); h.style.setProperty('--y', y + 'px'); h.classList.add('hero--foco'); f = 0; });
  });
  h.addEventListener('pointerleave', () => h.classList.remove('hero--foco'));
})();
