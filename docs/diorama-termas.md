# Diorama de las Termas del Puerto

[diorama.html#termas](../diorama.html#termas) es una maqueta animada de los baños de la ladera del Molinete hacia el año 90. Se abre desde **Cuatro Cartagenas → Romana → Diorama animado: Termas del Puerto**. El manejo es el del [Teatro](diorama-teatro.md#manejo).

- **Vistas**: conjunto, peristilo, juego de pelota, la diosa, sala fría, hipocausto, sala caliente, sauna, masaje, hornos y entrada.
- **Quitar tejados** abre todas las salas. También se levantan solos al mirar los baños desde fuera; de cerca la cámara entra en cada sala bajo su bóveda.
- **Sonido** (o **M**) activa el gentío, la pelota, el que levanta pesas, los vendedores, el agua, los chapuzones, el masaje, el vapor, el fuego, la pala y la brisa. Empieza apagado. La pelota, el chapuzón, las palmadas y la pala van al compás de las figuras.

## Qué está documentado

| Elemento | Dato | Fuente |
| --- | --- | --- |
| Planta | Peristilo al este; sala fría, templada y caliente de norte a sur; segunda templada y sauna al lado; hornos junto a la calle | [Cuaderno Barrio del Foro](https://puertodeculturas.cartagena.es/gestion/documentos/actividades/25492.pdf) y [Pavía, Spal 27.1](https://doi.org/10.12795/spal.2018i27.09) |
| Escala | 33,18 m de peristilo entre las dos calles; columnas de 3,74 m a los lados y 4,30 m al sur | [Resumen de Noguera y Velasco](http://vidacotidianadelosromanos.blogspot.com/2014/12/tal-como-vimos-en-el-post-anterior-son.html), fuente de segunda mano |
| Peristilo | Ladrillo en espina de pez, columnas estucadas, capiteles jónicos pintados de blanco, rojo y negro | Cuaderno y resumen citado |
| Pórtico norte | Dos pisos y dos filas de columnas; las dos centrales, de travertino rojo con basa y capitel de mármol | Resumen citado |
| Calor | Pilares de ladrillo, pasos abovedados y paredes huecas | Cuaderno y Pavía |
| Hallazgos | Fragmentos de estatua femenina con cornucopia, discos de mármol, rejas de bronce y yeso de ventana | Resumen citado |

## Qué es interpretación

- Se muestra la primera fase. No aparecen las reformas posteriores del pórtico, la taberna, la pintura del cazador ni el segundo horno de la sauna.
- Las cotas se midieron sobre la planta regularizada del cuaderno, ajustada a los 33,18 m publicados. Son aproximadas.
- Son hipótesis las bóvedas, las ventanas, las alturas de las salas, el piso alto, los tejados, las tiendas y la entrada.
- Del original de la estatua se conoce poco más que el cuerno. La figura y su sitio son una propuesta.
- Se conocen los hornos, no la forma de la caldera, el depósito y la carbonera.
- El friso del pórtico sur llevaba cubos y esvásticas, un motivo geométrico antiguo. Aquí hay cubos y una greca.
- Falta un rincón del suelo de la sala templada para enseñar la cámara de calor. Es un corte de la maqueta.
- Son inventados las personas, los colores de las salas, las pinturas, los rótulos, el mobiliario, la fuente del patio y las casas.
- El juego de pelota, las pesas, el masaje y las voces siguen los baños de Roma de la [carta 56 de Séneca](https://en.wikisource.org/wiki/Moral_letters_to_Lucilius/Letter_56), no un hallazgo de Cartagena.

## Cómo está hecho

`node scripts/escultura/hacer.mjs termas` talla las figuras en `assets/dioramas/termas.bin.gz` (7,1 MB). `termas-obra.js` levanta los baños y `termas-patio.js` el peristilo, las tiendas y las calles, con las medidas de `termas-datos.js`. `termas.js` coloca a los personajes con el reparto común de `elenco.js`.
