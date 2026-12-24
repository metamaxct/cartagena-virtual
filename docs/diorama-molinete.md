# Diorama del Molinete

[diorama.html#molinete](../diorama.html#molinete) es una maqueta animada del barrio del Molinete una noche hacia 1900. Se abre desde **Cartagena en miniatura → Modernista**. El manejo es el del [Teatro](diorama-teatro.md#manejo).

- **El café cantante** tiene el tejado y la fachada quitados. El botón **Quitar el tejado y la fachada** los pone y los vuelve a quitar, junto con los de la taberna.
- **El tablado** va a compás: baile, palmas, tacones y guitarras comparten un ciclo de 48 segundos, ocho compases de doce tiempos.
- **La cuesta** sube en zigzag hasta los dos molinos, con gente que va y viene.
- **Sonido** (o **M**) activa guitarras, palmas, tacones, sala, taberna, fuente y grillos. Empieza apagado.

## Qué está documentado

| Elemento | Dato | Fuente |
| --- | --- | --- |
| Molinos | Dos en pie; vivienda en el siglo XX y ermita de San Cristóbal en el XVIII; molían para las tahonas | [UM, molinos](https://www.um.es/molinete/?page_id=3051) |
| Barrio y apodo | Calles estrechas; marineros y soldados; «la pequeña Marsella»; derribo en los años sesenta y setenta | [UM, siglos XVI a XX](https://www.um.es/molinete/?page_id=3141), [UM, historia](https://www.um.es/molinete/?page_id=1741) |
| Locales y cante | El Trianón, El Gato Negro, La Puñalá; cante en tabernas, talleres y bodas | [La Madrugá 13](https://revistas.um.es/flamenco/article/download/278191/205361/969441) (PDF) |
| Primeros cafés cantantes | 1871, plazas del Rey y de la Merced | [Región de Murcia Digital](https://www.regmurcia.com/servlet/s.Sl?sit=c%2C419%2Cm%2C1794&r=ReP-8681-DETALLE_REPORTAJES) |
| Interior tipo | Sala con columnas, tablado, veladores de mármol y palcos | [Cafés de Jaén](https://revistas.um.es/flamenco/article/download/550041/334161/2010891) (PDF) |
| Espejos y carteles de toros | Patrón general de los cafés | [Cafés de Almería](https://www.sibetrans.com/etno/public/docs/5-norberto-docx.pdf) (PDF) |

Una fuente periodística sitúa el comienzo del derribo en junio de 1974; la Universidad de Murcia habla de los años sesenta y setenta.

## Qué es interpretación o invención

El café no es ninguno en concreto. El trazado, las distancias, las casas, la fuente, el remate de los molinos y el alumbrado son propuestas. La música está compuesta para la maqueta. Ninguna persona es un retrato.

## Cómo está hecho

- `molinete-datos.js` fija la cuesta (`altura`), el café, el público y el reloj (`tiempoDe`, `baile`). `-obra.js` construye; `-escena.js`, gente y luces; `-sonido.js` y `-ficha.js`, lo demás.
- La gente sale de `molinete.bin.gz` (`node scripts/escultura/hacer.mjs molinete`).
- Pruebas: `node --test tests/diorama-molinete.test.mjs`. Comprueban que nadie se pisa en el café y que baile y palmas cierran a la vez.
