# Diorama del campamento de Carthagineses y Romanos

[diorama.html#campamento](../diorama.html#campamento) es una maqueta animada del campamento festero en la noche del domingo 27 de septiembre de 2026. Se abre desde **Cartagena en miniatura → Hoy**. El manejo es el del [Teatro](diorama-teatro.md#manejo).

- **Vistas**: conjunto, el Fuego Sagrado, el pebetero, el castillo de fuegos, las dos formaciones, la Vía Aníbal, la Vía Scipión, cuatro casetas, los dos desfiles, una caseta por dentro y el público.
- **Quitar las carpas** deja ver mesas y barras.
- **Sonido** (o **M**) activa tambores, fuegos, fanfarria, fuego, vasos y público. Empieza apagado. Cada trueno llega un poco después de su luz.
- La escena dura 72 segundos y se repite: arde el fuego, se apaga, empieza el castillo y vuelve a encenderse.

## Qué está documentado

| Elemento | Dato | Fuente |
| --- | --- | --- |
| Fechas | Del 18 al 27 de septiembre de 2026 | [Murcia Today](https://m.murciatoday.com/september-18-to-27-fiestas-de-carthagineses-y-romanos-cartagena-2026_1000273896-a.html) |
| Última noche | Apagado del Fuego Sagrado a las 21.30 y fuegos artificiales a las 22.00 | Cartel oficial de 2026 |
| La fiesta | Segunda guerra púnica y conquista romana; tropas y legiones | [Wikipedia](https://es.wikipedia.org/wiki/Carthagineses_y_Romanos), [Festivales de España](https://www.festivalesdeespana.com/festival/fiestas-de-carthagineses-y-romanos-cartagena) |
| El sitio | Explanada junto al estadio Cartagonova, con la Vía Aníbal y la Vía Scipión | © colaboradores de [OpenStreetMap](https://www.openstreetmap.org/copyright) |
| Casetas | Nombres y orden, de los planos publicados en años anteriores | Planos del campamento |

## Qué es interpretación

- La maqueta recoge 24 parcelas de unas cincuenta. Las calles van paralelas y los frentes miden todos lo mismo.
- Las portadas de los Navegantes de Bomílcar, los Caballeros e Isis, los Rehenes de Carthago y el Ara Pacis siguen fotografías. Las demás combinan tipos vistos en el campamento, sin confirmar a quién corresponde cada uno.
- El escenario está en la entrada, como dice el cartel. Su punto exacto, su tamaño y su decorado son aproximados.

## Qué es imaginado

El desarrollo del acto, las personas, los emblemas, los desfiles a esa hora, los interiores, la música y los edificios de alrededor.

## Cómo está hecho

- `scripts/escultura/fiesta.mjs` talla a los festeros y las esculturas de las portadas; `verano.mjs`, al público de hoy, que comparten las maquetas nuevas. Se regeneran con `node scripts/escultura/hacer.mjs fiesta` y `… verano`.
- `foto-maqueta.js` reúne lo común del revelado de fotografía: montaje, focos de color, fuego, bombillas, rótulos, caminos y alrededores.
- `fuegos.js` calcula cada chispa a partir del reloj. No guarda estado.
- `campamento-datos.js`, `-obra.js`, `-escena.js`, `-sonido.js` y `-ficha.js` contienen el resto.
- Pruebas: `node --test tests/diorama-campamento.test.mjs`.
