# Diorama del Teatro Romano

[diorama.html#teatro](../diorama.html#teatro) es una maqueta animada del Teatro hacia el 90 d. C. Se abre desde **Cuatro Cartagenas → Romana → Diorama animado: Teatro**. Es una escena aparte: no sustituye a las maquetas de sectores ni carga la ciudad.

## Manejo

Arrastra para girar, usa la rueda o pellizca para acercarte y toca dos veces un punto para ir hasta él. Con dos dedos, el botón derecho o **Mayús** se desplaza la vista. Con el teclado: flechas, **+**, **−** y **Espacio** para detener las figuras. **Tornavoz** coloca la cubierta de la escena y **Qué es real** abre la ficha con las fuentes. La página respeta el ajuste de movimiento reducido.

**Sonido** (o la tecla **M**) activa y desactiva la música de los tres músicos, el murmullo, los aplausos, el agua del pórtico y la brisa. Siempre empieza apagado, y cada fuente se oye más al acercarse. Todo se sintetiza por código en `src/diorama/sonido.js`, común a los dioramas, y `teatro-sonido.js`; no hay grabaciones. La melodía es nueva, no una reconstrucción.

La calidad se elige sola. Para forzarla: `?calidad=alta`, `media` o `ligera`.

## Qué está documentado

| Elemento | Dato | Fuente |
| --- | --- | --- |
| Graderío | 87 m de diámetro; 17, 5 y 6 gradas; cinco escaleras abajo y nueve arriba | [Guía didáctica, p. 22 y ss.](https://teatroromano.cartagena.es/gestion/documentos/actividades/22891.pdf#page=22) |
| Orchestra | 13 m, tres filas de honor y pretil de mármol | Guía didáctica |
| Escena | 43,66 m; dos órdenes y tres exedras; podio gris, fustes de travertino rojo, basas y capiteles de mármol blanco | Guía didáctica y [partes del monumento](https://teatroromano.cartagena.es/monumento_partes.asp?idioma=1) |
| Aras | Águila, pavo real y lechuza, cada una con tres muchachas danzando | Guía didáctica |
| Dinteles | Lucio César y, probablemente, Cayo César. Aquí se abrevian a su nombre | Guía didáctica |

## Qué es interpretación

- Las fuentes dan 14,60 m y «casi 16 m» de altura. La maqueta usa 14,60 m sobre un escenario de 1,40 m.
- La ficha web cuenta siete escaleras altas y la guía nueve. Se sigue la guía.
- Son estimaciones el número de columnas, la medida de cada grada, las puertas, los tejados y los colores exactos.
- Son inventados la obra, los rostros, los vestidos, las casas vecinas y la vegetación. El público es menor que el aforo estimado de 7.000 personas.

## Cómo está hecho

Las figuras y los ornamentos se esculpen por código, sin modelos ni imágenes ajenas. `node scripts/escultura/hacer.mjs teatro` los talla y guarda en `assets/dioramas/teatro.bin.gz` (4,7 MB). Se puede indicar solo las piezas que cambian, por ejemplo `node scripts/escultura/hacer.mjs teatro c_togado capitel`. La arquitectura se construye al abrir la página en `src/diorama/teatro-obra.js`, con las medidas de `teatro-datos.js`.
