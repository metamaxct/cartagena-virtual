# El hundimiento del Castillo de Olite: guion para ElevenLabs

Voz: **Cora - Relaxed & Natural** (`Sp57wugtIMQc3lhms94f`). Modelo: **Eleven v4**. Idioma: español de España. Son 13 bloques, uno por escena.

Este archivo sale de `src/diorama/recorridos/olite.js`. Para cambiar una frase, cámbiala allí y ejecuta `node scripts/recorridos-guion.mjs olite`.

## Cómo grabarlo

1. Pega cada bloque por separado y descarga cada uno como 01.mp3, 02.mp3… en una carpeta.
2. Mantén la misma voz y los mismos ajustes en todos los bloques, y pide una sola toma: cada una se cobra. Si ignora las indicaciones o exagera, prueba a mover **Stability** en un solo bloque antes de grabar el resto.
3. Ejecuta `python scripts/recorridos-voz.py olite es --grabado CARPETA`. Une los bloques, busca dónde empieza cada frase y vuelve a sincronizar cámara y subtítulos.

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

### 01 · Un barco solo

Entra hacia 0:01. Guárdalo como `01.mp3`.

```text
[softly] Cartagena, siete de marzo de mil novecientos treinta y nueve. Se acerca el mediodía.

Un carguero lento viene hacia el puerto. Es el CASTILLO DE OLITE.

[quietly] La guerra está a punto de terminar.
```

### 02 · El Castillo de Olite

Entra hacia 0:15. Guárdalo como `02.mp3`.

```text
Mide ciento diez metros. Se terminó en Róterdam, dieciocho años antes, y ha tenido otros cuatro nombres.

Forma parte de una expedición franquista de unos treinta barcos, enviada a apoyar una sublevación en la ciudad.

[slowly] Pero la sublevación ha fracasado, y los demás han recibido la orden de volver.
```

### 03 · La radio callada

Entra hacia 0:37. Guárdalo como `03.mp3`.

```text
El Castillo de Olite lleva la radio averiada. [pause] Nadie a bordo sabe que la ciudad ha cambiado de manos.

Salió ayer de Castellón. Es lento y navega solo, sin nadie que pueda avisarle.
```

### 04 · La bodega

Entra hacia 0:52. Guárdalo como `04.mp3`.

```text
Lleva más de dos mil hombres, repartidos por la cubierta y las bodegas.

Hemos abierto el costado para verlos. Muchos venían de Galicia, y en realidad iban mucho más apretados.
```

### 05 · La Parajola

Entra hacia 1:05. Guárdalo como `05.mp3`.

```text
Las baterías de la costa vuelven a estar en manos republicanas. Esta es La Parajola.

Tiene un aire egipcio, con dos pilonos en la entrada y cañones de largo alcance.

Está a casi cinco kilómetros. En la maqueta la hemos puesto aparte, en su propia peana.
```

### 06 · El aviso

Entra hacia 1:23. Guárdalo como `06.mp3`.

```text
Un pescador que lo vio contó que el primer disparo cayó al agua, como un aviso.

El barco giró hacia mar abierto. [pause] El segundo alcanzó el puente; el tercero, la parte de proa.
```

### 07 · El hundimiento

Entra hacia 1:38. Guárdalo como `07.mp3`.

```text
[sorrowful] Hubo una explosión enorme. Se partió en dos y se hundió en pocos minutos.

[softly] La cifra más repetida es de mil cuatrocientos setenta y seis muertos.

No hubo en toda la guerra otro barco con tantas víctimas.

En la maqueta no se ve la explosión. Solo el humo, y lo que vino después.
```

### 08 · Bajo el agua

Entra hacia 1:59. Guárdalo como `08.mp3`.

```text
Quedó en el fondo, a unos veinticuatro metros. La postura de las dos mitades es una interpretación.
```

### 09 · Los palos

Entra hacia 2:07. Guárdalo como `09.mp3`.

```text
[softly] Los palos quedaron fuera del agua. A ellos se agarraron algunos hombres.

Los pescadores salieron a buscarlos. Uno de los patrones, Jaime Gallén, contó que hizo SIETE VIAJES.
```

### 10 · A la deriva

Entra hacia 2:20. Guárdalo como `10.mp3`.

```text
Recogió a hombres del palo y de un bote a la deriva, mientras aún caían proyectiles.

En aquel bote iba un capitán con una pierna rota. Los subió a todos.
```

### 11 · La isla

Entra hacia 2:32. Guárdalo como `11.mp3`.

```text
En las rocas de Escombreras esperaban unos doscientos. El último viaje terminó a las dos de la madrugada.

[warmly] En el faro, Carmen Hevia, la mujer del torrero, curó a los heridos que llegaban.
```

### 12 · Las velas en el suelo

Entra hacia 2:46. Guárdalo como `12.mp3`.

```text
Al llegar a tierra, Gallén tendió las velas de su barca para que los náufragos no se sentaran en el suelo.

En un almacén se improvisó un puesto de socorro.

[quietly] Habían venido como enemigos. Aquel día eran náufragos.
```

### 13 · Memoria

Entra hacia 3:01. Guárdalo como `13.mp3`.

```text
El barco se desguazó años después. La gente de esta maqueta es inventada y no retrata a nadie.

[softly] La guerra terminó veinticinco días más tarde.
```
