# Diorama de Cabo de Palos

[diorama.html#cabo](../diorama.html#cabo) es una maqueta animada del faro de Cabo de Palos y del mar que tiene delante, cortado en sección. Se abre desde **Cartagena en miniatura → Hoy**. El manejo es el del [Teatro](diorama-teatro.md#manejo).

- **Abrir el faro** quita media torre y el frente del edificio: escalera, hueco de la pesa, cámara de servicio y habitaciones.
- **La cámara puede bajar al agua.** Dentro, el color se pierde con la hondura y con la distancia; cerca de una linterna, vuelve.
- **La linterna** da dos destellos cada diez segundos.
- **Sonido** (o **M**) activa mar, gaviotas, voces y motor; bajo el agua, la respiración de los buzos. Empieza apagado.

## Qué está documentado

| Elemento | Dato | Fuente |
| --- | --- | --- |
| Torre de San Antonio | Ordenada en 1554, terminada en 1578, demolida en 1862; sillares reutilizados | [BOE, 2023](https://www.boe.es/boe/dias/2023/12/29/pdfs/BOE-A-2023-26695.pdf) (PDF) |
| Faro | Terminado el 18 de diciembre de 1864, encendido el 31 de enero de 1865; edificio de 20 m de lado y 11,60 de alto; cornisa a 43 m con 16 ménsulas | [BOE, 2023](https://www.boe.es/boe/dias/2023/12/29/pdfs/BOE-A-2023-26695.pdf) (PDF) |
| Torre por dentro | 50,34 m; prisma hexagonal y tronco de cono; escalera de piedra y de fundición; pesa por el centro | [Real Academia de San Fernando](https://zenodo.org/records/13919899/files/Def%20INFORME%20FARO%20CABO%20DE%20PALOS%20con%20DOI.pdf) (PDF) |
| Destellos | Dos blancos cada diez segundos | [Wikipedia](https://es.wikipedia.org/wiki/Faro_de_Cabo_de_Palos) |
| Reserva marina | 1995, 1.931 ha, reserva integral, normas de buceo y pesca, posidonia y coralígeno | [Ministerio](https://www.mapa.gob.es/es/pesca/temas/proteccion-recursos-pesqueros/reservas-marinas-de-espana/cabo-de-palos-islas-hormigas/caracteristicas) y [folleto](https://urbanismo.cartagena.es/medionatural/Areas%5C60001%5CFolleto%20Reserva%20Marina%20Islas%20Marinas.pdf) |
| Peces depredadores | Biomasa excepcional y todavía creciente tras 23 años de protección | [PLOS ONE, 2021](https://journals.plos.org/plosone/article?id=10.1371/journal.pone.0246335) |
| El Naranjito | Vapor Isla Gomera, unos 51 m, hundido el 12 de abril de 1946; fuera de la reserva | [Divernet](https://divernet.com/features/rust-flora-fauna/), [Scubaverse](https://scubaverse.com/wreck-isla-gomera-el-naranjito/) |

## Qué es interpretación o invención

Faro, barco, buzos y peces van a la misma escala, aunque algún pez se ha hecho un poco mayor. Las distancias están comprimidas y el fondo, subido a 30 m. El pecio se ha traído al lado del bajo. Son inventadas las habitaciones, los muebles, las barcas y el sitio de cada animal. No se ha copiado ningún plano ni fotografía. Nadie es un retrato.

## Cómo está hecho

- `cabo-datos.js` fija el terreno, las medidas, los bancos de peces y los buzos. `-obra.js` construye cerro, faro, fondo, pecio y barcas; `-escena.js`, la vida y el agua; `-sonido.js` y `-ficha.js`, lo demás.
- `HONDO`, en `cabo-obra.js`, tiñe por hondura, dibuja la red de luz del sol y devuelve el color junto a las linternas.
- Buzos y peces salen de `cabo.bin.gz` (`node scripts/escultura/hacer.mjs cabo`).
- Pruebas: `node --test tests/diorama-cabo.test.mjs`. Comprueban que ningún pez atraviesa la roca y que nadie bucea solo.
