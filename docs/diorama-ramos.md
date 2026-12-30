# Diorama de La procesión de los niños

[diorama.html#ramos](../diorama.html#ramos) es una maqueta animada de la procesión de la Entrada de Jesús en Jerusalén al salir de Santa María de Gracia, el Domingo de Ramos de 2026 (29 de marzo), hacia las 17:30. Se abre desde **Cartagena en miniatura → Hoy**. El manejo es el del [Teatro](diorama-teatro.md#manejo) y la iglesia, la de [La carrera de la Virgen](diorama-resucitado.md).

El ciclo dura 115,2 segundos, 48 compases de la marcha: el trono sale, se para ante la puerta y tuerce por la calle del Aire detrás de los niños. Un fundido a negro cierra la vuelta.

## Qué está documentado

| Elemento | Dato | Fuente |
| --- | --- | --- |
| Procesión | De día, sin capirotes; niños con traje hebreo, palma u olivo; personajes bíblicos desde el siglo XIX | [Ayuntamiento](https://www.cartagena.es/detalle_noticias.asp?id=87595) |
| Horario y trono | Anunciada a las 17:00; trono de Rafael Terón | [Cartagena Actualidad](https://www.cartagenaactualidad.com/semana-santa/procesion-entrada-jesus-jerusalen-cartagena-2026-horario-recorrido-tercios-infantiles/20260329102150211853.html) |
| Niños de San Juan | Blanco, fajín de tisú de oro, sandalias doradas y palma; sudario con el águila y la cruz de Malta | [Cofradía California](https://cofradiacalifornia.es/agrupacion-de-san-juan-evangelista/) |
| Nazarenos | Terciopelo rojo, cíngulo y guantes blancos, vara dorada con cruz | [Cofradía California](https://cofradiacalifornia.es/vestuario-nazarenos/) |

Las fuentes no coinciden en el autor de la imagen de Jesús, así que la maqueta no da ninguno. Lo interpretado y lo inventado está en `src/diorama/ramos-ficha.js`.

## Cómo está hecho

- `ramos-datos.js` fija el recorrido (`camino`), la formación y las vistas. El trono y la fila de niños son dos grupos que andan los mismos metros a la vez.
- `ramos-trono.js` es el trono; `ramos-telas.js`, el sudario; `ramos-imagen.js`, el grupo; `ramos-escena.js`, los niños, las palmas, el olivo y el público; `ramos-sonido.js`, una marcha propia.
- La iglesia y la calle salen de `resucitado-iglesia.js` y `resucitado-obra.js`.
- Figuras: `node scripts/escultura/hacer.mjs ramos`.
- Jesús en la burra, el hebreo con el niño y la hebrea: generados con Tripo (H2.5) a partir de láminas también generadas, sin fotos de las tallas; la cabeza de Jesús, aparte. `tripo-ramos.py` la coloca y limpia la textura (con `tripo_zonas.py`); `tripo-paquete.mjs` guarda los paquetes. El pollino, la palma y las potencias son propios.
- Pruebas: `node --test tests/diorama-ramos.test.mjs`.
