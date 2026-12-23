# Teatro Romano: guion para ElevenLabs

Voz: **Cora - Relaxed & Natural** (`Sp57wugtIMQc3lhms94f`). Modelo: **Eleven v4**. Idioma: español de España. Son 14 bloques, uno por escena.

Este archivo sale de `src/diorama/recorridos/teatro.js`. Para cambiar una frase, cámbiala allí y ejecuta `node scripts/recorridos-guion.mjs teatro`.

## Cómo grabarlo

1. Pega cada bloque por separado y descarga cada uno como 01.mp3, 02.mp3… en una carpeta.
2. Mantén la misma voz y los mismos ajustes en todos los bloques, y pide una sola toma: cada una se cobra. Si ignora las indicaciones o exagera, prueba a mover **Stability** en un solo bloque antes de grabar el resto.
3. Ejecuta `python scripts/recorridos-voz.py teatro es --grabado CARPETA`. Une los bloques, busca dónde empieza cada frase y vuelve a sincronizar cámara y subtítulos.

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

### 01 · La llegada

Entra hacia 0:01. Guárdalo como `01.mp3`.

```text
[softly] Cartago Nova… [pause] hacia el año noventa.

Es día de teatro, y la ciudad ha venido a ver… [mischievously] y a DEJARSE ver.

[whispers] Acércate. [excited] La función ya ha empezado.
```

### 02 · Un teatro en el monte

Entra hacia 0:13. Guárdalo como `02.mp3`.

```text
[curious] Los constructores contaron con un buen aliado: [pause] el propio MONTE.

El centro de las gradas está tallado en la ROCA. Los lados, al parecer, descansaban sobre bóvedas.

[slowly] De un extremo a otro mide OCHENTA Y SIETE metros.

[awe] Cabían unas siete mil personas. [softly] Aquí hemos sentado a menos, para que las distingas… una a una.
```

### 03 · Cada uno en su sitio

Entra hacia 0:38. Guárdalo como `03.mp3`.

```text
Nadie se sienta donde quiere: [pause] el asiento dice QUIÉN eres.

[softly] Abajo, los privilegiados. [slowly] Más ARRIBA, los soldados y los hombres libres.

En la maqueta también lo cuenta la ropa: colores VIVOS abajo… mantos pardos en lo alto.
```

### 04 · Entre el público

Entra hacia 0:57. Guárdalo como `04.mp3`.

```text
[quietly] Ahora, de cerca. Togas, velos, mantos… de TODOS los colores.

Los rostros los hemos inventado. [chuckles] Las ganas de pasar una buena tarde, SEGURO que no.
```

### 05 · La orchestra

Entra hacia 1:11. Guárdalo como `05.mp3`.

```text
Al pie de las gradas se abre la orquestra, un semicírculo de trece metros de diámetro.

La rodean tres filas de HONOR, [slowly] reservadas a las autoridades.

[excited] Y en el centro… ¡el coro! [softly] avanza en rueda y alza los brazos al compás de la música.
```

### 06 · Los actores

Entra hacia 1:29. Guárdalo como `06.mp3`.

```text
Sobre la tarima, los actores llevan MÁSCARA: [pause] su gesto tiene que llegar hasta la última fila.

[curious] No sabemos qué obras se vieron aquí… [softly] Esta la hemos imaginado nosotros.
```

### 07 · Los músicos

Entra hacia 1:42. Guárdalo como `07.mp3`.

```text
Los acompañan tres músicos: el aulós, de doble tubo, la cítara… y un pandero.

La melodía también es nuestra: [sorrowful] la suya… no ha llegado hasta nosotros.
```

### 08 · El frente de la escena

Entra hacia 1:56. Guárdalo como `08.mp3`.

```text
[whispers] Levanta la vista.

[awe] Tras los actores se alza un palacio de PIEDRA: dos pisos de columnas y unos QUINCE metros de altura.

[slowly] El muro se curva en tres grandes nichos, [softly] y la luz de la tarde los dibuja.

Las columnas son de travertino ROJIZO, traído de Mula. El podio, gris.
```

### 09 · El mármol

Entra hacia 2:17. Guárdalo como `09.mp3`.

```text
Y en lo alto de cada columna… [awe] el mármol blanco se vuelve HOJA.

Son capiteles corintios: [softly] acanto que lleva dos mil años… sin marchitarse.
```

### 10 · Los tres altares

Entra hacia 2:30. Guárdalo como `10.mp3`.

```text
[curious] Aquí hemos colocado los tres altares de la Tríada Capitolina.

[quietly] La LECHUZA es de Minerva, la sabiduría.

[slowly] El ÁGUILA, de Júpiter, el señor del cielo.

[softly] Y el PAVO REAL, de Juno, su esposa. [pause] Los originales te esperan en el museo.
```

### 11 · Dos nombres en la piedra

Entra hacia 2:49. Guárdalo como `11.mp3`.

```text
Dos pasillos laterales llevaban a los mejores asientos. [curious] Sobre sus puertas se leían… dos nombres.

[slowly] A un lado, LUCIO César.

[slowly] Al otro, probablemente, su hermano CAYO. Los dos eran nietos de Augusto.

[excited] Gracias a ELLOS sabemos que el Teatro se levantó entre los años cinco y uno antes de Cristo.
```

### 12 · El jardín

Entra hacia 3:12. Guárdalo como `12.mp3`.

```text
[quietly] Al otro lado del muro, el bullicio se apaga.

[softly] Hay un jardín, y a su alrededor una doble galería para pasear a la sombra.

Es fácil imaginar aquí los saludos, los tratos… [mischievously] y las PRIMERAS críticas a la obra.
```

### 13 · El aplauso

Entra hacia 3:27. Guárdalo como `13.mp3`.

```text
[excited] Y al volver… ¡el público rompe a APLAUDIR!
```

### 14 · Lo que vino después

Entra hacia 3:33. Guárdalo como `14.mp3`.

```text
[sorrowful] Pero un día… los aplausos se acabaron.

A finales del siglo tercero, un INCENDIO arruinó el edificio. [slowly] Encima llegaron un mercado… una iglesia… y un barrio entero.

[quietly] El Teatro quedó debajo, [pause] y la ciudad lo OLVIDÓ.

[curious] Hasta que, a finales de los años ochenta, unas obras removieron el suelo… [excited] ¡y la piedra volvió a ASOMAR!

[softly] Hoy está de nuevo a la luz, en el MISMO lugar. [pause] Y tú… ya sabes mirarlo.
```
