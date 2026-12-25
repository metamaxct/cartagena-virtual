# La Cartagena de Alfonso X: guion para ElevenLabs

Voz: **Cora - Relaxed & Natural** (`Sp57wugtIMQc3lhms94f`). Modelo: **Eleven v4**. Idioma: español de España. Son 13 bloques, uno por escena.

Este archivo sale de `src/diorama/recorridos/alfonsi.js`. Para cambiar una frase, cámbiala allí y ejecuta `node scripts/recorridos-guion.mjs alfonsi`.

## Cómo grabarlo

1. Pega cada bloque por separado y descarga cada uno como 01.mp3, 02.mp3… en una carpeta.
2. Mantén la misma voz y los mismos ajustes en todos los bloques, y pide una sola toma: cada una se cobra. Si ignora las indicaciones o exagera, prueba a mover **Stability** en un solo bloque antes de grabar el resto.
3. Ejecuta `python scripts/recorridos-voz.py alfonsi es --grabado CARPETA`. Une los bloques, busca dónde empieza cada frase y vuelve a sincronizar cámara y subtítulos.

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

### 01 · Una villa del rey

Entra hacia 0:01. Guárdalo como `01.mp3`.

```text
[softly] Cartagena, hacia mil doscientos setenta y cinco.

Hace treinta años que la villa es de CASTILLA. La tomó un infante, por tierra y por mar.

Ahora ese infante es el rey: Alfonso, el SABIO. Y tiene planes para este puerto.
```

### 02 · Un castillo en obras

Entra hacia 0:18. Guárdalo como `02.mp3`.

```text
Arriba, dentro del viejo alcázar andalusí, los canteros levantan una torre nueva.

Sus muros tienen cuatro metros de grueso. CUATRO. Como un salón de tu casa, pero de piedra.
```

### 03 · La rueda

Entra hacia 0:32. Guárdalo como `03.mp3`.

```text
¿Y cómo se sube un sillar hasta ahí? Caminando. Un hombre anda dentro de la RUEDA, y la cuerda se enrolla.

[chuckles] Todo el día andando, y no llega a ninguna parte.
```

### 04 · Los canteros

Entra hacia 0:44. Guárdalo como `04.mp3`.

```text
Trabajan caliza gris y piedra rosada. En algunos bloques dejan una MARCA, su firma.

Y si aparece una piedra romana, también vale. La puerta de la torre lleva de dintel una LÁPIDA con mil años largos.
```

### 05 · Dentro de la torre

Entra hacia 1:00. Guárdalo como `05.mp3`.

```text
Abrimos el muro. En el centro, un solo PILAR sostiene las cuatro bóvedas.

Al fondo está el aljibe. Con agua y pan, desde aquí se puede aguantar un asedio.
```

### 06 · Lo que nadie sabe

Entra hacia 1:12. Guárdalo como `06.mp3`.

```text
Esta es la iglesia de Santa María. Pequeña, para tener OBISPO.

[whispers] Y guarda un secreto. Debajo hay un teatro romano entero, y nadie lo sabe. Tardarán SIETE siglos en encontrarlo.
```

### 07 · La ley de la villa

Entra hacia 1:26. Guárdalo como `07.mp3`.

```text
En la plaza se lee el FUERO, la ley que el rey Fernando dio a la villa en mil doscientos cuarenta y seis.

Es la de Córdoba, con añadidos muy de puerto: la sal, y cómo se reparte el BOTÍN del mar.
```

### 08 · Una orden para el mar

Entra hacia 1:41. Guárdalo como `08.mp3`.

```text
Y aquí está el gran plan del rey: una orden de monjes guerreros… para el MAR.

La Orden de Santa María de España. Su casa principal está en Cartagena.
```

### 09 · La estrella

Entra hacia 1:53. Guárdalo como `09.mp3`.

```text
Su emblema es una estrella de ocho puntas, con la Virgen dentro.

Rezan como monjes. Y cuando toca, EMBARCAN.
```

### 10 · Rumbo a Ultramar

Entra hacia 2:03. Guárdalo como `10.mp3`.

```text
En mil doscientos setenta y uno, el rey ordena que el viaje a ULTRAMAR salga solo de dos puertos: Alicante y Cartagena.

Ultramar es Tierra Santa. Semanas de mar, en un barco como este.
```

### 11 · Hacia Algeciras

Entra hacia 2:18. Guárdalo como `11.mp3`.

```text
En mil doscientos setenta y ocho, la flota del rey cierra el mar frente a ALGECIRAS. Ochenta velas y veinticuatro galeras.

[sighs] Un año después, la flota está perdida.
```

### 12 · Tres barcos

Entra hacia 2:31. Guárdalo como `12.mp3`.

```text
[quietly] Una mañana aparecen tres barcos en la bahía. TRES.

Han escapado de Algeciras. Llegan sin sus capitanes.
```

### 13 · La estrella se apaga

Entra hacia 2:40. Guárdalo como `13.mp3`.

```text
La Orden de la estrella dura muy poco más. Tras otra derrota, se une a la de SANTIAGO.

[softly] Pero sube al castillo. La torre sigue ahí, con su pilar, y con su lápida romana sobre la puerta.
```
