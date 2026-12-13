# Carthago Nova en Cartagena Virtual

Las ocho escenas del viaje en el tiempo son interpretaciones tridimensionales de lugares concretos. Cada una representa un momento de uso del espacio. El montaje reúne épocas distintas. Las escenas conservan la estética poligonal del mapa y no pretenden servir de levantamiento arqueológico.

| Parada | Referencia y criterio de reconstrucción |
| --- | --- |
| [Teatro Romano](https://teatroromano.cartagena.es/monumento_partes.asp?idioma=1) | Dos órdenes superpuestos y tres exedras, fustes rojizos y capiteles claros. La ornamentación menuda, el actor y el público son interpretativos. |
| [Augusteum](https://puertodeculturas.cartagena.es/ficha_augusteum.asp) | Sede vinculada al culto imperial. La combinación de mármoles orienta el pavimento. La figura de Augusto y el artesonado son hipótesis visuales. |
| [Casa de la Fortuna](https://puertodeculturas.cartagena.es/ficha_casa_fortuna.asp) | Comedor con lechos, guirnaldas, retratos, vajilla y un panel de teselas inspirado en el cisne de la casa. La distribución y las escenas de mesa se han adaptado al recorrido de cámara. |
| [Termas del Molinete](https://puertodeculturas.cartagena.es/ficha_barrio_foro.asp) | La escena se centra en el patio porticado. El mobiliario y el brocal son ambientales. |
| [Decumano de los Tres Reyes](https://archivo.cartagena.es/gestion/documentos/19775.pdf#page=11) | Calzada, pórtico y relación con las instalaciones termales. La vista del fuego ilustra una función posible. |
| [Decumano Máximo de la Merced](https://www.cartagena.es/detalle_noticias.asp?id=67735) | El tramo documentado inspira el ancho de la calzada. Los toldos, puestos y mercancías recrean el ambiente comercial. |
| [Torre Ciega](https://repositorio.upct.es/server/api/core/bitstreams/b5004905-757e-4e45-be7e-29c740b33104/content#page=23) | Paramento en retícula y propuesta de lectura antigua de la inscripción perdida. La coronación es conjetural. |
| [Anfiteatro](https://puertodeculturas.cartagena.es/ficha_anfiteatro_romano.asp) | Arena elíptica, accesos, corredores y cubierta de madera sobre la fosa. El aspecto final del graderío y del pórtico es una restitución artística. |

## Música y reproducción

Las ocho piezas son composiciones originales sintetizadas para la aplicación. La cuerda pulsada, la melodía de lengüeta y la percusión de marco evocan [familias instrumentales de la Antigüedad](https://helvia.uco.es/xmlui/bitstream/handle/10396/34704/fuensanta.pdf?isAllowed=y&sequence=3#page=55). Los timbres, afinaciones, ritmos y melodías son decisiones creativas actuales.

Cada parada cuenta con 96 segundos de narración a velocidad 1,25× y música a su tempo original. Las dos voces españolas comparten el relato y tienen distintas interpretaciones. También hay versiones en francés e inglés. El silencio, la pausa, la barra de tiempo, la repetición y la salida se aplican a la voz y a la música.

La [vista ilustrada](laminas-romanas.md) alterna la vista general con [dos detalles y tres fotografías](detalles-romanos.md) sincronizados con el relato. Cada ilustración lleva su propia fotografía. Los ejemplos de otros yacimientos se identifican como comparaciones. Se puede pasar a la escena 3D con el botón «Explorar en 3D» o las teclas de movimiento sin interrumpir el relato. El panel del cisne en el suelo de la casa es una licencia visual. Los cisnes documentados son pinturas de la sala de recepción. En el patio del Molinete la vista tridimensional representa el aparejo de ladrillos en espiga. La lámina de la palestra es una interpretación libre de la vida cotidiana.

Las fuentes sobre la casa y el baño se complementan con la [descripción de los hornos y la inscripción de Numisio Leto](https://puertodeculturas.cartagena.es/ficha_barrio_foro.asp) y el [estudio de la necrópolis de Torre Ciega](https://dialnet.unirioja.es/descarga/articulo/4261370.pdf).

Los guiones se guardan en `scripts/roman-stories`. Para generar voz y subtítulos se usa `python scripts/build-roman-audio.py` con Piper, sus modelos locales y FFmpeg. La música se regenera con `python scripts/roman-music.py` con NumPy, SciPy y FFmpeg.
