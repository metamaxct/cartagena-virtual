# Diorama del Foro y el Augusteum

[diorama.html#foro](../diorama.html#foro) es una maqueta animada del foro de Carthago Nova a finales del siglo I d. C. Se abre desde **Cuatro Cartagenas → Romana → Diorama animado: Foro y Augusteum**. El manejo es el del [Teatro](diorama-teatro.md#manejo).

- **Vistas**: conjunto, plaza, templo, ceremonia, mercado, curia, Augusteum, patio, ninfeo y antefijas.
- **Quitar tejados** abre la curia y el Augusteum. También se levantan solos al mirar esas salas desde fuera; de cerca la cámara entra y respeta las paredes.
- **Sonido** (o **M**) activa el gentío, el mercado y sus pregones, la tibia de la ceremonia, el fuego, los cascos del asno, el orador, los augustales, los dos ninfeos y la brisa. Empieza apagado y cada fuente crece al acercarse.

## Qué está documentado

| Elemento | Dato | Fuente |
| --- | --- | --- |
| Terrazas | 5,82 m entre la alta y la intermedia, 1,71 m hasta la plaza; 28,09 × 25,38 m la intermedia | [Noguera y otros, MM 64](https://doi.org/10.34780/l5x7-4hyc) |
| Muro del témenos | Seis contrafuertes y dos escaleras a los lados; una conserva 17 peldaños contando huellas | MM 64 |
| Monumento | 18,20 × 5,85 m, dos escaleras, forro y suelo de mármol gris | MM 64 |
| Curia | Aula de 9,34 × 9,47 m, suelo de mármoles, puerta de 2,70 m, togado con la cabeza velada | [Martín Camino, Mastia 5](https://www.regmurcia.com/docs/mastia/rev5-pg61.pdf) y MM 64 |
| Augusteum | Patio porticado, damero, losas veteadas con pórfido, tribuna y ninfeos | [Fuentes Sánchez, Mastia 5](https://www.regmurcia.com/docs/mastia/rev5-pg141.pdf) y [Región de Murcia Digital](https://www.regmurcia.com/servlet/s.Sl?sit=a,75,c,373&r=ReP-14111-DETALLE_REPORTAJES) |
| Antefijas | Máscara asociada a Apolo y Victoria entre capricornios | [Puerto de Culturas](https://puertodeculturas.cartagena.es/ficha_augusteum.asp) |

## Qué es interpretación

- No se ha hallado el alzado del templo ni consta a quién estaba dedicado. Se representa con cuatro columnas al frente, la opción que los arqueólogos ven más verosímil.
- La altura y el uso del monumento de la terraza intermedia son hipótesis. Aquí mide 1,60 m y sirve de altar.
- Las posiciones y medidas del Augusteum, los pórticos y el largo de la plaza se midieron sobre el plano de 2006, porque no hay cotas publicadas en las fuentes consultadas.
- Son hipótesis todas las alturas, los pórticos de la plaza, la escalera desde ella y las estatuas de los contrafuertes.
- Las tabernas excavadas medían 5,08 × 6,40 m; que fueran siete y su fondo total son suposición.
- El edificio de sillares almohadillados frente a la curia se ha interpretado como archivo o sede colegial.
- Solo dos de las seis estatuas de los contrafuertes son ecuestres; las demás son inventadas.
- La curia pudo terminarse ya en el siglo II.
- Son inventados las escenas, los rostros, las inscripciones, las pinturas, la estatua de Augusto, el jinete y las estatuas de la plaza, las Victorias doradas y las casas.

## Cómo está hecho

`node scripts/escultura/hacer.mjs foro` talla las figuras, los animales y los relieves en `assets/dioramas/foro.bin.gz` (6,3 MB). Los edificios se construyen al abrir la página en `foro-obra.js`, con las medidas de `foro-datos.js` y las columnas, tejados y molduras comunes de `orden.js`. `foro.js` coloca a los personajes y `humo.js` dibuja fuego y humo.
