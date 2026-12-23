# El Encuentro: guion para ElevenLabs

Voz: **Cora - Relaxed & Natural** (`Sp57wugtIMQc3lhms94f`). Modelo: **Eleven v4**. Idioma: español de España. Son 11 bloques, uno por escena.

Este archivo sale de `src/diorama/recorridos/encuentro.js`. Para cambiar una frase, cámbiala allí y ejecuta `node scripts/recorridos-guion.mjs encuentro`.

## Cómo grabarlo

1. Pega cada bloque por separado y descarga cada uno como 01.mp3, 02.mp3… en una carpeta.
2. Mantén la misma voz y los mismos ajustes en todos los bloques, y pide una sola toma: cada una se cobra. Si ignora las indicaciones o exagera, prueba a mover **Stability** en un solo bloque antes de grabar el resto.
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

### 01 · Madrugada en el Lago

Entra hacia 0:01. Guárdalo como `01.mp3`.

```text
[whispers] Es Viernes Santo de dos mil veintiséis. Todavía no ha amanecido.

[warmly] La plaza de la Merced, que aquí todos llaman el Lago, está LLENA.

[slowly] Cartagena espera un encuentro.
```

### 02 · El Nazareno

Entra hacia 0:14. Guárdalo como `02.mp3`.

```text
Por la calle San Diego llega Jesús Nazareno, con la cruz a cuestas.

Es el titular de la cofradía marraja, la que organiza esta procesión.

[awe] Flores rojas, faroles encendidos y, arriba del todo, [softly] un rostro sereno.

[warmly] La talla es de José Capuz, de mil novecientos cuarenta y cinco. La nuestra es una interpretación, no una copia.
```

### 03 · Quienes lo llevan

Entra hacia 0:38. Guárdalo como `03.mp3`.

```text
[curious] El trono no lleva ruedas. [warmly] Lo llevan PERSONAS, hombro con hombro.

Aquí ves cincuenta. [surprised] En la calle, un trono puede necesitar más de CIEN.

[warmly] El capataz va delante, de cara al trono, y los guía con la voz.

[slowly] Un paso. [pause] Y otro. [softly] Todos a la vez.
```

### 04 · El tercio

Entra hacia 0:58. Guárdalo como `04.mp3`.

```text
Delante van los penitentes, en dos filas exactas. Es el tercio.

[softly] El orden es la seña de esta Semana Santa: luz, silencio [short pause] y paso igual.

[dramatically] Los tambores marcan el paso, y NADIE se adelanta.

[warmly] Morado sobre morado. Los bordados y los escudos son dibujos nuestros.
```

### 05 · La Pequeñica

Entra hacia 1:20. Guárdalo como `05.mp3`.

```text
[softly] Por el otro lado de la plaza, entre flores y tulipas, viene la Virgen Dolorosa.

[warmly] Los cartageneros la llaman [happy] «la PEQUEÑICA».

[awe] Bajo la luz de las tulipas, el manto azul parece moverse.

[warmly] Se atribuye a Francisco Salzillo, el gran escultor murciano del siglo dieciocho.
```

### 06 · San Juan

Entra hacia 1:39. Guárdalo como `06.mp3`.

```text
La acompaña San Juan, el discípulo joven, con su palma en la mano.

También es de Capuz. [curious] Parece que señala el camino.
```

### 07 · El Encuentro

Entra hacia 1:48. Guárdalo como `07.mp3`.

```text
[dramatically] Y entonces, frente a frente. [softly] La MADRE y el hijo.

[whispers] La plaza entera contiene la respiración.
```

### 08 · La saeta

Entra hacia 1:57. Guárdalo como `08.mp3`.

```text
[softly] En el mirador de la esquina, una mujer canta una saeta: [slowly] una oración, a voz sola.

[warmly] La que suena aquí la hemos compuesto para la maqueta.

[excited] Esa noche se canta también la Salve, y la canta la plaza ENTERA.
```

### 09 · La gente

Entra hacia 2:12. Guárdalo como `09.mp3`.

```text
Abuelos, niños dormidos en brazos, vecinos en los balcones.

Hay quien viene desde siempre. [happy] Y quien ha venido por PRIMERA vez.

[warmly] Han pasado frío, han guardado el sitio, [softly] y ahora todos miran al mismo lado.
```

### 10 · El palacio de Aguirre

Entra hacia 2:28. Guárdalo como `10.mp3`.

```text
Detrás, el palacio de Aguirre hace de decorado. Lo construyó Víctor Beltrí en mil novecientos uno.

[awe] Su cúpula azul es una de las siluetas de la ciudad.

[warmly] Y bajo el tejado corre una banda de azulejos. Hoy forma parte del museo de arte moderno.
```

### 11 · Hasta el año que viene

Entra hacia 2:46. Guárdalo como `11.mp3`.

```text
[softly] Después, cada trono seguirá su camino, y el cielo empezará a clarear.

[warmly] Quedarán cera en el suelo y flores en las solapas.

En la calle todo es más lento y más largo que en esta maqueta.

[softly] Hay cosas que no se pueden hacer en pequeño. [pause] [warmly] Esta hay que VIVIRLA.
```
