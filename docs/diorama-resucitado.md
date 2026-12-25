# Diorama de La carrera de la Virgen

[diorama.html#resucitado](../diorama.html#resucitado) es una maqueta animada del encuentro del Resucitado y la Virgen del Amor Hermoso ante Santa María de Gracia, el Domingo de Resurrección de 2026 (5 de abril), a las 14:45. Se abre desde **Cartagena en miniatura → Hoy**. El manejo es el del [Teatro](diorama-teatro.md#manejo) y el acabado, el de [El Encuentro](diorama-encuentro.md), pero a pleno sol.

- **Las tallas se generaron con Tripo** a partir de imágenes también generadas, sin fotos de las originales, y se retocaron. Siguen la postura, los colores y los atributos que se ven en público; los rostros son una interpretación.
- **Apartar al público de delante** despeja la vista de los tronos.
- **Sonido** (o **M**): marcha, pasos, campanas, cohetes, voces y aplausos. Empieza apagado.

## Qué está documentado

| Elemento | Dato | Fuente |
| --- | --- | --- |
| Encuentro | El Resucitado vuelve a salir para recibir a la Virgen; 14:45. Entrada a las 15:00, con cohetes | [Ayuntamiento](https://semanasanta.cartagena.es/cofradias.asp?id=resucitado) |
| Carrera y reverencia | «Casi a la carrera», palio azul y oro, saludo de los dos tronos | [Murcia Today](https://murciatoday.com/semana-santa-cartagena-parade-of-the-resurrection-closes-an-incredible-week._2617-a.html) |
| Resucitado | González Moreno, 1943; trono de 1999, unos 1.600 kilos y 100 portapasos | [Cofradía](https://cofradiaresucitado.es/nuestro-padre-jesus-resucitado/) |
| Virgen | González Moreno, 1946; tercio de 39 mujeres | [Cofradía](https://cofradiaresucitado.es/santisima-virgen-del-amor-hermoso/) |
| Soldados romanos | Agrupación de 1946; túnica blanca, peto de cuero y metal, capa roja, casco con dragón alado; oficiales con los colores invertidos | [Cofradía](https://cofradiaresucitado.es/soldados-romanos/) |
| Cofradía | Reunión de abril de 1940; primera procesión el 25 de abril de 1943 | [Historia](https://cofradiaresucitado.es/historia/) |

## La marcha

Es una composición propia, en `resucitado-sonido.js`. La [página de marchas de la cofradía](https://cofradiaresucitado.es/marchas/) no da autores, así que no se ha podido comprobar qué obras son de dominio público.

## Qué es interpretación o invención

La iglesia sigue la composición real: ladrillo sin terminar entre pilastras dobles, tres puertas verdes claveteadas, cuatro santos, la Virgen y la cruz en el ático, y la torre a la izquierda. A la derecha no hay casas, porque hace esquina con la calle San Miguel. La anchura sale del plano; las alturas, el dibujo de las tallas y el interior son interpretación. La escena está condensada, el costado se corta a los once metros y la casa de la izquierda es inventada. Los dos tronos se han dibujado de nuevo a partir de fotografías. El casco, el peto y la rodela de los romanos son dibujo propio. Los penitentes esperan quietos, en formación: respiran, miran y la brisa les mueve la capa. No se ve la salida del Resucitado por la puerta. La reverencia se repite cada 28,8 segundos. Falta el resto del cortejo. Nadie es un retrato.

## Cómo está hecho

- `resucitado-datos.js` fija medidas, formación, avance, reverencia y vistas. `-iglesia.js` (el exterior de Santa María de Gracia), `-obra.js` (materiales, interior, casa y calle), `-tronos.js` y `-escena.js` construyen y animan; `-sonido.js` y `-ficha.js`, lo demás. `resucitado.js` es la receta de `foto-maqueta.js`.
- Resucitado y Amor Hermoso: cuerpo y cabeza generados aparte con Tripo (H2.5). `tripo-resucitado.py` y `tripo-amor.py` ponen la cabeza y limpian la textura; `tripo-paquete.mjs` guarda los paquetes. El sitio y el giro de las cabezas está en `resucitado-imagen-datos.js` y debe coincidir con los scripts.
- Potencias, corona, ráfaga y la corona de espinas de la Soledad: `MODULO=./adornos-tallas.mjs node scripts/escultura/hacer-imagenes.mjs`.
- La Virgen de piedra del ático: `MODULO=./imagenes-resucitado.mjs node scripts/escultura/hacer-imagenes.mjs`. Portapasos, capirotes y romanos: `node scripts/escultura/hacer.mjs resucitado`. El resto de figuras sale de los paquetes `sanpedro`, `encuentro` y `verano`.
- Portapasos: cada uno va por fuera de su vara (`trono.hombro`), que descansa en el hombro. `uCarga` (en `pintura.js`) le hace seguir el balanceo y la reverencia del trono; las piernas absorben la diferencia. `vivo` es la brisa en la ropa.
- Pruebas: `node --test tests/diorama-resucitado.test.mjs`.
