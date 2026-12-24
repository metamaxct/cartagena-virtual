# Casa de la Fortuna: guion para ElevenLabs

Voz: **Cora - Relaxed & Natural** (`Sp57wugtIMQc3lhms94f`). Modelo: **Eleven v4**. Idioma: español de España. Son 12 bloques, uno por escena.

Este archivo sale de `src/diorama/recorridos/fortuna.js`. Para cambiar una frase, cámbiala allí y ejecuta `node scripts/recorridos-guion.mjs fortuna`.

## Cómo grabarlo

1. Pega cada bloque por separado y descarga cada uno como 01.mp3, 02.mp3… en una carpeta.
2. Mantén la misma voz y los mismos ajustes en todos los bloques, y pide una sola toma: cada una se cobra. Si ignora las indicaciones o exagera, prueba a mover **Stability** en un solo bloque antes de grabar el resto.
3. Ejecuta `python scripts/recorridos-voz.py fortuna es --grabado CARPETA`. Une los bloques, busca dónde empieza cada frase y vuelve a sincronizar cámara y subtítulos.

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

### 01 · Una casa de hace casi dos mil años

Entra hacia 0:01. Guárdalo como `01.mp3`.

```text
[softly] Carthago Nova, hacia el año ciento cincuenta. Vamos a entrar en una casa.

Está entre dos calles, bajo la actual plaza del Risueño.

Las casas vecinas las hemos cortado bajas, para que se vea bien.
```

### 02 · La calle

Entra hacia 0:15. Guárdalo como `02.mp3`.

```text
Esta calle se ha conservado, con sus grandes losas de caliza.

[curious] Debajo corre una cloaca. Aquí hemos levantado una losa para enseñártela.
```

### 03 · La puerta

Entra hacia 0:25. Guárdalo como `03.mp3`.

```text
La puerta principal tiene un umbral de piedra y dos hojas de madera.

No sabemos quién vivía aquí. Seguramente, una familia con DINERO.

La gente que verás es imaginada.
```

### 04 · El atrio

Entra hacia 0:37. Guárdalo como `04.mp3`.

```text
Quitamos el techo. Este es el atrio, el centro de la casa.

No tenía estanque para la lluvia, como otros. Era una sala cubierta.

[warmly] Hoy hay visitas esperando, y una niña que juega con el perro.
```

### 05 · El letrero

Entra hacia 0:52. Guárdalo como `05.mp3`.

```text
[awe] Y en el suelo, escrito con piedrecitas: Fortuna propitia.

«Que la fortuna te sea favorable». De ahí viene el nombre de la casa.

Estaba cerca de la puerta de atrás, para desear suerte al que pasaba.
```

### 06 · La cena

Entra hacia 1:07. Guárdalo como `06.mp3`.

```text
[happy] ¡Llegamos a la cena! Los romanos ricos comían recostados.

Las paredes imitan mármoles de colores. Es solo PINTURA.

Encima había cuadros con frutas. Se reconocen unas cerezas.
```

### 07 · Mira hacia arriba

Entra hacia 1:21. Guárdalo como `07.mp3`.

```text
[whispers] Mira hacia arriba.

Guirnaldas, flores y plumas de PAVO REAL. El techo estaba hecho pedazos y se ha recompuesto.

También había una cabeza de hombre. No sabemos quién es, y esta cara es inventada.
```

### 08 · La sala roja y negra

Entra hacia 1:36. Guárdalo como `08.mp3`.

```text
Aquí el dueño recibía. Es la sala más llamativa de la casa.

El suelo dibuja un meandro con teselas blancas.

En los paneles rojos hay sátiros y cisnes con las alas ABIERTAS.

[mischievously] Y alguien escribió en la pared con un carbón. La travesura tiene siglos.
```

### 09 · Por la puerta de atrás

Entra hacia 1:55. Guárdalo como `09.mp3`.

```text
Este pasillo lleva a la otra calle. También estaba pintado.

Por aquí pasa quien sirve la cena, sin parar.

La cocina, con su letrina al lado, es una propuesta de los arqueólogos.

[chuckles] Sí: AL LADO. En aquella época era corriente.
```

### 10 · El telar

Entra hacia 2:12. Guárdalo como `10.mp3`.

```text
Aparecieron muchas pesas de telar. Por eso hemos puesto a alguien TEJIENDO.

Las pesas tiran de los hilos y los mantienen tensos.

Al lado, dos dormitorios pequeños. De esta parte falta un trozo y lo hemos completado.
```

### 11 · El rincón de los dioses

Entra hacia 2:28. Guárdalo como `11.mp3`.

```text
[quietly] Este cuartito quizá fue el rincón de los dioses de la casa.

Una luz, un poco de incienso y una petición en voz baja.
```

### 12 · Después

Entra hacia 2:38. Guárdalo como `12.mp3`.

```text
La casa se abandonó a finales del siglo segundo, o poco después.

Los muros de adobe cayeron, y la tierra guardó los colores.

[warmly] Hoy se puede visitar. Y el suelo sigue deseando lo mismo: BUENA FORTUNA.
```
