# Diorama de la Casa de la Fortuna

[diorama.html#fortuna](../diorama.html#fortuna) es una maqueta animada de una vivienda romana de Carthago Nova, hacia 150 d. C. Se abre desde **Cartagena en miniatura → Romana**. El manejo es el del [Teatro](diorama-teatro.md#manejo).

- **Quitar los techos** deja ver todas las estancias. Con ellos puestos, la cámara entra en el comedor, la sala roja y negra y el atrio: en la vista **El techo de los pavos reales** se mira hacia arriba.
- **Sonido** (o **M**) activa la cítara, las voces, el telar, la lumbre, el patio, la calle y la cloaca. Empieza apagado.

## Qué está documentado

| Elemento | Dato | Fuente |
| --- | --- | --- |
| Planta | Unos 16 × 15 m; puerta al este y postigo al oeste; atrio cubierto de unos 45 m² y comedor de unos 30 m² | [B. Soler](https://revistas.um.es/apa/article/view/61391) |
| Calle este | Calzada de 3 m, cloaca central de 0,44 a 0,60 m, acera de tierra | B. Soler |
| Pinturas | Paneles rojos, candelabros, cisnes, sátiros; techo de guirnaldas y plumas de pavo real | [A. Fernández Díaz](https://casarompruebaticum.wordpress.com/wp-content/uploads/2016/12/f6.pdf) |
| Letrero | FORTVNA PROPITIA, junto a la entrada trasera | [Puerto de Culturas](https://puertodeculturas.cartagena.es/ficha_casa_fortuna.asp) |

## Qué es interpretación o invención

El uso de la cocina, los dormitorios, la sala del telar y el cuartito de culto es una propuesta. El tercio sur no se excavó y está completado, y la planta se ha puesto a escuadra. La terraza y las ventanas son hipótesis. El dibujo de las pinturas es una recreación, no una copia. La gente y la cena son inventadas.

## Cómo está hecho

- `fortuna-pintura.js` dibuja paredes, techo y suelos en lienzos con las medidas en metros. `-obra.js`, construcción; `-escena.js`, gente; `-sonido.js` y `-ficha.js`, lo demás.
- `fortuna-datos.js` tiene la planta, los huecos, las vistas y la ruta de quien sirve la cena, en un bucle de 48 segundos.
- La gente sale de `fortuna.bin.gz` (`node scripts/escultura/hacer.mjs fortuna`).
- Pruebas: `node --test tests/diorama-fortuna.test.mjs`.
