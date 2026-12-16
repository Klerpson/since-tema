/* Tema Since: slider de historias (tema/testimonios.html y cualquier [data-carrusel]). Sin este archivo la fila se desliza igual (scroll-snap).
   Muestra el contador, las flechas y la barra de segmentos; marca la historia visible con aria-current y pausa el vídeo de la que sale. */
(() => {
const quieto = matchMedia('(prefers-reduced-motion: reduce)');
document.querySelectorAll('[data-carrusel]').forEach(c => {
  const pista = c.querySelector('.carrusel__pista'), s = [...pista.children], mando = c.querySelector('.carrusel__mando'), marcas = c.querySelector('.carrusel__marcas');
  if (s.length < 2 || !mando || !marcas) return;
  const cuenta = mando.querySelector('b'), atras = mando.querySelector('[data-dir="-1"]'), adelante = mando.querySelector('[data-dir="1"]');
  let actual = 0;
  const ir = i => pista.scrollTo({ left: s[Math.max(0, Math.min(s.length - 1, i))].offsetLeft - s[0].offsetLeft, behavior: quieto.matches ? 'auto' : 'smooth' });
  s.forEach((el, i) => {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'carrusel__marca'; b.setAttribute('aria-label', `Ir a la historia ${i + 1} de ${s.length}`);
    b.addEventListener('click', () => ir(i)); marcas.append(b);
  });
  const pon = i => {
    if (i !== actual) s[actual].querySelector('video')?.pause();
    actual = i; cuenta.textContent = String(i + 1).padStart(2, '0');
    [...marcas.children].forEach((m, k) => m.toggleAttribute('aria-current', k === i));
    s.forEach((el, k) => el.classList.toggle('tes--actual', k === i));
    atras.disabled = i === 0; adelante.disabled = i === s.length - 1;
  };
  atras.addEventListener('click', () => ir(actual - 1));
  adelante.addEventListener('click', () => ir(actual + 1));
  pista.addEventListener('keydown', e => { if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); ir(actual + (e.key === 'ArrowRight' ? 1 : -1)); } });
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) pon(s.indexOf(e.target)); }), { root: pista, threshold: .6 });
  s.forEach(el => io.observe(el));
  mando.hidden = false; marcas.hidden = false; pon(0);
});
})();
