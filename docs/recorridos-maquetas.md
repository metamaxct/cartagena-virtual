# Recorridos guiados e idiomas de las maquetas

El botón **Recorrido guiado** pasea la cámara por la maqueta mientras una voz explica cada elemento. Por ahora lo tiene el [Teatro Romano](../diorama.html#teatro) (unos tres minutos y medio).

## Manejo

- **Pausa / Continuar**, escena anterior y siguiente, y barra para ir a cualquier momento.
- **Subtítulos** los pone y los quita (tecla **S**). Se recuerda para la próxima vez.
- **Sonido ambiente** enciende el de la maqueta (tecla **M**), que baja mientras habla la guía.
- Al arrastrar o acercar la imagen, la visita espera. **Continuar** la retoma donde estaba.
- **Espacio** pausa y **Escape** sale. Con el ajuste de movimiento reducido, la cámara cambia de plano sin desplazarse.
- Si la voz no se puede cargar, el recorrido sigue con subtítulos.

## Idiomas

Español, inglés y francés. Se usa el idioma elegido en el menú de salida o en la guía del juego, y se puede cambiar en la propia página, también a mitad del recorrido. Los textos comunes están en `src/diorama/idioma.js`; las tarjetas, vistas, botones y mensajes de carga, en `textos-en.js` y `textos-fr.js`. Las fichas «Qué es real» se traducen en `fichas.js` a la vez que el recorrido de cada maqueta; las que faltan salen en español con un aviso.

## Añadir el recorrido de otra maqueta

1. Escribe `src/diorama/recorridos/<maqueta>.js`: escenas con frases en tres idiomas, su versión para ElevenLabs (`cora`) y sus planos de cámara. Cada plano empieza en una frase, nunca en un segundo concreto, porque cada idioma dura distinto.
2. Añade su ficha en `fichas.js` y su nombre a `conRecorrido`, en `catalogo.js`.
3. Genera las voces: `python scripts/recorridos-voz.py <maqueta>`.
4. Genera el guion de grabación: `node scripts/recorridos-guion.mjs <maqueta>`.
5. `node --test tests/recorridos.test.mjs` comprueba textos, tiempos, y que la cámara no da saltos ni atraviesa muros.

## Grabar con ElevenLabs

El guion del Teatro está en [guiones/teatro-elevenlabs.md](guiones/teatro-elevenlabs.md), con las indicaciones de tono, énfasis y pausas. Las grabaciones se incorporan con `python scripts/recorridos-voz.py teatro es --grabado CARPETA`, que vuelve a sincronizar la cámara y los subtítulos.
