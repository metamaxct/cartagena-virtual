# La desecación del Almarjal: guion para ElevenLabs

Voz: **Cora - Relaxed & Natural** (`Sp57wugtIMQc3lhms94f`). Modelo: **Eleven v4**. Idioma: español de España. Son 13 bloques, uno por escena.

Este archivo sale de `src/diorama/recorridos/almarjal.js`. Para cambiar una frase, cámbiala allí y ejecuta `node scripts/recorridos-guion.mjs almarjal`.

## Cómo grabarlo

1. Pega cada bloque por separado y descarga cada uno como 01.mp3, 02.mp3… en una carpeta.
2. Mantén la misma voz y los mismos ajustes en todos los bloques, y pide una sola toma: cada una se cobra. Si ignora las indicaciones o exagera, prueba a mover **Stability** en un solo bloque antes de grabar el resto.
3. Ejecuta `python scripts/recorridos-voz.py almarjal es --grabado CARPETA`. Une los bloques, busca dónde empieza cada frase y vuelve a sincronizar cámara y subtítulos.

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

### 01 · Un pantano en la puerta

Entra hacia 0:01. Guárdalo como `01.mp3`.

```text
[softly] Si vives en el Ensanche de Cartagena, mira bien. Esto es lo que hay DEBAJO de tu casa.

Año mil ochocientos ochenta y siete. Se llama el ALMARJAL, y empieza donde acaba la muralla.
```

### 02 · Agua que no se va

Entra hacia 0:13. Guárdalo como `02.mp3`.

```text
Llueve, bajan las ramblas y el agua se queda aquí. El Arsenal le cerró la salida al mar. Y el agua QUIETA…

[whispers] ¿Los ves? MOSQUITOS. Son pequeños, y son lo más peligroso de toda la ciudad.
```

### 03 · Las tercianas

Entra hacia 0:26. Guárdalo como `03.mp3`.

```text
[sorrowful] Una manta, en pleno sol. Eso es el PALUDISMO: escalofríos, fiebre, y vuelta a empezar.

En diez años mató a mil ochocientas ochenta y dos personas. Casi UNA DE CADA DIEZ muertes de Cartagena.
```

### 04 · Prohibido lavar

Entra hacia 0:40. Guárdalo como `04.mp3`.

```text
Y aun así, aquí se lava la ropa. No es por gusto. Es que NO HAY otro lavadero.

En octubre llega una orden de Madrid: PROHIBIDO lavar en el canal. Y que el Ayuntamiento haga un lavadero, claro.
```

### 05 · Azadas y eucaliptos

Entra hacia 0:52. Guárdalo como `05.mp3`.

```text
La orden pide más. Una brigada que limpie el canal, dos veces por semana COMO POCO.

[curious] Y plantar EUCALIPTOS. Junto a las norias, los cauces y las casas. ¿Un árbol contra la fiebre? Pues sí: bebe muchísimo.
```

### 06 · Una ciudad sin sitio

Entra hacia 1:06. Guárdalo como `06.mp3`.

```text
Mientras tanto, detrás de la muralla no cabe UN ALMA. La ciudad necesita crecer, y solo puede crecer hacia el pantano.

Así que las dos cosas se vuelven una. Curar el Almarjal y CONSTRUIR encima.
```

### 07 · Abajo el muro

Entra hacia 1:20. Guárdalo como `07.mp3`.

```text
[excited] Mil ochocientos noventa y uno. ¡Cae el PRIMER trozo de muralla!

Lo que protegió a la ciudad durante más de un siglo, ahora le ESTORBA.
```

### 08 · La salud del pueblo

Entra hacia 1:30. Guárdalo como `08.mp3`.

```text
Se convoca un concurso para diseñar la ciudad nueva. [chuckles] Se presenta UNO. Y gana.

Se titula «Salus Populi», la salud del pueblo. Calles rectas, canales para el agua y un gran parque que NUNCA se hizo.
```

### 09 · Tapar un pantano

Entra hacia 1:44. Guárdalo como `09.mp3`.

```text
¿Y cómo se seca un pantano? Primero, un CANAL que se lleve el agua. Y después, tierra.

Mucha tierra. Hay que subir el suelo hasta CINCO METROS sobre el mar. Piensa en eso, carro a carro.

[mischievously] Vale todo: barro de las ramblas, escombros… hasta el monte que cortaron para abrir la calle GISBERT.
```

### 10 · Calles nuevas

Entra hacia 2:03. Guárdalo como `10.mp3`.

```text
[awe] Y ahora, mira. Hacia mil novecientos veintiocho. Donde había juncos hay ACERAS.

Fíjate en la esquina: está CORTADA. Las manzanas se dibujaron así, y así siguen en el Ensanche.
```

### 11 · Sin prisa

Entra hacia 2:15. Guárdalo como `11.mp3`.

```text
[playfully] ¿Una ciudad entera de golpe? ¡Qué va! En casi veinte años se entregaron SIETE edificios.

Lo demás eran solares, estupendos para jugar a la pelota. Luego llegaron los HOTELITOS, con su jardín.
```

### 12 · Debajo de la calle

Entra hacia 2:29. Guárdalo como `12.mp3`.

```text
[mischievously] ¿Levantamos la calle? Arriba, el relleno, por capas. Y abajo, NEGRO, el fango del Almarjal.

El pantano no se fue. Está TAPADO. Por eso aquí las casas necesitan cimientos muy hondos.
```

### 13 · El agua se acuerda

Entra hacia 2:41. Guárdalo como `13.mp3`.

```text
Y el agua tiene memoria. En septiembre de mil novecientos diecinueve, una riada volvió a hacer de esto una LAGUNA.

Pero la fiebre acabó marchándose. España quedó libre de paludismo en mil novecientos SESENTA Y CUATRO.

[softly] La próxima vez que llueva y veas un charco en el Ensanche, no te enfades. Es el Almarjal, que SALUDA.
```
