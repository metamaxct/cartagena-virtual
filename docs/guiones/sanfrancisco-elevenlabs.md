# La plaza de San Francisco: guion para ElevenLabs

Voz: **Cora - Relaxed & Natural** (`Sp57wugtIMQc3lhms94f`). Modelo: **Eleven v4**. Idioma: español de España. Son 13 bloques, uno por escena.

Este archivo sale de `src/diorama/recorridos/sanfrancisco.js`. Para cambiar una frase, cámbiala allí y ejecuta `node scripts/recorridos-guion.mjs sanfrancisco`.

## Cómo grabarlo

1. Pega cada bloque por separado y descarga cada uno como 01.mp3, 02.mp3… en una carpeta.
2. Mantén la misma voz y los mismos ajustes en todos los bloques, y pide una sola toma: cada una se cobra. Si ignora las indicaciones o exagera, prueba a mover **Stability** en un solo bloque antes de grabar el resto.
3. Ejecuta `python scripts/recorridos-voz.py sanfrancisco es --grabado CARPETA`. Une los bloques, busca dónde empieza cada frase y vuelve a sincronizar cámara y subtítulos.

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

### 01 · La Glorieta

Entra hacia 0:01. Guárdalo como `01.mp3`.

```text
[softly] Muchos cartageneros la llaman la GLORIETA. Es la plaza de San Francisco.

[curious] Parece una plaza tranquila. Pero ha tenido otras TRES vidas.
```

### 02 · Bajo los ficus

Entra hacia 0:11. Guárdalo como `02.mp3`.

```text
[awe] Lo primero son ellos: cuatro FICUS enormes.

Mira las raíces: salen del tronco como paredes, y otras cuelgan de las ramas buscando el suelo.

Una guía dice que se plantaron en mil novecientos treinta. Desde entonces, la plaza vive a su sombra.
```

### 03 · La Casa Maestre

Entra hacia 0:30. Guárdalo como `03.mp3`.

```text
[excited] Y ahora, la fachada que todos fotografían: la CASA MAESTRE, de mil novecientos seis.

La encargó José Maestre. La proyectó Marceliano Coquillat y dirigió la obra Víctor Beltrí.

[playfully] ¿Te suena a Barcelona? Se inspira en la Casa Calvet, de Gaudí.
```

### 04 · Piedra que se ondula

Entra hacia 0:47. Guárdalo como `04.mp3`.

```text
Arriba, la fachada termina en curvas. Y en el centro, el mirador reúne toda la filigrana.

Después de la guerra la compró un BANCO. Por dentro se vació, pero esta piel se salvó.
```

### 05 · Las vecinas

Entra hacia 1:01. Guárdalo como `05.mp3`.

```text
[warmly] A su izquierda, la Casa Gorguera: balcones de hierro y miradores blancos.

Y cerrando la plaza por el oeste, los antiguos Almacenes LATORRE, con sus grandes huecos de tienda.
```

### 06 · Isidoro Máiquez

Entra hacia 1:13. Guárdalo como `06.mp3`.

```text
[warmly] Este señor de bronce es Isidoro MÁIQUEZ, actor y cartagenero.

Lo hizo el escultor José Ortells, discípulo de Benlliure. Bronce sobre mármol.

[playfully] Pero no siempre estuvo aquí, bajo el ficus. Enseguida lo verás.
```

### 07 · Un romano sin cabeza

Entra hacia 1:29. Guárdalo como `07.mp3`.

```text
[curious] Al otro lado hay un romano. ¿Y la cabeza?

Es una copia fiel: el original apareció ASÍ, muy cerca de aquí, en la curia del foro.

La talló Jorge Aznar en mármol de Macael. Representa a AUGUSTO, con toga y el manto sobre la cabeza.
```

### 08 · La plaza de Roma

Entra hacia 1:46. Guárdalo como `08.mp3`.

```text
[awe] Vamos a bajar tres metros. Y casi DOS MIL AÑOS. Este era el foro de la ciudad.

Al norte, en alto, el templo. Alrededor, pórticos, tiendas y la curia.

Aquí se rezaba, se votaba y se compraba. Una plaza, IGUAL que hoy.
```

### 09 · Los franciscanos

Entra hacia 2:06. Guárdalo como `09.mp3`.

```text
En mil quinientos cincuenta y dos se levantó aquí un CONVENTO. De él le viene el nombre.

Duró casi tres siglos. En mil ochocientos treinta y cinco se cerró, como tantos otros.

Quedó abandonado, hasta que el solar se allanó. Y la ciudad ganó una PLAZA.
```

### 10 · El jardín de 1900

Entra hacia 2:24. Guárdalo como `10.mp3`.

```text
[happy] A finales del siglo diecinueve ya era un jardín, con paseos en cruz y una VERJA alrededor.

Sus primeras farolas fueron de aceite, sobre columnas de mármol de otro convento.

[playfully] Aquí nadie tiraba nada.
```

### 11 · Mayo de 1927

Entra hacia 2:38. Guárdalo como `11.mp3`.

```text
[excited] Mayo de mil novecientos veintisiete. ¡Ahí está Máiquez! Recién puesto, en pleno CENTRO.

Al año siguiente quitaron la verja. En la guerra, bajo la plaza se excavaron REFUGIOS contra las bombas.
```

### 12 · El suelo que cuenta

Entra hacia 2:52. Guárdalo como `12.mp3`.

```text
[warmly] Volvemos a hoy. Una reforma, entre dos mil doce y dos mil catorce, sacó de aquí los coches.

Junto a los ficus pusieron un quiosco de cristal. Y en el suelo, unas líneas de otro color.

[curious] No son un adorno: marcan por dónde pasaba el FORO.
```

### 13 · Cuatro vidas

Entra hacia 3:09. Guárdalo como `13.mp3`.

```text
[softly] Un foro, un convento, un jardín, una plaza. Siempre el mismo SITIO.

[warmly] La próxima vez que te sientes a la sombra, acuérdate de lo que hay debajo.
```
