/* Tema Since: formulario en pasos (tema/formulario.html). Sin este archivo el formulario se ve completo y se envía de forma normal.
   Muestra un paso a la vez, valida cada uno con los mensajes del sitio (data-error), arma el resumen antes de enviar y,
   si el sitio tiene formulario_accion, envía con fetch y muestra el éxito o el error (evento formulario_enviado). Sin acción y con
   data-wa (cta_modo whatsapp), abre WhatsApp con las respuestas escritas, muestra el éxito y mide whatsapp_contact. */
(() => {
document.querySelectorAll('form.formulario').forEach(f => {
  const g = [...f.querySelectorAll('.formulario__grupo')];
  const barra = f.querySelector('.formulario__progreso'), texto = barra.querySelector('.formulario__paso');
  const atras = f.querySelector('.formulario__atras'), sig = f.querySelector('.formulario__siguiente'), env = f.querySelector('.formulario__enviar');
  const fallo = f.querySelector('.formulario__fallo'), exito = f.nextElementSibling;
  const resumen = f.querySelector('.formulario__resumen'), dl = resumen.querySelector('dl');
  const campos = x => [...x.querySelectorAll('input, textarea')];
  const valores = x => campos(x).filter(c => c.type === 'checkbox' || c.type === 'radio' ? c.checked : c.value.trim()).map(c => c.value.trim());
  let i = 0;
  const avisar = (x, msg, campo) => {
    const e = x.querySelector('.campo__error');
    e.textContent = msg || ''; e.hidden = !msg;
    campos(x).forEach(c => c.removeAttribute('aria-invalid'));
    if (campo) { campo.setAttribute('aria-invalid', 'true'); campo.focus(); }
  };
  const valido = x => {
    const cajas = x.querySelectorAll('input[type=checkbox]');
    if (cajas.length && ![...cajas].some(c => c.checked)) { avisar(x, x.dataset.error, cajas[0]); return false; }
    const malo = campos(x).find(c => !c.checkValidity());
    if (malo) { avisar(x, malo.dataset.error || x.dataset.error || malo.validationMessage, malo); return false; }
    avisar(x); return true;
  };
  const armar = () => {
    dl.replaceChildren();
    g.slice(0, -1).forEach((x, k) => {
      const v = valores(x);
      const dt = document.createElement('dt'), dd = document.createElement('dd'), b = document.createElement('button');
      dt.textContent = x.dataset.corto; dd.textContent = v.join(' · ') + ' ';
      b.type = 'button'; b.className = 'flecha'; b.textContent = dl.dataset.cambiar; b.addEventListener('click', () => ir(k, true));
      dd.append(b); dl.append(dt, dd);
    });
  };
  const ir = (n, foco) => {
    i = n;
    g.forEach((x, k) => { x.hidden = k !== i; });
    atras.hidden = i === 0; sig.hidden = i === g.length - 1; env.hidden = i !== g.length - 1;
    barra.setAttribute('aria-valuenow', i + 1);
    barra.style.setProperty('--p', (i + 1) / g.length);
    texto.textContent = g[i].dataset.progreso;
    if (i === g.length - 1) armar();
    if (foco) campos(g[i])[0].focus();
  };
  f.classList.add('formulario--pasos');
  barra.hidden = false; resumen.hidden = false;
  f.noValidate = true;
  ir(0);
  sig.addEventListener('click', () => { if (valido(g[i])) ir(i + 1, true); });
  atras.addEventListener('click', () => ir(i - 1, true));
  f.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.matches('input') && i < g.length - 1) { e.preventDefault(); sig.click(); } });
  f.addEventListener('submit', e => {
    e.preventDefault();
    const k = g.findIndex(x => !valido(x));
    if (k > -1) { if (k !== i) { ir(k); valido(g[k]); } return; }
    const ok = () => {
      exito.querySelectorAll('[data-campo]').forEach(s => { s.textContent = f.elements[s.dataset.campo].value.trim(); });
      f.hidden = true; exito.classList.add('formulario__exito--ver'); exito.focus();
    };
    if (f.dataset.wa) {
      const t = [f.dataset.waSaludo, ...g.map(x => x.dataset.corto + ': ' + valores(x).join(', ')).filter(l => !l.endsWith(': '))].join('\n');
      window.open('https://wa.me/' + f.dataset.wa + '?text=' + encodeURIComponent(t), '_blank', 'noopener');
      ok();
      if (window.gtag) gtag('event', 'whatsapp_contact', { ubicacion: f.dataset.location, pagina: location.pathname });
      return;
    }
    if (!f.getAttribute('action')) return;
    fallo.hidden = true;
    fetch(f.action, { method: 'POST', body: new FormData(f), headers: { Accept: 'application/json' } })
      .then(r => {
        if (!r.ok) throw 0;
        ok();
        if (window.gtag) gtag('event', 'formulario_enviado', { ubicacion: f.dataset.location, pagina: location.pathname });
      })
      .catch(() => { fallo.hidden = false; });
  });
});
})();
