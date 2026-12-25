# El Hospital de Marina: guion para ElevenLabs

Voz: **Cora - Relaxed & Natural** (`Sp57wugtIMQc3lhms94f`). Modelo: **Eleven v4**. Idioma: español de España. Son 12 bloques, uno por escena.

Este archivo sale de `src/diorama/recorridos/marina.js`. Para cambiar una frase, cámbiala allí y ejecuta `node scripts/recorridos-guion.mjs marina`.

## Cómo grabarlo

1. Pega cada bloque por separado y descarga cada uno como 01.mp3, 02.mp3… en una carpeta.
2. Mantén la misma voz y los mismos ajustes en todos los bloques, y pide una sola toma: cada una se cobra. Si ignora las indicaciones o exagera, prueba a mover **Stability** en un solo bloque antes de grabar el resto.
3. Ejecuta `python scripts/recorridos-voz.py marina es --grabado CARPETA`. Une los bloques, busca dónde empieza cada frase y vuelve a sincronizar cámara y subtítulos.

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

### 01 · Mil camas junto al mar

Entra hacia 0:01. Guárdalo como `01.mp3`.

```text
[softly] Cartagena, otoño de mil setecientos ochenta y cinco.

Este edificio enorme no es un palacio. Es un HOSPITAL, y está lleno.
```

### 02 · El hospital del rey

Entra hacia 0:12. Guárdalo como `02.mp3`.

```text
Se levantó para la gente de los barcos y del ARSENAL.

La obra duró trece años. La empezó el ingeniero Feringán, que murió unos días antes de verla entregada.

Mide ciento treinta y siete metros de largo. Más que un campo de FÚTBOL.
```

### 03 · Llegan más

Entra hacia 0:28. Guárdalo como `03.mp3`.

```text
Cada día llegan carros a la puerta.

Marineros, soldados, presos del Arsenal… Todos con la misma TIRITONA.

Y los enfermeros ya no saben dónde ponerlos.
```

### 04 · Las salas

Entra hacia 0:40. Guárdalo como `04.mp3`.

```text
[awe] Quitamos el tejado. Mira qué salas tan LARGAS.

Unos arcos grandes las parten en dos. Hay camas a un lado, y camas al otro.

Se pensó para mil enfermos. Este otoño ha llegado a tener mil CUATROCIENTOS NOVENTA Y DOS.
```

### 05 · Un día sí, otro no

Entra hacia 0:57. Guárdalo como `05.mp3`.

```text
El mal se llama TERCIANAS. La fiebre sube, tiemblas, sudas, y parece que se va.

Pero a los dos días, vuelve.

Así, semana tras semana, hasta dejarte sin FUERZAS.

Hoy lo llamamos paludismo.
```

### 06 · La gran escalera

Entra hacia 1:14. Guárdalo como `06.mp3`.

```text
En el centro, una escalera digna de un rey. Por ella suben los médicos, los frailes y el agua.

La luz le cae desde arriba, por las ventanas de una torre.
```

### 07 · Aire limpio

Entra hacia 1:26. Guárdalo como `07.mp3`.

```text
Dos patios grandes dan luz y aire. Siete arcos por cada lado.

En esta época se cree que la enfermedad viaja en el MAL OLOR. Por eso ventilar es tan importante.
```

### 08 · La botica

Entra hacia 1:39. Guárdalo como `08.mp3`.

```text
[curious] Y esta es la botica. ¿Ves los trozos de corteza sobre el mostrador?

Son de un árbol de América: la QUINA. Amarga como ella sola, pero baja la fiebre.

Se muele fina, y a tomarla. Con vino pasa mejor.
```

### 09 · Una ciudad encerrada

Entra hacia 1:53. Guárdalo como `09.mp3`.

```text
Alrededor, la muralla de Carlos Tercero, todavía en obras.

Cuatro kilómetros y tres puertas, que se cierran al ponerse el sol. Frena a los barcos enemigos. A la fiebre, NO.
```

### 10 · El Almarjal

Entra hacia 2:07. Guárdalo como `10.mp3`.

```text
El problema está aquí, al norte de la ciudad: una laguna que LAME las murallas.

[quietly] En verano el agua se queda quieta, y nadie quiere vivir cerca.

En el convento de San Diego, el más cercano, cayeron enfermos todos los frailes. Eran treinta y cuatro. Murieron siete.
```

### 11 · Casi acierta

Entra hacia 2:27. Guárdalo como `11.mp3`.

```text
Un regidor, Francisco Anrich, lo escribe en un informe: la culpa es del agua ESTANCADA.

Él culpa a los vapores. Eran los MOSQUITOS, pero eso no se sabrá hasta un siglo después.

Pide un canal que lleve la laguna al mar.
```

### 12 · Lo que vino después

Entra hacia 2:44. Guárdalo como `12.mp3`.

```text
El desagüe se hizo por fin en MIL NOVECIENTOS VEINTISÉIS.

[warmly] Y el hospital sigue en pie. Donde hubo mil camas, hoy hay aulas: es la universidad.

[softly] Las mismas salas, los mismos patios. Pero ahora, de aquí se sale SABIENDO más.
```
