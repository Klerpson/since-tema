/* Tema Since: en Safari las animaciones atadas al scroll las mueve este script (decisión del 2026-12-16).
   Safari estable deja a medias las de view() y view-timeline (arreglado en 27.3, en beta). Toma las animaciones del CSS,
   las pasa al reloj del documento en pausa y fija su avance según el scroll, con los rangos de la especificación
   (incluido el tramo en que un ancestro sticky se queda pegado). Mismos @keyframes. Quitar cuando 27.3 sea estable. */
(() => {
  if (!CSS.supports('hanging-punctuation: first') || !CSS.supports('animation-timeline: view()')) return;
  const raiz = document.scrollingElement, hechas = new WeakSet(), fuentes = new Set();
  let items = [], pend = 0, pm = 0, rt;
  const caja = (e, x) => { const r = e.getBoundingClientRect(); return x ? [r.left, r.width, r.right] : [r.top, r.height, r.bottom]; };
  const desp = (src, x) => src === raiz ? (x ? scrollX : scrollY) : (x ? src.scrollLeft : src.scrollTop);
  const px = (v, src, x, memo) => {
    if (/^-?[\d.]+px$/.test(v)) return parseFloat(v);
    const k = v + x + (src === raiz ? '' : memo.size);
    if (!memo.has(k)) {
      const p = document.createElement('i');
      p.style.cssText = `position:${src === raiz ? 'fixed' : 'absolute'};visibility:hidden;${x ? 'width' : 'height'}:${v}`;
      (src === raiz ? document.body : src).append(p); memo.set(k, x ? p.offsetWidth : p.offsetHeight); p.remove();
    }
    return memo.get(k);
  };
  const rango = r => typeof r === 'string' ? ['cover', r === 'normal' ? null : r] : [r.rangeName || 'cover', r.offset ? r.offset.toString() : null];
  const punto = ([n, off], S0, S1, H) => {
    if (off === null) return null;
    const c0 = Math.min(S1 - H, S0 + H), c1 = Math.max(S1 - H, S0 + H);
    const [i, f] = { contain: [c0, c1], entry: [S0, c0], exit: [c1, S1], 'entry-crossing': [S0, S0 + H], 'exit-crossing': [S1 - H, S1] }[n] || [S0, S1];
    return i + (off.endsWith('%') ? parseFloat(off) / 100 * (f - i) : parseFloat(off));
  };
  const medir = () => {
    const fills = items.map(({ a }) => { const f = a.effect.getTiming().fill; a.effect.updateTiming({ fill: 'none' }); a.currentTime = -1; return f; });
    const memo = new Map(), vistos = new Map(), sujetos = new Map(), tops = new Map();
    const pegajoso = (e, src) => {
      if (!e || e === src || e === document.body) return null;
      if (!vistos.has(e)) vistos.set(e, getComputedStyle(e).position === 'sticky' ? e : pegajoso(e.parentElement, src));
      return vistos.get(e);
    };
    for (const it of items) { it.peg = pegajoso(it.suj, it.src); if (it.peg && !tops.has(it.peg)) tops.set(it.peg, parseFloat(getComputedStyle(it.peg)[it.x ? 'left' : 'top']) || 0); }
    const giros = [...new Set(items.map(it => it.suj))].filter(e => { const c = getComputedStyle(e); return c.transform !== 'none' || c.rotate !== 'none' || c.scale !== 'none' || c.translate !== 'none'; });
    giros.forEach(e => { e.style.transform = e.style.rotate = e.style.scale = e.style.translate = 'none'; });
    tops.forEach((_, e) => { e.style.position = 'relative'; e.style.inset = 'auto'; });
    for (const it of items) {
      const { a, suj, src, x, peg } = it, cs = getComputedStyle(it.blanco, it.pseudo || null), lista = cs.animationTimeline.split(', ');
      const tl = lista[cs.animationName.split(', ').indexOf(a.animationName) % lista.length] || '', clave = tl + x;
      let m = sujetos.get(suj);
      if (!m) {
        const [s, h] = caja(suj, x), base = src === raiz ? 0 : caja(src, x)[0] + (x ? src.clientLeft : src.clientTop);
        m = { h, pos: s - base + desp(src, x) };
        if (peg) {
          const [pt, , pf] = caja(peg, x), cb = peg.parentElement, cc = getComputedStyle(cb);
          const fin = caja(cb, x)[2] - parseFloat(x ? cc.paddingRight : cc.paddingBottom) - parseFloat(x ? cc.borderRightWidth : cc.borderBottomWidth);
          m.peg = { P: pt - base + desp(src, x), off: s - pt, T: tops.get(peg), max: Math.max(0, fin - pf) };
        }
        sujetos.set(suj, m);
      }
      if (!m[clave]) {
        const ins = (tl.startsWith('--') ? getComputedStyle(suj).viewTimelineInset : ((tl.match(/view\((.*)\)/) || [, ''])[1].replace(/\b(block|inline|x|y)\b/, '').trim() || 'auto'))
          .match(/calc\(.*?\)+|\S+/g) || ['auto'];
        const ps = getComputedStyle(src === raiz ? document.documentElement : src), pad = x ? [ps.scrollPaddingLeft, ps.scrollPaddingRight] : [ps.scrollPaddingTop, ps.scrollPaddingBottom];
        m[clave] = [0, 1].map(k => { const v = ins[k] || ins[0]; return px(v === 'auto' ? pad[k] : v, src, x, memo); });
      }
      const [i0, i1] = m[clave], vista = src === raiz ? (x ? raiz.clientWidth : raiz.clientHeight) : (x ? src.clientWidth : src.clientHeight);
      const V = vista - i0 - i1, H = m.h, r = [rango(a.rangeStart || it.ri), rango(a.rangeEnd || it.rf)];
      const enScroll = d => {
        const q = V + i0 - d;
        if (!m.peg) return m.pos - q;
        const { P, off, T, max } = m.peg;
        return q > T + off ? P + off - q : q < T + off ? P + max + off - q : P - T;
      };
      const S0 = enScroll(0), S1 = enScroll(V + H);
      it.s = [punto(r[0], S0, S1, H) ?? S0, punto(r[1], S0, S1, H) ?? S1];
    }
    tops.forEach((_, e) => { e.style.position = e.style.inset = ''; });
    giros.forEach(e => { e.style.transform = e.style.rotate = e.style.scale = e.style.translate = ''; });
    items.forEach(({ a }, k) => a.effect.updateTiming({ fill: fills[k] }));
  };
  const cuadro = () => {
    pend = 0;
    const d = new Map(), t = items.map(it => {
      const k = it.x ? 'x' : 'y', [s0, s1] = it.s; let v = d.get(it.src);
      if (!v) d.set(it.src, v = {});
      const p = v[k] ??= desp(it.src, it.x);
      return s1 === s0 ? (p >= s1 ? 1000 : 0) : Math.min(1000, Math.max(0, (p - s0) / (s1 - s0) * 1000));
    });
    items.forEach((it, k) => { if (it.a.currentTime !== t[k]) it.a.currentTime = t[k]; });
  };
  const tomar = () => {
    for (const a of document.getAnimations()) {
      const t = a.timeline;
      if (!t || !t.subject || hechas.has(a)) continue;
      const src = t.source || raiz;
      items.push({ a, suj: t.subject, src, x: t.axis === 'inline' || t.axis === 'x', blanco: a.effect.target, pseudo: a.effect.pseudoElement, ri: a.rangeStart, rf: a.rangeEnd });
      hechas.add(a); a.pause(); a.timeline = document.timeline; a.effect.updateTiming({ duration: 1000, delay: 0, endDelay: 0 });
      if (src !== raiz && !fuentes.has(src)) { fuentes.add(src); src.addEventListener('scroll', pedir, { passive: true }); }
    }
    items = items.filter(it => it.a.playState !== 'idle');
    medir(); cuadro();
  };
  const pedir = () => { if (!pend) pend = requestAnimationFrame(cuadro); };
  const remedir = () => { if (!pm) pm = requestAnimationFrame(() => { pm = 0; medir(); cuadro(); }); };
  tomar();
  addEventListener('scroll', pedir, { passive: true });
  addEventListener('load', tomar);
  addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(tomar, 150); });
  new ResizeObserver(remedir).observe(document.body);
})();
