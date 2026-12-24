# Diorama de La primera de España

[diorama.html#socorro](../diorama.html#socorro) es una maqueta animada del Cristo del Socorro y la Soledad del Consuelo ante la basílica de la Caridad, el Viernes de Dolores de 2026 (27 de marzo), hacia las 6:20. Se abre desde **Cartagena en miniatura → Hoy**. El manejo es el del [Teatro](diorama-teatro.md#manejo) y el acabado, el de [El Encuentro](diorama-encuentro.md).

- **Las tallas son esculturas propias.** Siguen la postura y los colores que se ven en público, pero no copian las imágenes ni sus rostros.
- **Apartar al público de delante** deja a la vista los tronos.
- **Sonido** (o **M**): un tambor destemplado, pasos, sogas, rezo y campana. No hay banda, porque la procesión no la lleva. Empieza apagado.

## Qué está documentado

| Elemento | Dato | Fuente |
| --- | --- | --- |
| Procesión | Sale a las 3:30, vía crucis de catorce estaciones, sin bandas; a las 6:00, misa en la Caridad; termina hacia las 8:00 | [Cartagena Actualidad](https://www.cartagenaactualidad.com/articulo/semana-santa/procesion-via-crucis-cristo-socorro-recorre-cartagena-madrugada-recogimiento/20260327073858211704.html), [itinerario](https://semanasantacartagena.info/itinerarios/viernes-de-dolores/) |
| Cristo del Socorro | Manuel Ardil Pagán, 1965; la imagen anterior se destruyó en 1936 | [Cartagena Actualidad](https://www.cartagenaactualidad.com/articulo/cuadernos-cofrade/cristo-del-socorro/20240321090000145282.html) |
| Cofradía | Origen en 1689, fundada en 1691 y refundada en 1961 | [Ayuntamiento](https://semanasanta.cartagena.es/cofradias.asp?id=socorro) |
| Orden | Sudario, Virgen, cruz tosca con escapularios, Cristo con bomberos | [Mi Cartagena y yo](http://micartagenayyo.blogspot.com/2013/01/cofradia-del-socorro.html) |
| Aspecto de los tronos | Cruz reclinada, sogas, faroles de forja, claveles | [Retransmisión de 2026](https://www.youtube.com/watch?v=EFPekhUKqNw), solo mirada |

## Qué es interpretación o invención

Las medidas de fachada, cúpula y tronos están estimadas; la planta sale de OpenStreetMap. No hemos encontrado cuántos portapasos y penitentes salen. En la calle los tronos van más separados. Son inventados la campana, los rótulos, el dibujo del sudario y de los escapularios, y la colocación del público. Nadie es un retrato.

## Cómo está hecho

- `socorro-datos.js` fija plantas, medidas, avance y vistas. `-tronos.js`, `-obra.js` y `-escena.js` construyen y animan; `-sonido.js` y `-ficha.js`, lo demás. `socorro.js` es la receta de `foto-maqueta.js`.
- Imágenes: `MODULO=./imagenes-socorro.mjs node scripts/escultura/hacer-imagenes.mjs`. La anatomía común está en `anatomia.mjs`. Figuras: `node scripts/escultura/hacer.mjs socorro`.
- El paquete fino de las tallas (7,7 MB) solo se descarga en calidad media y alta.
- La voz española es sintética por ahora. Al grabarla con Cora, quita `socorro` de `SIN_CORA` en `scripts/videos-maquetas.py` y de la nota de `scripts/videos-textos.py`, y actualiza el README y [recorridos](recorridos-maquetas.md).
- Pruebas: `node --test tests/diorama-socorro.test.mjs`.
