# La Atalaya y el Jardín Botánico: guion para ElevenLabs

Voz: **Cora - Relaxed & Natural** (`Sp57wugtIMQc3lhms94f`). Modelo: **Eleven v4**. Idioma: español de España. Son 13 bloques, uno por escena.

Este archivo sale de `src/diorama/recorridos/atalaya.js`. Para cambiar una frase, cámbiala allí y ejecuta `node scripts/recorridos-guion.mjs atalaya`.

## Cómo grabarlo

1. Pega cada bloque por separado y descarga cada uno como 01.mp3, 02.mp3… en una carpeta.
2. Mantén la misma voz y los mismos ajustes en todos los bloques, y pide una sola toma: cada una se cobra. Si ignora las indicaciones o exagera, prueba a mover **Stability** en un solo bloque antes de grabar el resto.
3. Ejecuta `python scripts/recorridos-voz.py atalaya es --grabado CARPETA`. Une los bloques, busca dónde empieza cada frase y vuelve a sincronizar cámara y subtítulos.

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

### 01 · Un jardín en Cartagena

Entra hacia 0:01. Guárdalo como `01.mp3`.

```text
[softly] Cartagena tuvo un JARDÍN que casi nadie recuerda. Con plantas del otro lado del océano.

Es mil setecientos ochenta y siete. El JARDÍN BOTÁNICO acaba de abrir, junto a Santa Lucía.
```

### 02 · De América, en maceta

Entra hacia 0:14. Guárdalo como `02.mp3`.

```text
[curious] ¿Qué traen los barcos de América? Plata, sí. Pero también ESTO.

La ARMADA desembarca plantas vivas. Aquí las cuidan para que se acostumbren a esta tierra y a este sol.
```

### 03 · Con su nombre

Entra hacia 0:27. Guárdalo como `03.mp3`.

```text
Cada planta lleva su PAPELETA, con el nombre escrito. Nada de «esa de ahí, la que pincha».

Y no están de adorno. De aquí salen REMEDIOS para la botica del Hospital de Marina.
```

### 04 · Una escuela entre plantas

Entra hacia 0:39. Guárdalo como `04.mp3`.

```text
Levantamos el tejado: el jardín también era ESCUELA. Aula, biblioteca y plantas secas sobre la mesa.

Lo dirigía Gregorio BACAS. En aquella época, saber de plantas era saber de medicina.
```

### 05 · Lo que siempre falta

Entra hacia 0:55. Guárdalo como `05.mp3`.

```text
Su problema fue el de siempre por aquí: el AGUA. Sin ella, el jardín cerró en mil setecientos noventa y cinco.
```

### 06 · Marzo de 1808

Entra hacia 1:03. Guárdalo como `06.mp3`.

```text
[softly] Y luego vino MARZO DE MIL OCHOCIENTOS OCHO. Hay motín en Aranjuez, y la rabia llega hasta aquí.

Se suele culpar a los franceses. Pero no fueron ellos: fue gente de la PROPIA CIUDAD.

Arrancaron las plantas y rompieron los tiestos. AÑOS de cuidados se perdieron de golpe.

Y dos años después, por miedo a un asedio francés, la Junta de Defensa derribó lo que QUEDABA.
```

### 07 · La Atalaya

Entra hacia 1:29. Guárdalo como `07.mp3`.

```text
[awe] Cambiamos de cerro. Este es el castillo de la ATALAYA, a doscientos cuarenta y dos metros de altura.

Tiene CINCO puntas, los baluartes. Así, desde cada una se ve y se defiende la de al lado.
```

### 08 · Una entrada con trampa

Entra hacia 1:44. Guárdalo como `08.mp3`.

```text
[playfully] ¿Buscas la puerta? Está ESCONDIDA, en un costado. Hay que cruzar el foso y torcer.

El foso está SECO. No hace falta agua: con la altura del muro ya es bastante.
```

### 09 · Doscientos hombres

Entra hacia 1:56. Guárdalo como `09.mp3`.

```text
Arriba, un cuartel en forma de U, con su patio y su aljibe para guardar la lluvia.

Quitamos el techo. Aquí cabían DOSCIENTOS hombres. Camas, cocina, pólvora y poca intimidad.
```

### 10 · Los franceses, otra vez

Entra hacia 2:10. Guárdalo como `10.mp3`.

```text
Contra Napoleón, Cartagena RESISTIÓ. Nunca llegó a tomarla.

Pero en mil ochocientos veintitrés vuelven los franceses. Los llaman los CIEN MIL HIJOS DE SAN LUIS.

Vienen a devolverle a Fernando Séptimo TODO el poder. Y la ciudad, que es liberal, cierra las puertas.
```

### 11 · Siete de agosto

Entra hacia 2:30. Guárdalo como `11.mp3`.

```text
El siete de agosto se combate en SAN ANTONIO ABAD, entre las casas. Los franceses tienen que retroceder.

Quedan tres meses de espera, con los cañones apuntando a la MURALLA.
```

### 12 · Las llaves

Entra hacia 2:43. Guárdalo como `12.mp3`.

```text
[softly] El tres de noviembre la ciudad se RINDE. Al día siguiente, un regidor entrega las llaves.

Por las Puertas de Madrid ENTRAN los franceses. Por las de San José salen los últimos defensores.
```

### 13 · Lo que queda

Entra hacia 2:57. Guárdalo como `13.mp3`.

```text
Hoy la Atalaya está VACÍA. Se sube andando, y desde arriba se ve toda la ciudad.

El castillo aguantó dos siglos. Del jardín, en cambio, no quedó NADA.

[softly] Y a veces me pregunto cuál de los dos nos hacía más FALTA.
```
