/* Tema Since: cargado por tema/comparador.html y tema/formulario.html; el guard evita registrar todo dos veces si una página trae los dos. */
(() => {
if (window.__since) return;
window.__since = 1;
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

/* Formulario en pasos (tema/formulario.html). Sin este archivo el formulario se ve completo y se envía de forma normal.
   Muestra un paso a la vez, valida cada uno con la validación nativa antes de seguir y, si el sitio tiene formulario_accion, envía con fetch y muestra el mensaje de éxito.
   Si el envío falla, lo reenvía de forma normal. Envía una vez por envío el evento formulario_enviado. */
document.querySelectorAll('form.formulario').forEach(f => {
  const g = [...f.querySelectorAll('.formulario__grupo')];
  const barra = f.querySelector('.formulario__progreso');
  const atras = f.querySelector('.formulario__atras'), sig = f.querySelector('.formulario__siguiente'), env = f.querySelector('.formulario__enviar');
  const exito = f.nextElementSibling;
  let i = 0;
  const ir = (n, foco) => {
    i = n;
    g.forEach((x, k) => { x.hidden = k !== i; });
    atras.hidden = i === 0; sig.hidden = i === g.length - 1; env.hidden = i !== g.length - 1;
    barra.setAttribute('aria-valuenow', i + 1);
    barra.style.setProperty('--p', (i + 1) / g.length);
    barra.querySelector('.formulario__paso').textContent = 'Paso ' + (i + 1) + ' de ' + g.length;
    if (foco) g[i].querySelector('input').focus();
  };
  f.classList.add('formulario--pasos');
  barra.hidden = false;
  barra.setAttribute('aria-valuemax', g.length);
  ir(0);
  sig.addEventListener('click', () => {
    const malo = [...g[i].querySelectorAll('input')].find(c => !c.checkValidity());
    if (malo) malo.reportValidity(); else ir(i + 1, true);
  });
  atras.addEventListener('click', () => ir(i - 1, true));
  f.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.matches('input') && i < g.length - 1) { e.preventDefault(); sig.click(); } });
  f.addEventListener('invalid', e => { const k = g.findIndex(x => x.contains(e.target)); if (k > -1 && k !== i) ir(k); }, true);
  f.addEventListener('submit', e => {
    if (!f.getAttribute('action')) return;
    e.preventDefault();
    fetch(f.action, { method: 'POST', body: new FormData(f), headers: { Accept: 'application/json' } })
      .then(r => {
        if (!r.ok) throw 0;
        f.hidden = true; exito.classList.add('formulario__exito--ver'); exito.focus();
        if (window.gtag) gtag('event', 'formulario_enviado', { ubicacion: f.dataset.location, pagina: location.pathname });
      })
      .catch(() => f.submit());
  });
});
})();
