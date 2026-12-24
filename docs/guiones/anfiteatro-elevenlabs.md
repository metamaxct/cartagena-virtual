# Anfiteatro romano: guion para ElevenLabs

Voz: **Cora - Relaxed & Natural** (`Sp57wugtIMQc3lhms94f`). Modelo: **Eleven v4**. Idioma: español de España. Son 12 bloques, uno por escena.

Este archivo sale de `src/diorama/recorridos/anfiteatro.js`. Para cambiar una frase, cámbiala allí y ejecuta `node scripts/recorridos-guion.mjs anfiteatro`.

## Cómo grabarlo

1. Pega cada bloque por separado y descarga cada uno como 01.mp3, 02.mp3… en una carpeta.
2. Mantén la misma voz y los mismos ajustes en todos los bloques, y pide una sola toma: cada una se cobra. Si ignora las indicaciones o exagera, prueba a mover **Stability** en un solo bloque antes de grabar el resto.
3. Ejecuta `python scripts/recorridos-voz.py anfiteatro es --grabado CARPETA`. Une los bloques, busca dónde empieza cada frase y vuelve a sincronizar cámara y subtítulos.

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

### 01 · Día de juegos

Entra hacia 0:01. Guárdalo como `01.mp3`.

```text
[softly] Carthago Nova, hacia el año ciento veinticinco. Hoy hay juegos.

Este es el anfiteatro. Aquí cabían entre diez mil y once mil personas.

La gente que ves es imaginada. Lo que falta del edificio, también.
```

### 02 · Apoyado en el cerro

Entra hacia 0:17. Guárdalo como `02.mp3`.

```text
[curious] ¿Cómo se levanta algo así? Con ayuda. Un tercio descansa sobre la roca del cerro.

Por ahí el graderío casi se recuesta en la ladera.

El resto se sostiene con bóvedas, muros y toneladas de relleno.
```

### 03 · La entrada

Entra hacia 0:32. Guárdalo como `03.mp3`.

```text
Abrimos el edificio. Por este pasillo se entraba a la arena desde el suroeste.

Mide unos veinte metros y baja en cuesta. Tenía una puerta de madera en cada extremo.

[quietly] Quizá por aquí se llevaban también a los MUERTOS.
```

### 04 · Las celdas

Entra hacia 0:48. Guárdalo como `04.mp3`.

```text
[whispers] A los lados de la entrada hay cuatro celdas con bóveda.

Se abren directamente a la arena. En ellas esperaban las fieras, o los hombres.

[surprised] ¡Sube la reja! Sale un jabalí.
```

### 05 · El muro pintado

Entra hacia 1:01. Guárdalo como `05.mp3`.

```text
Este muro separa a la gente del peligro. Pasa de los dos metros de alto.

Estaba enlucido y pintado. La banda roja de abajo se ha encontrado.

Lo de arriba imita mármol, pero eso es solo una posibilidad.
```

### 06 · Los primeros

Entra hacia 1:16. Guárdalo como `06.mp3`.

```text
Delante quedaba un pasillo ancho para las sillas de los magistrados.

Eran sillas plegables, que se traían para la ocasión.

[mischievously] Cuanto más importante eras, más cerca te sentabas.
```

### 07 · El público

Entra hacia 1:29. Guárdalo como `07.mp3`.

```text
[playfully] Esta puerta se llama vomitorio. No es lo que piensas.

Es la boca por la que la gente entraba y salía de las gradas.

Arriba del todo hemos sentado a las mujeres, como mandaba una norma de Augusto.
```

### 08 · Debajo de la arena

Entra hacia 1:42. Guárdalo como `08.mp3`.

```text
[curious] En diciembre de dos mil veintitrés apareció un foso en el centro.

Se vieron unas escaleras y las huellas de las tablas que lo cubrían.

Su tamaño y lo que hay dentro nos los hemos inventado: un torno y un ciervo que espera.
```

### 09 · La cacería

Entra hacia 1:58. Guárdalo como `09.mp3`.

```text
[quietly] Un hombre con una lanza, frente a un jabalí. [short pause]

[awe] ¡Lo esquiva por muy poco! La grada ruge.

En las termas del puerto apareció la pintura de un cazador. De ahí sale este.

[sorrowful] Aquí nadie sale herido. En la realidad morían animales, y también PERSONAS.
```

### 10 · Los que esperan

Entra hacia 2:16. Guárdalo como `10.mp3`.

```text
En el otro eje había tres salas con bóveda. Solo la central daba a la arena.

Hemos puesto a unos gladiadores. Los dos tipos salen en una lamparilla de un museo de Cartagena.

Y bajo sus pies, dos CLOACAS, una encima de otra, que llevaban el agua hacia el mar.
```

### 11 · Lo que hay debajo

Entra hacia 2:35. Guárdalo como `11.mp3`.

```text
Entre los cimientos hay un muro de adobe. Es de otro anfiteatro, más antiguo.

En dos mil veintiséis se anunció algo que aquí no enseñamos: unos trescientos noventa cráneos.

[softly] Son más viejos que el edificio. Quizá tengan que ver con la guerra de Escipión. Aún se investiga.
```

### 12 · Después

Entra hacia 2:55. Guárdalo como `12.mp3`.

```text
Esta inscripción recuerda a Lucio Emilio Recto. Quizá estuvo aquí, sobre una entrada.

Los juegos se acabaron y el edificio se fue enterrando.

A mediados del siglo diecinueve le construyeron una plaza de toros ENCIMA.

[warmly] Hoy los arqueólogos lo sacan a la luz, poco a poco. Y cada año cuenta ALGO NUEVO.
```
