# El bombardeo de las cuatro horas: guion para ElevenLabs

Voz: **Cora - Relaxed & Natural** (`Sp57wugtIMQc3lhms94f`). Modelo: **Eleven v4**. Idioma: español de España. Son 11 bloques, uno por escena.

Este archivo sale de `src/diorama/recorridos/bombardeo.js`. Para cambiar una frase, cámbiala allí y ejecuta `node scripts/recorridos-guion.mjs bombardeo`.

## Cómo grabarlo

1. Pega cada bloque por separado y descarga cada uno como 01.mp3, 02.mp3… en una carpeta.
2. Mantén la misma voz y los mismos ajustes en todos los bloques, y pide una sola toma: cada una se cobra. Si ignora las indicaciones o exagera, prueba a mover **Stability** en un solo bloque antes de grabar el resto.
3. Ejecuta `python scripts/recorridos-voz.py bombardeo es --grabado CARPETA`. Une los bloques, busca dónde empieza cada frase y vuelve a sincronizar cámara y subtítulos.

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

### 01 · Una plaza a oscuras

Entra hacia 0:01. Guárdalo como `01.mp3`.

```text
[softly] Cartagena, veinticinco de noviembre de mil novecientos treinta y seis. Son las nueve de la noche.

[quietly] España lleva cuatro meses en guerra civil, y la ciudad lleva más de tres horas bajo las bombas.

Se recuerda como el bombardeo de las CUATRO HORAS.
```

### 02 · El socavón

Entra hacia 0:17. Guárdalo como `02.mp3`.

```text
Esta es la plaza del Risueño. Aquí cayó una bomba y abrió un gran socavón.

[softly] Los vecinos salen en una pausa, con faroles y palas, a ver a quién hace falta ayudar.

Junto al borde quedan los hierros de una bicicleta. Se ven en una fotografía de aquellos días.
```

### 03 · El cine Sport

Entra hacia 0:35. Guárdalo como `03.mp3`.

```text
Enfrente estaba el cine Sport. [pause] Una noche cualquiera, aquí habría cola.

Su nombre se lee en las fotos; el resto de la fachada es una interpretación.
```

### 04 · La casa hundida

Entra hacia 0:46. Guárdalo como `04.mp3`.

```text
[sorrowful] Una casa ha quedado abierta: se ven los colores de cada habitación.

Recuerda la que se hundió muy cerca, en el arco de la Caridad. Aquí la hemos acercado a la plaza.

[softly] Arriba, sobre un trozo de suelo, sigue la cama.
```

### 05 · La camilla

Entra hacia 1:01. Guárdalo como `05.mp3`.

```text
Dos hombres llevan a un herido hasta una camioneta. Los hospitales también están en peligro.

[slowly] En el de la Caridad cayó una bomba delante y otra dentro.

La gente de la maqueta es inventada. No retrata a nadie.
```

### 06 · Un cubo de arena

Entra hacia 1:15. Guárdalo como `06.mp3`.

```text
Primero cayeron bombas explosivas. Después, sobre todo incendiarias: pequeñas, de un kilo, y a cientos.

Con agua podían avivarse. Lo más seguro era taparlas con ARENA.
```

### 07 · La sirena

Entra hacia 1:27. Guárdalo como `07.mp3`.

```text
[quietly] Escucha. [pause] La sirena otra vez.

Se apagan los faroles. Cada uno corre al portal o al sótano más cercano.

[slowly] En unos segundos, la plaza se queda vacía.
```

### 08 · El cielo

Entra hacia 1:39. Guárdalo como `08.mp3`.

```text
Llegan los Junkers de la Legión Cóndor, enviada por la Alemania nazi en apoyo de los sublevados.

Eran unos veinte aviones y volvían por turnos. Los hemos bajado mucho para que se vean.

Buscaban la flota. [pause] Pero trece barcos habían salido del puerto una hora antes.

[softly] La luna estaba casi llena. Aquella noche, la luz no ayudaba.
```

### 09 · El sótano

Entra hacia 2:01. Guárdalo como `09.mp3`.

```text
Bajo una casa, un sótano hace de refugio. En algunas se bajaba por una trampilla.

Los grandes refugios excavados en la roca, como los de la calle Gisbert, todavía no existían.

[whispers] Un candil, un banco, un niño de pecho. [pause] Y esperar.

[quietly] Muchos no salieron hasta pasadas las nueve y media, cuando todo acabó.
```

### 10 · Hacia la calle Gisbert

Entra hacia 2:22. Guárdalo como `10.mp3`.

```text
Las bombas cayeron en toda la ciudad: la estación, el Arsenal, San Antón, Santa Lucía.

Esa misma noche, muchas familias se marcharon con lo que pudieron cargar.
```

### 11 · La memoria

Entra hacia 2:34. Guárdalo como `11.mp3`.

```text
[sorrowful] ¿Cuántos murieron? Un estudio del Archivo Municipal cuenta dieciséis. Otras fuentes, cincuenta y ocho.

En toda la guerra, la ciudad sufrió más de cien bombardeos.

[softly] Noventa años después, esta plaza sigue aquí, con sus terrazas y sus niños.

[slowly] Mirarla una noche así es una forma de no olvidarlos.
```
