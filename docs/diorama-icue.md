# Diorama: La plaza del Icue

[diorama.html#icue](../diorama.html#icue) es una maqueta animada, hoy, y tres momentos anteriores. La plaza como está hoy y tres momentos anteriores: la muralla del siglo XVI, hacia 1905 y mayo de 1969. Se abre desde **Cartagena en miniatura → Hoy**. El manejo es el del [Teatro](diorama-teatro.md#manejo).

- **Vistas**: La plaza hoy · El Palacio Pedreño · Mercurio y las urnas · El palacio por dentro · El Icue · Sagasta y Puerta de Murcia · La esquina de Santa Florentina · La esquina del Carmen · El lado de Jabonerías · La muralla y la puerta · Hacia 1905 · 1969: llega el Icue.
- **Abrir el palacio** quita la fachada del Palacio Pedreño y enseña la escalera oval y el salón de baile.
- **Sonido** (o **M**) activa los sonidos de la escena: fuente, terraza, calle, pajaros, gaviotas, aire. Empieza apagado.
- La escena dura 150 segundos y se repite.
- El recorrido guiado está en `src/diorama/recorridos/icue.js` y su guion, en [guiones/icue-elevenlabs.md](guiones/icue-elevenlabs.md).

## Qué está documentado

- La puerta de la muralla. La muralla de Felipe II tuvo por aquí una puerta, la de Murcia. Daba al arrabal de San Roque y al camino real.
- El foso natural. Por la actual calle Sagasta corría el Val de San Antolín, un cauce de lluvia que protegía la muralla.
- La calle del Carmen. Era el arrabal de San Roque y tomó el nombre del convento de carmelitas descalzos.
- El Palacio Pedreño. Es de Carlos Mancha, con planos de 1872, y se construyó hasta 1875 para Andrés Pedreño, dueño de la fundición de Santa Lucía.
- Los usos del palacio. Fue sede del Banco de España de 1900 a 1957. En 1986 se derribó parte del interior; se conservaron la escalera oval de mármol blanco y el salón de baile. Desde 1991 es un centro cultural.
- El Icue. Es un bronce de Manuel Ardil, inaugurado el 22 de mayo de 1969. Los bloques imitan los del rompeolas.
- La palabra. Se llamaba icues a los niños pobres y descalzos del puerto, que recogían pescado menudo.
- La plaza peatonal. Los coches desaparecieron del todo en 2009.

## Qué es interpretación

- Las plantas de los edificios salen de OpenStreetMap. Las alturas y las fachadas se han dibujado a partir de fotografías.
- Las casas que rodean la plaza se han modelado por su aspecto. No se ha encontrado una fuente fiable sobre sus autores y fechas.
- La división de las manzanas en casas es orientativa.
- El sitio de la escalera y del salón dentro del palacio es aproximado.

## Qué es invención

- La forma de la puerta, el puente y el trazado exacto de la muralla.
- Las casas del arrabal y las de hacia 1905, que son volúmenes sin detalle.
- Los carros de 1905 y el modelo de los coches de 1969.
- Las salas de exposición, los muebles y el público de la inauguración.
- La gente y los sonidos. Nadie es un retrato.

## Fuentes

- [Palacio Pedreño, Wikipedia](https://es.wikipedia.org/wiki/Palacio_Pedre%C3%B1o)
- [El Icue, Wikipedia](https://es.wikipedia.org/wiki/El_Icue)
- [El Icue, Región de Murcia Digital](https://www.regmurcia.com/servlet/s.Sl?sit=c%2C522%2Cm%2C168&r=CeAP-8285-R_588_DETALLE_REPORTAJES)
- [Plaza del Icue, Murcia Today](https://murciatoday.com/plaza-del-icue-cartagena_17585-a.html)
- [El Icue, Cartagena Diario](https://cartagenadiario.es/desde-la-leyendade-cartagena-esta-semana-el-icue/)
- [El barrio, Cartagena de Levante](https://cartagenadelevante.com/2013/12/02/el-barrio/)
- [Plantas de los edificios: OpenStreetMap (ODbL)](https://www.openstreetmap.org/copyright)

## Cómo está hecho

- `icue-datos.js` tiene medidas, terreno y vistas; `-obra.js`, la arquitectura; `-escena.js`, la gente y el movimiento; `-sonido.js` y `-ficha.js`, lo demás. Las figuras van en `assets/dioramas/plazas.bin.gz` y salen de `node scripts/escultura/hacer.mjs plazas`. Las plantas de los edificios están en `icue-planta.js` y las piezas comunes de las dos plazas, en `plaza-kit.js`.
- Pruebas: `node --test tests/diorama-siete.test.mjs`.
