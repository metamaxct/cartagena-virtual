# La inauguración del monumento a los Héroes de Cavite

Maqueta `cavite`: la explanada del muelle el 9 de noviembre de 1923.

Voz: Cora (ElevenLabs) en español; sintética en inglés y francés.

## Lo que consta

- [Julio González Pola, J. M. Melendreras, Anales de Historia Contemporánea (1998)](https://revistas.um.es/analeshc/article/download/87601/84361/357341) y [F. Portela Sandoval, Militaria (2002)](https://revistas.ucm.es/index.php/MILT/article/download/MILT0202110087A/3299/4226): autor, medidas (base de 8 m y 15 de altura), suscripción de 337.457 pesetas, grupos y relieves.
- [El monumento, estudio en Murgetana 153 (2025)](https://dialnet.unirioja.es/descarga/articulo/10476758.pdf).
- [Archivo Municipal de Cartagena](https://archivo.cartagena.es/detalle_actualidad.asp?id=62989): inauguración, reyes, embajador Moore y su ofrenda floral.
- [Moción municipal](https://www.cartagena.es/gestion/documentos/69021.pdf).
- [Visita de los reyes en 1923](http://fotosparalahistoria.blogspot.com/2011/11/visita-de-los-reyes-de-espana-cartagena.html).

## El monumento, a partir de un escaneo

- Forma, proporciones y postura de los grupos: [«HÉROES DE CAVITE»](https://sketchfab.com/3d-models/heroes-de-cavite-cc935e63b0ae48e99b8ea0d4648941f5), escaneo de [@lopzles](https://sketchfab.com/lopzles), licencia [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).
- Cambios: se ha puesto a 15 m de altura; la arquitectura se ha vuelto a levantar limpia con las medidas del escaneo; los tres grupos (`s_cv_heroes`, `s_cv_patria`, `s_cv_glorias` en `assets/dioramas/cavite.bin.gz`) son sus volúmenes suavizados, con rostros, manos, pliegues, coronas y fusil tallados aquí. No se usa su textura. Esas tres piezas siguen siendo CC BY 4.0, no AGPL.
- Orientación comprobada en fotografías: el escudo, la dedicatoria y el cañón miran al mar; la Patria, al Ayuntamiento.
- El cerramiento (16 m de lado, zócalo, pilastras con salvavidas, dos anclas por lado y cadenas) sale de Melendreras. No se han puesto el estanque, las luces ni las placas de hoy.
- Para rehacerlo: `python scripts/escultura/cavite-volumen.py` (con la malla en `raw/cavite3d/`) y `node scripts/escultura/hacer.mjs cavite --todo`.

## Dudoso

- El embajador: Alexander P. Moore en el Archivo Municipal y en la moción; dos blogs dicen Cyrus Woods. Se sigue al Archivo.
- Los grupos de la base eran de piedra en 1923. Los de bronce que se ven hoy son copias de los años ochenta.

- Qué nombre de buque lleva cada jardinera y qué dibujan los relieves negros: se han leído a medias en fotografías.

## Lo que se ha supuesto

Los rostros del monumento. El orden de la ceremonia, la tribuna, las banderas y el sitio de cada persona. Solo se conoce una fotografía aérea del acto. Los personajes no son retratos.
