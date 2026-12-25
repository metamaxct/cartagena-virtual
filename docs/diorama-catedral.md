# Diorama: La Catedral Vieja

[diorama.html#catedral](../diorama.html#catedral) es una maqueta animada, hacia 1910, 1939 y hoy. Santa María la Vieja en tres momentos: hacia 1910, en 1939 y hoy. Se abre desde **Cartagena en miniatura → Hoy**. El manejo es el del [Teatro](diorama-teatro.md#manejo).

- **Vistas**: La Catedral en pie · La fachada del puerto · La puerta principal · Las tres naves · El altar mayor · 1939: la nave hundida · 1939: sin tejados · Hoy, sobre el Teatro · Columnas y capiteles · La capilla del Socorro · El Teatro que había debajo · De visita.
- **Quitar los tejados** enseña las tres naves. Las vistas cambian solas de momento.
- **Sonido** (o **M**) activa los sonidos de la escena: campana, nave, plaza, calle, gaviotas, aire. Empieza apagado.
- La escena dura 120 segundos y se repite.
- El recorrido guiado está en `src/diorama/recorridos/catedral.js` y su guion, en [guiones/catedral-elevenlabs.md](guiones/catedral-elevenlabs.md).

## Qué está documentado

- El sitio. El templo se levanta sobre la parte alta del Teatro Romano y aprovechó su piedra. Tapaba parte de las gradas.
- La planta. Tiene tres naves con capillas a los lados, una puerta pequeña en la nave sur y otra mayor junto al ábside.
- El obispado. Una bula de 1250 restauró la diócesis de Cartagena. En 1291 la sede pasó a Murcia.
- La ruina del XIX. A finales de siglo cedieron los cimientos y se hundieron el ábside y casi todo el hastial de ese lado.
- La reforma de Víctor Beltrí. A comienzos del siglo XX la rehízo casi entera, en estilo neorrománico con detalles modernistas.
- La capilla del Cristo del Socorro. Es de 1691, la pagó el duque de Veragua y se restauró en 2019.
- La Guerra Civil. La iglesia fue saqueada en julio de 1936, sirvió de prisión y perdió sus tejados y las capillas de un lado en los bombardeos de 1939.
- Los Cuatro Santos de Salzillo y la Virgen del Rosell. Se salvaron en 1936 gracias a Federico Casal y hoy están en Santa María de Gracia.
- El Teatro Romano. Apareció junto a la iglesia en 1988, bajo las casas del barrio.

## Qué es interpretación

- El aspecto de 1910. Se ha deducido de lo que queda en pie: arranques de bóvedas, capiteles, ventanas y cornisas.
- Las medidas. El conjunto sale del plano actual; las alturas se han calculado a partir de fotografías.
- La posición de la torre y de la capilla del Socorro, algo separadas aquí para que se vean bien.
- La parte vista del Teatro. Es una versión simplificada de lo que hay al pie de la iglesia.

## Qué es invención

- Las bóvedas, los tejados, las vidrieras, el retablo, el púlpito y los bancos de 1910.
- Las casas del barrio. Eran muchas más; aquí se han puesto cuatro.
- El reparto de los escombros y las vigas caídas en 1939.
- La misa, los vecinos ante las ruinas y la visita guiada de hoy.
- Los sonidos y las personas. Ninguna es un retrato.

## Fuentes

- [Catedral de Cartagena, Wikipedia](https://es.wikipedia.org/wiki/Catedral_de_Cartagena_%28España%29)
- [Catedral Vieja de Santa María, Murcia Today](https://murciatoday.com/cartagena-the-catedral-vieja-de-santa-maría_6329-a.html)
- [Museo del Teatro Romano de Cartagena](https://teatroromano.cartagena.es/)

## Cómo está hecho

- `catedral-datos.js` tiene medidas, terreno y vistas; `-obra.js`, la arquitectura; `-escena.js`, la gente y el movimiento; `-sonido.js` y `-ficha.js`, lo demás. Las figuras van en `assets/dioramas/catedral.bin.gz` y salen de `node scripts/escultura/hacer.mjs catedral`.
- Pruebas: `node --test tests/diorama-siete.test.mjs`.
