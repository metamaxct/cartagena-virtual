# El barrio bizantino: guion para ElevenLabs

Voz: **Cora - Relaxed & Natural** (`Sp57wugtIMQc3lhms94f`). Modelo: **Eleven v4**. Idioma: español de España. Son 13 bloques, uno por escena.

Este archivo sale de `src/diorama/recorridos/bizantina.js`. Para cambiar una frase, cámbiala allí y ejecuta `node scripts/recorridos-guion.mjs bizantina`.

## Cómo grabarlo

1. Pega cada bloque por separado y descarga cada uno como 01.mp3, 02.mp3… en una carpeta.
2. Mantén la misma voz y los mismos ajustes en todos los bloques, y pide una sola toma: cada una se cobra. Si ignora las indicaciones o exagera, prueba a mover **Stability** en un solo bloque antes de grabar el resto.
3. Ejecuta `python scripts/recorridos-voz.py bizantina es --grabado CARPETA`. Une los bloques, busca dónde empieza cada frase y vuelve a sincronizar cámara y subtítulos.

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

### 01 · Un barrio sobre un teatro

Entra hacia 0:01. Guárdalo como `01.mp3`.

```text
[softly] Cartagena, hacia el año quinientos noventa.

El Teatro Romano ya no existe para nadie. Encima ha crecido un BARRIO.
```

### 02 · La capital de Spania

Entra hacia 0:10. Guárdalo como `02.mp3`.

```text
La ciudad no obedece al rey visigodo, sino a un emperador que vive en CONSTANTINOPLA.

Es la capital de Spania, la provincia bizantina del sur de la península.

Por eso hay murallas reforzadas, y oficiales que llegan de muy lejos.

Justiniano quiso recuperar el viejo Imperio romano. Esta costa fue una de las ÚLTIMAS piezas.
```

### 03 · Casas diminutas

Entra hacia 0:33. Guárdalo como `03.mp3`.

```text
[curious] Quitamos los tejados. Mira qué pequeñas son las casas.

Dos o tres habitaciones, y un patio MINÚSCULO para respirar.

Aquí vive gente humilde. Muchos se ganan el pan en el puerto.

Se levantaron en pocos años, unas pegadas a otras.
```

### 04 · El callejón

Entra hacia 0:50. Guárdalo como `04.mp3`.

```text
Entre las casas, callejones estrechos que se tuercen.

¿Por qué hacen CURVA? Porque siguen las gradas del teatro, que están debajo.

Aquí apenas caben dos personas a la vez. Y todos saben lo que cena el de ENFRENTE.
```

### 05 · Las gradas como suelo

Entra hacia 1:05. Guárdalo como `05.mp3`.

```text
[mischievously] En algunas casas ni siquiera las taparon.

Donde se sentaba el público, ahora se pisa. La grada es el SUELO de la habitación.
```

### 06 · Muros de retales

Entra hacia 1:16. Guárdalo como `06.mp3`.

```text
Y lo que sobra del teatro, a la pared.

Un sillar, un trozo de columna, una moldura. Nada se compra si se puede REAPROVECHAR.
```

### 07 · El patio

Entra hacia 1:25. Guárdalo como `07.mp3`.

```text
En el patio se hace la vida: se muele el grano, se guarda el agua, se habla con la vecina.

La muela gira a mano. El pan de cada día empieza aquí, y pesa en los brazos.
```

### 08 · Ánforas de medio mundo

Entra hacia 1:38. Guárdalo como `08.mp3`.

```text
[awe] Y en esta otra casa, el Mediterráneo ENTERO.

Las ánforas largas vienen del norte de África, con vino y aceite.

Otras han cruzado el mar desde Palestina.

Y con ellas viajaba la vajilla buena: platos rojos y brillantes, también africanos.
```

### 09 · Monedas diminutas

Entra hacia 1:57. Guárdalo como `09.mp3`.

```text
Para pagar, monedas de cobre más pequeñas que una UÑA.

Algunas llevan una cruz. Han aparecido muchas. De oro, ninguna.

Son tan pequeñas que es muy fácil perder una. Por SUERTE para los arqueólogos.
```

### 10 · Lo que perdieron

Entra hacia 2:13. Guárdalo como `10.mp3`.

```text
[warmly] También se han encontrado cosas pequeñas: un peine, unas agujas, una cuenta de collar.

Y un ANILLO, en el suelo de una habitación.

Alguien lo buscaría durante días.
```

### 11 · Griego y latín

Entra hacia 2:25. Guárdalo como `11.mp3`.

```text
En este barrio se cruzan dos lenguas. Hay nombres en griego: Ciriaco, Kitura.

Y una lápida en latín que se quedó A MEDIAS. No sabemos por qué.
```

### 12 · El teatro dormido

Entra hacia 2:36. Guárdalo como `12.mp3`.

```text
Detrás asoman las últimas gradas. Pronto las cubrirá la tierra.

Nadie volverá a verlas hasta MIL NOVECIENTOS OCHENTA Y OCHO.
```

### 13 · El fuego

Entra hacia 2:46. Guárdalo como `13.mp3`.

```text
[quietly] Todo esto acabó hacia el año seiscientos veinticinco, con los visigodos a las puertas.

El barrio ardió. Bajo la ceniza quedaron las ánforas, las monedas y el ANILLO.

[softly] Gracias a eso, hoy sabemos que estuvieron aquí.
```
