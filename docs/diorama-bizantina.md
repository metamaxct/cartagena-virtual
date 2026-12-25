# Diorama: El barrio bizantino

[diorama.html#bizantina](../diorama.html#bizantina) es una maqueta animada, hacia 590. Un barrio de casas diminutas sobre las gradas del Teatro Romano. Se abre desde **Cartagena en miniatura → Bizantina**. El manejo es el del [Teatro](diorama-teatro.md#manejo).

- **Vistas**: El barrio entero · Las casas diminutas · El callejón · Las gradas como suelo · Lo que queda del teatro · Ánforas de medio mundo · Monedas diminutas · Aguja, peine y anillo · El patio y la muela · Muros de retales · Griego y latín · La gente del puerto.
- **Quitar los tejados** enseña los patios, el almacén y las gradas que hacen de suelo.
- **Sonido** (o **M**) activa los sonidos de la escena: plaza, callejón, muela, hogar, gallinas, burro, gaviotas, aire. Empieza apagado.
- La escena dura 110 segundos y se repite.
- El recorrido guiado está en `src/diorama/recorridos/bizantina.js` y su guion, en [guiones/bizantina-elevenlabs.md](guiones/bizantina-elevenlabs.md).

## Qué está documentado

- La ciudad. Los bizantinos la tomaron a mediados del siglo VI y fue la capital de Spania, su provincia en Hispania. Hacia 589 se reforzaron sus murallas.
- El barrio. Se levantó, según sus excavadores, entre 555 y 570, encima del Teatro Romano, y ardió hacia 625.
- Las casas. Tenían dos o tres espacios muy pequeños alrededor de un patio irregular y diminuto, con callejones estrechos y retorcidos.
- Los muros. Son de fábrica pobre, con piedras reaprovechadas, y se adaptan a la curva de las gradas. Algunas gradas hacían de suelo.
- Las ánforas. Traían vino y aceite del norte de África y de Palestina. También había vajilla fina africana.
- Las monedas. Son nummi, piezas de cobre diminutas, algunas marcadas con una delta y una cruz. No ha aparecido oro.
- Los adornos. Se han encontrado broches de cinturón, dos anillos, agujas, un peine y una cuenta de collar.
- Las inscripciones. Hay nombres en griego, como Ciriaco y Kitoura, y una lápida en latín que quedó sin terminar.
- El final. Los visigodos tomaron la ciudad en tiempos del rey Suintila.

## Qué es interpretación

- Los vecinos. Se cree que muchos trabajaban en el puerto.
- El recorrido de los callejones y el reparto en tres anillos. Siguen la curva de la cávea, pero no copian el plano de la excavación.
- Los muelles y almacenes. La cantidad de ánforas hace pensar en un comercio constante; el almacén de la maqueta es una hipótesis.

## Qué es invención

- Los tejados, las ventanas, las puertas, los hogares y los muebles. No consta cómo eran.
- El número de casas y su reparto. Cada casa es una combinación de lo hallado en varias.
- La plaza, las gradas a la vista detrás del barrio y los fustes caídos.
- El texto de las lápidas, reducido a los nombres.
- El oficial y su capa, la ropa de los vecinos y sus colores.
- Los sonidos y las personas. Ninguna es un retrato.

## Fuentes

- [El barrio bizantino de Cartagena, Región de Murcia Digital](https://www.regmurcia.com/servlet/s.Sl?sit=c,373,m,1935&r=ReP-22820-DETALLE_REPORTAJESPADRE)
- [El barrio bizantino del Teatro Romano, La Actualidad, 16-12-2026](https://www.la-actualidad.com/articulo/12162026/las-excavaciones-del-teatro-romano-de-cartagena-desvelan-un-templete-monumental-un-estanque-de-16-metros-y-armas-romanas/)
- [Objetos personales de época bizantina, Náyades 8 (PDF)](https://www.regmurcia.com/docs/nayades/N008/N8-003.pdf)
- [Museo del Teatro Romano de Cartagena](https://teatroromano.cartagena.es/)

## Cómo está hecho

- `bizantina-datos.js` tiene medidas, terreno y vistas; `-obra.js`, la arquitectura; `-escena.js`, la gente y el movimiento; `-sonido.js` y `-ficha.js`, lo demás. Las figuras van en `assets/dioramas/bizantina.bin.gz` y salen de `node scripts/escultura/hacer.mjs bizantina`.
- Pruebas: `node --test tests/diorama-siete.test.mjs`.
