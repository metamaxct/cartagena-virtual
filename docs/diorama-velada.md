# La Velada Marítima de 1972

Maqueta `velada`: el muelle de Alfonso XII y la dársena, la noche del 25 de julio de 1972.

Voz: Cora (ElevenLabs) en español; sintética en inglés y francés.

## Lo que consta

- [Velada marítima: esplendor y dolor, Historias de Cartagena](https://historiasdecartagena.wordpress.com/2013/12/02/velada-maritima-esplendor-y-dolor/): origen, tribuna, carroza «Río Tajo» del Ayuntamiento, premios, segunda pasada, escora, rescate, funeral y final de la fiesta. Sus fotografías de carrozas (1965 y otros años) solo se han mirado: no se ha copiado ninguna.
- [Efemérides del 25 de julio, Juan Manzanares García](https://www.cartagenaactualidad.com/articulo/efemerides/efemerides-juan-manzanares-garcia-25-julio/20260725073000221626.html).
- [Fiestas del Carmen](https://fotolog.miarroba.com/corremundos/fiestas-del-carmen-3495/): solo texto sobre la noche de 1972; no tiene fotografías de carrozas.

## Dudoso

- Las fuentes no coinciden en si la barcaza era la novena o la última del desfile, ni en la causa de las muertes. No se dice en la ficha ni en la voz.
- La causa del vuelco. No se ha encontrado informe oficial.

## Lo que se ha supuesto

El dibujo de «Carnaval en Venecia» y «Aquarium», las medidas y el número de barcazas, sus lanchas, la distancia al muelle, el dibujo de los faldones, los colores y las ventanas de la ciudad y el sitio de la tribuna, las sillas y la gente.

## Cómo se cuenta

- Ciclo de 240 s en cuatro tiempos: desfile, escora, rescate y silencio (`velada-datos.js`). Entre uno y otro la imagen cierra a negro.
- El vuelco no se ve. No hay víctimas, nombres ni frases atribuidas a nadie.
- El reflejo del agua es un segundo dibujo de lo que lleva la capa 2 (`velada-agua.js`).
- Solo hay un agua. La de fuera del tablero (`velada-bahia.js`) usa la misma receta y la misma altura; la bruma llega al horizonte (`limite` en `luz.acabado`).
- La ciudad de alrededor (`velada-ciudad.js`, que escribe `node scripts/velada-ciudad.mjs`) sale de los datos del juego: plantas de OpenStreetMap, alturas del Catastro y terreno. Es la de hoy, no la de 1972.
- El brillo de la luna no puede depender de las olas regulares: dibujan anillos. Lo rompen cuatro capas irregulares que se desplazan.
- El movimiento es una función pura del tiempo: ruta suavizada bajo el casco (`navega`) y las tres olas largas del agua (`flota`). Las estelas y el rizo junto a los cascos van en el sombreador.
- Ninguna vista se acerca a las figuras (d ≥ 20, salvo las sillas vacías) y el recorrido corta en cada salto de reloj.
- Para rehacer las figuras: `node scripts/escultura/hacer.mjs velada`.
