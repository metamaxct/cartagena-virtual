# Palacio Consistorial: guion para ElevenLabs

Voz: **Cora - Relaxed & Natural** (`Sp57wugtIMQc3lhms94f`). Modelo: **Eleven v4**. Idioma: español de España. Son 11 bloques, uno por escena.

Este archivo sale de `src/diorama/recorridos/palacio.js`. Para cambiar una frase, cámbiala allí y ejecuta `node scripts/recorridos-guion.mjs palacio`.

## Cómo grabarlo

1. Pega cada bloque por separado y descarga cada uno como 01.mp3, 02.mp3… en una carpeta.
2. Mantén la misma voz y los mismos ajustes en todos los bloques, y pide una sola toma: cada una se cobra. Si ignora las indicaciones o exagera, prueba a mover **Stability** en un solo bloque antes de grabar el resto.
3. Ejecuta `python scripts/recorridos-voz.py palacio es --grabado CARPETA`. Une los bloques, busca dónde empieza cada frase y vuelve a sincronizar cámara y subtítulos.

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

### 01 · Anochece en el puerto

Entra hacia 0:01. Guárdalo como `01.mp3`.

```text
[softly] Hacia mil novecientos ocho. Anochece, y se encienden las farolas.

[happy] Cartagena estrena casa: su nuevo AYUNTAMIENTO, el Palacio Consistorial.

[warmly] Ha costado siete años levantarlo.
```

### 02 · La fachada

Entra hacia 0:15. Guárdalo como `02.mp3`.

```text
Lo proyectó el arquitecto Tomás Rico. Mármol blanco sobre un zócalo de granito gris.

El estilo mezcla de todo un poco. Es lo que se llama ecléctico, con detalles modernistas.

La ciudad quería presumir. [short pause] [chuckles] Y presumió.
```

### 03 · Un triángulo con cuatro cúpulas

Entra hacia 0:33. Guárdalo como `03.mp3`.

```text
[curious] Desde arriba se descubre su secreto: el edificio es un TRIÁNGULO.

[warmly] Tres fachadas distintas, una para la plaza, otra para el puerto y otra para el paseo.

[awe] Y cuatro cúpulas de zinc, que brillan como escamas cuando cae la luz.
```

### 04 · El reloj

Entra hacia 0:50. Guárdalo como `04.mp3`.

```text
En la esquina del puerto, la torre del reloj. Llegó en octubre de mil novecientos siete, seis meses después de la inauguración.

[surprised] La campana de las horas es mucho más VIEJA: de mil seiscientos cinco.

[warmly] Pesa casi una tonelada. [softly] Cuando suena, la oye todo el puerto.
```

### 05 · El paseo

Entra hacia 1:10. Guárdalo como `05.mp3`.

```text
[happy] Abajo, la gente pasea. Sombreros, sombrillas cerradas y saludos con la cabeza.

[softly] El farolero va de farol en farol, y la plaza se enciende poco a poco.

[warmly] Las personas son inventadas. [playfully] Las ganas de ver el edificio nuevo, seguro que no.
```

### 06 · La entrada

Entra hacia 1:28. Guárdalo como `06.mp3`.

```text
Un coche de caballos espera ante la escalinata. [happy] Sube con nosotros.

[softly] Unas columnas, una puerta, una luz encendida.

[warmly] Piensa en quien entraba aquí por primera vez, [playfully] a pagar un impuesto o a casarse.
```

### 07 · La escalera imperial

Entra hacia 1:44. Guárdalo como `07.mp3`.

```text
[awe] Y aquí está: la gran escalera de MÁRMOL.

[warmly] Sube por el centro y luego se abre en dos brazos. A eso se le llama escalera imperial.

[happy] Las dos lámparas del arranque y las columnillas de hierro fundido siguen ahí hoy.
```

### 08 · La galería

Entra hacia 1:59. Guárdalo como `08.mp3`.

```text
Arriba, la galería. [playfully] Los cuadros de barcos los hemos puesto nosotros.

[warmly] Desde la barandilla se domina la escalera entera, [playfully] y quién sube con QUIÉN.

[softly] En una ciudad como esta, el mar se cuela en todas las paredes.
```

### 09 · El despacho

Entra hacia 2:16. Guárdalo como `09.mp3`.

```text
[whispers] Con permiso. El alcalde está escribiendo.

[warmly] No sabemos cómo era su despacho en aquel año. Este es una propuesta, tras los ventanales de la torre.

[softly] Una pluma, unos papeles [short pause] y la ciudad entera al otro lado del cristal.
```

### 10 · Desde el agua

Entra hacia 2:32. Guárdalo como `10.mp3`.

```text
Así lo veían los que llegaban en barco: una hilera de ventanas encendidas.

[dramatically] Antes de pisar tierra, ya sabían que esta ciudad iba en SERIO.

[playfully] El muelle lo hemos acercado, para que quepa en la maqueta.
```

### 11 · Un siglo después

Entra hacia 2:46. Guárdalo como `11.mp3`.

```text
[sorrowful] El mármol sufrió con los años y con la sal. [warmly] A finales del siglo veinte hubo que restaurarlo entero.

[surprised] Las obras duraron más que las de construirlo: de mil novecientos noventa y cinco a dos mil seis.

[warmly] Hoy sigue recibiendo a quien llega por el mar. [happy] Y se puede entrar a verlo.
```
