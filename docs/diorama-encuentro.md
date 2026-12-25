# Diorama de El Encuentro

[diorama.html#encuentro](../diorama.html#encuentro) es una maqueta animada de El Encuentro, en la plaza de la Merced (El Lago), en la madrugada del Viernes Santo de 2026. Se abre desde **Cartagena en miniatura → Hoy**. El manejo es el del [Teatro](diorama-teatro.md#manejo).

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

- **Las imágenes** se han esculpido para la maqueta mirando fotografías. Siguen postura, vestiduras, aureolas y cruz, sin copiar las tallas ni sus rostros. La del Nazareno se generó con Tripo a partir de dos imágenes hechas con Gemini, sin darles fotografías de la talla real.
- **Los tronos** siguen la retransmisión en flor, luz y colores. Las medidas y los adornos son aproximados. Cada uno lleva cincuenta portapasos; el de San Juan lleva unos 105 en la realidad.
- **Los tercios** están resumidos. No aparecen las mujeres con túnica negra.
- **La plaza y las casas** siguen la planta y las vistas de calle actuales, con un error probable cercano al 10 %.

- **Las calles de alrededor** usan contornos de OpenStreetMap y alturas del Catastro. Las fachadas y sus luces son genéricas.

## Qué es imaginado

- Los dibujos de bordados, escudos, estandarte y sudario.
- Las personas, cuántas son y su sitio. Nadie representa a una persona real.
- La marcha y la saeta, compuestas para el proyecto. No suenan la Salve cartagenera ni el himno.
- El ritmo: los tronos recorren aquí sus últimos metros en medio minuto.

## Cómo está hecho

`node scripts/escultura/hacer.mjs encuentro` talla las figuras y los ramos en `assets/dioramas/encuentro.bin.gz` (4,5 MB). `encuentro-obra.js` levanta la plaza y el palacio con el oficio modernista de `modernismo.js`. `encuentro-tronos.js` construye los tronos. `encuentro-escena.js` reparte a la gente: quien va con un trono se dibuja dentro de su grupo y se mueve con él. Las medidas y los recorridos están en `encuentro-datos.js`.

## El modo fotográfico

Los demás dioramas imitan una lámina pintada. Este busca parecer una fotografía nocturna:

- **`foto.js`** pone el cielo de ciudad y el revelado: halo de las luces, desenfoque de objetivo, curva de película y grano.
- **`foto-materiales.js`** cambia la pincelada por materiales con brillo propio (piel, pelo, paño, oro, barniz). `encuentro.js` lo activa con `painted.foto` solo mientras construye esta maqueta.
- **La luz** sale de las farolas y de los tronos. Tres farolas proyectan sombra en calidad alta y dos en media; se actualiza una por imagen.
- **El público** ronda las 2.200 personas en calidad alta, 1.450 en media y 760 en ligera, más los balcones. Hay 18 figuras de público, y el sombreador cambia caras, tallas y telas.
- **La ciudad de alrededor** (`encuentro-entorno.js`) aparece al meterse en la plaza y se desvanece al alejarse. Sus datos salen de `node scripts/build-encuentro-entorno.mjs`.

De cerca, las caras siguen siendo esculturas hechas por código. El efecto fotográfico funciona a partir de unos cinco metros.

## Imágenes y tronos: lo observado (23-12-2026)

Apuntes tomados mirando fotos de la Cofradía Marraja, la agrupación de San Juan y La Hornacina. Sirven solo como referencia: ni fotos ni dibujos se copian.

- **Las tres**: madera policromada con barniz satinado. Pelo tallado en mechones ondulados, castaño con brillo; no es pelo real.
- **Nazareno**: cuerpo casi erguido y cara alzada. Pelo corto, oreja a la vista, barba rizada, boca entreabierta y párpados caídos. Corona de espinas gruesa y suelta con púas largas. Túnica de terciopelo morado con una gran composición vegetal en oro desde el bajo hasta la cintura, pecho y mangas; galón trenzado al cuello, cíngulo dorado y cordón con borlas. Cruz de madera oscura y sección cuadrada, sobre el hombro izquierdo, muy empinada junto a la cabeza y con remates calados. Mano abierta apoyada en la cruz. Sin potencias.
- **Dolorosa**: cara alzada hacia un lado, pelo oscuro en las sienes, toca de encaje blanco que cubre también el pecho. Túnica granate con ramos y anagrama en oro, broche con rosa y cordón largo. Manto azul marino que cae desde los antebrazos, con puntilla dorada. Aureola dorada calada con cristales, remates en estrella y cruz arriba. Brazos muy abiertos.
- **San Juan**: cara ladeada de cejas tristes y pelo largo con raya. Aureola de plata repujada con borde de gallones. Túnica blanca bordada, cuello de encaje, medalla, fajín y paño granate bordado que cuelga delante. Manto granate con medallones de oro. Palma altísima, fina y de color paja. Mano derecha alzada.
- **Trono del Nazareno**: caoba y plata en gradas. A cada lado, medias lunas de clavel rojo apiladas (tres o cuatro alturas) con faroles de plata y flor morada entre ellas. Escudo de plata delante, entre flor azul violeta.
- **Trono de la Dolorosa**: canastilla dorada y pedestal de volutas doradas. Grandes brazos curvos de flor rosa que suben desde las esquinas y ramos con muchas tulipas.
- **Trono de San Juan**: volutas en S de clavel rojo oscuro, masas de lirio naranja con tulipas, águila de plata delante y flor blanca al pie.

## Cómo están hechas las imágenes

- **Talla**: `node scripts/escultura/hacer-imagenes.mjs` esculpe cada imagen por piezas (cara, mechones, manos, túnica, encajes) y guarda `imagenes.bin.gz` (1,5 MB) e `imagenes-fino.bin.gz` (6,5 MB). El segundo solo se descarga en calidad media y alta. Con un nombre (`i_jesus/cara`) rehace solo esa pieza.
- **Nazareno**: cuerpo y cabeza generados aparte con Tripo (H2.5). `tripo-blender.py` los reduce a cuatro calidades, `tripo-nazareno.py` les retoca la textura, gira la cabeza a su derecha y pone el cordón del escote, y `tripo-paquete.mjs` guarda `tripo-nazareno.bin.gz` (1,2 MB) y `-fino` (2,9 MB). La corona y la cruz se construyen en `encuentro-tronos.js` con las medidas de `imagenes-datos.js`. La figura anterior (`i_jesus`) sigue en `imagenes.bin.gz`, sin uso.
- **Materia**: `imagen-material.js` da a cada pieza su acabado: carnación al óleo con barniz, pelo tallado, terciopelo, encaje y metal.
- **Bordados**: `bordado.js` dibuja al arrancar un atlas de roleos, flores y anagramas propios, con el relieve y el rumbo del hilo.
- **Flores**: `flores.js` modela clavel, lirio y flor menuda pétalo a pétalo y las reparte sobre los brazos de cada trono.
