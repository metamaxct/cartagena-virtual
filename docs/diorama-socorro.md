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

La fachada (columna y pilastra a cada lado, gran arco con medallón, frontón curvo) y la cúpula de nervios con óculos siguen fotografías; sus medidas y las de los tronos están estimadas; la planta sale de OpenStreetMap. No hemos encontrado cuántos portapasos y penitentes salen. En la calle los tronos van más separados. Son inventados la campana, los rótulos, el dibujo del sudario y de los escapularios, y la colocación del público. Nadie es un retrato.

## Cómo está hecho

- `socorro-datos.js` fija plantas, medidas, avance y vistas. `-tronos.js`, `-obra.js` y `-escena.js` construyen y animan; `-sonido.js` y `-ficha.js`, lo demás. `socorro.js` es la receta de `foto-maqueta.js`.
- Cristo: cuerpo y cabeza generados aparte con Tripo (H2.5) a partir de imágenes hechas con Gemini, sin fotos de la talla. `tripo-cristo.py` lleva brazos y piernas a la cruz por sus articulaciones, pone la cabeza y limpia la textura; `tripo-paquete.mjs` guarda `tripo-cristo.bin.gz` (1,2 MB) y `-fino` (2,7 MB). La corona de espinas se trenza en `socorro-tronos.js`. Los sitios de los clavos y el giro de la cabeza están en `socorro-imagen-datos.js` y deben coincidir con el script.
- Soledad: generada igual. `tripo-soledad.py` mete la cara y el pelo del busto en la capucha del cuerpo, limpia manos, pies y paño y da forma a la peña. La corona de espinas del regazo sale de `adornos-tallas.mjs`.
- Cruz y la imagen que se ve dentro de la iglesia: `MODULO=./imagenes-socorro.mjs node scripts/escultura/hacer-imagenes.mjs`. La anatomía común está en `anatomia.mjs`. Figuras: `node scripts/escultura/hacer.mjs socorro`.
- El paquete fino de las tallas (3,6 MB la cruz y la imagen del interior, 2,7 MB el Cristo, 2 MB la Soledad y 1,4 MB los adornos) solo se descarga en calidad media y alta.
- Pruebas: `node --test tests/diorama-socorro.test.mjs`.
