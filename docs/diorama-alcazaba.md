# Diorama de la Alcazaba

[diorama.html#alcazaba](../diorama.html#alcazaba) es una maqueta animada de la fortaleza andalusí del cerro de la Concepción hacia el año 1200. Se abre desde **Cuatro Cartagenas → Andalusí → Diorama animado: Alcazaba**. El manejo es el del [Teatro](diorama-teatro.md#manejo).

- **Vistas**: conjunto, la subida, la puerta en recodo, el tapial, la residencia, el patio, el aljibe, el cuartel, los arqueros, la fragua, el esparto, el huerto, el pabellón, el horno, la cuadra, la torre del sur, el paseo de ronda y la linterna.
- **Abrir la alcazaba** levanta los terrados, la bóveda del aljibe, la cámara alta de la puerta y la de la torre del sur. También se abren solos al acercarse. En la residencia sube además la parte alta de los muros que miran al sur.
- **Sonido** (o **M**) activa la explanada, los pisones, la fragua, los arcos, el laúd, el aljibe, el mazo del esparto, la recua, el horno, el cuartel, la linterna y el viento. Empieza apagado. Los pisones, el yunque, los arcos, el laúd, la soga y el mazo van al compás de las figuras.

## Qué está documentado en Cartagena

| Elemento | Dato | Fuente |
| --- | --- | --- |
| El lugar | La alcazaba ocupaba la cumbre de la Concepción y dominaba la medina y el puerto | [Puerto de Culturas](https://puertodeculturas.cartagena.es/ficha_castillo.asp) |
| Las torres | Quedan torres de tapial, quizá almohades, reutilizadas en el castillo posterior | Puerto de Culturas |
| Material antiguo | Cisternas, sillares e inscripciones reaprovechados | [Castillo de la Concepción](https://es.wikipedia.org/wiki/Castillo_de_la_Concepci%C3%B3n) |
| La linterna | Las guías le atribuyen origen andalusí | Castillo de la Concepción |
| El nombre | Qartayannat al-Halfa, «la del esparto» | [Qartayannat al-Halfa](https://es.wikipedia.org/wiki/Qartayannat_al-Halfa) |
| La torre del homenaje | Se levantó con Alfonso X, a finales del siglo XIII. No aparece aquí | Puerto de Culturas |

## Qué se toma de otros castillos murcianos

| Elemento | Dato | Fuente |
| --- | --- | --- |
| Hiladas de tapial | 0,80 m entre líneas de mechinales, en el entorno de Monteagudo | [Navarro y Jiménez](https://ifc.dpz.es/recursos/publicaciones/32/53/11navarrojimenez.pdf) |
| Aljibe | Interior enlucido y pintado de rojo | Navarro y Jiménez |
| Casas grandes de Siyasa | Entre 117 y 159 m². La residencia de la maqueta mide 158 m² | Navarro y Jiménez |
| Puerta | Dos vanos seguidos con giro de 90°. En Alhama el vano mide 1,20 m; aquí 1,90 m | [Marco Cano](https://www.um.es/cepoat/alejandria/wp-content/uploads/2022/11/marco.pdf) |
| Torres | Siete, cuadradas, macizas abajo y huecas arriba, como en Pliego | Marco Cano |

## Qué es interpretación

- No hay medidas publicadas de la alcazaba de Cartagena entre las fuentes consultadas. La fecha de las torres tampoco es segura. Negueruela propone dos fases, una de los siglos IX a XI y otra del XII o XIII, según un [trabajo académico de la UPCT](https://repositorio.upct.es/bitstream/handle/10317/3832/tfm347.pdf.txt).
- El trazado de siete lados sigue la hipótesis de Martín Guillermo Martínez ([catálogo Rey Lobo, p. 96](https://museosregiondemurcia.carm.es/documents/443248/519499/Rey%20Lobo%20-%20El%20legado%20de%20Ibn%20Mardanis/8e98ef78-b3cb-8363-99be-54dc1e17e96e?t=1751612134313#page=96)) que ya usaba el juego. Las alturas son otras: en la escena de la ciudad la fortaleza está simplificada y es más baja.
- Del recinto bajo se ven solo los dos arranques. Uno está en obras para enseñar cómo se apisona el tapial.
- El interior es inventado: residencia, cuartel, cuadra, aljibe, huerto, fragua, horno y pabellón. También la torre y la forma de la linterna.
- No se ha puesto mezquita ni oratorio, porque no consta su sitio. Los estandartes y las yeserías no llevan escritura.
- Todas las personas, ropas, colores y oficios son imaginados. La pieza de laúd es nueva.

## Cómo está hecho

`node scripts/escultura/hacer.mjs alcazaba` talla las figuras en `assets/dioramas/alcazaba.bin.gz` (5,4 MB). `alcazaba-obra.js` levanta el cerro, los muros, las torres y la puerta. `alcazaba-escena.js` monta los edificios, los oficios y las plantas. Las medidas están en `alcazaba-datos.js`, marcadas según su origen. Las juntas, las tongadas y los mechinales del tapial se dibujan en el material, en metros reales. Las herramientas siguen enteras a la mano que las lleva, y las cuerdas de los arcos se tensan entre las dos manos del arquero.
