# La muralla de Felipe II: guion para ElevenLabs

Voz: **Cora - Relaxed & Natural** (`Sp57wugtIMQc3lhms94f`). Modelo: **Eleven v4**. Idioma: español de España. Son 13 bloques, uno por escena.

Este archivo sale de `src/diorama/recorridos/felipe.js`. Para cambiar una frase, cámbiala allí y ejecuta `node scripts/recorridos-guion.mjs felipe`.

## Cómo grabarlo

1. Pega cada bloque por separado y descarga cada uno como 01.mp3, 02.mp3… en una carpeta.
2. Mantén la misma voz y los mismos ajustes en todos los bloques, y pide una sola toma: cada una se cobra. Si ignora las indicaciones o exagera, prueba a mover **Stability** en un solo bloque antes de grabar el resto.
3. Ejecuta `python scripts/recorridos-voz.py felipe es --grabado CARPETA`. Une los bloques, busca dónde empieza cada frase y vuelve a sincronizar cámara y subtítulos.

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

### 01 · Una ciudad por cercar

Entra hacia 0:01. Guárdalo como `01.mp3`.

```text
[softly] Mil quinientos setenta y seis. El rey se llama Felipe Segundo, y Cartagena tiene un problema: está SIN CERRAR.

Es un puerto valioso, y por el mar llegan corsarios. Hace falta una muralla, y hace falta YA.
```

### 02 · La muralla que ya había

Entra hacia 0:17. Guárdalo como `02.mp3`.

```text
Muralla había. Esta es la del DEÁN, de piedra, con su torre redonda en medio. Pero se quedó a medias.
```

### 03 · Una muralla con puertas

Entra hacia 0:26. Guárdalo como `03.mp3`.

```text
[playfully] Y mira lo que han hecho los vecinos. Han pegado sus casas al muro y le han abierto PUERTAS Y VENTANAS.

Muy cómodo para tender la ropa. No tanto si vienen a atacarte. Y en mil quinientos sesenta y uno, VINIERON.
```

### 04 · El ingeniero del rey

Entra hacia 0:41. Guárdalo como `04.mp3`.

```text
El rey mandó a un ingeniero: Juan Bautista ANTONELLI. Eso fue hace siete años.

[chuckles] Siete años de planos, visitas y discusiones. Hubo quien propuso mudar la ciudad ENTERA a otro cerro.
```

### 05 · La casa que estorba

Entra hacia 0:56. Guárdalo como `05.mp3`.

```text
[slowly] Al fin se empieza. Y lo primero es DERRIBAR. Si tu casa está donde va el muro, tu casa sobra.

Esta familia ya ha cargado el carro: el arcón, el colchón, una silla.
```

### 06 · Lo que había debajo

Entra hacia 1:11. Guárdalo como `06.mp3`.

```text
[curious] Después se cava la zanja. Y aquí, en cuanto cavas, aparece OTRA CIUDAD.

Columnas, vasijas, piedras labradas. ¿Se guardaron en un museo? No. Se SAQUEARON.
```

### 07 · Un muro de tierra

Entra hacia 1:26. Guárdalo como `07.mp3`.

```text
La muralla nueva no es de piedra. Es de TIERRA. Se monta un cajón de tablas, se llena y se aprieta a golpes.

Cuando está dura, se quitan las tablas, se suben un poco y vuelta a empezar.
```

### 08 · Dos días a la semana

Entra hacia 1:40. Guárdalo como `08.mp3`.

```text
¿Y quién sube la tierra? Los VECINOS. Están obligados a trabajar aquí dos días a la semana.

[sighs] Los otros días, cada cual a su oficio. Ya te imaginas con qué ganas vienen.
```

### 09 · Después de la lluvia

Entra hacia 1:53. Guárdalo como `09.mp3`.

```text
La tierra tiene dos defectos. Uno: el muro mide unos TRES METROS. Con una buena escalera, se salta.

Y dos: aquí llueve poco, pero cuando llueve, llueve de VERDAD. Y la muralla se deshace.
```

### 10 · El baluarte

Entra hacia 2:09. Guárdalo como `10.mp3`.

```text
Donde hacen falta cañones, sí hay piedra. Este es el baluarte de la SERRETA.

Esa esquina redonda se llama OREJÓN. Tapa como una oreja la boca de un cañón escondido, abierta en la roca.
```

### 11 · Pan para los barcos

Entra hacia 2:23. Guárdalo como `11.mp3`.

```text
[warmly] Arriba, el viento trabaja gratis. Este cerro se llama MOLINETE, y ya ves por qué.

Muelen trigo para el BIZCOCHO. No es un pastel: es un pan duro como una piedra, que aguanta meses en el mar.
```

### 12 · El foso que no costó nada

Entra hacia 2:38. Guárdalo como `12.mp3`.

```text
Y delante, la mejor defensa de todas. No la hizo nadie. Es el ALMARJAL, una laguna de barro y carrizo.

Aquí se pescan anguilas muy sabrosas. También hay zorros y LOBOS.

Y con el calor, FIEBRES. Pero esa es otra historia.
```

### 13 · La puerta del rey

Entra hacia 2:58. Guárdalo como `13.mp3`.

```text
La obra no se acabó nunca del todo. Se arreglaba, se caía y se volvía a ARREGLAR.

Pero queda una puerta con el escudo de Felipe Segundo. Ya no está en su sitio: SE MUDÓ, como la gente.

[softly] Y una calle del Molinete todavía se llama ADARVE. Es el camino que va por lo alto de una muralla.
```
