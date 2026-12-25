# La Cartagena industrial: guion para ElevenLabs

Voz: **Cora - Relaxed & Natural** (`Sp57wugtIMQc3lhms94f`). Modelo: **Eleven v4**. Idioma: español de España. Son 13 bloques, uno por escena.

Este archivo sale de `src/diorama/recorridos/refineria.js`. Para cambiar una frase, cámbiala allí y ejecuta `node scripts/recorridos-guion.mjs refineria`.

## Cómo grabarlo

1. Pega cada bloque por separado y descarga cada uno como 01.mp3, 02.mp3… en una carpeta.
2. Mantén la misma voz y los mismos ajustes en todos los bloques, y pide una sola toma: cada una se cobra. Si ignora las indicaciones o exagera, prueba a mover **Stability** en un solo bloque antes de grabar el resto.
3. Ejecuta `python scripts/recorridos-voz.py refineria es --grabado CARPETA`. Une los bloques, busca dónde empieza cada frase y vuelve a sincronizar cámara y subtítulos.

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

### 01 · El valle que cambió

Entra hacia 0:01. Guárdalo como `01.mp3`.

```text
[softly] Escombreras, a las puertas de Cartagena. Hacia mil novecientos sesenta.

Hace poco más de diez años, aquí había barcas, redes y un pueblo de PESCADORES.

Míralo ahora. Torres, chimeneas y una llama que no se apaga. Vamos a seguir el camino del PETRÓLEO.
```

### 02 · Llega el petrolero

Entra hacia 0:20. Guárdalo como `02.mp3`.

```text
Todo empieza en el mar. Este barco no lleva bodegas: lleva TANQUES, uno detrás de otro, bajo la cubierta.

El puente va en el centro, y las máquinas, atrás. Lejos de la carga, por si acaso.
```

### 03 · Las mangueras

Entra hacia 0:36. Guárdalo como `03.mp3`.

```text
En el pantalán, cuatro mangueras gruesas unen el barco con la tierra. Suben y bajan con la MAR.

[whispers] Aquí, ni un cigarrillo.
```

### 04 · El camino

Entra hacia 0:46. Guárdalo como `04.mp3`.

```text
El crudo llegó por primera vez en octubre de mil novecientos cuarenta y nueve.

Tres meses después ya se refinaba. Era la primera refinería de la PENÍNSULA.
```

### 05 · Al rojo vivo

Entra hacia 0:57. Guárdalo como `05.mp3`.

```text
Primero, el HORNO. El petróleo pasa por dentro de unos tubos, y el fuego lo calienta hasta que gran parte se hace vapor.

Y para mandar sobre todo eso, dos manos y un VOLANTE.
```

### 06 · Una torre que separa

Entra hacia 1:10. Guárdalo como `06.mp3`.

```text
El vapor sube por la torre y se va enfriando. Lo pesado se queda ABAJO. Lo ligero llega hasta arriba.

Así, de un mismo líquido negro salen fuel, gasóleo, queroseno y GASOLINA. Cada uno, a su altura.
```

### 07 · Ocre y plata

Entra hacia 1:27. Guárdalo como `07.mp3`.

```text
Después, a los tanques. Un murete los rodea: si uno se rompe, el líquido no se escapa.

¿Y la LLAMA? Quema el gas que sobra. De día y de noche.
```

### 08 · La vecina

Entra hacia 1:39. Guárdalo como `08.mp3`.

```text
El fuel tiene cliente al lado: la central TÉRMICA. La levantaron en treinta y cuatro meses.

Las calderas están al aire libre, como un edificio al que se le olvidó la fachada.
```

### 09 · La luz

Entra hacia 1:51. Guárdalo como `09.mp3`.

```text
Quitamos el techo. Tres grupos: el vapor empuja la TURBINA, y la turbina hace la electricidad.

Parte de esa luz se va por los cables hasta VALENCIA.
```

### 10 · Un pueblo a estrenar

Entra hacia 2:02. Guárdalo como `10.mp3`.

```text
Para los trabajadores se hace un pueblo entero, con más de CUATROCIENTAS casas.

[happy] Tiene escuela, iglesia, tiendas, campo de deporte y autobús a Cartagena.
```

### 11 · El pueblo de antes

Entra hacia 2:14. Guárdalo como `11.mp3`.

```text
Pero en la playa sigue el otro pueblo. Las casas BALCONES, la iglesia en alto, las barcas.

Aquí asaban sardinas sobre cuerdas viejas de ESPARTO. Donde estaba el estanco, pusieron las bombas de la central.
```

### 12 · Tirar juntos

Entra hacia 2:29. Guárdalo como `12.mp3`.

```text
[quietly] Esto es la JÁBEGA: una red en el mar y dos filas de hombres tirando desde la arena.

Cada año quedan menos manos. Muchos cambian la red por el MONO azul.
```

### 13 · Los últimos

Entra hacia 2:41. Guárdalo como `13.mp3`.

```text
[sorrowful] En mil novecientos setenta y cuatro se van los últimos vecinos, a un barrio nuevo.

Del poblado de los trabajadores tampoco queda nada en pie.

[softly] La refinería sigue ahí. Y quizá alguien en Cartagena te diga: yo nací en ESCOMBRERAS.
```
