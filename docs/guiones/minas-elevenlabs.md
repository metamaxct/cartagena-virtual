# Las minas romanas de plata: guion para ElevenLabs

Voz: **Cora - Relaxed & Natural** (`Sp57wugtIMQc3lhms94f`). Modelo: **Eleven v4**. Idioma: español de España. Son 12 bloques, uno por escena.

Este archivo sale de `src/diorama/recorridos/minas.js`. Para cambiar una frase, cámbiala allí y ejecuta `node scripts/recorridos-guion.mjs minas`.

## Cómo grabarlo

1. Pega cada bloque por separado y descarga cada uno como 01.mp3, 02.mp3… en una carpeta.
2. Mantén la misma voz y los mismos ajustes en todos los bloques, y pide una sola toma: cada una se cobra. Si ignora las indicaciones o exagera, prueba a mover **Stability** en un solo bloque antes de grabar el resto.
3. Ejecuta `python scripts/recorridos-voz.py minas es --grabado CARPETA`. Une los bloques, busca dónde empieza cada frase y vuelve a sincronizar cámara y subtítulos.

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

### 01 · Un cerro por dentro

Entra hacia 0:01. Guárdalo como `01.mp3`.

```text
[softly] Sierra de Cartagena, unos cien años antes de Cristo.

Hemos cortado el cerro para ver lo que esconde: PLATA.

Esta mina no existió así. Reúne hallazgos de varios lugares.
```

### 02 · La veta

Entra hacia 0:14. Guárdalo como `02.mp3`.

```text
La franja gris es galena: PLOMO, con un poco de plata.

Se arranca a golpes de pico, a la luz de una lucerna.

Dentro hace calor, y el humo de la mecha se queda en el techo.

[curious] Vamos a seguir uno de esos cestos hasta la superficie.
```

### 03 · El torno

Entra hacia 0:31. Guárdalo como `03.mp3`.

```text
Dos hombres empujan la palanca, giran las ruedas y el cesto sube.

La cuerda es de esparto, untada con brea para que dure más.

Este torno se dedujo de unas piezas sueltas. Quizá no era IGUAL.
```

### 04 · El anchurón

Entra hacia 0:46. Guárdalo como `04.mp3`.

```text
[awe] Donde había mucho mineral, vaciaban la montaña.

La mayor de estas salas medía treinta metros de alto.

Los pilares también son mineral. Se dejaban para que el techo NO CAYERA.
```

### 05 · Quién trabajaba aquí

Entra hacia 1:00. Guárdalo como `05.mp3`.

```text
[quietly] Polibio habló de cuarenta mil hombres en estas minas.

Muchos eran esclavos. En la sierra aparecieron cadenas y grilletes.

[sorrowful] De casi ninguno sabemos el nombre. Estas caras son IMAGINADAS.
```

### 06 · El agua

Entra hacia 1:14. Guárdalo como `06.mp3`.

```text
Al cavar tan hondo, aparece el agua, y hay que sacarla.

Aquí la rueda la sube hasta un canal de madera.

Cuentan que aquí se encontró una noria. Su forma es IMAGINADA.
```

### 07 · El pozo

Entra hacia 1:27. Guárdalo como `07.mp3`.

```text
El cesto sale por el pozo. Los tablones forman un hexágono.

Así las paredes no se venían abajo sobre la gente.

[surprised] Uno de los pozos de verdad pasaba de los CIEN METROS.
```

### 08 · A golpes

Entra hacia 1:40. Guárdalo como `08.mp3`.

```text
Fuera, el mineral se machaca sobre piedras llenas de huecos.

Golpe a golpe, todo el día, hasta que parece arena.

Al lado, otros separan a mano lo bueno de la roca que no sirve.
```

### 09 · Lavar y cribar

Entra hacia 1:53. Guárdalo como `09.mp3`.

```text
Luego se criba en agua. Lo que pesa se hunde: es lo que VALE.

Se machacaba y se cribaba varias veces, una tras otra.

Estos calderos de plomo existieron. Para qué servían exactamente, no se sabe.
```

### 10 · El fuego

Entra hacia 2:09. Guárdalo como `10.mp3`.

```text
Los fuelles avivan el horno, y del mineral sale plomo líquido.

Falta separar la plata. Se vuelve a calentar con mucho aire.

[whispers] El plomo se aparta, y al final queda un botón BRILLANTE.
```

### 11 · Los lingotes

Entra hacia 2:23. Guárdalo como `11.mp3`.

```text
El plomo también se vendía, en lingotes de unos treinta y seis kilos.

Llevaban el sello de cada familia, y viajaban en barco.

Muchos han aparecido en el fondo del mar, con su barco hundido.
```

### 12 · La casa y el cerro

Entra hacia 2:36. Guárdalo como `12.mp3`.

```text
Desde esta casa, alguien llevaba las cuentas de la mina.

Es una propuesta: solo quedaban los suelos de losetas.

Según Polibio, la sierra daba a Roma veinticinco mil dracmas al día.

[softly] Y todo empezaba aquí abajo, con un CESTO y una luz pequeña.
```
