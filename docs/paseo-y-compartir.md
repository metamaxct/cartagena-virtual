# Paseo a pie, enlaces e inglés del teatro

**Paseo del misterio** (`paseo.html`). Paradas y notas en `src/paseo-datos.js`; los sitios salen de `src/lugares.js`. Al añadir un crimen o una historia hay que darle parada o ponerlo en `FUERA` con su motivo: solo lleva punto en el plano lo que tiene un sitio conocido y se alcanza andando. Después, `node scripts/paseo/mapa.mjs` rehace `data/paseo.json` (plano y camino, de `data/cartagena.json`) y avisa si hay un orden más corto. La posición no se guarda ni se envía.

**Compartir** (`python scripts/compartir.py`). WhatsApp y las redes no ejecutan JavaScript, así que cada historia tiene una página propia (`historias/<id>.html`) y cada caso la suya (`casos/<id>.html`), con su imagen de `assets/compartir/`. Llevan a la de verdad. El mismo guion pone las etiquetas en las páginas principales y hace `sitemap.xml`. Hay que pasarlo al añadir historias o casos, con las miniaturas de los vídeos ya hechas.

**Lo visto**. `cartagena-sombras-v1` guarda las historias vistas y `cartagena-finales-v1`, los finales (`sol-si`, `sol-no`). Van en la copia del progreso. No se enseña ningún total.

**Inglés del teatro**. Rótulos en `src/sombras/en/<id>.js`, con las mismas claves y el mismo número de frases que `VOZ`: los tiempos y la voz no cambian. Se elige con el botón, con `?l=en` o con el idioma del menú del juego. Nunca por el idioma del navegador: los guiones de vídeo dependen de los rótulos en español.
