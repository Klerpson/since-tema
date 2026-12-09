/* Comparador escritorio y celular (tema/comparador.html). El contenido no depende de este archivo: sin él se ven las dos capturas.
   Mueve una variable CSS con el valor del control, anuncia «escritorio» o «celular» y envía una vez por vista el evento interaccion_comparador. */
document.querySelectorAll('.comp').forEach(c => {
  const r = c.querySelector('.comp__control');
  let enviado = false;
  r.disabled = false;
  r.addEventListener('input', () => {
    c.style.setProperty('--v', r.value / 100);
    r.setAttribute('aria-valuetext', r.value >= 50 ? 'celular' : 'escritorio');
    if (!enviado && window.gtag) { enviado = true; gtag('event', 'interaccion_comparador', { ubicacion: c.dataset.location, pagina: location.pathname }); }
  });
});
