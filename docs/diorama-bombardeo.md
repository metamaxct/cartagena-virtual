# Diorama del bombardeo de las cuatro horas

[diorama.html#bombardeo](../diorama.html#bombardeo) es una maqueta animada de la plaza del Risueño, en Cartagena, la noche del miércoles 25 de noviembre de 1936. Se abre desde **Cartagena en miniatura → Guerra Civil**. El manejo es el del [Teatro](diorama-teatro.md#manejo).

- **Vistas**: conjunto, el socavón, el cine Sport, la casa hundida, la plaza, la fuente, la camilla, la bomba incendiaria, el sótano, bajo tierra, el cielo, la calle Gisbert y la plaza con sus casas.
- **Quitar las casas de este lado** deja ver los interiores y el sótano.
- **Sonido** (o **M**) activa sirena, motores, defensa antiaérea, piedras y voces. Empieza apagado.
- La escena dura 90 segundos y se repite: pausa entre oleadas, sirena, oleada y silencio.

## Criterio

Hubo víctimas reales. No se ven muertos, explosiones ni sangre, y ninguna figura retrata a nadie. El socavón ya está abierto cuando empieza la escena. Los estallidos de la defensa son lejanos y van separados más de medio segundo: no hay destellos a pantalla completa.

## Qué está documentado

| Elemento | Dato | Fuente |
| --- | --- | --- |
| Hora | De 17.30 a 21.30, aproximadamente | [Egea Bruno](https://dialnet.unirioja.es/descarga/articulo/3725829.pdf), [Región de Murcia Digital](https://www.regmurcia.com/servlet/s.Sl?sit=a,75,c,373,m,1871&r=ReP-23085-DETALLE_REPORTAJESPADRE) |
| Atacantes | Unos veinte Junkers Ju 52 de la Legión Cóndor | [VSCW](https://vscw.ca/en/node/842) |
| Impactos | Plaza del Risueño «frente al antiguo cine Sport», con «un gran socavón», y otros puntos | [Región de Murcia Digital](https://www.regmurcia.com/servlet/s.Sl?sit=a,75,c,373,m,1871&r=ReP-22954-DETALLE_REPORTAJESABUELO) |
| Muertos | 16 según el Archivo Municipal; 58 según otras publicaciones | Egea Bruno; VSCW y Museo-Refugio |
| Refugios | Los de la calle Gisbert son posteriores | [elDiario.es](https://www.eldiario.es/murcia/cultura/laberinto-tuneles-calle-terror-dia-dia-bombardeos-cartagena-guerra-civil_1_10906056.html) |
| Luna | Iluminada al 88 %, a 65° de altura hacia las 21.00 | Cálculo astronómico |

El nombre habitual es «bombardeo de las cuatro horas». No se ha encontrado ninguna fuente que lo llame «de las dos horas».

## Qué es interpretación o invención

La fachada del cine, los edificios de alrededor, la casa hundida (recuerda la del arco de la Caridad, acercada a la plaza), el sótano, las personas, los interiores, la camioneta, el número y el sitio de los reflectores, y la altura de los aviones, mucho menor que la real.

## Cómo está hecho

- `scripts/escultura/guerra.mjs` talla a la gente de esta maqueta. Se regenera con `node scripts/escultura/hacer.mjs guerra`.
- `bombardeo-datos.js` tiene medidas, tiempos y caminos; `-obra.js`, la plaza; `-escena.js`, el movimiento; `-sonido.js` y `-ficha.js`, lo demás.
- Pruebas: `node --test tests/diorama-bombardeo.test.mjs`.
