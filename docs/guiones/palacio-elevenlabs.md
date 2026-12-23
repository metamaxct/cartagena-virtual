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

Cartagena estrena casa: su nuevo AYUNTAMIENTO, el Palacio Consistorial.

Ha costado siete años levantarlo.
```

### 02 · La fachada

Entra hacia 0:14. Guárdalo como `02.mp3`.

```text
Lo proyectó el arquitecto Tomás Rico. Mármol BLANCO sobre un zócalo de granito gris.

El estilo mezcla de todo un poco. Es lo que se llama ECLÉCTICO, con detalles modernistas.

[mischievously] La ciudad quería presumir. [pause] Y presumió.
```

### 03 · Un triángulo con cuatro cúpulas

Entra hacia 0:30. Guárdalo como `03.mp3`.

```text
Desde arriba se descubre su secreto: el edificio es un TRIÁNGULO.

Tres fachadas distintas, una para la plaza, otra para el puerto y otra para el paseo.

Y cuatro cúpulas de ZINC, que brillan como escamas cuando cae la luz.
```

### 04 · El reloj

Entra hacia 0:46. Guárdalo como `04.mp3`.

```text
En la esquina del puerto, la torre del RELOJ. Llegó en octubre de mil novecientos siete, seis meses después de la inauguración.

La campana de las horas es mucho más VIEJA: de mil seiscientos cinco.

Pesa casi una TONELADA. [quietly] Cuando suena, la oye todo el puerto.
```

### 05 · El paseo

Entra hacia 1:04. Guárdalo como `05.mp3`.

```text
Abajo, la gente pasea. Sombreros, sombrillas cerradas y saludos con la cabeza.

El farolero va de farol en farol, y la plaza se enciende poco a POCO.

Las personas son INVENTADAS. Las ganas de ver el edificio nuevo, seguro que no.
```

### 06 · La entrada

Entra hacia 1:20. Guárdalo como `06.mp3`.

```text
Un coche de caballos espera ante la escalinata. [softly] Sube con NOSOTROS.

Unas columnas, una puerta, una luz encendida.

[quietly] Piensa en quien entraba aquí por PRIMERA vez, a pagar un impuesto o a casarse.
```

### 07 · La escalera imperial

Entra hacia 1:35. Guárdalo como `07.mp3`.

```text
[awe] Y aquí está: la gran escalera de MÁRMOL.

Sube por el centro y luego se abre en dos brazos. A eso se le llama escalera IMPERIAL.

Las dos lámparas del arranque y las columnillas de hierro fundido siguen ahí HOY.
```

### 08 · La galería

Entra hacia 1:49. Guárdalo como `08.mp3`.

```text
Arriba, la galería. Los cuadros de barcos los hemos puesto NOSOTROS.

Desde la barandilla se domina la escalera entera, y quién sube con QUIÉN.

[softly] En una ciudad como esta, el mar se cuela en todas las paredes.
```

### 09 · El despacho

Entra hacia 2:04. Guárdalo como `09.mp3`.

```text
[whispers] Con permiso. El alcalde está ESCRIBIENDO.

No sabemos cómo era su despacho en aquel año. Este es una propuesta, tras los ventanales de la torre.

Una pluma, unos papeles [pause] y la ciudad entera al otro lado del CRISTAL.
```

### 10 · Desde el agua

Entra hacia 2:19. Guárdalo como `10.mp3`.

```text
Así lo veían los que llegaban en BARCO: una hilera de ventanas encendidas.

Antes de pisar tierra, ya sabían que esta ciudad iba en SERIO.

El muelle lo hemos acercado, para que quepa en la maqueta.
```

### 11 · Un siglo después

Entra hacia 2:33. Guárdalo como `11.mp3`.

```text
El mármol sufrió con los años y con la sal. A finales del siglo veinte hubo que RESTAURARLO entero.

Las obras duraron más que las de construirlo: de mil novecientos noventa y cinco a dos mil seis.

[softly] Hoy sigue recibiendo a quien llega por el mar. Y se puede entrar a VERLO.
```
