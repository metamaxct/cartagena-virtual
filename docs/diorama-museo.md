# Diorama del Teatro Romano y su museo

[diorama.html#museo](../diorama.html#museo) es una maqueta animada del Teatro Romano tal como se visita hoy, con el Museo de Rafael Moneo cortado por su eje. Se abre desde **Cartagena en miniatura → Hoy**. El manejo es el del [Teatro](diorama-teatro.md#manejo). El Teatro en uso, en época romana, es otro diorama.

- **Vistas**: conjunto, el Teatro hoy, las gradas, las columnas, la orchestra, visitantes en la grada, el museo en sección, el Palacio de Riquelme, el vestíbulo, el paso bajo la calle, la sala de las esculturas, la de los altares, el corredor bajo la iglesia, la salida al Teatro, Santa María la Vieja, el edificio de Moneo y desde el parque.
- **Abrir el museo** retira la mitad delantera del palacio, la calle, las salas y la iglesia. Las vistas de interior lo hacen solas.
- **Sonido** (o **M**) activa voces, pasos, la guía, las escaleras mecánicas, los vencejos, la plaza y la brisa. Empieza apagado.

## Qué está documentado

| Elemento | Dato | Fuente |
| --- | --- | --- |
| El Teatro | Construido entre los años 5 y 1 a. C.; apareció en 1988 | [Puerto de Culturas](https://puertodeculturas.cartagena.es/ficha_teatro_romano.asp?idioma=1) |
| El museo | De Rafael Moneo, abierto en 2008: Palacio Pascual de Riquelme, paso bajo la calle, edificio de salas y corredor bajo la iglesia | [El edificio](https://teatroromano.cartagena.es/edificio.asp?idioma=1) |
| Cota del corredor | +17,01 en la numeración del proyecto | [El edificio](https://teatroromano.cartagena.es/edificio.asp?idioma=1) |
| Piezas | Augusto con toga del Molinete, capiteles, tres aras de la Tríada Capitolina, dinteles de Cayo y Lucio César | [El edificio](https://teatroromano.cartagena.es/edificio.asp?idioma=1) |
| Restauración | Mampostería y mortero de cal, reversible; piedra tabaire y travertino de Mula | [Proyecto integral](https://teatroromano.cartagena.es/proyecto_integral.asp?idioma=1) |
| Fachada de las salas | Caliza labrada a cincel, con pocos huecos | [Architectural Record](https://www.architecturalrecord.com/articles/8151-museum-of-the-roman-theater-of-cartagena) |

## Qué es interpretación

- Las alturas se han medido en la sección que publica el museo, con un margen de un metro.
- El recorrido real hace quiebros. Aquí se ha enderezado para cortarlo por un solo plano.
- El trazado de las escaleras mecánicas, los tabiques, los huecos y la abertura en la grada son aproximados.
- El sitio de cada fuste y el reparto de piedra antigua y restaurada siguen el aspecto de las fotografías, no un plano piedra a piedra.
- El texto de los dinteles está abreviado; no reproduce la inscripción completa.
- Las esculturas están hechas para la maqueta; no son copias medidas.

## Qué es imaginado

Los visitantes, la biblioteca y las oficinas, los paneles y las vitrinas, las casas de alrededor, los árboles, la caseta de salida y el fondo.

## Cómo está hecho

- `scripts/escultura/visita.mjs` talla fotógrafos, visitantes con plano o sombrero, quien señala y la guía. Se regenera con `node scripts/escultura/hacer.mjs visita`. El resto de la gente y las piezas de mármol vienen de `verano` y `teatro`.
- `museo-datos.js` guarda cotas, recorridos con altura (las escaleras mecánicas suben de verdad), puestos de la gente, alturas de lo construido y vistas. Una prueba comprueba que nadie atraviesa a nadie. Reutiliza las medidas de `teatro-datos.js`.
- `museo-obra.js`, `-escena.js`, `-sonido.js` y `-ficha.js` contienen el resto. La gente de las salas solo se dibuja con el museo abierto.
- Pruebas: `node --test tests/diorama-museo.test.mjs`.
