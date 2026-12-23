# Diorama del puerto y El Batel

[diorama.html#batel](../diorama.html#batel) es una maqueta animada del puerto ante el auditorio El Batel, un atardecer del verano de 2026. Se abre desde **Cartagena en miniatura → Hoy**. El manejo es el del [Teatro](diorama-teatro.md#manejo).

- **Vistas**: conjunto, el auditorio, su entrada, la fachada, el concierto, la orquesta, la sala desde la escena, el auditorio abierto, el paseo, la terraza, los veleros, el crucero, la pasarela, un velero que navega, los remeros y el puerto.
- **Abrir El Batel** quita la cubierta y la fachada sur de la sala. La vista «El auditorio abierto» lo hace sola.
- **Sonido** (o **M**) activa el concierto, los aplausos, el agua, las drizas, las gaviotas, los remos y las voces. Empieza apagado.
- El concierto dura 84 segundos; después hay aplausos y vuelve a empezar a los 96.

## Qué está documentado

| Elemento | Dato | Fuente |
| --- | --- | --- |
| Autoría y fechas | José Selgas y Lucía Cano; obras desde 2004, primer concierto en noviembre de 2011 | [Wikipedia](https://es.wikipedia.org/wiki/Auditorio_y_Palacio_de_Congresos_El_Batel) |
| Planta | 206 × 29 m | © colaboradores de [OpenStreetMap](https://www.openstreetmap.org/copyright) |
| Sala principal | 1.401 plazas, patio y dos anfiteatros, boca de 16 × 11 m, bajo el nivel del mar | [El Batel, sala A](https://auditorioelbatel.es/sala-a/) |
| Fachada | Plástico translúcido y aluminio en piezas horizontales, iluminados desde dentro | Planos y fotografías publicados |

## Qué es interpretación

- Las alturas de cada volumen salen de la sección publicada, con un metro de margen.
- La sala se ha subido unos metros para que quepa en el tablero. Tiene 1.314 butacas.
- El pantalán y el muelle de cruceros están más cerca del paseo que en la realidad, donde el muelle queda a unos 180 metros.

## Qué es imaginado

La orquesta, la música, la gente, el crucero, los barcos, los signos del muro naranja y las siluetas del fondo. No hay marcas ni navieras reales.

## Cómo está hecho

- `scripts/escultura/concierto.mjs` talla la orquesta, el público sentado, los corredores, los remeros y el patrón. Se regenera con `node scripts/escultura/hacer.mjs concierto`.
- `batel-barcos.js` levanta los veleros, las motoras, el batel de remo y el crucero.
- El agua suma diez olas cortas y calcula en el sombreador el reflejo de la fachada y del crucero, sin dibujar la escena dos veces.
- La sala solo se dibuja con el edificio abierto o con la cámara dentro.
- `batel-datos.js`, `-obra.js`, `-escena.js`, `-sonido.js` y `-ficha.js` contienen el resto.
- Pruebas: `node --test tests/diorama-batel.test.mjs`.
