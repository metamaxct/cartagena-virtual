# El Teatro Romano y su museo: guion para ElevenLabs

Voz: **Cora - Relaxed & Natural** (`Sp57wugtIMQc3lhms94f`). Modelo: **Eleven v4**. Idioma: español de España. Son 12 bloques, uno por escena.

Este archivo sale de `src/diorama/recorridos/museo.js`. Para cambiar una frase, cámbiala allí y ejecuta `node scripts/recorridos-guion.mjs museo`.

## Cómo grabarlo

1. Pega cada bloque por separado y descarga cada uno como 01.mp3, 02.mp3… en una carpeta.
2. Mantén la misma voz y los mismos ajustes en todos los bloques, y pide una sola toma: cada una se cobra. Si ignora las indicaciones o exagera, prueba a mover **Stability** en un solo bloque antes de grabar el resto.
3. Ejecuta `python scripts/recorridos-voz.py museo es --grabado CARPETA`. Une los bloques, busca dónde empieza cada frase y vuelve a sincronizar cámara y subtítulos.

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

### 01 · Un tesoro escondido

Entra hacia 0:01. Guárdalo como `01.mp3`.

```text
[softly] Una mañana de dos mil veintiséis, en el centro de Cartagena.

[warmly] En esta maqueta hay un Teatro Romano. [curious] Pero desde la plaza NO se ve.

[dramatically] Para llegar hasta él hay que hacer un viaje: por DEBAJO de la ciudad.
```

### 02 · La puerta del viaje

Entra hacia 0:15. Guárdalo como `02.mp3`.

```text
Todo empieza en un palacio de color rosa, frente al Ayuntamiento: el Pascual de Riquelme.

El arquitecto Rafael Moneo lo convirtió en la entrada del museo, abierto en dos mil ocho.
```

### 03 · La ciudad en corte

Entra hacia 0:29. Guárdalo como `03.mp3`.

```text
[playfully] Hemos cortado la ciudad para enseñarte el truco.

[warmly] Dos edificios, un paso bajo la calle y otro bajo una iglesia. [excited] Y todo el tiempo, subiendo.

[playfully] El camino real hace quiebros. Aquí lo hemos puesto recto, para que se vea de una vez.
```

### 04 · El vestíbulo

Entra hacia 0:44. Guárdalo como `04.mp3`.

```text
[awe] Tras la fachada antigua, un interior de cristal y luz.

[warmly] Desde aquí un pasillo cruza por debajo de la calle. [softly] Arriba pasan los vecinos; abajo, los siglos.
```

### 05 · Las piezas

Entra hacia 0:58. Guárdalo como `05.mp3`.

```text
En las salas esperan las piezas halladas en la excavación, y otras de la ciudad.

[happy] Capiteles de mármol, y los tres altares: el águila, el pavo real y la lechuza.

[warmly] Las nuestras son esculturas nuevas, no copias. [happy] Las auténticas están en el museo.
```

### 06 · Dos nombres

Entra hacia 1:15. Guárdalo como `06.mp3`.

```text
Las escaleras suben un piso más. En la pared, dos grandes piedras con letras.

[curious] Son los dinteles del Teatro, con los nombres de Cayo y Lucio César, los nietos de Augusto.

[warmly] Gracias a ellos sabemos CUÁNDO se construyó: justo antes de nuestra era.
```

### 07 · Bajo la iglesia

Entra hacia 1:33. Guárdalo como `07.mp3`.

```text
[whispers] Ahora, baja la voz. Estamos debajo de una iglesia.

[warmly] En el corredor aparecen los restos de una casa romana, con su mosaico, y muros medievales.

[awe] Todo lo que ha sido esta ciudad, en unos pocos pasos.
```

### 08 · Santa María la Vieja

Entra hacia 1:48. Guárdalo como `08.mp3`.

```text
Encima está Santa María la Vieja, en ruinas y con el cielo por techo.

[curious] Se levantó sobre las gradas del Teatro, cuando ya nadie sabía que estaban AHÍ.
```

### 09 · La luz

Entra hacia 2:00. Guárdalo como `09.mp3`.

```text
[awe] Y al final del túnel [short pause] esto.

[happy] El Teatro Romano de Cartagena. Apareció en mil novecientos ochenta y ocho, bajo un barrio entero.

[warmly] Después de tanta sombra, el sol deslumbra. Todo el recorrido lleva a este momento.
```

### 10 · Las gradas

Entra hacia 2:17. Guárdalo como `10.mp3`.

```text
Las gradas se han completado con piedra y mortero de cal. Se puede deshacer sin dañar lo antiguo.

Donde el tiempo gastó más la roca, se ha dejado a la vista.

[softly] Siéntate un momento. Hace dos mil años, alguien hizo lo MISMO.
```

### 11 · La escena

Entra hacia 2:33. Guárdalo como `11.mp3`.

```text
De aquel palacio de columnas se ha vuelto a levantar una parte. [happy] Basta para imaginar el resto.

[warmly] Y en la orquestra, donde danzaba el coro, hoy una guía reúne a su grupo.
```

### 12 · Dos maquetas, un teatro

Entra hacia 2:45. Guárdalo como `12.mp3`.

```text
[happy] En la época romana de esta colección puedes ver el Teatro ENTERO, el día de una función.

[softly] Aquí, lo que el tiempo ha dejado.

[warmly] Entre una maqueta y la otra hay dos mil años. [short pause] [playfully] Y un paseo de unos pocos minutos.
```
