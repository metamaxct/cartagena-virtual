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
- Cabeza de Cristo: girada 18° sobre la de la talla y caída sobre el hombro (`BAJA`), con cuello corto y los mechones posados en los hombros. La mano izquierda de la Virgen es la del Nazareno (Tripo), en espejo: `encaja` la ajusta a la mejilla sin atravesarla y `mano_puesta` la une al antebrazo.
- La Virgen y el Cristo: un solo grupo generado con Tripo (H2.5) a partir de una lámina también generada, sin fotos de la talla. `python scripts/escultura/tripo-piedad.py .talla/tripo-piedad3 .talla/tripo-piedad` pinta cada material por zonas y cambia las dos cabezas por otras generadas enteras, con su pelo y su cuello (con `tripo_zonas.py`); con `rapido` al final solo hace el nivel fino, para probar. La toca verde, el cerco, la mirada baja y el pelo con raya siguen lo que se ve en fotos públicas de la imagen; `tripo-paquete.mjs` guarda los paquetes. La corona sale de `adornos-tallas` y va, con su aro, en los ejes de la cabeza (`CABEZA` en `piedad-imagen.js`); la ráfaga calada y el corazón con los siete puñales, de `piedad-orfebreria.js`.
- `piedad-orfebreria.js`: hachotes, estandarte y cruz de cierre, con sus vidrios. Se dibujan aparte y se ponen en la mano de cada figura.
- El interior de la iglesia está en `nave` (`socorro-obra.js`) y la Patrona en `caridad-patrona.js`; los comparte la maqueta del Socorro. Las láminas de la Patrona salen de `tripo-patrona.py`.
- Las flores: `lleva(i, t)` en `piedad-datos.js` da el sitio de cada persona. Esperan en la acera, entre el público, y van hasta el umbral por delante del trono, sin pasar por debajo.
- Pruebas: `node --test tests/diorama-piedad.test.mjs`.
