# Recorridos guiados e idiomas de las maquetas

El botón **Recorrido guiado** pasea la cámara por la maqueta mientras una voz explica cada elemento. Lo tienen las cincuenta y cuatro maquetas de [Cartagena en miniatura](../miniatura.html), y cada uno dura unos tres minutos.

## Manejo

- **Pausa / Continuar**, escena anterior y siguiente, y barra para ir a cualquier momento.
- **Subtítulos** los pone y los quita (tecla **S**). Se recuerda para la próxima vez.
- **Sonido ambiente** enciende el de la maqueta (tecla **M**), que baja mientras habla la guía.
- Al arrastrar o acercar la imagen, la visita espera. **Continuar** la retoma donde estaba.
- **Espacio** pausa y **Escape** sale. Con el ajuste de movimiento reducido, la cámara cambia de plano sin desplazarse.
- Si la voz no se puede cargar, el recorrido sigue con subtítulos.

## Idiomas

Español, inglés y francés. Se usa el idioma elegido en el menú de salida o en la guía del juego, y se puede cambiar en la propia página, también a mitad del recorrido. Los textos comunes están en `src/diorama/idioma.js`; las tarjetas, vistas, botones y mensajes de carga, en `textos-en.js` y `textos-fr.js`. Las fichas «Qué es real» están traducidas en `fichas.js`, `fichas-antiguas.js` y `fichas-modernas.js`; si faltara alguna, saldría en español con un aviso.

## Añadir o cambiar un recorrido

1. Escribe `src/diorama/recorridos/<maqueta>.js`: escenas con frases en tres idiomas, su versión para ElevenLabs (`cora`) y sus planos de cámara. Cada plano empieza en una frase, nunca en un segundo concreto, porque cada idioma dura distinto. `tomas.js` ayuda a escribirlos a partir de las vistas de la maqueta: `sobre` vuela por encima de un muro, `movil` cambia el encuadre en una pantalla de pie, `corte` entra con un fundido y `hora` lleva la escena a su momento (la saeta, la llama, los fuegos).
2. Si la maqueta es nueva, traduce su ficha. Todas las del catálogo llevan recorrido (`conRecorrido`, en `catalogo.js`).
3. Genera las voces: `python scripts/recorridos-voz.py <maqueta>`. Solo en una maqueta nueva: en las cincuenta y cuatro actuales borraría la grabación española.
4. Genera el guion de grabación: `node scripts/recorridos-guion.mjs <maqueta>`.
5. `node --test tests/recorridos.test.mjs` comprueba textos, tiempos, y que la cámara no da saltos ni atraviesa muros.

## Grabar con ElevenLabs

La voz elegida para todas es «Cora - Relaxed & Natural» (`Sp57wugtIMQc3lhms94f`), con Eleven v4. De las cincuenta y cuatro, cuarenta y seis están grabadas en español. `peste`, `excavacion`, `salazones`, `asamblea`, `sierra`, `felipe`, `darsena` y `almarjal` llevan una voz sintética provisional (`scripts/sin_cora.py`). No uses en ellas el paso 3 sin `--grabado` ni sin decir idioma: volvería la voz sintética (para regenerar los otros, `… <maqueta> en fr`). El inglés y el francés siguen con voz sintética.

Hay un guion por maqueta en [guiones](guiones/), con las indicaciones de tono, énfasis y pausas; por ejemplo, el del [Teatro](guiones/teatro-elevenlabs.md). Las grabaciones se incorporan con `python scripts/recorridos-voz.py teatro es --grabado CARPETA` (cambia el nombre de la maqueta), que vuelve a sincronizar la cámara y los subtítulos.

## Vídeos para YouTube

Cada recorrido en español se puede sacar como vídeo 4K a 30 fotogramas por segundo. Con el servidor en marcha (`python scripts/serve.py 8796`):

1. `python scripts/videos-maquetas.py <maqueta>` dibuja el recorrido fotograma a fotograma, con un reloj propio, y deja en `maquetas/NN-<maqueta>/` el vídeo, los subtítulos (`.es.srt`) y los capítulos. Añade cuatro segundos de entrada con el título y nueve de cierre, con sitio para la pantalla final. Monta la voz desde las tomas originales de `raw/cora/relaxed/` y mezcla debajo el sonido de la maqueta. `--fotos 6,45` saca fotogramas sueltos y `--tramo -4,6`, un trozo.
2. `python scripts/videos-miniaturas.py` pone el título sobre los fondos de `maquetas/fondos-gemini/`, hechos con Gemini a partir de fotogramas de cada maqueta.
3. `python scripts/videos-textos.py` escribe el título, la descripción, los capítulos y las etiquetas en `youtube.txt`.

La carpeta `maquetas/` no se sube a GitHub: cada vídeo pesa cerca de 1 GB.

## Shorts verticales

Cada maqueta tiene además un short de unos 45 segundos (1080 × 1920) para YouTube e Instagram, con un gancho y una anécdota, y hay un vídeo de un minuto que presenta la colección, en vertical y en horizontal. Repiten los planos de los recorridos, dibujados de nuevo en vertical, y solo cuentan datos que ya están en ellos.

1. `scripts/shorts/guiones.txt` guarda los guiones: qué plano va con cada frase y qué dice Cora. La cabecera explica cómo se escriben.
2. Las tomas de Cora van en `raw/cora/shorts/<maqueta>.mp3`, fuera de Git. `python scripts/shorts/shorts.py --voz <maqueta>` compara la toma con el guion.
3. `python scripts/shorts/shorts.py <maqueta>` deja el vídeo y la portada en `maquetas/shorts/NN-<maqueta>/`. Con `--lamina` solo saca una lámina para revisar los planos. `coleccion` y `coleccion --ancho` hacen el vídeo de la colección, con música propia de `musica.py`. No conviene lanzar más de dos a la vez.
4. `python scripts/shorts/textos.py` escribe `youtube.txt` e `instagram.txt` en cada carpeta.
