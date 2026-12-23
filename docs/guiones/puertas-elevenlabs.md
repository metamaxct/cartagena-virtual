# Puertas del Muelle: guion para ElevenLabs

Voz: **Cora - Relaxed & Natural** (`Sp57wugtIMQc3lhms94f`). Modelo: **Eleven v4**. Idioma: español de España. Son 12 bloques, uno por escena.

Este archivo sale de `src/diorama/recorridos/puertas.js`. Para cambiar una frase, cámbiala allí y ejecuta `node scripts/recorridos-guion.mjs puertas`.

## Cómo grabarlo

1. Pega cada bloque por separado y descarga cada uno como 01.mp3, 02.mp3… en una carpeta.
2. Mantén la misma voz y los mismos ajustes en todos los bloques, y pide una sola toma: cada una se cobra. Si ignora las indicaciones o exagera, prueba a mover **Stability** en un solo bloque antes de grabar el resto.
3. Ejecuta `python scripts/recorridos-voz.py puertas es --grabado CARPETA`. Une los bloques, busca dónde empieza cada frase y vuelve a sincronizar cámara y subtítulos.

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

### 01 · La ciudad y el mar

Entra hacia 0:01. Guárdalo como `01.mp3`.

```text
[softly] Cartagena, mil ochocientos noventa y nueve. Se acaba un siglo.

Entre la ciudad y el puerto se alza una MURALLA. Y en la muralla, una puerta.

Todo lo que llega por mar pasa por AQUÍ.
```

### 02 · Dos arcos

Entra hacia 0:14. Guárdalo como `02.mp3`.

```text
La muralla la mandó construir Carlos tercero, en el siglo dieciocho.

Tenía tres puertas: la de Madrid, la de San José [pause] y esta, la del MUELLE.

Dos arcos iguales, cuatro pilastras y una garita en medio. La conocemos por una FOTOGRAFÍA.
```

### 03 · El escudo

Entra hacia 0:30. Guárdalo como `03.mp3`.

```text
Arriba, un escudo y una lápida. En la foto apenas se DISTINGUEN.

[mischievously] Por eso la lápida tiene trazos sin letras. Preferimos no INVENTAR lo que decía.
```

### 04 · Pasa el carro

Entra hacia 0:41. Guárdalo como `04.mp3`.

```text
[excited] ¡Paso! Un carro de mula cruza bajo el arco, camino del muelle.

Las ruedas retumban y los paseantes se apartan.

Al levantar la cubierta se ven los dos pasos. [quietly] Su interior es una suposición nuestra.
```

### 05 · El cuerpo de guardia

Entra hacia 0:55. Guárdalo como `05.mp3`.

```text
Aquí descansa la guardia: unos camastros, una mesa [pause] y muchas horas por delante.

[quietly] En la garita de fuera, un centinela aguanta de PIE.

Cartagena es plaza MILITAR, y se nota en cada esquina.
```

### 06 · Del lado de la ciudad

Entra hacia 1:09. Guárdalo como `06.mp3`.

```text
Por detrás, la ciudad. De este lado no hemos encontrado NINGUNA imagen.

Las casas altas, con balcones y miradores, sí asoman en las fotos por encima del MURO.

[softly] Desde esas ventanas se veían llegar los barcos.
```

### 07 · Al pie del muro

Entra hacia 1:23. Guárdalo como `07.mp3`.

```text
Al pie del muro hay de todo: un puesto con toldo, una caseta, un pabellón de cristal.

Y la CAPITANÍA, donde se apunta cada barco que entra y cada barco que sale.

El reparto de los edificios sigue una vista antigua del puerto.
```

### 08 · La dársena

Entra hacia 1:39. Guárdalo como `08.mp3`.

```text
En la dársena se mecen las barcas de vela LATINA.

Estaba donde hoy está la plaza de los Héroes de Cavite. [curious] Sí: donde ahora se pasea, había AGUA.

La hemos encogido un poco, para que quepa en la maqueta.

En los escalones, los pescadores repasan sus redes.
```

### 09 · El esparto, otra vez

Entra hacia 1:57. Guárdalo como `09.mp3`.

```text
Fíjate en las espuertas. Son de ESPARTO, como hace dos mil años.

Se llenan, se pesan y vuelta a EMPEZAR.

Aquí se carga y se descarga a MANO. Cada bulto tiene detrás una espalda.
```

### 10 · El falucho

Entra hacia 2:10. Guárdalo como `10.mp3`.

```text
Un falucho acaba de atracar en el muelle de Alfonso doce, inaugurado en mil ochocientos setenta y siete.

Dos hombres giran el torno, y la carga VUELA hasta tierra.

La grúa y el barco los hemos imaginado, siguiendo los de las fotos.
```

### 11 · Un respiro

Entra hacia 2:26. Guárdalo como `11.mp3`.

```text
[softly] Y para quien no trabaja, el quiosco. Un refresco, un poco de sombra y un ACORDEÓN.

La melodía es NUESTRA. El quiosco de cúpula se ve en las imágenes del puerto.
```

### 12 · Abrir la ciudad

Entra hacia 2:38. Guárdalo como `12.mp3`.

```text
[sorrowful] A esta puerta le queda MUY poco.

A comienzos del siglo veinte la derribaron, para abrir la ciudad al puerto.

Las fuentes no se ponen de acuerdo en el año.

[softly] La ciudad ganó el mar. Y perdió su PUERTA.
```
