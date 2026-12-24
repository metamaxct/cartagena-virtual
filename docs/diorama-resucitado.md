# Diorama de La carrera de la Virgen

[diorama.html#resucitado](../diorama.html#resucitado) es una maqueta animada del encuentro del Resucitado y la Virgen del Amor Hermoso ante Santa María de Gracia, el Domingo de Resurrección de 2026 (5 de abril), a las 14:45. Se abre desde **Cartagena en miniatura → Hoy**. El manejo es el del [Teatro](diorama-teatro.md#manejo) y el acabado, el de [El Encuentro](diorama-encuentro.md), pero a pleno sol.

- **Las tallas son esculturas propias.** No copian las imágenes ni sus rostros.
- **Apartar al público de delante** despeja la vista de los tronos.
- **Sonido** (o **M**): marcha, pasos, campanas, cohetes, voces y aplausos. Empieza apagado.

## Qué está documentado

| Elemento | Dato | Fuente |
| --- | --- | --- |
| Encuentro | El Resucitado vuelve a salir para recibir a la Virgen; 14:45. Entrada a las 15:00, con cohetes | [Ayuntamiento](https://semanasanta.cartagena.es/cofradias.asp?id=resucitado) |
| Carrera y reverencia | «Casi a la carrera», palio azul y oro, saludo de los dos tronos | [Murcia Today](https://murciatoday.com/semana-santa-cartagena-parade-of-the-resurrection-closes-an-incredible-week._2617-a.html) |
| Resucitado | González Moreno, 1943; trono de 1999, unos 1.600 kilos y 100 portapasos | [Cofradía](https://cofradiaresucitado.es/nuestro-padre-jesus-resucitado/) |
| Virgen | González Moreno, 1946; tercio de 39 mujeres | [Cofradía](https://cofradiaresucitado.es/santisima-virgen-del-amor-hermoso/) |
| Cofradía | Reunión de abril de 1940; primera procesión el 25 de abril de 1943 | [Historia](https://cofradiaresucitado.es/historia/) |

## La marcha

Es una composición propia, en `resucitado-sonido.js`. La [página de marchas de la cofradía](https://cofradiaresucitado.es/marchas/) no da autores, así que no se ha podido comprobar qué obras son de dominio público.

## Qué es interpretación o invención

La fachada sigue la composición real, pero sus medidas, los adornos, el campanario y el interior son interpretación. La calle está condensada y las casas vecinas son inventadas. No se ve la salida del Resucitado por la puerta. La reverencia se repite cada 28,8 segundos. Falta el resto del cortejo. Nadie es un retrato.

## Cómo está hecho

- `resucitado-datos.js` fija medidas, formación, avance, reverencia y vistas. `-tronos.js`, `-obra.js` y `-escena.js` construyen y animan; `-sonido.js` y `-ficha.js`, lo demás. `resucitado.js` es la receta de `foto-maqueta.js`.
- Imágenes: `MODULO=./imagenes-resucitado.mjs node scripts/escultura/hacer-imagenes.mjs`. Las figuras salen de los paquetes `sanpedro`, `encuentro` y `verano`.
- La voz española es sintética por ahora. Al grabarla con Cora, quita `resucitado` de `SIN_CORA` en `scripts/videos-maquetas.py` y de la nota de `scripts/videos-textos.py`, y actualiza el README y [recorridos](recorridos-maquetas.md).
- Pruebas: `node --test tests/diorama-resucitado.test.mjs`.
