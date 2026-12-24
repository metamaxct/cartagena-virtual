# La estación de ferrocarril: guion para ElevenLabs

Voz: **Cora - Relaxed & Natural** (`Sp57wugtIMQc3lhms94f`). Modelo: **Eleven v4**. Idioma: español de España. Son 14 bloques, uno por escena.

Este archivo sale de `src/diorama/recorridos/estacion.js`. Para cambiar una frase, cámbiala allí y ejecuta `node scripts/recorridos-guion.mjs estacion`.

## Cómo grabarlo

1. Pega cada bloque por separado y descarga cada uno como 01.mp3, 02.mp3… en una carpeta.
2. Mantén la misma voz y los mismos ajustes en todos los bloques, y pide una sola toma: cada una se cobra. Si ignora las indicaciones o exagera, prueba a mover **Stability** en un solo bloque antes de grabar el resto.
3. Ejecuta `python scripts/recorridos-voz.py estacion es --grabado CARPETA`. Une los bloques, busca dónde empieza cada frase y vuelve a sincronizar cámara y subtítulos.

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

### 01 · Una estación nueva

Entra hacia 0:01. Guárdalo como `01.mp3`.

```text
[warmly] Una mañana cualquiera, hacia mil novecientos ocho. Cartagena estrena ESTACIÓN.

Y mira que la había esperado.
```

### 02 · Cuarenta años de madera

Entra hacia 0:09. Guárdalo como `02.mp3`.

```text
La reina Isabel Segunda inauguró el tren en mil ochocientos sesenta y dos.

Pero la estación eran unos barracones de MADERA. Duraron más de cuarenta años.

Los cimientos de la nueva empezaron en mil novecientos tres, y aún tardó unos años.
```

### 03 · La fachada

Entra hacia 0:27. Guárdalo como `03.mp3`.

```text
[awe] Ladrillo visto, piedra clara y un gran arco de cristal.

Suele decirse que es obra de Víctor Beltrí, el gran arquitecto modernista de la ciudad.

Otro estudio se la da a Emilio Antón. Seguimos con la DUDA.
```

### 04 · El reloj

Entra hacia 0:42. Guárdalo como `04.mp3`.

```text
Fíjate en la hora: pasan de las nueve y diez.

La cerámica se atribuye a Daniel Zuloaga. Nuestro dibujo es más sencillo que el suyo.

[curious] ¿Y esas letras? Madrid, Zaragoza, Alicante: la compañía del tren.
```

### 05 · La entrada

Entra hacia 0:59. Guárdalo como `05.mp3`.

```text
Aquí manda el modernismo: una marquesina de hierro y cristal, ligera como un ala.
```

### 06 · Quitamos la fachada

Entra hacia 1:06. Guárdalo como `06.mp3`.

```text
[mischievously] Y ahora, un truco de maqueta. QUITAMOS la fachada.

Abajo, los viajeros. Arriba, viviendas para el personal del ferrocarril.

¿Y ese hueco del techo? Una cámara de aire, para que el sol no asara a nadie.

Y arriba, sujetando el techo, cerchas de hierro.
```

### 07 · Vivir encima del tren

Entra hacia 1:25. Guárdalo como `07.mp3`.

```text
[softly] Imagina vivir aquí, y despertarte con un silbato.

Los muebles y los vecinos son inventados.
```

### 08 · Un billete, por favor

Entra hacia 1:33. Guárdalo como `08.mp3`.

```text
El vestíbulo conserva hoy su techo de casetones.

Las paredes también estuvieron forradas de madera.

Y las taquillas SIGUEN ahí. Aquí las hemos dibujado a nuestra manera.
```

### 09 · La espera

Entra hacia 1:45. Guárdalo como `09.mp3`.

```text
[quietly] En la sala de espera, el tiempo va más despacio.

Uno lee el periódico. Otra no quita ojo a la puerta.

El reparto de las salas es cosa nuestra.
```

### 10 · El andén

Entra hacia 1:56. Guárdalo como `10.mp3`.

```text
[excited] ¡Al andén! Estas marquesinas de hierro ya NO existen.

Cada pilar recogía la lluvia del tejado y la bajaba por dentro.

La corrosión y un golpe acabaron con ellas en mil novecientos setenta y nueve.
```

### 11 · La locomotora

Entra hacia 2:10. Guárdalo como `11.mp3`.

```text
Y aquí está la reina de la mañana, cogiendo presión.

El fogonero alimenta el fuego. Otro hombre engrasa las bielas.

Es un tipo corriente de la época. No sabemos qué máquinas había aquel día.
```

### 12 · Los que se quedan

Entra hacia 2:25. Guárdalo como `12.mp3`.

```text
[softly] Siempre hay alguien que se va, y alguien que agita un PAÑUELO.
```

### 13 · Las maniobras

Entra hacia 2:30. Guárdalo como `13.mp3`.

```text
Mientras, una máquina pequeña mueve vagones de esparto y mineral.

La carga la hemos IMAGINADO.
```

### 14 · Sobre un pantano

Entra hacia 2:38. Guárdalo como `14.mp3`.

```text
Todo esto se levantó en terreno blando, junto al pantano del Almarjal.

El edificio se ha ido asentando, pero sigue en pie, y los trenes siguen llegando.

[happy] Así que, la próxima vez, llega un poco antes… y mira hacia ARRIBA.
```
