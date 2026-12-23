# since-tema: reglas propias de la gema del tema de Since

> Congelado: los sitios de Since no reciben cambios hasta ser clientes SEO, y esta gema tampoco; solo se tocan archivos de contexto (lista en ~/dev/centro/sitios.md). Desde el 2026-12-19.

Este repo no tiene `_plans`: es una gema de tema, no un sitio. Su estado y su plan viven en los sitios que la usan: `~/dev/sitios/since-mexico/_plans/estrategia/04-TEMA-COMPARTIDO.md` y `~/dev/sitios/since-web/_plans/planes/2026-12-02-mexico-y-rediseno.md`. Las reglas comunes del equipo están en las skills (protocolo del equipo, `metodo-web`, `redaccion-geo`): no se repiten aquí.

## Publicación: no se publica; es la gema del tema de los sitios de Since

- La gema (`since-tema.gemspec`, que empaqueta `_layouts`, `_includes`, `_data`, `_sass` y `assets`) la usan los sitios de Since en México, Colombia y Ecuador. Cada sitio la carga con `git:` en su `Gemfile`, fijada con `tag:` o `ref:`; la versión que usa se lee ahí.
- Un cambio aquí llega a un sitio solo cuando ese sitio sube de etiqueta. Un cambio de versión sube `spec.version` en el gemspec, la cabecera de `_sass/since/tema.css` y una etiqueta `vX.Y.Z`.
- Push y etiquetas: solo con el sí de la persona que dirige el trabajo para esta tarea (regla 7 del protocolo del equipo).

## Reglas de código que no están en metodo-web

- Todo el CSS vive en `_sass/since/tema.css` con capas (`@layer tokens, base, primitivas, ...`); `assets/tema/tema.scss` lo compila con Dart Sass y cada sitio lo sirve comprimido (`sass: style: compressed` y `sourcemap: never` en su `_config.yml`). Tope: 6 KB con gzip, medido sobre el `tema.css` del build. El JS opcional va en `assets/tema/tema.js`; el contenido nunca depende del JS.
- Los componentes están en `_includes/tema/` y el esqueleto en `_layouts/tema-base.html`. `_includes/schema.html`, `seo.html`, `analitica-head.html` y `analitica-body.html` son valores por defecto que cada sitio puede reemplazar con un include del mismo nombre.
- El tema no guarda datos de un país salvo `_data/paises.yml` (presencia internacional y selector del pie), que es igual en los tres sitios: cada sitio marca el suyo con `pais:` en su `_config.yml`. El precio de México sale de `since-mexico/_data/precios.yml`; si cambia allí, se cambia en `paises.yml`.
- La analítica carga solo si el sitio define `ga4_id`, y el WhatsApp sale del `whatsapp_numero` de cada sitio: el tema no escribe ningún número.
- **Safari: `assets/tema/scroll-safari.js` (desde v0.11.9, 16-dic-2026).** Safari estable deja a medias las animaciones con `animation-timeline` (fallos de WebKit arreglados en Safari 27.3, en beta). En WebKit (`hanging-punctuation` es solo suyo) el script toma esas animaciones y las mueve según el scroll con los mismos `@keyframes`; Chrome y Edge siguen con el CSS nativo. Toda animación de scroll nueva se escribe en CSS como siempre, sin nada propio para Safari. Se quita, con su `<script>` de `tema-base.html`, cuando Safari 27.3 sea estable.
- Los includes comparten variables con quien los llama: se usan nombres con prefijo (`pz_` en `precio.html`).
