# Diorama: La plaza de San Francisco

[diorama.html#sanfrancisco](../diorama.html#sanfrancisco) es una maqueta animada, hoy, y cuatro momentos anteriores. La plaza como está hoy y cuatro momentos anteriores: el foro romano, el convento en 1846, el jardín de 1900 y el estreno de Máiquez en 1927. Se abre desde **Cartagena en miniatura → Hoy**. El manejo es el del [Teatro](diorama-teatro.md#manejo).

- **Vistas**: La plaza hoy · La Casa Maestre · Copete y mirador · La Casa Gorguera · Los Almacenes Latorre · Isidoro Máiquez · El Augusto · Bajo los ficus · El frente norte · Quiosco y terrazas · El foro romano · El convento de San Francisco · El jardín de 1900 · 1927: Máiquez en el centro.
- **Quitar las copas** deja ver las fachadas detrás de los ficus.
- **Sonido** (o **M**) activa los sonidos de la escena: terraza, terraza2, pajaros, pajaros2, gaviotas, hojas. Empieza apagado.
- La escena dura 180 segundos y se repite.
- El recorrido guiado está en `src/diorama/recorridos/sanfrancisco.js` y su guion, en [guiones/sanfrancisco-elevenlabs.md](guiones/sanfrancisco-elevenlabs.md).

## Qué está documentado

- El foro romano. Bajo la plaza está el centro cívico de la colonia, con un templo al norte, pórticos, tabernas, curia y Augusteum. Las excavaciones lo han encontrado a unos tres metros de hondo.
- El convento de San Francisco. Se levantó en 1552 y se cerró con la supresión de conventos de 1835. El solar se allanó en 1846.
- Las primeras farolas. En 1847 se pusieron ocho luces de aceite sobre columnas de mármol del convento de San Isidoro.
- El jardín. Carlos Mancha dibujó en 1884 el paseo de contorno y los dos paseos cruzados. La verja es de Tomás Rico, de 1890, y se quitó en 1928.
- Isidoro Máiquez. La estatua del actor cartagenero es de José Ortells y se inauguró en mayo de 1927 en el centro de la plaza. Con la última reforma pasó al lado oeste.
- Los ficus. Los cuatro grandes son posteriores a 1927; una guía los fecha en 1930.
- La Casa Maestre. Se construyó en 1906 para José Maestre, con proyecto de Marceliano Coquillat y dirección de Víctor Beltrí. Hoy conserva la fachada; el interior se vació.
- El Augusto. Es una copia en mármol de Macael, obra de Jorge Aznar, descubierta en marzo de 2014. El original apareció en la curia.
- La plaza actual. La reforma de 2012 a 2014 quitó los coches, marcó en el suelo las líneas del foro y añadió el quiosco de cristal.

## Qué es interpretación

- Las plantas de los edificios de hoy salen de OpenStreetMap. Las alturas y las fachadas se han dibujado a partir de fotografías.
- La Casa Gorguera y los Almacenes Latorre se han modelado por su aspecto. No se ha encontrado una fuente fiable sobre su fecha y su autor.
- La posición general del foro sigue las líneas marcadas en el suelo; los alzados son una reconstrucción.
- El recorte del tablero deja fuera la parte trasera de varias manzanas.

## Qué es invención

- La planta y el alzado del convento, con su iglesia, su claustro y su huerta.
- Las casas de alrededor en 1846, 1900 y 1927. Son volúmenes sin detalle.
- El sitio exacto de los árboles y parterres del jardín antiguo.
- Las casas romanas del lado oeste y los puestos del mercado.
- Los letreros, la gente y los sonidos. Nadie es un retrato.

## Fuentes

- [Memoria de la remodelación de la plaza de San Francisco, 2012](https://es.slideshare.net/cartagena7dias/memoria-proyecto-de-remodelacin-de-la-plaza-de-san-francisco)
- [Plaza de San Francisco, Murcia Turística](https://www.turismoregiondemurcia.es/es/lugar_de_interes/plaza-de-san-francisco-7964/)
- [Monumento a Isidoro Máiquez, Murcia Turística](https://www.turismoregiondemurcia.es/es/monumento/monumento-a-isidoro-maiquez-7974/)
- [Plaza San Francisco, Murcia Today](https://murciatoday.com/plaza-san-francisco-cartagena_21400-a.html)
- [Jorge Aznar esculpe en mármol la figura de Augusto, Focus Piedra](https://www.focuspiedra.com/jorge-aznar-esculpe-en-marmol-la-figura-de-augusto-por-encargo-del-ayuntamiento-de-cartegena/)
- [Casa Maestre, Wikipedia](https://es.wikipedia.org/wiki/Casa_Maestre)
- [Plantas de los edificios: OpenStreetMap (ODbL)](https://www.openstreetmap.org/copyright)

## Cómo está hecho

- `sanfrancisco-datos.js` tiene medidas, terreno y vistas; `-obra.js`, la arquitectura; `-escena.js`, la gente y el movimiento; `-sonido.js` y `-ficha.js`, lo demás. Las figuras van en `assets/dioramas/plazas.bin.gz` y salen de `node scripts/escultura/hacer.mjs plazas`. Las plantas de los edificios están en `sanfrancisco-planta.js` y las piezas comunes de las dos plazas, en `plaza-kit.js`.
- Pruebas: `node --test tests/diorama-siete.test.mjs`.
