# Diorama del Mar Menor tradicional

[diorama.html#marmenor](../diorama.html#marmenor) es una maqueta animada de una orilla del Mar Menor a primeros de septiembre, hacia 1955. Se abre desde **Cartagena en miniatura → Siglo XX**. El manejo es el del [Teatro](diorama-teatro.md#manejo).

- **Es una orilla compuesta.** Junta en 130 metros lo que estaba repartido por toda la laguna.
- **Abrir el molino y las casetas** quita media torre, los tejados de los balnearios y deja ver engranajes y trampillas.
- **Sonido** (o **M**) activa agua, brisa, gaviotas, voces, molino y el tajo de la sal. Empieza apagado.

## Qué está documentado

| Elemento | Dato | Fuente |
| --- | --- | --- |
| Balnearios | Auge entre 1945 y 1960; pasarela de un metro de media, plataforma, casetas, pérgola de cañizo; trampillas, esteras, puerta de listones; tres tipos; temporales de 1957 y 1958 | [Gutiérrez-Cortines](https://revistas.um.es/imafronte/article/download/40131/38591/176681) (PDF) |
| Barcas | 78 de 150 figuran «a vela y remo» en 1963 | [Valero Palmero](https://revistas.um.es/geografia/article/download/41441/39871/181801) (PDF) |
| Encañizada | Cañas en las golas; atrapa al pez cuando sale en otoño; desde principios del siglo XV; cinco en los años cincuenta y sesenta, hoy una | [Archivo General](https://estaticoarchivo.carm.es/adjuntos/DOC24580882323_365_Encanizadas-JoaquinZamora.pdf) (PDF) |
| Salinas | Mota de 1906 entre los dos molinos; cosecha de septiembre a noviembre; extracción a mano hasta las «volvedoras» | [Ballesteros, 2014](https://revistas.ucm.es/index.php/AGUC/article/download/45191/42544/71648) (PDF) |
| Vela latina | Laúdes de 8,80 m y botes de 4,40; Bien de Interés Cultural inmaterial | [Ayuntamiento de Cartagena](https://www.cartagena.es/gestion/documentos/97014.pdf) (PDF) |
| Molino | Torre de unos 10 m, dos ruedas, aspas de 10 a 14 m | [Monumentalnet](https://www.monumentalnet.org/monumento.php?r=MU-036001700-PAG-LO-MOL-QUI&seo=molino-de-quintin-pagan-lo-san-pedro-del-pinatar-murcia-region-de-murcia), [Arquitectura y Empresa](https://arquitecturayempresa.es/noticia/rehabilitacion-integral-de-los-molinos-de-las-salinas-en-san-pedro-del-pinatar) |

## Qué es interpretación o invención

Las fuentes no coinciden en cómo subía el agua el molino; el engranaje es una deducción. El estudio de la pesca advierte que en los años sesenta las barcas pequeñas de vela apenas faenaban: en 1955 las suponemos en activo. Son inventados los tres balnearios concretos, sus colores, las herramientas de la sal, las casas, las distancias y los sonidos. No se ha copiado ningún plano ni fotografía. Nadie es un retrato.

## Cómo está hecho

- `marmenor-datos.js` fija terreno, medidas, rutas y viento. `-obra.js` construye; `-escena.js` anima; `-sonido.js` y `-ficha.js`, lo demás.
- `VIENTO` es uno solo: orienta el molino, la caza de las velas y las bordadas de los barcos. Si se cambia, el timón del molino puede chocar con una rueda; mira la vista `ruedas`.
- Las figuras salen de `marmenor.bin.gz` (`node scripts/escultura/hacer.mjs marmenor`).
- La voz española es sintética por ahora. Al grabarla con Cora, quita `marmenor` de `SIN_CORA` en `scripts/videos-maquetas.py` y de la nota de `scripts/videos-textos.py`, y actualiza el README y [recorridos](recorridos-maquetas.md).
- Pruebas: `node --test tests/diorama-marmenor.test.mjs`. Comprueban, entre otras cosas, que las velas no rozan nada, que los barcos no se tocan y que quien se baña hace pie.
