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

[warmly] Entre la ciudad y el puerto se alza una MURALLA. Y en la muralla, una puerta.

[dramatically] Todo lo que llega por mar pasa por aquí.
```

### 02 · Dos arcos

Entra hacia 0:15. Guárdalo como `02.mp3`.

```text
La muralla la mandó construir Carlos tercero, en el siglo dieciocho.

Tenía tres puertas: la de Madrid, la de San José [short pause] [happy] y esta, la del MUELLE.

[warmly] Dos arcos iguales, cuatro pilastras y una garita en medio. [curious] La conocemos por una fotografía.
```

### 03 · El escudo

Entra hacia 0:33. Guárdalo como `03.mp3`.

```text
Arriba, un escudo y una lápida. En la foto apenas se distinguen.

[playfully] Por eso la lápida tiene trazos sin letras. Preferimos no INVENTAR lo que decía.
```

### 04 · Pasa el carro

Entra hacia 0:45. Guárdalo como `04.mp3`.

```text
[excited] ¡Paso! Un carro de mula cruza bajo el arco, camino del muelle.

Las ruedas retumban y los paseantes se apartan.

[warmly] Al levantar la cubierta se ven los dos pasos. [playfully] Su interior es una suposición nuestra.
```

### 05 · El cuerpo de guardia

Entra hacia 0:59. Guárdalo como `05.mp3`.

```text
Aquí descansa la guardia: unos camastros, una mesa [short pause] [sighs] y muchas horas por delante.

[softly] En la garita de fuera, un centinela aguanta de pie.

[warmly] Cartagena es plaza militar, y se nota en cada esquina.
```

### 06 · Del lado de la ciudad

Entra hacia 1:15. Guárdalo como `06.mp3`.

```text
[curious] Por detrás, la ciudad. De este lado no hemos encontrado NINGUNA imagen.

[warmly] Las casas altas, con balcones y miradores, sí asoman en las fotos por encima del muro.

[softly] Desde esas ventanas se veían llegar los barcos.
```

### 07 · Al pie del muro

Entra hacia 1:31. Guárdalo como `07.mp3`.

```text
[happy] Al pie del muro hay de todo: un puesto con toldo, una caseta, un pabellón de cristal.

[warmly] Y la Capitanía, donde se apunta cada barco que entra y cada barco que sale.

El reparto de los edificios sigue una vista antigua del puerto.
```

### 08 · La dársena

Entra hacia 1:47. Guárdalo como `08.mp3`.

```text
[softly] En la dársena se mecen las barcas de vela latina.

[warmly] Estaba donde hoy está la plaza de los Héroes de Cavite. [surprised] Sí: donde ahora se pasea, había AGUA.

[playfully] La hemos encogido un poco, para que quepa en la maqueta.

[warmly] En los escalones, los pescadores repasan sus redes.
```

### 09 · El esparto, otra vez

Entra hacia 2:05. Guárdalo como `09.mp3`.

```text
[curious] Fíjate en las espuertas. Son de ESPARTO, como hace dos mil años.

[sighs] Se llenan, se pesan y vuelta a empezar.

[warmly] Aquí se carga y se descarga a MANO. Cada bulto tiene detrás una espalda.
```

### 10 · El falucho

Entra hacia 2:20. Guárdalo como `10.mp3`.

```text
Un falucho acaba de atracar en el muelle de Alfonso doce, inaugurado en mil ochocientos setenta y siete.

[excited] Dos hombres giran el torno, y la carga vuela hasta tierra.

[warmly] La grúa y el barco los hemos imaginado, siguiendo los de las fotos.
```

### 11 · Un respiro

Entra hacia 2:35. Guárdalo como `11.mp3`.

```text
[happy] Y para quien no trabaja, el quiosco. Un refresco, un poco de sombra y un acordeón.

[playfully] La melodía es nuestra. [warmly] El quiosco de cúpula se ve en las imágenes del puerto.
```

### 12 · Abrir la ciudad

Entra hacia 2:47. Guárdalo como `12.mp3`.

```text
[sorrowful] A esta puerta le queda MUY poco.

[warmly] A comienzos del siglo veinte la derribaron, para abrir la ciudad al puerto.

[playfully] Las fuentes no se ponen de acuerdo en el año.

[happy] La ciudad ganó el mar. [sorrowful] Y perdió su puerta.
```
