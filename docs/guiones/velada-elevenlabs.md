# La Velada Marítima: guion para ElevenLabs

Voz: **Cora - Relaxed & Natural** (`Sp57wugtIMQc3lhms94f`). Modelo: **Eleven v4**. Idioma: español de España. Son 14 bloques, uno por escena.

Este archivo sale de `src/diorama/recorridos/velada.js`. Para cambiar una frase, cámbiala allí y ejecuta `node scripts/recorridos-guion.mjs velada`.

## Cómo grabarlo

1. Pega cada bloque por separado y descarga cada uno como 01.mp3, 02.mp3… en una carpeta.
2. Mantén la misma voz y los mismos ajustes en todos los bloques, y pide una sola toma: cada una se cobra. Si ignora las indicaciones o exagera, prueba a mover **Stability** en un solo bloque antes de grabar el resto.
3. Ejecuta `python scripts/recorridos-voz.py velada es --grabado CARPETA`. Une los bloques, busca dónde empieza cada frase y vuelve a sincronizar cámara y subtítulos.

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

### 01 · Una noche de julio

Entra hacia 0:01. Guárdalo como `01.mp3`.

```text
[warmly] Hace calor, es tarde y nadie tiene SUEÑO. Media Cartagena está sentada en el muelle.

Veinticinco de julio de mil novecientos SETENTA Y DOS. Hoy se cierran las fiestas con la Velada Marítima.
```

### 02 · Carrozas que flotan

Entra hacia 0:15. Guárdalo como `02.mp3`.

```text
Imagina una cabalgata. Ahora quítale la calle y ponla sobre el AGUA.

Barcazas llenas de BOMBILLAS dan vueltas a la dársena. Se hace, con sus parones, desde mil ochocientos noventa y tres.

La gente trae la cena, las sillas y a los ABUELOS. Se viene a mirar, y a que te vean.
```

### 03 · Premio de honor

Entra hacia 0:36. Guárdalo como `03.mp3`.

```text
Esta noche hay PREMIOS. El de honor se lo lleva «Carnaval en Venecia».

[playfully] Puente, góndola y máscara. Venecia, pero con mejor TEMPERATURA.

Delante, casi a oscuras, una lancha tira del DECORADO.
```

### 04 · El primer premio

Entra hacia 0:51. Guárdalo como `04.mp3`.

```text
El primer premio es para «AQUARIUM». Una pecera gigante, navegando.

Peces por dentro y mar por FUERA. Alguien se divirtió mucho pensándolo.
```

### 05 · Un molino en el mar

Entra hacia 1:03. Guárdalo como `05.mp3`.

```text
Otros años se vieron MOLINOS, cisnes…

…y hasta una pagoda con su serpiente. Todo hecho para durar UNA NOCHE.
```

### 06 · «Río Tajo»

Entra hacia 1:13. Guárdalo como `06.mp3`.

```text
Y esta es la grande. La «RÍO TAJO», la del Ayuntamiento. No compite: solo quiere lucirse.

Es un vapor del MISISIPI, con sus chimeneas, su cúpula de luz y su rueda de mentira.

Tres pisos de galerías blancas. De lejos parece hecha de AZÚCAR.
```

### 07 · Cien personas a bordo

Entra hacia 1:32. Guárdalo como `07.mp3`.

```text
A bordo van unas CIEN personas. Saludan, y desde tierra les contestan.

[softly] Son más de las que CABEN.
```

### 08 · Por el micrófono

Entra hacia 1:40. Guárdalo como `08.mp3`.

```text
En la tribuna, las autoridades. Acaban de leer los PREMIOS.

Aplausos, el MICRÓFONO que pita, lo de siempre. Se acerca la medianoche.
```

### 09 · La segunda vuelta

Entra hacia 1:51. Guárdalo como `09.mp3`.

```text
En primera fila, los que mejor VEN.

Llevan horas esperando. Y todavía SEÑALAN cada barco como si fuera el primero.

Y vuelve la «Río Tajo». Pasa ante la tribuna por SEGUNDA vez.
```

### 10 · Hacia el muelle

Entra hacia 2:05. Guárdalo como `10.mp3`.

```text
[softly] Empieza DESPACIO. Se inclina un poco hacia el muelle. Un poco más.

[softly] Se oye un CRUJIDO.
```

### 11 · Al agua todos los barcos

Entra hacia 2:13. Guárdalo como `11.mp3`.

```text
[softly] La barcaza ha volcado. Y todo lo que FLOTA en el puerto acude a la vez.

Lanchas, botes, remolcadores. La Marina, los BUZOS y vecinos que no lo pensaron.
```

### 12 · Una mano y una manta

Entra hacia 2:26. Guárdalo como `12.mp3`.

```text
En la orilla, una mano para subir y una MANTA.

Nadie pregunta de quién es la CHAQUETA que lleva puesta.

El muelle, que era una fiesta, se llena de ambulancias y coches de BOMBEROS.
```

### 13 · Diez personas

Entra hacia 2:39. Guárdalo como `13.mp3`.

```text
[softly] Murieron DIEZ personas. Dos días después, la ciudad las despidió en Santa María.

¿Por qué volcó? Se habló de demasiada gente, de unas tablas. No conocemos ningún INFORME oficial.
```

### 14 · No volvió

Entra hacia 2:53. Guárdalo como `14.mp3`.

```text
La Velada Marítima no se ha vuelto a CELEBRAR.

Quedaron las fotos, y la memoria de quien estuvo ALLÍ.

[softly] Si paseas de noche por este muelle, ACUÉRDATE de ellos. Y de todos los que se echaron al agua.
```
