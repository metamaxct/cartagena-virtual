# El Encuentro: guion para ElevenLabs

Voz: **Cora**. Modelo: **Eleven v3**. Idioma: español de España. Son 11 bloques, uno por escena.

Este archivo sale de `src/diorama/recorridos/encuentro.js`. Para cambiar una frase, cámbiala allí y ejecuta `node scripts/recorridos-guion.mjs encuentro`.

## Cómo grabarlo

1. Pega cada bloque por separado y descarga cada uno como 01.mp3, 02.mp3… en una carpeta.
2. Mantén la misma voz y los mismos ajustes en todos los bloques. Si ignora las indicaciones o exagera, prueba a mover **Stability** en un solo bloque antes de grabar el resto.
3. Ejecuta `python scripts/recorridos-voz.py encuentro es --grabado CARPETA`. Une los bloques, busca dónde empieza cada frase y vuelve a sincronizar cámara y subtítulos.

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
| `[pause]` | una pausa |
| MAYÚSCULAS | énfasis en esa palabra |
| … | duda o respiración |

## Guion

### 01 · Madrugada en el Lago

Entra hacia 0:01. Guárdalo como `01.mp3`.

```text
[whispers] Es Viernes Santo de dos mil veintiséis. Todavía no ha amanecido.

La plaza de la Merced, que aquí todos llaman EL LAGO, está llena.

Cartagena espera un ENCUENTRO.
```

### 02 · El Nazareno

Entra hacia 0:13. Guárdalo como `02.mp3`.

```text
Por la calle San Diego llega Jesús Nazareno, con la cruz a CUESTAS.

Es el titular de la cofradía MARRAJA, la que organiza esta procesión.

Flores rojas, faroles encendidos y, arriba del todo, un rostro SERENO.

[softly] La talla es de José Capuz, de mil novecientos cuarenta y cinco. La nuestra es una INTERPRETACIÓN, no una copia.
```

### 03 · Quienes lo llevan

Entra hacia 0:35. Guárdalo como `03.mp3`.

```text
El trono no lleva ruedas. Lo llevan PERSONAS, hombro con hombro.

Aquí ves cincuenta. En la calle, un trono puede necesitar más de CIEN.

El capataz va delante, de cara al trono, y los guía con la VOZ.

[slowly] Un paso. [pause] Y otro. Todos a la VEZ.
```

### 04 · El tercio

Entra hacia 0:52. Guárdalo como `04.mp3`.

```text
Delante van los penitentes, en dos filas EXACTAS. Es el tercio.

El orden es la seña de esta Semana Santa: luz, silencio [pause] y paso IGUAL.

Los tambores marcan el paso, y nadie se ADELANTA.

Morado sobre morado. Los bordados y los escudos son dibujos NUESTROS.
```

### 05 · La Pequeñica

Entra hacia 1:11. Guárdalo como `05.mp3`.

```text
Por el otro lado de la plaza, entre flores y tulipas, viene la Virgen DOLOROSA.

Los cartageneros la llaman «la PEQUEÑICA».

Bajo la luz de las tulipas, el manto azul parece MOVERSE.

[softly] Se atribuye a Francisco Salzillo, el gran escultor murciano del siglo dieciocho.
```

### 06 · San Juan

Entra hacia 1:30. Guárdalo como `06.mp3`.

```text
La acompaña San Juan, el discípulo JOVEN, con su palma en la mano.

También es de Capuz. [quietly] Parece que SEÑALA el camino.
```

### 07 · El Encuentro

Entra hacia 1:38. Guárdalo como `07.mp3`.

```text
Y entonces, frente a frente. La MADRE y el hijo.

[whispers] La plaza entera contiene la respiración.
```

### 08 · La saeta

Entra hacia 1:46. Guárdalo como `08.mp3`.

```text
En el mirador de la esquina, una mujer canta una SAETA: una oración, a voz sola.

[softly] La que suena aquí la hemos compuesto para la maqueta.

Esa noche se canta también la SALVE, y la canta la plaza entera.
```

### 09 · La gente

Entra hacia 2:01. Guárdalo como `09.mp3`.

```text
Abuelos, niños dormidos en brazos, vecinos en los balcones.

Hay quien viene desde SIEMPRE. Y quien ha venido por primera vez.

Han pasado frío, han guardado el sitio, y ahora todos miran al mismo LADO.
```

### 10 · El palacio de Aguirre

Entra hacia 2:15. Guárdalo como `10.mp3`.

```text
Detrás, el palacio de Aguirre hace de DECORADO. Lo construyó Víctor Beltrí en mil novecientos uno.

Su cúpula azul es una de las siluetas de la ciudad.

Y bajo el tejado corre una banda de AZULEJOS. Hoy forma parte del museo de arte moderno.
```

### 11 · Hasta el año que viene

Entra hacia 2:31. Guárdalo como `11.mp3`.

```text
Después, cada trono seguirá su camino, y el cielo empezará a CLAREAR.

Quedarán cera en el suelo y flores en las solapas.

En la calle todo es más LENTO y más largo que en esta maqueta.

[softly] Hay cosas que no se pueden hacer en pequeño. [pause] Esta hay que VIVIRLA.
```
