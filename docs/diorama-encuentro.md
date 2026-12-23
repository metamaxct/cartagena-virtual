# Diorama de El Encuentro

[diorama.html#encuentro](../diorama.html#encuentro) es una maqueta animada de El Encuentro, en la plaza de la Merced (El Lago), en la madrugada del Viernes Santo de 2026. Se abre desde **Cuatro Cartagenas → Hoy · Semana Santa**. El manejo es el del [Teatro](diorama-teatro.md#manejo).

- **Vistas**: conjunto, el encuentro, Jesús Nazareno, la cruz, la Dolorosa, el manto, San Juan, los portapasos, el tercio morado, el estandarte, los nazarenos de la Virgen, el Palacio de Aguirre, la cúpula, la saeta, los azulejos, la banda, el público y El Lago. Las vistas de los tronos los siguen mientras avanzan.
- **Quitar la casa de enfrente** despeja la calle San Diego.
- **Sonido** (o **M**) activa los tambores, una marcha, una saeta, los pasos, el cristal de los tronos y el público. Empieza apagado. La marcha y la saeta se turnan. Los golpes de caja y bombo van con las figuras.

## Qué está documentado

| Elemento | Dato | Fuente |
| --- | --- | --- |
| El acto | Procesiones marrajas que salen por separado y se juntan ante el Palacio de Aguirre | [Cofradía Marraja](https://marrajos.org/procesiones/viernes-madrugada), [Ayuntamiento](https://www.cartagena.es/detalle_noticias.asp?id=77504) |
| Jesús Nazareno | José Capuz, 1945. Túnica morada bordada en oro | [Agrupación](https://marrajos.org/agrupaciones/jes-s-nazareno) |
| Virgen Dolorosa | «La Pequeñica», atribuida a Salzillo. Túnica granate y manto azul | [Agrupación](https://marrajos.org/agrupaciones/soledad/virgen-dolorosa) |
| San Juan | José Capuz, 1943. Túnica clara, manto granate y palma | [Agrupación](https://marrajos.org/agrupaciones/san-juan/) |
| Palacio de Aguirre | Víctor Beltrí, 1901. Hoy, MURAM | [Cartagena Cultura](https://cultura.cartagena.es/ficha_museos.asp?idFicha=64) |
| La plaza | Reabierta en marzo de 2023 | [COPE Cartagena](https://www.cope.es/emisoras/region-de-murcia/murcia-provincia/cartagena/noticias/cartagena-inaugura-nueva-plaza-merced-orientada-cultura-arqueologia-20230330_2633103) |
| Aspecto de 2026 | Tronos a hombros, saeta en el mirador, público en los balcones | [Retransmisión](https://www.youtube.com/watch?v=3hutV7KCuSg) |

## Qué es interpretación

- **Las imágenes** son versiones de maqueta. Respetan postura, colores y atributos, sin copiar las tallas.
- **Los tronos** siguen la retransmisión en flor, luz y colores. Las medidas y los adornos son aproximados. Cada uno lleva cincuenta portapasos; el de San Juan lleva unos 105 en la realidad.
- **Los tercios** están resumidos. No aparecen las mujeres con túnica negra.
- **La plaza y las casas** siguen la planta y las vistas de calle actuales, con un error probable cercano al 10 %.

## Qué es imaginado

- Los dibujos de bordados, escudos, estandarte y sudario.
- Las personas y su sitio. Nadie representa a una persona real.
- La marcha y la saeta, compuestas para el proyecto. No suenan la Salve cartagenera ni el himno.
- El ritmo: los tronos recorren aquí sus últimos metros en medio minuto.

## Cómo está hecho

`node scripts/escultura/hacer.mjs encuentro` talla las figuras y los ramos en `assets/dioramas/encuentro.bin.gz` (3,4 MB). `encuentro-obra.js` levanta la plaza y el palacio con el oficio modernista de `modernismo.js`. `encuentro-tronos.js` construye los tronos y `encuentro-figuras.js` pinta los bordados en el material. `encuentro-escena.js` reparte a la gente: quien va con un trono se dibuja dentro de su grupo y se mueve con él. Las medidas y los recorridos están en `encuentro-datos.js`.
