# Diorama del refugio de la calle Gisbert

[diorama.html#refugio](../diorama.html#refugio) es una maqueta animada de una alarma aérea de día, hacia 1938. Se abre desde **Cartagena en miniatura → Guerra Civil**. El manejo es el del [Teatro](diorama-teatro.md#manejo).

- **Quitar la cima del cerro** deja las galerías a la vista. Pulsado otra vez, el cerro vuelve.
- **La alarma** dura 90 segundos: calle tranquila, sirena, entrada, espera, fin de la alarma y salida.
- **Bajo tierra** hay bancos, botiquín, agua y mantas, un tajo donde se sigue picando y una galería a medias.
- **Sonido** (o **M**) activa la sirena, los golpes lejanos, los picos y las voces. Empieza apagado.

## Qué está documentado

| Elemento | Dato | Fuente |
| --- | --- | --- |
| Refugio | Excavado desde 1937 en la ladera de la Concepción; unas 5.500 personas; veinte bocas; sin terminar | [Puerto de Culturas](https://puertodeculturas.cartagena.es/ficha_refugios.asp?idioma=1), [folleto](https://puertodeculturas.cartagena.es/gestion/documentos/centros/33890.pdf) |
| Sirena, instrucciones y enseres | Sirena en el castillo; normas para la calle; luz, agua, mantas, botiquines, palas y picos | [Cuaderno didáctico](https://educacion.cartagena.es/gestion/documentos/28935.pdf) |
| Plan general, bancos y accidente de enero de 1938 | Proyectos por sectores, dos accesos, ventilación; ocho muertos en una avalancha | [Egea Bruno, 2011](https://dialnet.unirioja.es/descarga/articulo/3725829.pdf) (PDF) |
| Clausura y museo | Más de sesenta años cerrado; reapertura en 2004 (el folleto dice 2006) | [Los refugios antiaéreos, 2017](https://um.es/arqueologia/wp-content/uploads/2016/01/Cap.-2017.-Los-refugios-antiaéreos-de-la-Guerra-Civil-Española.pdf) (PDF) |

Los bancos y la ventilación constan para otros refugios de la ciudad, no para este.

## Qué es interpretación o invención

El trazado no es el plano del refugio: junta cuatro bocas y dos galerías para explicar cómo funcionaba. También son propuestas la altura del cerro, el muro, los arcos de ladrillo, los sacos, los maderos, los faroles y la forma de la sirena. La alarma no representa ningún ataque concreto y nadie es un retrato.

## Cómo está hecho

- `refugio-datos.js` fija las galerías (`tramos`, `planta`, `hueco`), los asientos, los caminos y el reloj. `-obra.js` construye; `-escena.js`, gente y luces; `-sonido.js` y `-ficha.js`, lo demás.
- La roca sale de `roca-red.js`, una malla calculada a partir de `hueco`; la comparte con las minas romanas.
- La gente sale de `guerra.bin.gz` y `refugio.bin.gz` (`node scripts/escultura/hacer.mjs refugio`).
- La salida es la entrada al revés: `lugar` refleja el tiempo alrededor de `MITAD`.
- Pruebas: `node --test tests/diorama-refugio.test.mjs`. Comprueban que nadie se pisa ni atraviesa la roca.
