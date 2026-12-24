# Diorama de la sublevación cantonal

[diorama.html#canton](../diorama.html#canton) es una maqueta animada de Cartagena sitiada, en diciembre de 1873. Se abre desde **Cartagena en miniatura → Siglo XIX**. El manejo es el del [Teatro](diorama-teatro.md#manejo).

- **La lancha de la tregua** recoge a seis personas en el muelle, las lleva a un vapor y vuelve. Con el cañoneo, el ciclo dura 90 segundos.
- **Quitar la fachada** abre el Parque de Artillería, con las familias junto a las municiones.
- **Sonido** (o **M**) activa cañones, volante de acuñar, imprenta, remos, jarcia y calle. Empieza apagado.

## Qué está documentado

| Elemento | Dato | Fuente |
| --- | --- | --- |
| Artillería | 323 piezas en la plaza y 76 de sitio; 16.653 y 27.016 disparos; 41 de 49 cañones de bronce inutilizados | [A. Gómez Vizcaíno](https://revistas.um.es/analeshc/article/download/89861/86801/365811) |
| Barcos sublevados | Numancia, Vitoria, Almansa, Tetuán, Méndez Núñez y otros | [C. Roda Alcantud](https://revistas.um.es/analeshc/article/download/89841/86781/365731) |
| Bombardeo, treguas, comida y final | Desde el 26 de noviembre; Cruz Roja; entrada el 13 de enero | [Wikipedia](https://es.wikipedia.org/wiki/Sitio_de_Cartagena_(1873)) |
| Monedas | Acuñadas en el Arsenal desde septiembre | [Tauler & Fau](https://tauleryfau.com/es/canton-de-cartagena/) |
| Explosión del Parque | 6 de enero de 1874 | [El Debate](https://www.eldebate.com/historia/20240106/150-aniversario-explosion-acabo-canton-cartagena-durante-primera-republica-espanola_165002.html) |
| Numancia | 95,6 × 17,3 m, tres palos, coraza de 130 mm | [Wikipedia](https://en.wikipedia.org/wiki/Spanish_ironclad_Numancia) |

## Qué es interpretación o invención

Las distancias están muy encogidas: los sitiadores estaban a varios kilómetros. Los edificios no copian los reales. Los muertos del Parque no se conocen con certeza, y las versiones sobre la bandera no coinciden. La explosión se cuenta, pero no se escenifica. Ninguna persona es un retrato.

## Cómo está hecho

- `canton-datos.js` fija el terreno, el casco de la fragata (`forro`), el reloj (`ciclo`) y el pasaje. `-obra.js` construye; `-escena.js`, gente y movimiento; `-sonido.js` y `-ficha.js`, lo demás.
- La gente sale de `canton.bin.gz` (`node scripts/escultura/hacer.mjs canton`).
- Pruebas: `node --test tests/diorama-canton.test.mjs`.
