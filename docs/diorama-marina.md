# Diorama: El Hospital de Marina

[diorama.html#marina](../diorama.html#marina) es una maqueta animada, otoño de 1785. El Hospital Real de Marina durante las tercianas de 1785. Se abre desde **Cartagena en miniatura → Ilustrada**. El manejo es el del [Teatro](diorama-teatro.md#manejo).

- **Vistas**: El hospital y la muralla · La fachada del mar · La puerta principal · Un patio de siete arcos · La botica · Las grandes salas · Fiebre a tres días · La gran escalera · Llegan más enfermos · De guardia en la muralla · El Almarjal · El informe.
- **Quitar los tejados** enseña las salas, las camas y la escalera.
- **Sonido** (o **M**) activa los sonidos de la escena: salas, patio, puerta, campana, mar, gaviotas, mosquitos, aire. Empieza apagado.
- La escena dura 100 segundos y se repite.
- El recorrido guiado está en `src/diorama/recorridos/marina.js` y su guion, en [guiones/marina-elevenlabs.md](guiones/marina-elevenlabs.md).

## Qué está documentado

- La obra. Empezó en 1749 con proyecto de Sebastián Feringán y se entregó en mayo de 1762.
- El tamaño. Mide unos 137 por 86 metros, con dos patios de siete arcos por lado, planta baja y dos pisos.
- Las salas. Grandes arcos las parten en dos naves, y unas galerías de tres metros las separan de los patios.
- La escalera. Ocupa el centro de la fachada sur y la cubre un cimborrio.
- Las camas. Se pensó para mil enfermos, y en momentos de apuro llegó a tener muchos más.
- Los servicios. Tenía botica, cocina y calabozos.
- Las fiebres de 1785. El Hospital Real reunió 1.492 enfermos de tercianas. En el convento de San Diego enfermaron los treinta y cuatro frailes y murieron siete.
- El remedio y la causa. Se daba quina, y un informe del regidor Francisco Anrich, de noviembre, culpó a las aguas estancadas del Almarjal y propuso desaguarlas.
- La muralla de Carlos III. Se construyó entre 1771 y 1789, con unos cuatro kilómetros de largo y tres puertas.
- Después. La Marina dejó el edificio en 1983. Rehabilitado en 1999, es hoy de la Universidad Politécnica de Cartagena.

## Qué es interpretación

- Las alturas y las ventanas. Siguen la fachada actual, que se ha reformado varias veces.
- El reparto de las camas. Se ha calculado para salas de dos naves con una hilera junto a cada pared.
- El color rosado. Es el de hoy.
- La distancia al mar y a la muralla. Se ha tomado del terreno actual y de vistas antiguas.

## Qué es invención

- La peana del Almarjal. La laguna estaba al otro lado de la ciudad; aquí se ha acercado para verlo todo junto.
- El sitio de la botica bajo el arco del patio, los frascos y el mostrador.
- La reunión junto a la laguna y su plano.
- Los naranjos, los aljibes, la ropa tendida, la garita y los cañones.
- La forma de la portada y su cartela sin escudo.
- Los sonidos y las personas. Ninguna es un retrato.

## Fuentes

- [Hospital de Marina de Cartagena, Wikipedia](https://es.wikipedia.org/wiki/Hospital_de_Marina_de_Cartagena)
- [El Hospital de Marina, Descubriendo Cartagena](https://dcct.es/cronicas-de-un-pueblo-el-hospital-de-marina-de-cartagena-del-esplendor-naval-al-silencio-universitario/)
- [Dos epidemias de peste bubónica en Cartagena y una terrible de paludismo en 1785, F. Casal, Murgetana 3 (PDF)](https://www.regmurcia.com/docs/murgetana/N003/N003_002.pdf)

## Cómo está hecho

- `marina-datos.js` tiene medidas, terreno y vistas; `-obra.js`, la arquitectura; `-escena.js`, la gente y el movimiento; `-sonido.js` y `-ficha.js`, lo demás. Las figuras van en `assets/dioramas/marina.bin.gz` y salen de `node scripts/escultura/hacer.mjs marina`.
- Pruebas: `node --test tests/diorama-siete.test.mjs`.
