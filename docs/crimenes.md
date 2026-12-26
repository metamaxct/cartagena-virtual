# Libro desplegable: crímenes de Cartagena

Página `crimenes.html`, enlazada desde `miniatura.html`. Solo casos históricos. Cinco: calle de San Roque (1889), calle de la Piedra (1926), Los Habaneros (1927), El Chipé (1936) y La Aljorra (1948-49). El de Cala Cortina queda fuera: es reciente y hay familia viva.

- `src/crimenes/plegado.js`: geometría. Cada cartulina es rígida y su sitio sale solo de la apertura del libro.
- `src/crimenes/pliego.js`: montador (`capa`, `fig`, `plana`, `solapa`, `corre`, `levanta`, `embiste`, `tirador`, `gesto`). `embiste` es la figura que se abalanza hacia quien lee: no se ve hasta que salta.
- `src/crimenes/papel.js` y `figuras.js`: dibujo de los recortes. Sin imágenes de terceros ni retratos.
- `src/crimenes/decorado.js` y `horror.js`: casas, muebles y paisaje; sombras al acecho, armas, caras de papel y manchas.
- `src/crimenes/casos/<caso>.js`: un caso entero (pliegos, textos, ficha y fuentes). `todos.js` es la lista del índice.
- `src/crimenes/escena.js` y `libro.js`: mesa, libro, cámara, gestos y voz. `vela.js`: vela, llama y su luz, la única que da sombra.
- `src/crimenes/ruidos.js`: crujidos, latido, golpe, disparo y multitud, sintetizados.
- `scripts/crimenes-madera.py`: hornea la madera de la mesa en `assets/crimenes/mesa-*.webp`.
- `assets/crimenes/<caso>/<pliego>[-<gesto>].mp3`: una toma de Cora por texto. En los textos, `*palabra*` marca el énfasis.

`tests/crimenes.test.mjs` recorre la apertura y todos los gestos: cerrado queda plano y dentro de la página, nada se estira y ninguna pieza atraviesa a otra.

Sustos: un gesto con `susto: true` (o el nombre de un ruido) cruje un segundo mientras baja la vela y después salta. Como mucho uno por pliego. Con «reducir movimiento» no hay salto. El mp3 de ese gesto lleva 1,5 s de silencio delante para que Cora no pise el golpe.

Reglas de contenido: solo se afirma lo leído en las fuentes; las leyendas se llaman leyendas; quien fue acusado no se presenta como culpable; quien no consta condenado no se nombra. La sangre es solo papel rojo: ni heridas ni cuerpos. Las sombras y caras no son retrato de nadie, y la ficha lo dice.

## Vídeos y shorts

`scripts/crimenes/videos.py` los dibuja cuadro a cuadro desde el propio libro, con el servidor en marcha (`python scripts/serve.py 8796`). Salen en `maquetas/crimenes/N-<caso>/`, que no se sube a git: largo 4K con `.es.srt` y capítulos, short vertical, miniatura, portada y textos de publicación.

- `videos.py largo <caso>`: usa las mismas tomas de Cora que el libro (`raw/cora/crimenes/`).
- `videos.py short <caso>`: guion en `scripts/crimenes/guiones.txt`, toma en `raw/cora/crimenes-shorts/<caso>.mp3`. `gesto!` en el guion es un susto y deja hueco en la voz.
- `videos.py mini` y `videos.py textos` (`textos_crimenes.py`): miniaturas, títulos, descripciones y etiquetas.
- `--lamina` enseña un fotograma por plano sin grabar; `--supuesto` prueba un short sin voz.

No más de dos grabaciones a la vez. Los datos de un short salen solo de los textos ya comprobados del libro.
