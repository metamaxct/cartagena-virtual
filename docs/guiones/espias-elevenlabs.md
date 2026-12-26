# Espías en el puerto: guion para ElevenLabs

Voz: **Cora - Relaxed & Natural** (`Sp57wugtIMQc3lhms94f`). Modelo: **Eleven v4**. Idioma: español de España. Son 13 bloques, uno por escena.

Este archivo sale de `src/diorama/recorridos/espias.js`. Para cambiar una frase, cámbiala allí y ejecuta `node scripts/recorridos-guion.mjs espias`.

## Cómo grabarlo

1. Pega cada bloque por separado y descarga cada uno como 01.mp3, 02.mp3… en una carpeta.
2. Mantén la misma voz y los mismos ajustes en todos los bloques, y pide una sola toma: cada una se cobra. Si ignora las indicaciones o exagera, prueba a mover **Stability** en un solo bloque antes de grabar el resto.
3. Ejecuta `python scripts/recorridos-voz.py espias es --grabado CARPETA`. Une los bloques, busca dónde empieza cada frase y vuelve a sincronizar cámara y subtítulos.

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

### 01 · Una visita inesperada

Entra hacia 0:01. Guárdalo como `01.mp3`.

```text
[softly] Imagina que bajas al puerto una mañana y te encuentras un SUBMARINO DE GUERRA alemán.

Pasó aquí, el veintiuno de junio de mil novecientos DIECISÉIS. Media Europa está en guerra. España, no.
```

### 02 · El U-35

Entra hacia 0:15. Guárdalo como `02.mp3`.

```text
Es el U TREINTA Y CINCO. Sesenta y cinco metros de largo y treinta y cinco hombres dentro.

Ha entrado de madrugada y se ha pegado al ROMA, un mercante alemán refugiado aquí desde que empezó la guerra.
```

### 03 · Agua sube, cajas bajan

Entra hacia 0:28. Guárdalo como `03.mp3`.

```text
Carga agua dulce. Y descarga unas TREINTA cajas.

[curious] ¿Qué llevan? Medicinas, se dijo: QUININA. Un estudio reciente cree que eran explosivos.
```

### 04 · Correo urgente

Entra hacia 0:40. Guárdalo como `04.mp3`.

```text
Lo que sí consta es esto: una CARTA. La envía el káiser de Alemania al rey de España.

[playfully] Hay carteros más DISCRETOS, desde luego.
```

### 05 · Nadie se lo quiere perder

Entra hacia 0:51. Guárdalo como `05.mp3`.

```text
La noticia VUELA. Los fotógrafos alquilan botes y el muelle se llena.

El vicecónsul británico, en cambio, no hace fotos. PROTESTA.
```

### 06 · Vigilado de cerca

Entra hacia 1:02. Guárdalo como `06.mp3`.

```text
Hacia las diez lo mueven al costado del CATALUÑA, un crucero español. Construido, por cierto, en Cartagena.

Así queda claro quién manda en este PUERTO.
```

### 07 · Souvenir de guerra

Entra hacia 1:13. Guárdalo como `07.mp3`.

```text
[awe] Y ahora, lo increíble: dejan SUBIR a verlo. Los marinos regalan tarjetas firmadas.

Esa misma tarde ya se vendían POSTALES del submarino. En mil novecientos dieciséis. Sin móvil.

Antes de veinticuatro horas, de madrugada, SE FUE.
```

### 08 · Una casa con dos trabajos

Entra hacia 1:32. Guárdalo como `08.mp3`.

```text
¿Y quién lo organizaba desde tierra? El consulado hacía papeles por la mañana y otras cosas DESPUÉS.

La CASA DEL CÓNSUL de la Muralla del Mar recuerda a uno posterior. La de entonces no la hallamos: montamos UNA, sin fachada.
```

### 09 · El cónsul que era capitán

Entra hacia 1:48. Guárdalo como `09.mp3`.

```text
Hacía de cónsul Nikolaus MEYER. ¿Su otro oficio? Capitán del Roma, el barco del puerto.

Desde ventanas como estas se apunta qué barco ENTRA, cuál sale y con qué carga.
```

### 10 · Mensajes en clave

Entra hacia 2:02. Guárdalo como `10.mp3`.

```text
Después se pone en CLAVE y se manda. En esta guerra, un dato puede hundir un barco.

Por aquí pasó un joven espía, Wilhelm CANARIS. Se escondió dos semanas en el Roma y huyó en submarino.

Años más tarde dirigiría el espionaje militar de HITLER.
```

### 11 · Cala Salitrona

Entra hacia 2:20. Guárdalo como `11.mp3`.

```text
[whispers] Febrero de mil novecientos diecisiete. El submarino VUELVE, esta vez sin público.

Deja a dos hombres en esta cala y unas cajas en el fondo, marcadas con BOYAS. Plan perfecto.

[mischievously] Perfecto hasta que amanece y pasan unos PASTORES. Los pastores se fijan en todo.
```

### 12 · Lo que había abajo

Entra hacia 2:40. Guárdalo como `12.mp3`.

```text
Avisan a la Guardia Civil, y los BUZOS de la Armada bajan a mirar.

Y ahí siguen, donde las DEJARON: una caja, otra y otra más.

Suben las cajas y las abren: MIL SETECIENTOS tubos de explosivo, detonadores y bombas de latón.
```

### 13 · Neutrales, más o menos

Entra hacia 2:58. Guárdalo como `13.mp3`.

```text
Hubo varios detenidos, entre ellos el cónsul CAPITÁN. Nunca llegaron a juzgarlos.

España no entró en la guerra. Pero la guerra sí entró en CARTAGENA.

[softly] Y la descubrieron los de siempre: los que MADRUGAN.
```
