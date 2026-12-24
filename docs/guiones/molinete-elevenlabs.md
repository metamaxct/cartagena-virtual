# El Molinete de los cafés cantantes: guion para ElevenLabs

Voz: **Cora - Relaxed & Natural** (`Sp57wugtIMQc3lhms94f`). Modelo: **Eleven v4**. Idioma: español de España. Son 11 bloques, uno por escena.

Este archivo sale de `src/diorama/recorridos/molinete.js`. Para cambiar una frase, cámbiala allí y ejecuta `node scripts/recorridos-guion.mjs molinete`.

## Cómo grabarlo

1. Pega cada bloque por separado y descarga cada uno como 01.mp3, 02.mp3… en una carpeta.
2. Mantén la misma voz y los mismos ajustes en todos los bloques, y pide una sola toma: cada una se cobra. Si ignora las indicaciones o exagera, prueba a mover **Stability** en un solo bloque antes de grabar el resto.
3. Ejecuta `python scripts/recorridos-voz.py molinete es --grabado CARPETA`. Une los bloques, busca dónde empieza cada frase y vuelve a sincronizar cámara y subtítulos.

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

### 01 · El Molinete

Entra hacia 0:01. Guárdalo como `01.mp3`.

```text
[softly] Es de noche en Cartagena, hacia el año mil novecientos.

Los barcos están en el puerto. Y los marineros suben ESTA cuesta.

[playfully] Arriba suena una guitarra. ¿Vamos a ver?
```

### 02 · Los dos molinos

Entra hacia 0:13. Guárdalo como `02.mp3`.

```text
El cerro se llama Molinete por los molinos de viento que tenía en lo alto.

Molían el trigo para el pan de la ciudad y para el bizcocho de los barcos.

Quedan dos. Uno acabó siendo una casa. El otro, una ERMITA.
```

### 03 · Calles retorcidas

Entra hacia 0:29. Guárdalo como `03.mp3`.

```text
Las calles eran estrechas y retorcidas, y trepaban por el cerro.

Aquí las hemos apretado para que quepan. Las casas y sus colores son IMAGINADOS.
```

### 04 · Un barrio con vecinos

Entra hacia 0:40. Guárdalo como `04.mp3`.

```text
[warmly] Porque aquí también vivía gente. Familias que sacaban la silla a la puerta.

Los niños se acostaban tarde, como en cualquier noche de verano.

Y el sereno hacía su ronda, con el farol y el chuzo.
```

### 05 · La pequeña Marsella

Entra hacia 0:53. Guárdalo como `05.mp3`.

```text
Pero el barrio era FAMOSO por otra cosa: sus noches.

Soldados y marineros venían a olvidar que estaban lejos de casa.

Por eso a Cartagena la llamaron «la pequeña Marsella».

[chuckles] Había hasta una copla que avisaba: que se arreglen todas, que llega un barco lleno de marineros.

[sorrowful] También hubo prostitución, y muchas mujeres llevaron una vida muy DURA.
```

### 06 · La taberna

Entra hacia 1:18. Guárdalo como `06.mp3`.

```text
En la taberna se bebe vino y se juega a las cartas.

Y se canta. En Cartagena se cantaba en las tabernas, en los talleres y hasta en las bodas.
```

### 07 · El café cantante

Entra hacia 1:29. Guárdalo como `07.mp3`.

```text
[excited] Y ahora, lo mejor. Quitamos el tejado y… AQUÍ está el café cantante.

Los primeros de la ciudad aparecen ya en mil ochocientos setenta y uno.

El Trianón, El Gato Negro, La Puñalá. Así se llamaban tres locales del barrio.

El Gato Negro, por ejemplo, se perdió con los bombardeos de la Guerra Civil.

Este no es ninguno de ellos. Lo hemos montado con lo que se sabe de otras ciudades.
```

### 08 · Entre las mesas

Entra hacia 1:56. Guárdalo como `08.mp3`.

```text
Una sala con columnas, mesas de mármol, espejos y carteles de toros.

Abajo se sentaba casi todo el mundo.

Las camareras van y vienen con la bandeja, sin perderse una nota.

[mischievously] Arriba, en los palcos, quien podía pagar MÁS.
```

### 09 · El tablado

Entra hacia 2:14. Guárdalo como `09.mp3`.

```text
[quietly] Y al fondo, el tablado. Silencio, que empieza.

Uno canta. Dos tocan la guitarra. Y los demás llevan el compás con las palmas.

La música que oyes la hemos compuesto para esta maqueta.
```

### 10 · El baile

Entra hacia 2:29. Guárdalo como `10.mp3`.

```text
[awe] Mira a la bailaora. Los brazos van despacio. Los TACONES, no.

Cuenta con ella: doce tiempos, y vuelta a empezar.
```

### 11 · Lo que había debajo

Entra hacia 2:39. Guárdalo como `11.mp3`.

```text
En los años sesenta y setenta, el viejo barrio se derribó.

[sighs] Se perdieron las casas, las tabernas y los cafés.

[curious] Pero debajo esperaba otra ciudad. La ROMANA, con sus templos y sus calles.

Hoy es un parque arqueológico, y arriba siguen los dos molinos.

[warmly] Si subes al atardecer, párate un momento. Quizá OIGAS una guitarra.
```
