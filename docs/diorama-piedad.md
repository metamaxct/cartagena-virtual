# Diorama de La procesión de las promesas

[diorama.html#piedad](../diorama.html#piedad) es una maqueta animada de la parada de la Virgen de la Piedad ante la basílica de la Caridad, el Lunes Santo de 2026 (30 de marzo), hacia las 23:55. Se abre desde **Cartagena en miniatura → Hoy**. El manejo es el del [Teatro](diorama-teatro.md#manejo) y la basílica, la de [la maqueta del Socorro](diorama-socorro.md).

El ciclo dura 126 segundos: el trono llega, se para ante la puerta abierta, alguien lleva flores a la Patrona y la procesión sigue. Un fundido a negro cierra la vuelta.

## Qué está documentado

| Elemento | Dato | Fuente |
| --- | --- | --- |
| Parada | Ante la Caridad, con la Salve y una ofrenda de flores | [Cartagena Actualidad](https://www.cartagenaactualidad.com/semana-santa/cientos-promesas-acompanan-virgen-piedad-lunes-santo-cartagena/20260331084031212017.html) |
| Imagen | José Capuz, 1925. Se encargó porque la Patrona no puede salir en procesión | [Cartagena Actualidad](https://www.cartagenaactualidad.com/semana-santa/procesion-virgen-piedad-cartagena-2026-horario-recorrido-significado-lunes-santo/20260330102354211898.html) |
| Tercio, insignias y trono | Raso azul eléctrico y gris perla; estandarte de 1953; cuatro banderines; trono de 1987 | [Cofradía Marraja](https://www.marrajos.org/agrupaciones/piedad) |

El resto, con lo interpretado y lo inventado, está en `src/diorama/piedad-ficha.js`, que es lo que se lee en la maqueta.

## Cómo está hecho

- `piedad-datos.js` fija tiempos, formación, vistas y luces. `-trono.js`, `-telas.js` (bordados dibujados en un lienzo), `-imagen.js` y `-escena.js` construyen y animan; `-sonido.js` lleva una marcha y un coral propios.
- La fila entera cuelga de un grupo que avanza hacia −X. Cada grupo dibuja su gente con la cámara pasada a su sistema.
- Figuras: `node scripts/escultura/hacer.mjs piedad`.
- La Virgen y el Cristo: un solo grupo modelado en Tripo por el autor del proyecto (GLB sin texturas ni corona), que ya trae el corazón con los puñales y las rocas. 1) `tripo-malla.py` (Blender) lo reduce a cuatro niveles y aparta cabezas y corazón en su propia lámina: `… -- .talla/tripo-piedad4/modelo.glb .talla/tripo-piedad4 1.72 85000+105000,32000+36000,11000+11000,3600+4200 "0.085,0.875,-0.075,0.125,0.142,0.15|0.150,0.622,0.03,0.115,0.115,0.13|0.04,0.735,-0.06,0.095,0.085,0.06" "-0.22,0.74,-0.03,0.08,0.07,0.09|0.22,0.625,0.01,0.05,0.06,0.07"`. 2) `python scripts/escultura/tripo-piedad-fotos.py .talla/tripo-piedad4` lo pinta con las tres láminas del autor (frente, espalda y lado; las cámaras, en `fotos/*.npz`, se ajustaron con `.talla/tripo-piedad4/camaras-borrador.py`, que lleva rutas temporales) y rellena por zonas lo que ninguna ve. 3) `node scripts/escultura/tripo-paquete.mjs tripo-piedad i_piedad=.talla/tripo-piedad4/cuerpo i_piedadcara=.talla/tripo-piedad4/caras`. La corona sale de `adornos-tallas` y asienta donde la capucha llena su aro (`CABEZA` y `CORONA` en `piedad-imagen.js`); la ráfaga calada es de `piedad-orfebreria.js` y va detrás. `tripo-piedad.py` pintaba el grupo anterior y solo se conserva porque `tripo-patrona.py` parte de sus piezas.
- `piedad-orfebreria.js`: hachotes, estandarte y cruz de cierre, con sus vidrios. Se dibujan aparte y se ponen en la mano de cada figura.
- El interior de la iglesia está en `nave` (`socorro-obra.js`) y la Patrona en `caridad-patrona.js`; los comparte la maqueta del Socorro. Las láminas de la Patrona salen de `tripo-patrona.py`.
- Las flores: `lleva(i, t)` en `piedad-datos.js` da el sitio de cada persona. Esperan en la acera, entre el público, y van hasta el umbral por delante del trono, sin pasar por debajo.
- Pruebas: `node --test tests/diorama-piedad.test.mjs`.
