/* Tarjetas de precios (referencia 21st: Pricing Plan Tilt 46292, en JS nativo). El CSS está en precios.css y el contenido no depende de esto.
   1. La luz del borde del destacado gira solo mientras la tarjeta está en pantalla (.en-vista), para no recalcular estilos sin que se vea.
   2. Con mouse, desde 900 px y sin movimiento reducido, la tarjeta se inclina y el brillo sigue al cursor (--rx, --ry, --gx y --gy). */
(function () {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { e.target.classList.toggle('en-vista', e.isIntersecting); });
    });
    document.querySelectorAll('.panel--destacado').forEach(function (d) { io.observe(d); });
  }
  var mq = matchMedia('(hover: hover) and (pointer: fine) and (min-width: 900px)');
  document.querySelectorAll('.paquetes .panel, .tarifa').forEach(function (c) {
    var raf = 0, ev;
    function pintar() {
      raf = 0;
      var r = c.getBoundingClientRect(), x = (ev.clientX - r.left) / r.width, y = (ev.clientY - r.top) / r.height;
      c.style.setProperty('--ry', ((x - .5) * 10).toFixed(2) + 'deg');
      c.style.setProperty('--rx', ((.5 - y) * 8).toFixed(2) + 'deg');
      c.style.setProperty('--gx', (x * 100).toFixed(1) + '%');
      c.style.setProperty('--gy', (y * 100).toFixed(1) + '%');
    }
    c.addEventListener('pointermove', function (e) { if (!mq.matches) return; ev = e; if (!raf) raf = requestAnimationFrame(pintar); }, { passive: true });
    c.addEventListener('pointerleave', function () {
      if (raf) { cancelAnimationFrame(raf); raf = 0; }
      ['--rx', '--ry', '--gx', '--gy'].forEach(function (p) { c.style.removeProperty(p); });
      if (!c.getAttribute('style')) c.removeAttribute('style');
    });
  });
})();
