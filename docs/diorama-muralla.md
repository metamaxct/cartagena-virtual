# Diorama de la Muralla púnica

[diorama.html#muralla](../diorama.html#muralla) es una maqueta animada de un tramo de la muralla de Qart Hadasht hacia el año 210 a. C., un año antes de la conquista romana. Se abre desde **Cuatro Cartagenas → Púnica → Diorama animado: Muralla púnica**. El manejo es el del [Teatro](diorama-teatro.md#manejo).

- **Vistas**: conjunto, desde la ciudad, la muralla por dentro, cuartel, almacén y armas, piso alto, paseo de ronda, la puerta, el elefante, la grúa, honderos, los adobes y el rancho.
- **Abrir la muralla** levanta la ronda y los pisos altos para ver las casamatas. También se abren solas al acercarse. En dos tramos se ve la planta baja y en el tercero, el piso alto.
- **Sonido** (o **M**) activa la guarnición, los canteros, el cabrestante, las hondas, el cuerno, el elefante, el rancho, los dados, la piedra de afilar, los burros y el viento. Empieza apagado. La maza, la grúa, la honda, el cuerno, el elefante y el afilado van al compás de las figuras.

## Qué está documentado

| Elemento | Dato | Fuente |
| --- | --- | --- |
| Dos muros paralelos | De norte a sur, con casi 6 m entre ellos; el museo da 5 m | [Marín Baño, 1997-98](https://dialnet.unirioja.es/descarga/articulo/112653.pdf) y [cuaderno del museo](https://museoarqueologico.cartagena.es/gestion/documentos/26579.pdf) |
| Sillares | De 1,20 a 1,30 m por 0,60 m, y de 0,70 a 0,80 m de grueso; cinco hiladas conservadas, unos 3,20 m | Marín Baño |
| Casamatas | Tres excavadas, con umbrales a distancias iguales; cada una dividida en tres, con entrada desde la ciudad por la del centro | Marín Baño y cuaderno |
| Cara de la ciudad | Adobe en la parte alta y enlucido blanco | Marín Baño y [Puerto de Culturas](https://puertodeculturas.cartagena.es/ficha_muralla_punica.asp) |
| Interior | Vigas de madera, suelo de tierra batida, un hogar, monedas y cerámica | Marín Baño |
| Altura | Unos 10 m, con dos pisos de casamatas y paseo de ronda. Es una propuesta, no lo conservado | Puerto de Culturas |
| Máquinas | Centenares de catapultas y balistas tomadas en el 209 a. C. | [Tito Livio, XXVI, 47](https://en.wikisource.org/wiki/From_the_Founding_of_the_City/Book_26) |

## Qué es interpretación

- No se conoce el sitio exacto de la puerta, su ancho ni si tenía torre. La que se ve es inventada.
- Son hipótesis las almenas, el pretil, las ventanas, las escaleras y la cota de cada piso.
- El largo de cada tramo y los saltos de 1,2 m se han fijado para la maqueta.
- No se sabe qué había en cada cuarto. El reparto en cuartel, almacén y armería es una propuesta.
- El extremo sur en obras es un recurso para enseñar el corte. No consta una obra así en ese año.
- No hay prueba de un elefante en este lugar. Cartago los usó en la guerra.
- Son inventados las personas, los colores, las enseñas, los muebles, las casas, la vegetación y el terreno.
- El enlucido debió de cubrir más superficie. Se ha dejado gastado para que se vean los sillares y el adobe.

## Cómo está hecho

`node scripts/escultura/hacer.mjs muralla` talla las figuras en `assets/dioramas/muralla.bin.gz` (6,3 MB). `muralla-obra.js` levanta los muros en capas que se pueden quitar y `muralla-escena.js` pone el terreno, las casas, el tajo y el ajuar, con las medidas de `muralla-datos.js`. `muralla.js` coloca a los personajes con el reparto común de `elenco.js`. El elefante tiene su propio esqueleto, con trompa, orejas y cola.
