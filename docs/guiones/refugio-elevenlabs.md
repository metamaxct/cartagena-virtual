# El refugio de la calle Gisbert: guion para ElevenLabs

Voz: **Cora - Relaxed & Natural** (`Sp57wugtIMQc3lhms94f`). Modelo: **Eleven v4**. Idioma: español de España. Son 12 bloques, uno por escena.

Este archivo sale de `src/diorama/recorridos/refugio.js`. Para cambiar una frase, cámbiala allí y ejecuta `node scripts/recorridos-guion.mjs refugio`.

## Cómo grabarlo

1. Pega cada bloque por separado y descarga cada uno como 01.mp3, 02.mp3… en una carpeta.
2. Mantén la misma voz y los mismos ajustes en todos los bloques, y pide una sola toma: cada una se cobra. Si ignora las indicaciones o exagera, prueba a mover **Stability** en un solo bloque antes de grabar el resto.
3. Ejecuta `python scripts/recorridos-voz.py refugio es --grabado CARPETA`. Une los bloques, busca dónde empieza cada frase y vuelve a sincronizar cámara y subtítulos.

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

### 01 · La calle Gisbert

Entra hacia 0:01. Guárdalo como `01.mp3`.

```text
[softly] Cartagena, hacia mil novecientos treinta y ocho. Hay guerra.

En la calle Gisbert, al pie de este cerro, la gente va a sus cosas.

Pero fíjate en el muro. Tiene BOCAS.
```

### 02 · La sirena

Entra hacia 0:13. Guárdalo como `02.mp3`.

```text
[quietly] ¿La oyes? Es la sirena, en lo alto del castillo.

Avisa de que vienen aviones. Su forma la hemos IMAGINADO.
```

### 03 · Qué había que hacer

Entra hacia 0:21. Guárdalo como `03.mp3`.

```text
Las instrucciones eran claras. Deja lo que estés haciendo. Baja del tranvía.

No intentes llegar a casa. No corras. No grites.

[slowly] Y no te quedes mirando al cielo. Entra en el PRIMER refugio que encuentres.
```

### 04 · Una boca

Entra hacia 0:35. Guárdalo como `04.mp3`.

```text
Este refugio tenía veinte bocas a lo largo de la acera. Aquí hemos hecho cuatro.

Entrar con calma era importante. El pánico también MATABA.

[sorrowful] Una carta de la época cuenta ocho muertos en una avalancha. La mayoría, niños.
```

### 05 · Bajo el cerro

Entra hacia 0:51. Guárdalo como `05.mp3`.

```text
[awe] Quitamos la cima del cerro… y ESTO había debajo.

Se excavó desde mil novecientos treinta y siete, en plena guerra.

La ciudad no podía pagarlo, así que puso el dinero el Gobierno.

Cabían unas cinco mil quinientas personas. Era uno de los más grandes de Cartagena.

Este no es su plano. El trazado es nuestro, para explicar cómo funcionaba.
```

### 06 · Los bancos

Entra hacia 1:15. Guárdalo como `06.mp3`.

```text
Los refugios de la ciudad se pensaban con bancos corridos, pegados a la pared.

Pero no había asiento para todos.

Unos juegan a las cartas. Otra hace punto. Cualquier cosa, con tal de no pensar.
```

### 07 · La espera

Entra hacia 1:29. Guárdalo como `07.mp3`.

```text
[whispers] Escucha. Esos golpes sordos son las bombas, ahí fuera.

A veces había que esperar así muchas horas.

[sighs] Cartagena sufrió decenas de bombardeos. Murieron más de doscientas personas.

Al caer la tarde, mucha gente se marchaba, y Cartagena parecía una ciudad abandonada.
```

### 08 · Agua, mantas y curas

Entra hacia 1:48. Guárdalo como `08.mp3`.

```text
Para aguantar hacía falta agua, luz propia y mantas.

Y un sitio donde curar. Este refugio tenía su BOTIQUÍN.
```

### 09 · Seguir cavando

Entra hacia 1:57. Guárdalo como `09.mp3`.

```text
[curious] Al fondo suenan picos. ¿Sabes por qué?

Picos y palas servían para salir, si un derrumbe cerraba el paso.

Y para algo más. Mientras esperaban, la gente seguía ABRIENDO galerías.

Aquí la tierra sale en espuertas y en carretilla, hasta aquel montón.
```

### 10 · Sin terminar

Entra hacia 2:14. Guárdalo como `10.mp3`.

```text
Esta se quedó a medias. El refugio de Gisbert NUNCA llegó a terminarse.

Donde la roca era firme, podía dejarse desnuda. Los maderos los hemos puesto nosotros.
```

### 11 · Ha pasado

Entra hacia 2:26. Guárdalo como `11.mp3`.

```text
[warmly] Y ahora, el toque que todos esperaban. Se puede SALIR.

Cada uno vuelve a lo que dejó. Hasta la próxima sirena.
```

### 12 · Más de sesenta años

Entra hacia 2:34. Guárdalo como `12.mp3`.

```text
Al acabar la guerra, el refugio quedó cerrado más de sesenta años.

Hoy, una parte de estas galerías es un MUSEO.

[softly] Si entras, párate un momento en silencio. Y piensa en quienes esperaron ahí.
```
