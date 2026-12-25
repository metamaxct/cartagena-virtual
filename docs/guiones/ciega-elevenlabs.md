# La Torre Ciega: guion para ElevenLabs

Voz: **Cora - Relaxed & Natural** (`Sp57wugtIMQc3lhms94f`). Modelo: **Eleven v4**. Idioma: español de España. Son 14 bloques, uno por escena.

Este archivo sale de `src/diorama/recorridos/ciega.js`. Para cambiar una frase, cámbiala allí y ejecuta `node scripts/recorridos-guion.mjs ciega`.

## Cómo grabarlo

1. Pega cada bloque por separado y descarga cada uno como 01.mp3, 02.mp3… en una carpeta.
2. Mantén la misma voz y los mismos ajustes en todos los bloques, y pide una sola toma: cada una se cobra. Si ignora las indicaciones o exagera, prueba a mover **Stability** en un solo bloque antes de grabar el resto.
3. Ejecuta `python scripts/recorridos-voz.py ciega es --grabado CARPETA`. Une los bloques, busca dónde empieza cada frase y vuelve a sincronizar cámara y subtítulos.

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

### 01 · La ciudad de los muertos

Entra hacia 0:01. Guárdalo como `01.mp3`.

```text
[softly] Afueras de Carthago Nova, hacia el año veinte.

Los romanos enterraban a los suyos FUERA de la ciudad, junto a los caminos.

Así, cualquiera que pasaba tenía que acordarse de ellos.
```

### 02 · El camino de Tarraco

Entra hacia 0:14. Guárdalo como `02.mp3`.

```text
Por aquí se iba hacia Tarraco, la actual Tarragona.

Quien tenía dinero levantaba su tumba lo más cerca posible de la calzada.

Hoy pasa por aquí un barrio entero, con sus coches y sus semáforos.
```

### 03 · La Torre Ciega

Entra hacia 0:28. Guárdalo como `03.mp3`.

```text
Y ninguna se veía tanto como esta.

Más de once metros, con un cuerpo cuadrado, otro redondo y un remate en media esfera.

[curious] Fíjate bien: ¿por dónde se ENTRA?
```

### 04 · Ni puerta ni ventana

Entra hacia 0:41. Guárdalo como `04.mp3`.

```text
Por ninguna parte. No tiene puerta, ni ventana, ni un respiradero.

Un documento de mil quinientos noventa y siete ya lo cuenta, y sospecha que dentro hay un TESORO.

[mischievously] En el siglo dieciocho no aguantaron más, y la agujerearon.
```

### 05 · Piedras del volcán

Entra hacia 0:59. Guárdalo como `05.mp3`.

```text
La pared parece una red. Los romanos la llamaban obra reticulada.

Son piedrecitas en rombo, talladas una a una en roca VOLCÁNICA de un cerro cercano.

Las esquinas, en cambio, son de caliza clara.
```

### 06 · Un nombre en piedra

Entra hacia 1:14. Guárdalo como `06.mp3`.

```text
La inscripción mira al camino, para que la lean los que pasan.

Tito Didio, hijo de Publio, de la tribu Cornelia.

Quién fue EXACTAMENTE, no lo sabemos. Y hoy la piedra está tan gastada que ya no se lee.
```

### 07 · El que graba las letras

Entra hacia 1:30. Guárdalo como `07.mp3`.

```text
Este hombre vive de eso, de escribir nombres para siempre.

Cada letra cuesta tiempo y dinero. Por eso muchas palabras se abrevian.
```

### 08 · La hija de Calena

Entra hacia 1:40. Guárdalo como `08.mp3`.

```text
[quietly] No todos eran ricos. Vinuleya Calena había sido esclava.

Cuando enterró a su hija, mandó grabar una frase muy corta.

[sorrowful] Lo hizo como PUDO, no como hubiera querido.
```

### 09 · Lalo, setenta y tres

Entra hacia 1:53. Guárdalo como `09.mp3`.

```text
[warmly] Otra lápida recuerda a Lalo. Llegó a los setenta y tres años.

En aquella época, MUY pocos podían presumir de tanto.
```

### 10 · La pira

Entra hacia 2:03. Guárdalo como `10.mp3`.

```text
Lo normal entonces era la cremación.

Cuando el fuego se apagaba, la familia recogía las cenizas y las guardaba en una urna.
```

### 11 · Bajo el suelo

Entra hacia 2:12. Guárdalo como `11.mp3`.

```text
[awe] Levantamos la tierra. Aquí están.

Unos descansaban bajo una caja de ladrillo. Otros, bajo unas simples TEJAS.

Y a veces un tubo llegaba hasta la superficie, para ofrecerles vino.
```

### 12 · Vidrio, plomo y barro

Entra hacia 2:26. Guárdalo como `12.mp3`.

```text
En esta necrópolis han aparecido urnas de vidrio, de plomo y de barro.

Y a su lado, platos rojos, frascos de perfume y alguna moneda, por si hacían FALTA.
```

### 13 · Comer con los muertos

Entra hacia 2:38. Guárdalo como `13.mp3`.

```text
[warmly] ¿Y este banquete? Es otra forma de despedirse.

La familia volvía a la tumba y comía allí, como si el ausente siguiera a la mesa.

El duelo se cerraba al noveno día.
```

### 14 · La última en pie

Entra hacia 2:51. Guárdalo como `14.mp3`.

```text
Un cronista contó aquí otros diez monumentos. Han desaparecido TODOS.

La Torre Ciega sigue en su sitio, entre las calles de hoy.

[softly] Si pasas por delante, haz lo que ellos pedían: ACUÉRDATE.
```
