/* Tema Since: cada bloque con movimiento se anima una sola vez, con su propio tiempo, cuando entra en pantalla (pedido del 2026-12-15:
   las animaciones atadas al scroll quedaban a medias si se dejaba de bajar y se desarmaban al subir).
   Solo marca con .espera lo que todavía está debajo de la pantalla; lo que ya se ve al cargar nunca se esconde.
   Sin este archivo, sin IntersectionObserver o con «reducir movimiento», todo queda visible y quieto. Un .aparece dentro de otro no se anima dos veces. */
(() => {
  if (!('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const sel = '.aparece, .mapa-pais, .mapa, .grupo, .mk, .dif__pieza, .paso, .cursor, .cie__caja, .bento__t, .frase';
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    e.target.classList.replace('espera', 'visto');
    io.unobserve(e.target);
  }), { rootMargin: '0px 0px -12% 0px' });
  document.querySelectorAll(sel).forEach(el => {
    if (el.closest('.portada__hero, .frase__piezas, .hero') || (el.matches('.aparece') && el.parentElement.closest('.aparece.espera'))) return;
    if (el.getBoundingClientRect().top < innerHeight * .88) return;
    el.classList.add('espera');
    io.observe(el);
  });
})();
