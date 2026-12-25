# Diorama: Santa Lucía

[diorama.html#lucia](../diorama.html#lucia) es una maqueta animada, una mañana hacia 1900. La fábrica de vidrio de los Valarino y el barrio de pescadores. Se abre desde **Cartagena en miniatura → Modernista**. El manejo es el del [Teatro](diorama-teatro.md#manejo).

- **Vistas**: El barrio y la fábrica · El muelle de la fábrica · Las dos naves · El horno · Soplar el vidrio · El banco del maestro · El taller de talla · Vasos entre paja · La fuente · Pescado en el muelle · Las redes al sol · La iglesia de Santiago · Una calle de casas bajas.
- **Quitar los tejados** enseña los hornos, el soplado, la talla y el embalaje.
- **Sonido** (o **M**) activa los sonidos de la escena: horno, muelas, vidrio, pregon, plaza, mar, gaviotas, campana. Empieza apagado.
- La escena dura 100 segundos y se repite.
- El recorrido guiado está en `src/diorama/recorridos/lucia.js` y su guion, en [guiones/lucia-elevenlabs.md](guiones/lucia-elevenlabs.md).

## Qué está documentado

- La fábrica. La fundó en 1834 la familia Valarino y cerró en 1955. En 1893 tenía dos naves, hornos, talleres y almacenes en 7.336 metros cuadrados, con muelle y enlace de ferrocarril propios.
- La gente. Hacia 1890 pasaban de 360 los obreros dedicados a fabricar, sin contar el transporte.
- Los hornos. A comienzos de la década de 1880 se cambiaron los antiguos por hornos de gas.
- El trabajo. Se hacía por «plazas»: equipos de cinco a siete personas con sopladores, ayudantes, aprendices y un jefe.
- Los productos. Hacia 1900 la casa se dedicaba al cristal blanco, liso, grabado y tallado: copas, vasos, botellas, globos de luz.
- Los extranjeros. En 1837, de 17 operarios cualificados, 14 venían de Francia.
- El humo. Alrededor había fundiciones de plomo, y el polvo negro del carbón ya se denunciaba en la década de 1880.
- El barrio. Fue municipio propio en 1842 y 1843. Las mujeres sacaban agua en la plaza de la Fuente.
- La iglesia de Santiago mide unos 41,5 por 16,2 metros.

## Qué es interpretación

- La forma de los hornos y de las naves sigue fábricas parecidas de la época, porque no se ha encontrado un plano.
- La venta del pescado a pie de muelle: no se ha podido fechar una lonja anterior.
- Las casas de una planta siguen las descripciones del barrio.

## Qué es invención

- El sitio de cada cosa. La fábrica, la plaza, la iglesia y la playa se han juntado para que quepan.
- La fachada y la torre de la iglesia, la fuente y las chimeneas: su aspecto es aproximado.
- El barco, los vagones, la grúa y los sonidos.
- Las personas. Ninguna es un retrato.

## Fuentes

- [J. M. Martínez Carrión, «Cartagena en la industria del vidrio español, 1834-1908», Revista de Historia Industrial](https://revistes.ub.edu/index.php/HistoriaIndustrial/article/view/18547)
- [Museo del Vidrio de Santa Lucía](https://www.museodelvidriosantalucia.com/)
- [La fábrica de vidrio de Santa Lucía, Región de Murcia Digital](https://www.regmurcia.com/servlet/s.Sl?r=ReP-10098-DETALLE_REPORTAJESPADRE&sit=a%2C312%2Cc%2C373%2Cm%2C1871)

## Cómo está hecho

- `lucia-datos.js` tiene medidas, terreno y vistas; `-obra.js`, la arquitectura; `-escena.js`, la gente y el movimiento; `-sonido.js` y `-ficha.js`, lo demás. Las figuras van en `assets/dioramas/lucia.bin.gz` y salen de `node scripts/escultura/hacer.mjs lucia`.
- Pruebas: `node --test tests/diorama-siete.test.mjs`.
