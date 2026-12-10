/* Tema Since: el menú secundario se oculta al bajar y vuelve apenas se sube (clase .menu-oculto en <html>). Sin JS, el menú queda fijo. */
(() => {
  let y0 = scrollY, pend = false;
  addEventListener('scroll', () => {
    if (pend) return; pend = true;
    requestAnimationFrame(() => {
      const y = scrollY, d = y - y0;
      if (Math.abs(d) > 6) { document.documentElement.classList.toggle('menu-oculto', d > 0 && y > 160); y0 = y; }
      pend = false;
    });
  }, { passive: true });
})();
