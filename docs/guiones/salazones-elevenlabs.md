# La fábrica de salazones: guion para ElevenLabs

Voz: **Cora - Relaxed & Natural** (`Sp57wugtIMQc3lhms94f`). Modelo: **Eleven v4**. Idioma: español de España. Son 13 bloques, uno por escena.

Este archivo sale de `src/diorama/recorridos/salazones.js`. Para cambiar una frase, cámbiala allí y ejecuta `node scripts/recorridos-guion.mjs salazones`.

## Cómo grabarlo

1. Pega cada bloque por separado y descarga cada uno como 01.mp3, 02.mp3… en una carpeta.
2. Mantén la misma voz y los mismos ajustes en todos los bloques, y pide una sola toma: cada una se cobra. Si ignora las indicaciones o exagera, prueba a mover **Stability** en un solo bloque antes de grabar el resto.
3. Ejecuta `python scripts/recorridos-voz.py salazones es --grabado CARPETA`. Une los bloques, busca dónde empieza cada frase y vuelve a sincronizar cámara y subtítulos.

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

### 01 · Una playa que huele

Entra hacia 0:01. Guárdalo como `01.mp3`.

```text
[softly] Bahía de Mazarrón, hacia el año cuatrocientos. Una playa tranquila, unas barcas, humo al fondo.

Lo que esta maqueta no puede enseñarte es el OLOR. Y se notaba desde lejos.
```

### 02 · Todos a tirar

Entra hacia 0:13. Guárdalo como `02.mp3`.

```text
[curious] Mira la orilla. Esos corchos en media luna no están ahí por casualidad.

Todo empieza aquí. Dos cuadrillas tiran de la red, una por cada punta, y la cierran despacio.

Si hoy viene llena, esta noche no descansa NADIE.
```

### 03 · Contra el reloj

Entra hacia 0:29. Guárdalo como `03.mp3`.

```text
El pescado fresco no espera. Al sol, en unas horas, ya no vale nada.

Por eso la fábrica está a cuatro pasos de la orilla. De la arena, al cesto, y del cesto, adentro.
```

### 04 · Quitamos el tejado

Entra hacia 0:41. Guárdalo como `04.mp3`.

```text
Y esta es la fábrica. Le quitamos el tejado para verla trabajar.

Un patio, unas mesas, un almacén de sal, y alrededor, las piletas. Era una INDUSTRIA, y de las grandes.
```

### 05 · Cuchillos rápidos

Entra hacia 0:53. Guárdalo como `05.mp3`.

```text
Primero, los cuchillos. Fuera tripas, fuera cabezas, y el pescado grande, en trozos.

Pero las tripas no se tiran. [mischievously] Guárdalas en la memoria, que vuelven.
```

### 06 · Pescado y sal

Entra hacia 1:04. Guárdalo como `06.mp3`.

```text
A la pileta. Una capa de pescado, otra de sal. Otra de pescado, otra de sal. Hasta arriba.

La sal le saca el agua, y lo que duraba un día ya puede cruzar EL MAR.

Sin neveras ni latas, la sal era la GRAN manera de guardar tanto pescado.
```

### 07 · Hecha para no gotear

Entra hacia 1:20. Guárdalo como `07.mp3`.

```text
Esta la están fregando. Fíjate en las paredes: un mortero rojizo, que no deja pasar el agua.

Y los rincones, redondeados. Así no se queda nada pegado. Dieciséis siglos después, sigue siendo buena idea.
```

### 08 · Vuelven las tripas

Entra hacia 1:34. Guárdalo como `08.mp3`.

```text
[playfully] ¿Te acuerdas de las tripas? Aquí están. Con sal, peces pequeños, y mucho tiempo.

Sale una salsa: el GARUM. En Roma lo echaban a casi todo, lo usaban de medicina, y lo pagaban carísimo.
```

### 09 · Un regalo enterrado

Entra hacia 1:47. Guárdalo como `09.mp3`.

```text
[curious] Y esto apareció junto a una pileta. Una jarrita enterrada, con restos de algo dentro.

Quizá fue una ofrenda, para que la fábrica empezara con buena suerte.
```

### 10 · Hacen falta envases

Entra hacia 1:58. Guárdalo como `10.mp3`.

```text
Tanto pescado necesita ENVASES. Los hacían en El Mojón, en la misma bahía: ánforas de barro, una tras otra.

Del fondo de la bahía han salido muchas. Las que se torcían en el horno acababan en ese montón.
```

### 11 · Los que trabajaban aquí

Entra hacia 2:13. Guárdalo como `11.mp3`.

```text
[softly] Cerca del alfar hay un cementerio. Se excavaron cuarenta y nueve tumbas. Siete de los enterrados eran niños.

Quizá eran las familias de los alfareros. No sabemos sus nombres. Sabemos lo que hacían con las MANOS.
```

### 12 · Rumbo a otras mesas

Entra hacia 2:27. Guárdalo como `12.mp3`.

```text
Un tapón, y que no entre ni una gota de aire. O eso esperaban.

Llenas, tapadas y al barco. En la bodega caben muchas cenas.

El imperio se tambalea, pero la gente sigue queriendo comer BIEN.
```

### 13 · Debajo de un edificio

Entra hacia 2:41. Guárdalo como `13.mp3`.

```text
La fábrica se olvidó. En mil novecientos setenta y seis, al hacer los cimientos de un edificio, aparecieron las piletas.

Hoy es un museo, en el Puerto de Mazarrón. Ya no huele a nada. [chuckles] Los vecinos lo agradecen.
```
