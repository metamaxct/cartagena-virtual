# Diorama del Arsenal en 1775

[diorama.html#arsenal](../diorama.html#arsenal) es una maqueta animada del muelle norte del Arsenal de Cartagena una mañana de octubre de 1775. Se abre desde **Cartagena en miniatura → Ilustrada**. El manejo es el del [Teatro](diorama-teatro.md#manejo).

- **Quitar los tejados** destapa la caseta de bombas, la casa de la máquina, la fragua y el tinglado.
- **Vistas**: conjunto, el dique grande, la carena, la popa, el dique pequeño, la compuerta, las bombas, los hombres de las bombas, la máquina de fuego, el navío en grada, las cuadernas, los aserradores, la fragua, el rancho, la galera y la lancha.
- **Sonido** (o **M**) activa mazos, bombas, máquina, yunques, sierras, agua, remos y gaviotas. Empieza apagado.
- La escena dura 90 segundos y se repite: el dique pequeño cierra su compuerta, se vacía, se llena y vuelve a abrirse.

## Criterio

Las bombas las movían forzados y esclavos. Se les representa vestidos y trabajando, sin castigos ni sangre. Ninguna figura retrata a nadie.

## Qué está documentado

| Elemento | Dato | Fuente |
| --- | --- | --- |
| Diques | Grande, 1752-1754; pequeño, 1755-1757. Jorge Juan los proyectó y Feringán cambió las paredes curvas por gradas | [Archivo Naval](https://catedranaval.com/wp-content/uploads/2025/11/articulo.pdf) |
| Medidas | 225 × 45 pies abajo, 256 × 78 arriba, boca de 52, cinco gradas, picaderos de 3 pies | [Ingeniero Jorge Juan](https://www.ingenierojorgejuan.com/es/n/1709) |
| Bombas | De rosario, en dos pisos: 46 según el Archivo Naval, 48 según otra fuente | Las dos anteriores |
| Hombres | 994 esclavos y 538 forzados en 1764; 476 esclavos en 1770 y 154 en 1780. Ropa, comida, turnos y grilletes | [Barrio Gozalo](https://dialnet.unirioja.es/descarga/articulo/66430.pdf) |
| Galeras | 1.568 hombres dormían en ellas en 1771 | [Pérez Estévez](https://www.fuesp.com/wp-content/uploads/261-275.pdf) |
| Máquina de fuego | Dos en marzo de 1774, una de retén; carbón de Sevilla; doce golpes por minuto | Archivo Naval, [Merino](https://revistas.um.es/areas/article/download/81651/78771/335161) |
| Navío en grada | San Dámaso, 70 cañones, botado el 30 de marzo de 1776 | Merino |
| Planta | Diques, caseta y gradas | [Plano de 1799](https://commons.wikimedia.org/wiki/File:Cartagena_Arsenal_1799.jpg) |

Las fuentes no coinciden en cuánto tardaba el achique: 12 horas con las bombas de mano para el dique grande; con la máquina, 6 o 24. El recorrido solo dice «muchas horas».

## Qué es interpretación o invención

La caseta y la casa de la máquina no tienen alzado conocido. La máquina se ha dibujado como una Newcomen. Los navíos siguen las proporciones de un 70 cañones, sin copiar ninguno. Se han imaginado las personas, el navío en carena de ese día, el sitio de la fragua, el rancho, los cañones en tierra, la galera, las maderas y la cabria. Faltan edificios al este del dique grande.

No se han puesto la bandera rojigualda (1785), el forro de cobre, la torre del reloj ni el cuartel de presidiarios, que son posteriores.

## Cómo está hecho

- La gente sale de `arsenal.bin.gz` (`node scripts/escultura/hacer.mjs arsenal`).
- `arsenal-datos.js` tiene medidas, formas del casco, ciclo del agua y vistas; `-obra.js`, los diques, los navíos y los edificios; `-escena.js`, la gente y lo que se mueve; `-sonido.js` y `-ficha.js`, lo demás.
- Pruebas: `node --test tests/diorama-arsenal.test.mjs`.
