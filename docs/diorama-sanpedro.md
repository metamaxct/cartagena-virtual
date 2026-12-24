# Diorama de San Pedro pide permiso

[diorama.html#sanpedro](../diorama.html#sanpedro) es una maqueta animada del trono de San Pedro ante la residencia del Almirante, dentro del Arsenal, el Martes Santo de 2026 (31 de marzo), al anochecer. Se abre desde **Cartagena en miniatura → Hoy**. El manejo es el del [Teatro](diorama-teatro.md#manejo) y el acabado, el de [El Encuentro](diorama-encuentro.md).

- **La talla de San Pedro** se generó con Tripo (inteligencia artificial) a partir de textos, el cuerpo y la cabeza por separado; la aureola, las llaves y el gallo son esculturas propias. No copian la imagen ni su rostro.
- **Apartar al público de delante** despeja la vista del trono.
- **Sonido** (o **M**): «Mektub», pasos, voces, agua y gaviotas. Empieza apagado.

## Qué está documentado

| Elemento | Dato | Fuente |
| --- | --- | --- |
| Permiso | Lo pide el Ayudante Mayor al Almirante, ante su residencia; hasta el jueves; desde la segunda década de este siglo | [Martes Santo](https://www.sanpedroapostolcartagena.es/actos-del-martes-santo) |
| Formación | 160 portapasos, 23 guardiamarinas, granaderos, piquete y banda; unos 2.000 kilos | [Carta de 2024](https://www.sanpedroapostolcartagena.es/permiso-salida-san-pedro) |
| Vínculo | 1755, calafates en 1763, agrupación en 1932, «Pedro Marina Cartagena» | [Historia](https://www.sanpedroapostolcartagena.es/historia) |
| Arresto | Carta de 2023, por volver tarde de la procesión | [Arresto](https://www.sanpedroapostolcartagena.es/arresto-san-pedro) |
| Puerta y reloj | Torre de 1865; reloj de cuatro esferas inaugurado el 6 de febrero de 1866 | [Armada](https://armada.defensa.gob.es/archivo/rgm/2017/04/rgmnov042017cap02.pdf), [Cartagena Actualidad](https://www.cartagenaactualidad.com/la-ventana-de-eva/reloj-torre-arsenal-cartagena/20240602090000153767.html) |
| Trabajador | Carpintero de la maestranza, en nómina desde 1941 | [Ayuntamiento](https://www.cartagena.es/detalle_noticias.asp?id=67982) |
| Tercio | Martes Santo: túnica y capuz alto blancos, capa y fajín negros; hachotes de 1966. Los capirotes llevan cono y desfilan en formación; los nazarenos, de rojo y sin cono, son otra cosa | [Tercio](https://www.sanpedroapostolcartagena.es/tercio-de-san-pedro), [hachotes](https://www.sanpedroapostolcartagena.es/hachotes) |
| Imagen y trono | Sánchez Lozano, 1940; cúpula de 1971 que reproduce la del Vaticano | [Imagen](https://www.sanpedroapostolcartagena.es/imagen-de-san-pedro), [trono](https://www.sanpedroapostolcartagena.es/trono-de-san-pedro) |

## La marcha

«Mektub» es de Mariano San Miguel (1879–1935), de 1925: dominio público. La agrupación la da como [su marcha](https://www.sanpedroapostolcartagena.es/musica). Las notas de la introducción y del primer tema están en `sanpedro-sonido.js`, transcritas a mano. La armonización, el compás de cierre y el timbre son nuestros; no se usa ninguna grabación. La fuente no dice qué suena durante el permiso.

## Qué es interpretación o invención

La explanada está condensada. La puerta y la residencia siguen fotografías, con medidas estimadas. El buque es genérico. No consta la hora del permiso. Las medidas del trono están estimadas y lo llevan menos portapasos. El número de capirotes y su sitio son nuestros, igual que el escudo y los bordados. La página de la cofradía da el capuz negro; seguimos la del tercio, que es más precisa. Nadie es un retrato.

## Cómo está hecho

- `sanpedro-datos.js` fija medidas, formación, avance y vistas. `-tronos.js`, `-obra.js` y `-escena.js` construyen y animan; `-sonido.js` y `-ficha.js`, lo demás. `sanpedro.js` es la receta de `foto-maqueta.js`.
- Imágenes: `MODULO=./imagenes-sanpedro.mjs node scripts/escultura/hacer-imagenes.mjs`. Figuras: `node scripts/escultura/hacer.mjs sanpedro`.
- La figura de San Pedro sale de Tripo Studio (modelo H2.5, exportado en GLB; se guarda en `.talla/tripo-sanpedro/`, fuera de git). Se prepara en cinco pasos:
  1. `blender -b --factory-startup -P scripts/escultura/tripo-blender.py -- modelo.glb sale 1.82 150000,44000,11000,2400 "-0.036,1.80,0.13,0.085,0.09,0.12"` la reduce a cuatro niveles y alisa la frente. Usa rutas completas.
  2. `python scripts/escultura/tripo-sanpedro.py sale` limpia la textura (calva, manos, manto y cuello) y guarda las dos láminas WebP.
  3. La cabeza es otro modelo H2.5 (`.talla/tripo-cabeza/`). Se reduce igual: `… tripo-blender.py -- cabeza.glb sale-cabeza 0.341 110000,32000,8000,1600 "0,0.322,0.088,0.034,0.024,0.05"`.
  4. `python scripts/escultura/tripo-cabeza.py sale-cabeza sale sin-cabeza` la coloca, quita la antigua, cierra el hueco con una base de cuello y un cordón de oro, e iguala el tono de la piel. Deja la cabeza en `sale-cabeza/puesta`.
  5. `node scripts/escultura/tripo-paquete.mjs tripo-sanpedro s_pedro=sin-cabeza s_pedrocara=sale-cabeza/puesta` calcula la sombra y guarda los dos paquetes.
- `talla-textura.js` distingue por el color el oro, la piel y el terciopelo, y da a cada uno su brillo; los ojos llevan el del cristal.
- La voz española es la de Cora (ElevenLabs); el inglés y el francés siguen con voz sintética.
- Pruebas: `node --test tests/diorama-sanpedro.test.mjs`.
