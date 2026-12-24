# Diorama de San Pedro pide permiso

[diorama.html#sanpedro](../diorama.html#sanpedro) es una maqueta animada del trono de San Pedro ante la residencia del Almirante, dentro del Arsenal, el Martes Santo de 2026 (31 de marzo), al anochecer. Se abre desde **Cartagena en miniatura → Hoy**. El manejo es el del [Teatro](diorama-teatro.md#manejo) y el acabado, el de [El Encuentro](diorama-encuentro.md).

- **Las tallas son esculturas propias.** No copian la imagen ni su rostro.
- **Apartar al público de delante** despeja la vista del trono.
- **Sonido** (o **M**): «Mektub», pasos, voces, agua y gaviotas. Empieza apagado.

## Qué está documentado

| Elemento | Dato | Fuente |
| --- | --- | --- |
| Permiso | Lo pide el Ayudante Mayor al Almirante, ante el balcón principal de su residencia; hasta el jueves; desde la segunda década de este siglo | [Martes Santo](https://www.sanpedroapostolcartagena.es/actos-del-martes-santo) |
| Formación | 160 portapasos, 23 guardiamarinas, granaderos, piquete y banda; unos 2.000 kilos | [Carta de 2024](https://www.sanpedroapostolcartagena.es/permiso-salida-san-pedro) |
| Vínculo | 1755, calafates en 1763, agrupación en 1932, «Pedro Marina Cartagena» | [Historia](https://www.sanpedroapostolcartagena.es/historia) |
| Arresto | Carta de 2023, por volver tarde de la procesión | [Arresto](https://www.sanpedroapostolcartagena.es/arresto-san-pedro) |
| Imagen y trono | Sánchez Lozano, 1940; cúpula de 1971 que reproduce la del Vaticano | [Imagen](https://www.sanpedroapostolcartagena.es/imagen-de-san-pedro), [trono](https://www.sanpedroapostolcartagena.es/trono-de-san-pedro) |

## La marcha

«Mektub» es de Mariano San Miguel (1879–1935), de 1925: dominio público. La agrupación la da como [su marcha](https://www.sanpedroapostolcartagena.es/musica). Las notas de la introducción y del primer tema están en `sanpedro-sonido.js`, transcritas a mano. La armonización, el compás de cierre y el timbre son nuestros; no se usa ninguna grabación. La fuente no dice qué suena durante el permiso.

## Qué es interpretación o invención

La explanada está condensada y la fachada de la residencia es una interpretación. El buque es genérico. No consta la hora del permiso. Las medidas del trono están estimadas y lo llevan menos portapasos. Nadie es un retrato.

## Cómo está hecho

- `sanpedro-datos.js` fija medidas, formación, avance y vistas. `-tronos.js`, `-obra.js` y `-escena.js` construyen y animan; `-sonido.js` y `-ficha.js`, lo demás. `sanpedro.js` es la receta de `foto-maqueta.js`.
- Imágenes: `MODULO=./imagenes-sanpedro.mjs node scripts/escultura/hacer-imagenes.mjs`. Figuras: `node scripts/escultura/hacer.mjs sanpedro`.
- La voz española es sintética por ahora. Al grabarla con Cora, quita `sanpedro` de `SIN_CORA` en `scripts/videos-maquetas.py` y de la nota de `scripts/videos-textos.py`, y actualiza el README y [recorridos](recorridos-maquetas.md).
- Pruebas: `node --test tests/diorama-sanpedro.test.mjs`.
