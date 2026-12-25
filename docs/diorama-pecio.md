# Diorama: El barco fenicio

[diorama.html#pecio](../diorama.html#pecio) es una maqueta animada, otoño de 2024 y 2026. El barco Mazarrón II: el viaje, el naufragio, la excavación y el laboratorio de Cartagena. Se abre desde **Cartagena en miniatura → Hoy**. El manejo es el del [Teatro](diorama-teatro.md#manejo).

- **Vistas**: El barco, el mar y el laboratorio · Hace 2.600 años · Una bodega de plomo · El naufragio · Bajo la arena · El pecio en su caja · Un barco cosido · Sube una pieza · Trabajar bajo el agua · El laboratorio · Las piscinas · Secar el hielo · Lo que llevaba a bordo · El ancla de madera y plomo.
- **Abrir el laboratorio** quita el techo de la nave donde se trata la madera.
- **Sonido** (o **M**) activa los sonidos de la escena: agua, burbujas, gaviotas, bomba, voces, brisa. Empieza apagado.
- La escena dura 110 segundos y se repite.
- El recorrido guiado está en `src/diorama/recorridos/pecio.js` y su guion, en [guiones/pecio-elevenlabs.md](guiones/pecio-elevenlabs.md).

## Qué está documentado

- El sitio. Se hundió a unos cincuenta metros de la playa de la Isla, en Mazarrón, con unos dos metros y medio de agua. No es un hallazgo de Cartagena.
- El tamaño. Mide 8,10 metros de eslora y 2,25 de manga, y no tiene cubierta.
- El casco. Las tablas van encajadas y además cosidas con fibra vegetal.
- La carga. Llevaba unos 2.800 kilos de litargirio, un óxido de plomo, sobre una cama de ramas.
- Lo que usaba la tripulación. Un ánfora para el agua, un molino de mano, una espuerta con asa de madera y restos de huesos de animales.
- El ancla. Es de madera, con plomo vertido en el cepo.
- La protección. En el año 2000 se cubrió con una caja metálica.
- La extracción. Entre septiembre y noviembre de 2024 se sacó en 22 piezas, además de las cuadernas y el ancla, con cunas hechas a medida.
- El tratamiento. Primero se quita la sal en piscinas, luego se da cuerpo a la madera con una cera soluble y al final se seca por liofilización. Se calculan al menos cuatro años.

## Qué es interpretación

- La fecha. Se sitúa entre finales del siglo VII y principios del VI a. C.
- La vela y las palas de gobierno. Siguen barcos parecidos de la época.
- El aspecto del pecio. Sigue las descripciones publicadas, no un plano de detalle.
- La madera de las cuadernas. Las fuentes no coinciden, así que no se afirma cuál es.

## Qué es invención

- La tripulación, el viaje y la manera de hundirse. No se conoce la causa del naufragio.
- La arena que lo tapa en unos segundos: resume muchos siglos.
- La sala del laboratorio, sus mesas y el reparto de las piezas.
- La distancia: el mar de Mazarrón y el laboratorio de Cartagena se han puesto en dos peanas vecinas.
- Los sonidos y las personas. Ninguna es un retrato.

## Fuentes

- [Barcos fenicios de Mazarrón, Wikipedia](https://es.wikipedia.org/wiki/Barcos_fenicios_de_Mazarr%C3%B3n)
- [El barco fenicio de Mazarrón, La Brújula Verde](https://www.labrujulaverde.com/2017/06/el-barco-fenicio-de-mazarron-la-nave-antigua-mas-compleeta-encontrada-en-el-mediterraneo)
- [Extracción del pecio Mazarrón II, El Español](https://www.elespanol.com/historia/20241111/exitosa-extraccion-pecio-fenicio-mazarron-ii-desvela-hallazgo-unico-mundo/900410169_0.html)
- [El tratamiento del pecio en ARQVAtec, La Moncloa](https://www.lamoncloa.gob.es/serviciosdeprensa/notasprensa/cultura/paginas/2025/160125-urtasun-pecio-fenicio-mazarron.aspx)

## Cómo está hecho

- `pecio-datos.js` tiene medidas, terreno y vistas; `-obra.js`, la arquitectura; `-escena.js`, la gente y el movimiento; `-sonido.js` y `-ficha.js`, lo demás. Las figuras van en `assets/dioramas/pecio.bin.gz` y salen de `node scripts/escultura/hacer.mjs pecio`.
- Pruebas: `node --test tests/diorama-siete.test.mjs`.
