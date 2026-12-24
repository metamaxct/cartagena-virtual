# Diorama de las minas romanas de plata

[diorama.html#minas](../diorama.html#minas) es una maqueta animada de una mina de la sierra de Cartagena, cortada por la mitad, hacia el año 100 a. C. Se abre desde **Cartagena en miniatura → Romana**. El manejo es el del [Teatro](diorama-teatro.md#manejo).

- **El viaje del cesto** sigue un cesto de mineral desde la veta hasta la piedra de machacar, en un bucle de 110 segundos.
- **Quitar el tejado** abre la casa del capataz.
- **Sonido** (o **M**) activa picos, tornos, noria, mazas, cribas, fuelles y la recua. Empieza apagado.

## Qué está documentado

Es una mina **compuesta**: cada parte viene de un lugar distinto de la sierra.

| Elemento | Lugar y dato | Fuente |
| --- | --- | --- |
| Pozos y forros | Cabezo Rajao: unos 2 m de diámetro, forros de piedra o de marcos hexagonales | [Antolinos y Soler](https://www.regmurcia.com/docs/mastia/rev6-pg125.pdf) |
| Anchurón con pilares | Sancti Spiritus: hasta 36 × 25 m y 30 m de alto | Antolinos y Soler |
| Calderos de plomo | Mina Iberia, 1866: cinco, de 142 a 152 kg | Antolinos y Soler |
| Casa | Barranco del Francés: dos salas con suelos de losetas | Antolinos y Soler |
| Lavado y cifras | 40.000 hombres y 25.000 dracmas al día; machacado y cribado repetidos | Polibio, en [Estrabón III, 2, 10](https://www.gutenberg.org/ebooks/44884) |
| Lingotes | Unos 36 kg, con sellos de familias | [F. Cerezo Andreo](https://um.es/arqueologia/wp-content/uploads/2016/01/Felipe-Cerezo-Andreo-Comercialización-de-los-lingotes-de-plomo-de-Carthago-Nova-en-el-periodo-tardorrepublicana.pdf) |

## Qué es interpretación o invención

El torno de engranaje se dedujo de piezas sueltas en el siglo XIX. La función de los calderos y de los hornos pequeños no es segura. El cerro único, las profundidades, la forma de la noria y de los fuelles, las terrazas, la gente y el reparto de tareas son de la maqueta. Los sellos de los lingotes están en blanco a propósito.

## Cómo está hecho

- `minas-datos.js` define el cerro como un campo de distancias (`roca`, `hueco`, `veta`) y el viaje del cesto (`ciclo`). `-obra.js` lo convierte en malla y monta las máquinas; `-escena.js`, gente y movimiento; `-sonido.js` y `-ficha.js`, lo demás.
- La gente sale de `minas.bin.gz` (`node scripts/escultura/hacer.mjs minas`).
- Pruebas: `node --test tests/diorama-minas.test.mjs`.
