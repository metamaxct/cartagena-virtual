# Diorama del anfiteatro romano

[diorama.html#anfiteatro](../diorama.html#anfiteatro) es una maqueta animada del anfiteatro de Carthago Nova un día de juegos, hacia 125 d. C. Se abre desde **Cartagena en miniatura → Romana**. El manejo es el del [Teatro](diorama-teatro.md#manejo).

- **Abrir el edificio** quita el cuarto sur, con su público: se ven el pasillo de entrada, las salas, las dos cloacas, el foso y los cimientos.
- **Vistas**: el anfiteatro, la arena, la cacería, el pasillo, las celdas, el podio, los asientos de honor, el graderío, un vomitorio, la inscripción, el foso, las salas, las cloacas, la fachada, el cerro y los cimientos.
- **Sonido** (o **M**) activa el público, las palmas, el galope, los gruñidos, el cuerno, las voces, el agua de la cloaca y las gaviotas. Empieza apagado.

## Qué está documentado

| Elemento | Dato | Fuente |
| --- | --- | --- |
| Medidas | 100 × 77 m; arena de 60 × 37,5 m | [Verdolay 13](https://puertodeculturas.cartagena.es/gestion/documentos/centros/96330.pdf) |
| Aforo | 10.000 a 11.000 personas | [Puerto de Culturas](https://puertodeculturas.cartagena.es/ficha_anfiteatro_romano.asp) |
| Podio | Sillares de arenisca, 2,37 a 2,87 m, enlucido, banda roja; 1,60 m para sillas y cuatro filas | Verdolay 13 |
| Entrada suroeste | 4,60 m de ancho, unos 20 m, dos puertas y cuatro celdas | Verdolay 13 |
| Eje menor | Tres salas abovedadas y dos cloacas superpuestas | [Informe de 2017](https://puertodeculturas.cartagena.es/gestion/documentos/centros/96329.pdf) |
| Inscripción | CIL II 3423, 3,80 × 0,58 m | [Congreso de Tarragona](https://puertodeculturas.cartagena.es/gestion/documentos/centros/96334.pdf) |
| Foso | Hallado el 30 de diciembre de 2023 | [El Español](https://elespanol.com/historia/20240102/hallan-foso-usaron-gladiadores-fieras-luchar-anfiteatro-cartagena/821917879_0.html) |

## Qué es interpretación o invención

Las gradas altas, el remate de la fachada, el mármol fingido del podio y el sitio de la inscripción son propuestas. El foso no tiene medidas publicadas: su tamaño, el torno y la plataforma son inventados. La cacería, el oso y el ciervo también. Nadie resulta herido. No hay toldo porque no hay restos que lo prueben. Los cráneos anunciados en 2026 se mencionan en la ficha, pero no se representan.

## Cómo está hecho

- La gente y los animales salen de `anfiteatro.bin.gz` (`node scripts/escultura/hacer.mjs anfiteatro`). El público usa las figuras del Teatro con un cuarto nivel de unos cincuenta triángulos.
- `anfiteatro-datos.js` tiene medidas, escalones, vistas y los recorridos del jabalí y el cazador, en un bucle de 90 segundos. `-obra.js`, construcción; `-escena.js`, gente y movimiento; `-sonido.js` y `-ficha.js`, lo demás.
- Pruebas: `node --test tests/diorama-anfiteatro.test.mjs`.
