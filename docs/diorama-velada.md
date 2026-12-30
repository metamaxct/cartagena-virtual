# La Velada Marítima de 1972

Maqueta `velada`: el muelle de Alfonso XII y la dársena, la noche del 25 de julio de 1972.

Voz: Cora (ElevenLabs) en español; sintética en inglés y francés.

## Lo que consta

- [Velada marítima: esplendor y dolor, Historias de Cartagena](https://historiasdecartagena.wordpress.com/2013/12/02/velada-maritima-esplendor-y-dolor/): origen, tribuna, carroza «Río Tajo» del Ayuntamiento, premios, segunda pasada, escora, rescate, funeral y final de la fiesta.
- [Efemérides del 25 de julio, Juan Manzanares García](https://www.cartagenaactualidad.com/articulo/efemerides/efemerides-juan-manzanares-garcia-25-julio/20260725073000221626.html).
- [Fotografías de carrozas de varios años](https://fotolog.miarroba.com/corremundos/fiestas-del-carmen-3495/). Solo se han mirado: no se ha copiado ninguna.

## Dudoso

- Las fuentes no coinciden en si la barcaza era la novena o la última del desfile, ni en la causa de las muertes. No se dice en la ficha ni en la voz.
- La causa del vuelco. No se ha encontrado informe oficial.

## Lo que se ha supuesto

El dibujo de «Carnaval en Venecia» y «Aquarium», las medidas y el número de barcazas, sus lanchas, la distancia al muelle y el sitio de la tribuna, las sillas y la gente.

## Cómo se cuenta

- Ciclo de 240 s en cuatro tiempos: desfile, escora, rescate y silencio (`velada-datos.js`). Entre uno y otro la imagen cierra a negro.
- El vuelco no se ve. No hay víctimas, nombres ni frases atribuidas a nadie.
- El reflejo del agua es un segundo dibujo de lo que lleva la capa 2 (`velada-agua.js`).
- Para rehacer las figuras: `node scripts/escultura/hacer.mjs velada`.
