# La procesión de las promesas: guion para ElevenLabs

Voz: **Cora - Relaxed & Natural** (`Sp57wugtIMQc3lhms94f`). Modelo: **Eleven v4**. Idioma: español de España. Son 14 bloques, uno por escena.

Este archivo sale de `src/diorama/recorridos/piedad.js`. Para cambiar una frase, cámbiala allí y ejecuta `node scripts/recorridos-guion.mjs piedad`.

## Cómo grabarlo

1. Pega cada bloque por separado y descarga cada uno como 01.mp3, 02.mp3… en una carpeta.
2. Mantén la misma voz y los mismos ajustes en todos los bloques, y pide una sola toma: cada una se cobra. Si ignora las indicaciones o exagera, prueba a mover **Stability** en un solo bloque antes de grabar el resto.
3. Ejecuta `python scripts/recorridos-voz.py piedad es --grabado CARPETA`. Une los bloques, busca dónde empieza cada frase y vuelve a sincronizar cámara y subtítulos.

No cambies las palabras al grabar: los subtítulos muestran estas mismas frases.

## Qué significa cada indicación

ElevenLabs documenta estas indicaciones en inglés. No se leen en voz alta: cambian la interpretación de lo que viene detrás.

| Indicación | Qué hace |
| --- | --- |
| `[softly]`, `[quietly]` | con suavidad; en voz baja |
| `[whispers]` | susurrando |
| `[slowly]` | más despacio, dejando sitio a cada palabra |
| `[curious]` | con curiosidad, como quien va a contar algo |
| `[awe]` | con asombro |
| `[excited]` | con entusiasmo |
| `[mischievously]` | con picardía |
| `[sorrowful]` | con pena |
| `[chuckles]` | una risa breve |
| `[warmly]` | con calidez; es el tono de base |
| `[playfully]` | con gracia |
| `[happy]` | con alegría |
| `[surprised]` | con sorpresa |
| `[dramatically]` | con dramatismo |
| `[sighs]` | un suspiro |
| `[pause]`, `[short pause]` | una pausa; una pausa corta |
| MAYÚSCULAS | énfasis en esa palabra |
| … | duda o respiración |

## Guion

### 01 · Casi medianoche

Entra hacia 0:01. Guárdalo como `01.mp3`.

```text
[warmly] Lunes Santo. Falta poco para las DOCE y la calle de la Caridad está llena.

Han venido a ver llegar a una madre. Y muchos, a darle las GRACIAS.
```

### 02 · Azul en la noche

Entra hacia 0:12. Guárdalo como `02.mp3`.

```text
Aquí viene el ESTANDARTE. Oro calado sobre malla, con la cruz y el corazón en el centro.

Lo bordaron en mil novecientos CINCUENTA Y TRES. Detrás viene el tercio.
```

### 03 · Raso y silencio

Entra hacia 0:24. Guárdalo como `03.mp3`.

```text
Túnica AZUL eléctrico; capa y capuz gris perla. Son los marrajos, los del Nazareno.

El fajín va bordado en ORO. Los zapatos llevan hebilla de plata, aunque casi nadie los mira.
```

### 04 · Cuatro palabras

Entra hacia 0:38. Guárdalo como `04.mp3`.

```text
Cuatro banderines, cuatro palabras en LATÍN. Hay que leerlas en orden.

«Sine labe concepta originalis». Concebida sin PECADO original.
```

### 05 · A hombros

Entra hacia 0:50. Guárdalo como `05.mp3`.

```text
Y aquí está la fuerza. Unos ciento CINCUENTA portapasos, codo con codo.

Túnica azul gris, guantes blancos y la medalla en el PECHO.

Desde los años CUARENTA hay quien carga por una promesa. Cada hombro tiene su motivo.
```

### 06 · Caoba y plata

Entra hacia 1:07. Guárdalo como `06.mp3`.

```text
El trono es de CAOBA, con apliques de plata. Se estrenó en los años ochenta.

Encima han levantado un JARDÍN: cuatro torres de flor blanca, una en cada esquina.
```

### 07 · Luz de cera

Entra hacia 1:19. Guárdalo como `07.mp3`.

```text
Delante arde un campo de VELAS. Velas de verdad, de las que gotean.

[playfully] Imagina llevarlas a hombros, a compás y con VIENTO.
```

### 08 · La Piedad

Entra hacia 1:29. Guárdalo como `08.mp3`.

```text
[softly] Y ella. La Virgen de la PIEDAD, con su hijo muerto en el regazo.

La talló José Capuz en mil novecientos veinticinco. Tiene una mano ALZADA, como quien pregunta por qué.

[softly] Él ya no pesa. Pesa TODO lo demás.
```

### 09 · La otra Piedad

Entra hacia 1:46. Guárdalo como `09.mp3`.

```text
La puerta está abierta por algo. Dentro vive la PATRONA, la Virgen de la Caridad.

También es una madre con su hijo en brazos. Pero ella no SALE en procesión.

Por eso los marrajos encargaron OTRA, para que recorriera las calles.
```

### 10 · Frente a frente

Entra hacia 2:02. Guárdalo como `10.mp3`.

```text
Cada Lunes Santo, el trono se PARA aquí. Una madre ante la otra.

Callan los tambores. Se reza la SALVE.
```

### 11 · Un ramo

Entra hacia 2:11. Guárdalo como `11.mp3`.

```text
Y alguien cruza con FLORES hasta la puerta. Son para la Patrona.

Desde dentro de la iglesia se ve ASÍ. No es mal sitio.
```

### 12 · Detrás, la gente

Entra hacia 2:20. Guárdalo como `12.mp3`.

```text
Ahora mira DETRÁS. No llevan túnica ni ensayan. Van con su abrigo y una vela.

Son las PROMESAS. Cientos de personas que pidieron algo, o que vienen a agradecerlo.

[softly] Nadie te dirá CUÁL es la suya. Tampoco se pregunta.
```

### 13 · Arriba otra vez

Entra hacia 2:38. Guárdalo como `13.mp3`.

```text
Un toque. Todos los hombros a la VEZ. Y la Piedad echa a andar.

Le queda un rato hasta SANTA MARÍA, donde la espera otra Salve.
```

### 14 · Una vela más

Entra hacia 2:48. Guárdalo como `14.mp3`.

```text
La llaman la procesión de las PROMESAS. Ya sabes por qué.

[warmly] Si algún Lunes Santo tienes algo que agradecer, TRAE una vela. Hay sitio detrás.
```
