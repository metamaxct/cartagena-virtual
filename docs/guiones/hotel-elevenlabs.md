# Gran Hotel: guion para ElevenLabs

Voz: **Cora**. Modelo: **Eleven v3**. Idioma: español de España. Son 12 bloques, uno por escena.

Este archivo sale de `src/diorama/recorridos/hotel.js`. Para cambiar una frase, cámbiala allí y ejecuta `node scripts/recorridos-guion.mjs hotel`.

## Cómo grabarlo

1. Pega cada bloque por separado y descarga cada uno como 01.mp3, 02.mp3… en una carpeta.
2. Mantén la misma voz y los mismos ajustes en todos los bloques. Si ignora las indicaciones o exagera, prueba a mover **Stability** en un solo bloque antes de grabar el resto.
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
| `[pause]` | una pausa |
| MAYÚSCULAS | énfasis en esa palabra |
| … | duda o respiración |

## Guion

### 01 · El más elegante

Entra hacia 0:01. Guárdalo como `01.mp3`.

```text
[softly] Cartagena, mil novecientos dieciséis. Abre sus puertas el Gran HOTEL.

Lo encargó un empresario, Celestino Martínez, que quería lo mejor para su ciudad.

Las obras habían empezado NUEVE años antes.
```

### 02 · La esquina

Entra hacia 0:15. Guárdalo como `02.mp3`.

```text
Dos calles se encuentran, y el edificio aprovecha para hacer una ENTRADA triunfal.

Piedra artificial clara, ladrillo ROJO y seis plantas de balcones.

Lo empezó Tomás Rico, el arquitecto del Ayuntamiento. Murió sin verlo ACABADO.

Lo terminó Víctor Beltrí.
```

### 03 · Bajo la marquesina

Entra hacia 0:34. Guárdalo como `03.mp3`.

```text
[excited] Un automóvil se detiene ante la puerta. ¡Qué RUIDO, y qué novedad!

El portero, de uniforme, se adelanta. La marquesina protege del sol y de las MIRADAS.
```

### 04 · Los balcones

Entra hacia 0:45. Guárdalo como `04.mp3`.

```text
Fíjate en los balcones: CAMBIAN en cada piso.

Piedra en el segundo, hierro en el tercero. Cuanto más arriba, más LIGERO.

Entre ellos, molduras y relieves. Las nuestras están simplificadas; las de verdad merecen unos PRISMÁTICOS.
```

### 05 · La cúpula

Entra hacia 1:01. Guárdalo como `05.mp3`.

```text
[awe] Y en lo más alto, la CÚPULA. Escamas de zinc, ventanas redondas y una linterna.

Se ve desde media ciudad. [softly] Es la firma del edificio.

Une las dos fachadas como un BROCHE.
```

### 06 · La azotea

Entra hacia 1:14. Guárdalo como `06.mp3`.

```text
Detrás de tanta elegancia, chimeneas, un depósito de agua y SÁBANAS al sol.

[quietly] Alguien tiene que lavarlas.

Un hotel de lujo es también esto: mucha gente trabajando donde los huéspedes no MIRAN.
```

### 07 · El hotel por dentro

Entra hacia 1:28. Guárdalo como `07.mp3`.

```text
[curious] ¿Entramos? Hemos cortado el edificio como una casa de MUÑECAS.

No se ha encontrado un plano de aquel año. Todo el interior es IMAGINADO.

Lo que asoma en los suelos sí es real: vigas de HIERRO, muy modernas para la época.
```

### 08 · La recepción

Entra hacia 1:43. Guárdalo como `08.mp3`.

```text
Una pareja firma en el registro. Las maletas esperan, el ascensor también.

Madera, latón y una alfombra roja. La PRIMERA impresión cuenta.

[softly] ¿De dónde vienen? Eso queda a tu IMAGINACIÓN.
```

### 09 · El comedor

Entra hacia 1:57. Guárdalo como `09.mp3`.

```text
En el comedor, manteles blancos, suelo de BALDOSAS y conversaciones en voz baja.

Al otro lado de la pared, todo lo CONTRARIO: fuego, cazuelas y prisa.

Los separan un tabique [pause] y todo un MUNDO.
```

### 10 · El salón de música

Entra hacia 2:11. Guárdalo como `10.mp3`.

```text
En el primer piso toca un TRÍO. La pieza la hemos compuesto para la maqueta.

[quietly] Hay guerra en Europa. Aquí, por un rato, solo hay MÚSICA.
```

### 11 · Las habitaciones

Entra hacia 2:21. Guárdalo como `11.mp3`.

```text
Y arriba, cada habitación es una HISTORIA. Alguien escribe, alguien se peina, alguien deshace la maleta.

Camas de hierro, armarios de luna, una luz junto a la cama.

Ninguno conoce al de al LADO.

Mañana se irán, y vendrán OTROS.
```

### 12 · Todavía en su esquina

Entra hacia 2:37. Guárdalo como `12.mp3`.

```text
El Gran Hotel dejó de ser hotel, pero NO dejó la esquina.

Hoy está protegido como Bien de Interés Cultural.

[softly] Búscalo entre las calles del Aire y Jara. Primero verás la CÚPULA.
```
