# Diorama de las Puertas del Muelle

[diorama.html#puertas](../diorama.html#puertas) es una maqueta animada de la puerta de la muralla que daba al puerto, hacia 1899. Se abre desde **Cuatro Cartagenas → Portuaria → Diorama animado: Puertas del Muelle**. El manejo es el del [Teatro](diorama-teatro.md#manejo).

- **Vistas**: conjunto, la puerta, el escudo, los pasos, el cuerpo de guardia, el adarve, la plaza, los miradores, el puesto, la Capitanía, la dársena, las redes, las espuertas, el carro, el falucho, la grúa, el quiosco y la barca de remos.
- **Levantar la cubierta** quita la parte alta de la muralla y descubre los dos pasos y el cuerpo de guardia. También se abre sola al acercarse.
- **Sonido** (o **M**) activa el mar, la dársena, las gaviotas, el carro de mula, la grúa, la descarga, el calafate, la barca, el puesto, el quiosco, la plaza y un acordeón. Empieza apagado. Los cascos, el trinquete, el mazo, los remos y el acordeón van al compás de las figuras.

## Qué está documentado

| Elemento | Dato | Fuente |
| --- | --- | --- |
| La muralla | La mandó levantar Carlos III. Tenía tres puertas: Madrid, San José y Muelle | [Murcia Economía](https://murciaeconomia.com/art/110006/la-muralla-de-carlos-iii-ii-el-primer-monumento-que-ven-los-cruceristas) |
| La puerta | Dos arcos iguales, cuatro pilastras, garita en el machón, cornisa, ático con lápida y garita alta con escudo | [Fotografía anterior a 1900](https://commons.wikimedia.org/wiki/File:Cartagena_Puerta_Muelle.jpg) |
| Al pie del muro | Un puesto, una caseta blanca y un pabellón acristalado | La misma fotografía |
| El puerto | Dársena con escalones, barcas de vela latina, soportal de arcos, Capitanía, quiosco de cúpula, carros y espuertas | [Juan Almarza](https://juanalmarzapozuelo.blogspot.com/2013/02/muelle-de-cartagena.html) |
| El muelle | El de Alfonso XII se inauguró en 1877 | [Cartagena Antigua](https://cartagenaantigua.wordpress.com/) |

## Qué es interpretación

- **El año.** El derribo aparece en 1900, en 1904 o «a principios del siglo XX», según la fuente. En 1899 la puerta sigue en pie en todas. El [material municipal, p. 7](https://educacion.cartagena.es/gestion/documentos/30051.pdf#page=7) da 1900.
- **Las obras.** Una fuente las lleva de 1776 a 1786 y otra de 1771 a 1792.
- **Las medidas** salen de comparar la fotografía con las personas que aparecen en ella. Pueden fallar un 10 o un 15 %.
- **Las distancias** están acortadas. La dársena quedaba al oeste, en la actual plaza de Héroes de Cavite, y era mayor.
- **La vista del puerto** lleva el pie «1902», dudoso. Sirve para edificios y barcos, no para la fecha.
- **El Ayuntamiento** no aparece. El actual se terminó en 1907. Del viejo no consta el estado en 1899: un pie de foto dice que desapareció en 1893 y la vista fechada en 1902 aún enseña su torre. Tampoco están el Gran Hotel (1916) ni el monumento de Cavite (1923).

## Qué es imaginado

- La cara de la puerta que miraba a la ciudad, el interior de los pasos, el cuerpo de guardia, la escalera y la plaza.
- El dibujo del escudo. En la foto solo se distingue un óvalo. La lápida lleva trazos sin letras, para no inventar un texto.
- La grúa de mano, el falucho y su carga.
- Las personas, los uniformes, los colores y los sonidos. El vals del acordeón es nuevo.
- No hay vías ni tranvía, porque no consta que pasaran por delante de la puerta en 1899.

## Cómo está hecho

`node scripts/escultura/hacer.mjs puertas` talla las figuras y el escudo en `assets/dioramas/puertas.bin.gz` (1,9 MB). El paseo usa además las figuras del Palacio. `puertas-obra.js` levanta la muralla, el muelle y el agua; `puertas-barcos.js`, los cascos y aparejos; `puertas-muelle.js`, los edificios y los enseres. `puertas-escena.js` mueve a las personas, el carro, la grúa y los barcos. Las medidas están en `puertas-datos.js`. Las manos de quienes giran el torno, reman, pescan o llevan las riendas se calculan en cada fotograma para que no suelten la herramienta.
