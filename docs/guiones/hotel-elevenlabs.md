# Gran Hotel: guion para ElevenLabs

Voz: **Cora - Relaxed & Natural** (`Sp57wugtIMQc3lhms94f`). Modelo: **Eleven v4**. Idioma: español de España. Son 12 bloques, uno por escena.

Este archivo sale de `src/diorama/recorridos/hotel.js`. Para cambiar una frase, cámbiala allí y ejecuta `node scripts/recorridos-guion.mjs hotel`.

## Cómo grabarlo

1. Pega cada bloque por separado y descarga cada uno como 01.mp3, 02.mp3… en una carpeta.
2. Mantén la misma voz y los mismos ajustes en todos los bloques, y pide una sola toma: cada una se cobra. Si ignora las indicaciones o exagera, prueba a mover **Stability** en un solo bloque antes de grabar el resto.
3. Ejecuta `python scripts/recorridos-voz.py hotel es --grabado CARPETA`. Une los bloques, busca dónde empieza cada frase y vuelve a sincronizar cámara y subtítulos.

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

### 01 · El más elegante

Entra hacia 0:01. Guárdalo como `01.mp3`.

```text
Cartagena, mil novecientos dieciséis. [excited] Abre sus puertas el Gran Hotel.

[warmly] Lo encargó un empresario, Celestino Martínez, que quería lo MEJOR para su ciudad.

[playfully] Las obras habían empezado nueve años antes.
```

### 02 · La esquina

Entra hacia 0:16. Guárdalo como `02.mp3`.

```text
Dos calles se encuentran, y el edificio aprovecha para hacer una entrada TRIUNFAL.

Piedra artificial clara, ladrillo rojo y seis plantas de balcones.

Lo empezó Tomás Rico, el arquitecto del Ayuntamiento. [sorrowful] Murió sin verlo acabado.

[softly] Lo terminó Víctor Beltrí.
```

### 03 · Bajo la marquesina

Entra hacia 0:37. Guárdalo como `03.mp3`.

```text
[excited] Un automóvil se detiene ante la puerta. ¡Qué RUIDO, y qué novedad!

[warmly] El portero, de uniforme, se adelanta. La marquesina protege del sol [playfully] y de las miradas.
```

### 04 · Los balcones

Entra hacia 0:49. Guárdalo como `04.mp3`.

```text
[curious] Fíjate en los balcones: CAMBIAN en cada piso.

[warmly] Piedra en el segundo, hierro en el tercero. Cuanto más arriba, más ligero.

Entre ellos, molduras y relieves. Las nuestras están simplificadas; [playfully] las de verdad merecen unos prismáticos.
```

### 05 · La cúpula

Entra hacia 1:06. Guárdalo como `05.mp3`.

```text
[awe] Y en lo más alto, la cúpula. [warmly] Escamas de zinc, ventanas redondas y una linterna.

Se ve desde MEDIA ciudad. [softly] Es la firma del edificio.

Une las dos fachadas como un broche.
```

### 06 · La azotea

Entra hacia 1:21. Guárdalo como `06.mp3`.

```text
[playfully] Detrás de tanta elegancia, chimeneas, un depósito de agua y sábanas al sol.

[chuckles] Alguien tiene que lavarlas.

[warmly] Un hotel de lujo es también esto: mucha gente trabajando donde los huéspedes no miran.
```

### 07 · El hotel por dentro

Entra hacia 1:36. Guárdalo como `07.mp3`.

```text
[curious] ¿Entramos? [playfully] Hemos cortado el edificio como una casa de muñecas.

[softly] No se ha encontrado un plano de aquel año. Todo el interior es imaginado.

[warmly] Lo que asoma en los suelos SÍ es real: vigas de hierro, muy modernas para la época.
```

### 08 · La recepción

Entra hacia 1:53. Guárdalo como `08.mp3`.

```text
Una pareja firma en el registro. Las maletas esperan, [playfully] el ascensor también.

[warmly] Madera, latón y una alfombra roja. La PRIMERA impresión cuenta.

[whispers] ¿De dónde vienen? [playfully] Eso queda a tu imaginación.
```

### 09 · El comedor

Entra hacia 2:08. Guárdalo como `09.mp3`.

```text
[softly] En el comedor, manteles blancos, suelo de baldosas y conversaciones en voz baja.

[excited] Al otro lado de la pared, todo lo CONTRARIO: fuego, cazuelas y prisa.

[warmly] Los separan un tabique [short pause] y todo un mundo.
```

### 10 · El salón de música

Entra hacia 2:25. Guárdalo como `10.mp3`.

```text
[happy] En el primer piso toca un trío. [warmly] La pieza la hemos compuesto para la maqueta.

[sorrowful] Hay guerra en Europa. [softly] Aquí, por un rato, solo hay música.
```

### 11 · Las habitaciones

Entra hacia 2:36. Guárdalo como `11.mp3`.

```text
Y arriba, cada habitación es una historia. [curious] Alguien escribe, alguien se peina, alguien deshace la maleta.

[softly] Camas de hierro, armarios de luna, una luz junto a la cama.

[whispers] Ninguno conoce al de al lado.

[softly] Mañana se irán, y vendrán otros.
```

### 12 · Todavía en su esquina

Entra hacia 2:55. Guárdalo como `12.mp3`.

```text
El Gran Hotel dejó de ser hotel, pero NO dejó la esquina.

Hoy está protegido como Bien de Interés Cultural.

[happy] Búscalo entre las calles del Aire y Jara. [softly] Primero verás la cúpula.
```
