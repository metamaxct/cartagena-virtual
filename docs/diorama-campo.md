# Diorama: El Campo de Cartagena

[diorama.html#campo](../diorama.html#campo) es una maqueta animada, hacia 1900. Un molino de harina, otro de agua con su balsa, una noria de sangre, un aljibe, una era y una casa. Se abre desde **Cartagena en miniatura → Modernista**. El manejo es el del [Teatro](diorama-teatro.md#manejo).

- **Vistas**: El campo entero · El molino de harina · Dentro del molino de harina · Las muelas · El molino de agua · El engranaje y la rueda · Los arcaduces · La balsa · La noria de sangre · La era · El aljibe · La casa.
- **Abrir los molinos** enseña las muelas, los engranajes y la rueda de arcaduces.
- **Sonido** (o **M**) activa los sonidos de la escena: velas, velas2, muela, arcaduces, noria, balsa, era, chicharras, pajaros, aire. Empieza apagado.
- La escena dura 120 segundos y se repite.
- El recorrido guiado está en `src/diorama/recorridos/campo.js` y su guion, en [guiones/campo-elevenlabs.md](guiones/campo-elevenlabs.md).

## Qué está documentado

- Las torres. Los molinos de viento medían de nueve a once metros. Eran de mampostería enlucida y ligeramente cónicas.
- Las plantas. Los de agua tenían dos y los de harina, tres.
- La caperuza. Era de madera de pino y giraba para buscar el viento.
- Las velas. Hasta mediados del siglo XIX fueron cuatro y rectangulares. Después se impusieron las triangulares, casi siempre en ocho palos.
- El sitio. Los de harina buscaban un alto. Los de agua se levantaban sobre un andén de uno o dos metros.
- El agua. Una rueda subía los arcaduces, vasijas de barro atadas con sogas, y los vaciaba hacia una balsa.
- La cuenta. Entre 1898 y 1901 había 224 molinos de viento en la comarca: 140 de harina y 84 de agua. Había además casi quinientas aceñas movidas por animales.
- La protección. Son Bien de Interés Cultural, y están en la Lista Roja del Patrimonio desde 2014.

## Qué es interpretación

- La escena reúne en una sola finca piezas que solían estar separadas.
- Las medidas de cada molino son valores medios, no las de uno concreto.
- Los engranajes siguen el esquema habitual: rueda dentada en el eje de las velas y linterna en el árbol vertical.
- La balsa mide dieciséis metros. La media de las circulares rondaba los dieciocho.

## Qué es invención

- La casa, el aljibe, la era, los bancales y el camino. Son tipos generales, sin un modelo concreto.
- La gente, las mulas y las faenas de ese día.
- Los sonidos. Nadie es un retrato.

## Fuentes

- [Los molinos de viento del Campo de Cartagena, Agua y Territorio (Universidad de Jaén), 2025](https://revistaselectronicas.ujaen.es/index.php/atma/article/view/9199/10144)
- [Molinos de viento del Campo de Cartagena, Wikipedia](https://es.wikipedia.org/wiki/Molinos_de_viento_del_Campo_de_Cartagena)

## Cómo está hecho

- `campo-datos.js` tiene medidas, terreno y vistas; `-obra.js`, la arquitectura; `-escena.js`, la gente y el movimiento; `-sonido.js` y `-ficha.js`, lo demás. Las figuras van en `assets/dioramas/campo.bin.gz` y salen de `node scripts/escultura/hacer.mjs campo`.
- Pruebas: `node --test tests/diorama-siete.test.mjs`.
