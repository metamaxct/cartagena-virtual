# Libro desplegable: crímenes de Cartagena

Página `crimenes.html`, enlazada desde `miniatura.html`. Solo casos históricos. Primer caso: calle de San Roque, 1889. En preparación: calle de la Piedra (1926), Los Habaneros (1927), El Chipé (1936) y La Aljorra (1948-49). El de Cala Cortina queda fuera: es reciente y hay familia viva.

- `src/crimenes/plegado.js`: geometría. Cada cartulina es rígida y su sitio sale solo de la apertura del libro.
- `src/crimenes/pliego.js`: montador (`capa`, `fig`, `plana`, `solapa`, `corre`, `levanta`, `tirador`, `gesto`).
- `src/crimenes/papel.js` y `figuras.js`: dibujo de los recortes. Sin imágenes de terceros ni retratos.
- `src/crimenes/casos/<caso>.js`: un caso entero (pliegos, textos, ficha y fuentes).
- `src/crimenes/escena.js` y `libro.js`: mesa, luz, libro, cámara, gestos y voz.
- `assets/crimenes/<caso>/<pliego>[-<gesto>].mp3`: una toma de Cora por texto. En los textos, `*palabra*` marca el énfasis.

`tests/crimenes.test.mjs` recorre la apertura y todos los gestos: cerrado queda plano y dentro de la página, nada se estira y ninguna pieza atraviesa a otra.

Reglas de contenido: solo se afirma lo leído en las fuentes; las leyendas se llaman leyendas; quien fue acusado no se presenta como culpable; sin sangre ni rostros.
