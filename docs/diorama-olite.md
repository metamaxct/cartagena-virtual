# Diorama del hundimiento del Castillo de Olite

[diorama.html#olite](../diorama.html#olite) es una maqueta animada de la entrada de Cartagena el martes 7 de marzo de 1939. Se abre desde **Cartagena en miniatura → Guerra Civil**. El manejo es el del [Teatro](diorama-teatro.md#manejo).

- **Dos momentos.** Al abrirla se ve la llegada. **Ver el rescate** pasa al pecio, las barcas, la isla y el muelle.
- **Vistas de la llegada**: conjunto, el buque, el puente, la cubierta, la bodega, La Parajola y el aviso.
- **Vistas del rescate**: el rescate, bajo el agua, los palos, la barca de Gallén, el bote a la deriva, las rocas, el faro y el muelle.
- **Sonido** (o **M**) activa mar, máquina, tropa, remos, motor y gaviotas. Cada momento tiene los suyos. Empieza apagado.
- La escena dura 90 segundos y se repite. El disparo de aviso cae al agua en el segundo 40.

## Criterio

Hubo cerca de mil quinientos muertos. No se ven la explosión, muertos ni sangre: entre la llegada y el rescate solo aparece humo. Ninguna figura retrata a nadie. La bandera del buque no lleva escudo.

## Qué está documentado

| Elemento | Dato | Fuente |
| --- | --- | --- |
| Buque | Róterdam, terminado en 1921, 110 m, cuatro nombres anteriores | [Wikipedia](https://es.wikipedia.org/wiki/Castillo_de_Olite_(1938)), [Murcia Today](https://murciatoday.com/sinking-of-the-castillo-de-olite-_9842-a.html) |
| Sin aviso | La operación se canceló, pero llevaba la radio averiada y no recibió la orden | [Wikipedia en inglés](https://en.wikipedia.org/wiki/SS_Castillo_de_Olite), [elDiario.es](https://www.eldiario.es/murcia/cultura/hundimiento-castillo-olite-aguas-cartagena-mayor-tragedia-naval-guerra-civil-espanola_1_12151280.html) |
| Disparos | Aviso al agua, puente y tercio de proa | [Testimonio de Jaime Gallén](https://aulamilitar.com/wp-content/uploads/Tes_JaimeGallenTarrega.pdf) |
| Víctimas | 2.112 a bordo; 1.476 muertos, 342 heridos y 294 prisioneros. También se publican 1.477 y 1.223 muertos | elDiario.es, Murcia Today, Wikipedia |
| Rescate | Siete viajes, hasta las dos de la madrugada; velas tendidas en el muelle | Testimonio de Jaime Gallén |
| Faro | Carmen Hevia atendió a los heridos. Unas fuentes la llaman farera y otras, mujer del torrero | [Wikipedia](https://es.wikipedia.org/wiki/Castillo_de_Olite_(1938)), [Wikipedia en inglés](https://en.wikipedia.org/wiki/SS_Castillo_de_Olite) |
| Batería | La Parajola, cañones Vickers de 152,4 mm, estética egipcia | [AFORCA](http://www.aforca.org/antigua/parajolaf.htm) |

Las fuentes no coinciden en todo. Sobre el impacto mortal, Murcia Today habla del puente, Wikipedia de la santabárbara y El Español de la popa; aquí se sigue a Gallén, que lo vio. Él habla de 1.400 hombres y del 5 de marzo; en eso se han seguido las demás fuentes.

## Qué es interpretación o invención

Las distancias están muy encogidas. La isla es menor que la real y La Parajola, que dista casi cinco kilómetros y está a 165 metros de altura, tiene su propia peana. También se han imaginado el corte del casco, la colocación del pecio y de las barcas, el muelle y el almacén, las personas y los tiempos. No se ha modelado el armamento del buque.

## Cómo está hecho

- La gente sale de `guerra.bin.gz`, compartido con el [bombardeo](diorama-bombardeo.md).
- `olite-datos.js` tiene medidas, fondo, isla, rumbos y vistas; `-obra.js`, el mar, el buque y la tierra; `-escena.js`, el movimiento y los dos momentos; `-sonido.js` y `-ficha.js`, lo demás.
- Pruebas: `node --test tests/diorama-olite.test.mjs`.
