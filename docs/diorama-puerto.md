# Diorama del Puerto púnico

[diorama.html#puerto](../diorama.html#puerto) es una maqueta animada de una orilla de trabajo en Qart Hadasht hacia el año 215 a. C., en plena guerra contra Roma. Se abre desde **Cuatro Cartagenas → Púnica → Diorama animado: Puerto púnico**. El manejo es el del [Teatro](diorama-teatro.md#manejo).

- **Vistas**: conjunto, el mercante, la grúa, descarga de ánforas, almacén de ánforas, plata y plomo, velas y cabos, un casco en construcción, brea y plomo, redes y pescadores, la nave de guerra, el banco de los remos, el embarcadero y desde el agua.
- **Abrir los almacenes** levanta la azotea y la parte alta de los muros. También se abren solos al acercarse.
- **Sonido** (o **M**) activa el mar, las gaviotas, el gentío, los remos, la barca, la grúa, la azuela, el plomero, la sierra, el fuego de la brea, los rederos, el rezo, los asnos y el viento. Empieza apagado. Los remos, la barca, la grúa, la azuela, la maza, la sierra y el rezo van al compás de las figuras.

## Qué está documentado

| Elemento | Dato | Fuente |
| --- | --- | --- |
| La bahía | Abierta hacia el suroeste, con una isla que frena el oleaje; mar al sur y al este, laguna al oeste | [Tito Livio, XXVI, 42](https://en.wikisource.org/wiki/From_the_Founding_of_the_City/Book_26) |
| El puerto | Salida de plata, plomo, salazones, esparto y cereal; base de la flota, con arsenales y talleres | [Cuaderno del Museo Arqueológico](https://museoarqueologico.cartagena.es/gestion/documentos/26579.pdf) |
| Carga y gente | En el 209 a. C., 63 barcos de carga con trigo, armas, bronce, hierro, velas y esparto; unos dos mil artesanos | Tito Livio, XXVI, 47 |
| Construcción | Primero el forro, con tablas unidas por espigas, y después las cuadernas; plomo bajo la línea de agua y letras pintadas de montaje | [Nave de Marsala](https://en.wikipedia.org/wiki/Marsala_Ship) |
| Nave larga | Unos 35 × 4,8 m | Nave de Marsala |
| Barco abierto | 8,20 × 2,20 m; 2,8 toneladas de litargirio en tortas; siglo VII a. C. | [Mazarrón 2](https://patrimoniocultural.carm.es/documents/1806272/1815092/10+barco+fenicio.pdf/8fa2ca75-30fe-4fb4-8165-f2a2c53ab92f) y [Estudios Orientales 5](https://um.es/cepoat/estudiosorientales/wp-content/uploads/2018/01/Estudios_Orientales_n5_32.pdf) |
| Ojos y cabezas de caballo | Aparecen en imágenes de barcos fenicios | [Museo Metropolitano](https://www.metmuseum.org/exhibitions/listings/2014/assyria-to-iberia/blog/posts/phoenician-sailing) |

Las fuentes antiguas dan cifras distintas de naves de guerra capturadas en el 209 a. C. La maqueta enseña una y no pretende contar la flota.

## Qué es interpretación

- La maqueta no sigue ninguna planta excavada. Los muelles púnicos de Cartagena no se conocen. No se ha copiado el puerto circular de Cartago.
- La nave de guerra mide 33 m. Sus 17 remos por banda, la cubierta, los escudos y el espolón son una hipótesis. El espolón de Marsala pertenece a otro barco, hallado cerca.
- El barco Mazarrón 2 es unos cuatro siglos anterior. Se usa como modelo de barca de carga pequeña.
- Las marcas rojas del casco en construcción son trazos sueltos. No copian letras leídas.
- Las ánforas siguen el tipo púnico alargado en general.
- Son inventados la grúa, los tres almacenes y su contenido, el altar, el varadero, las casas, el relieve, los colores y todas las personas.
- Los remeros ensayan con la nave fondeada para que el gesto se vea de cerca.

## Cómo está hecho

`node scripts/escultura/hacer.mjs puerto` talla las figuras en `assets/dioramas/puerto.bin.gz` (6,3 MB). `puerto-barcos.js` genera cada casco a partir de su eslora, su manga y la curva de la borda, con el forro tabla a tabla. `puerto-obra.js` hace el agua, la costa y los almacenes, y `puerto-escena.js` pone las casas y las mercancías, con las medidas de `puerto-datos.js`. En `puerto.js` cada barco forma un grupo con su gente y se mece alrededor de su centro. Los remos de la barca nacen en las manos de los remeros y pasan por el tolete.
