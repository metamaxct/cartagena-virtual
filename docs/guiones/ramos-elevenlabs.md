# La procesión de los niños: guion para ElevenLabs

Voz: **Cora - Relaxed & Natural** (`Sp57wugtIMQc3lhms94f`). Modelo: **Eleven v4**. Idioma: español de España. Son 14 bloques, uno por escena.

Este archivo sale de `src/diorama/recorridos/ramos.js`. Para cambiar una frase, cámbiala allí y ejecuta `node scripts/recorridos-guion.mjs ramos`.

## Cómo grabarlo

1. Pega cada bloque por separado y descarga cada uno como 01.mp3, 02.mp3… en una carpeta.
2. Mantén la misma voz y los mismos ajustes en todos los bloques, y pide una sola toma: cada una se cobra. Si ignora las indicaciones o exagera, prueba a mover **Stability** en un solo bloque antes de grabar el resto.
3. Ejecuta `python scripts/recorridos-voz.py ramos es --grabado CARPETA`. Une los bloques, busca dónde empieza cada frase y vuelve a sincronizar cámara y subtítulos.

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

### 01 · Hoy salen ellos

Entra hacia 0:01. Guárdalo como `01.mp3`.

```text
[warmly] Domingo de Ramos, por la TARDE. Las sillas ya están ocupadas.

Hoy hay sol, hay música y hay madres nerviosas. Porque hoy salen los NIÑOS.
```

### 02 · Santa María

Entra hacia 0:12. Guárdalo como `02.mp3`.

```text
Esta es SANTA MARÍA DE GRACIA. De aquí sale hoy la procesión, a las cinco de la tarde.

Las puertas verdes se abren. Y el trono asoma, muy DESPACIO.
```

### 03 · De blanco

Entra hacia 0:25. Guárdalo como `03.mp3`.

```text
Delante van ellos. Son los de SAN JUAN, de blanco de la cabeza a los pies.

Pañuelo y manto de raso, fajín de oro y sandalias DORADAS.

[playfully] Y una palma que mide más que QUIEN la lleva.
```

### 04 · El águila

Entra hacia 0:39. Guárdalo como `04.mp3`.

```text
Fíjate en el paño bordado. El ÁGUILA es el símbolo de san Juan.

Encima lleva una cruz de MALTA. Los primeros niños de este grupo salieron en los años cincuenta.
```

### 05 · Palma u olivo

Entra hacia 0:51. Guárdalo como `05.mp3`.

```text
Otros llevan una rama de OLIVO. Cada agrupación viste a los suyos con sus colores.

Visten como los HEBREOS de los cuadros. Hoy nadie se tapa la cara.
```

### 06 · La Biblia, a pie

Entra hacia 1:03. Guárdalo como `06.mp3`.

```text
[playfully] ¿Reconoces a este señor de barba BLANCA? Moisés, con las tablas de la ley.

A su lado va el rey DAVID, con corona y lira. Y el Sumo Sacerdote.

Salen en las procesiones de Cartagena desde el siglo DIECINUEVE. La barba, eso sí, es prestada.
```

### 07 · Los más serios

Entra hacia 1:20. Guárdalo como `07.mp3`.

```text
Y los romanos. Casco, escudo y cara de POCOS amigos.

Aquí el orden es cosa seria. Todos a la misma DISTANCIA y al mismo paso.

Se aprende de PEQUEÑO. Por eso esta tarde importa tanto.
```

### 08 · Los de rojo

Entra hacia 1:35. Guárdalo como `08.mp3`.

```text
De ellos cuidan los CALIFORNIOS. Terciopelo rojo, guantes blancos y una vara dorada.

La cofradía es de mil setecientos cuarenta y SIETE. Esta procesión, de los años cuarenta.
```

### 09 · El trono

Entra hacia 1:49. Guárdalo como `09.mp3`.

```text
Este trono vino de GRANADA en los años setenta. Lo hizo Rafael Terón.

Es BARROCO hasta el último rincón: guirnaldas, conchas y hojas doradas.
```

### 10 · Brazos de luz

Entra hacia 2:02. Guárdalo como `10.mp3`.

```text
En cada esquina, un brazo que se retuerce como una PARRA. Y tulipas de cristal en la punta.

Ahora no hacen falta. Pero la tarde es larga, y la luz se va a IR.
```

### 11 · En una burra

Entra hacia 2:14. Guárdalo como `11.mp3`.

```text
[softly] Y arriba, él. Entra en JERUSALÉN sin caballo y sin ejército.

Va en una BURRA, con la mano en alto. Tranquilo.

Al lado trota un POLLINO. Es el favorito de la primera fila.
```

### 12 · Los que salen a recibirlo

Entra hacia 2:28. Guárdalo como `12.mp3`.

```text
La gente sale a RECIBIRLO. Hay quien tiende su manto en el suelo para que pase.

[softly] Dentro de cinco días, en esta misma ciudad, la historia será muy DISTINTA.
```

### 13 · La vuelta

Entra hacia 2:40. Guárdalo como `13.mp3`.

```text
Ahora viene lo difícil. El trono tiene que GIRAR y tomar la calle del Aire.

Sin prisa. Que los de delante tienen las piernas CORTAS.
```

### 14 · La primera vez

Entra hacia 2:49. Guárdalo como `14.mp3`.

```text
Los californios de mañana son ESTOS. Hoy empiezan con una palma en la mano.

[warmly] Si vas, lleva los bolsillos VACÍOS. Los niños suelen repartir caramelos.
```
