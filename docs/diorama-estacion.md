# Diorama de la estación de ferrocarril

[diorama.html#estacion](../diorama.html#estacion) es una maqueta animada de la estación de Cartagena una mañana hacia 1908. Se abre desde **Cartagena en miniatura → Modernista**. El manejo es el del [Teatro](diorama-teatro.md#manejo).

- **Quitar la fachada** abre el edificio: vestíbulo, taquilla y sala de espera abajo; viviendas y cámara de aire arriba. Pulsado otra vez, la fachada vuelve.
- **La máquina de maniobras** saca sus vagones y vuelve cada 90 segundos.
- **En el andén** la locomotora del tren de viajeros coge presión mientras la gente se despide.
- **Sonido** (o **M**) activa vapor, vagones, cascos y voces. Empieza apagado.

## Qué está documentado

| Elemento | Dato | Fuente |
| --- | --- | --- |
| Línea | Inaugurada el 24 de octubre de 1862; servicio regular desde el 1 de febrero de 1863 | [Almarza](https://juanalmarzapozuelo.blogspot.com/2013/01/el-ferrocarril-cartagena-y-su-estacion.html), [Wikipedia](https://es.wikipedia.org/wiki/Estaci%C3%B3n_de_Cartagena) |
| Obras | Cimientos en 1903; viajeros en el pabellón lateral en julio de 1906; final en 1907 o 1908 | [Wikipedia](https://es.wikipedia.org/wiki/Estaci%C3%B3n_de_Cartagena) y [Turismo](https://www.turismoregiondemurcia.es/es/monumento/estacion-de-ferrocarril-7910/) |
| Edificio | Planta en U, viviendas arriba, cámara de aire, techo de casetones, muros forrados de madera, terreno pantanoso | [Candeal](https://revistas.uax.es/index.php/axa/article/download/1116/910) (PDF) |
| Marquesinas | Fundición, en la cabecera y los dos laterales; el pilar hacía de bajante; desmontadas en 1979 | [Candeal](https://revistas.uax.es/index.php/axa/article/download/1116/910) (PDF) |
| Tracción | Tipos de locomotora de la compañía M. Z. A. | [Comas y Puig, 2020](https://www.agrupament.cat/documents/AFB011H02%20-%20Breve%20historia%20de%20la%20tracci%C3%B3n%20vapor%20en%20MZA.pdf) (PDF) |

La autoría se discute: Víctor Beltrí según la atribución habitual; Emilio Antón, con los ingenieros Cebada y Moreno, según otro estudio. Los dos relatos sitúan detrás al ingeniero Peironcely.

## Qué es interpretación o invención

Las medidas salen de la huella del edificio y de proporciones miradas en fotografías; no se ha copiado ningún plano. Las dos alas se han igualado. La cerámica es un dibujo propio. Son inventados el reparto de las salas, la taquilla, las lámparas, los muebles, los trenes concretos, su carga, la hora y la gente. Nadie es un retrato.

## Cómo está hecho

- `estacion-datos.js` fija medidas, vías, asientos, paseos y maniobra. `-obra.js` construye el edificio; `-tren.js`, las máquinas y los coches; `-escena.js`, gente, humo y luces; `-sonido.js` y `-ficha.js`, lo demás.
- La gente sale de `estacion.bin.gz` y `palacio-figuras.bin.gz` (`node scripts/escultura/hacer.mjs estacion`).
- Pruebas: `node --test tests/diorama-estacion.test.mjs`. Comprueban que nadie se pisa ni atraviesa muros y que la maniobra cierra sin tocar el tope.
