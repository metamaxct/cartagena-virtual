# Diorama de la toma de Qart Hadasht

[diorama.html#escipion](../diorama.html#escipion) es una maqueta animada del asalto de Escipión a Qart Hadasht, la ciudad que los romanos llamarían Carthago Nova, en 209 a. C. Se abre desde **Cartagena en miniatura → Púnica**. El manejo es el del [Teatro](diorama-teatro.md#manejo).

- **Abrir la torre de la puerta** quita la parte alta y deja ver a quienes empujan por dentro.
- **Vistas**: el asalto, el istmo, los escudos, las hachas, detrás de la puerta, las escalas, los defensores, Escipión, el campamento, el paso de la laguna, el vado, los pescadores, el pie del muro, la muralla vacía y la colina.
- **Sonido** (o **M**) activa hachas, piedras, cuerno, agua, pasos, gente, hoguera y gaviotas. Empieza apagado.

## Criterio

Es una batalla sin muertos ni heridos a la vista. El recorrido y la ficha sí dicen que hubo una matanza. Ninguna figura retrata a nadie.

## Qué está documentado

| Elemento | Dato | Fuente |
| --- | --- | --- |
| Fuerzas | 25.000 infantes y 2.500 jinetes; mil soldados y unos dos mil vecinos armados dentro | [Polibio, X, 8-12](https://www.perseus.tufts.edu/hopper/text?doc=Perseus%3Atext%3A1999.01.0234%3Abook%3D10%3Achapter%3D9) |
| Campamento | En el istmo, foso doble por detrás y nada hacia la ciudad | Polibio, X, 9 y 11 |
| Primer asalto | Salida rechazada; escalas rotas, mareos y vigas; retirada | Polibio, X, 12-13 |
| Laguna | 500 hombres con escalas y guías, hacia la tarde; muralla sin guardia | Polibio, X, 14 |
| Profundidad | De la rodilla a la cintura; marea y viento del norte, a mediodía | [Livio, XXVI, 45](https://en.wikisource.org/wiki/From_the_Founding_of_the_City/Book_26) |
| Puerta | Escudos sobre la cabeza y hachas, al ver cruzar a los otros | Polibio, X, 14 |
| Desenlace | Orden de matar, saqueo, ciudadanos libres y unos dos mil artesanos esclavos públicos | Polibio, X, 15-17 |
| Orientación y mareas | Istmo al este y laguna al norte; mareas de unos 20 cm, 42 como mucho | [Fernández Rodríguez, 2005](https://dialnet.unirioja.es/descarga/articulo/2251258.pdf) |

## Qué es interpretación o invención

Se discute por dónde entraron los quinientos: junto a San José, como aquí, o entre el Molinete y el Sacro. También se discute por qué bajó el agua. La puerta no se ha encontrado; su forma, las torres y las almenas son inventadas. La puerta y el paso de la laguna estaban mucho más lejos entre sí. La corona mural y las cifras del botín, que da Livio, se han dejado fuera por dudosas.

## Cómo está hecho

- La gente sale de `escipion.bin.gz` (`node scripts/escultura/hacer.mjs escipion`).
- `escipion-datos.js` tiene medidas, terreno, caminos y vistas; `-obra.js`, muralla, puerta, barrio y campamento; `-escena.js`, la gente y lo que se mueve; `-sonido.js` y `-ficha.js`, lo demás.
- Cada hombre de las tres filas del vado llega al pie de su escala cuando sale de allí el que trepa: por eso los tres caminos comparten ritmo (`CADA`).
- Pruebas: `node --test tests/diorama-escipion.test.mjs`.
