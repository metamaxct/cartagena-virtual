# San Ginés de la Jara: guion para ElevenLabs

Voz: **Cora - Relaxed & Natural** (`Sp57wugtIMQc3lhms94f`). Modelo: **Eleven v4**. Idioma: español de España. Son 14 bloques, uno por escena.

Este archivo sale de `src/diorama/recorridos/sangines.js`. Para cambiar una frase, cámbiala allí y ejecuta `node scripts/recorridos-guion.mjs sangines`.

## Cómo grabarlo

1. Pega cada bloque por separado y descarga cada uno como 01.mp3, 02.mp3… en una carpeta.
2. Mantén la misma voz y los mismos ajustes en todos los bloques, y pide una sola toma: cada una se cobra. Si ignora las indicaciones o exagera, prueba a mover **Stability** en un solo bloque antes de grabar el resto.
3. Ejecuta `python scripts/recorridos-voz.py sangines es --grabado CARPETA`. Une los bloques, busca dónde empieza cada frase y vuelve a sincronizar cámara y subtítulos.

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

### 01 · Junto al Mar Menor

Entra hacia 0:01. Guárdalo como `01.mp3`.

```text
[softly] Febrero de mil seiscientos doce. A un lado, el monte Miral. Al otro, el MAR MENOR.

Y en medio, la casa de unos frailes franciscanos: San Ginés de la Jara.
```

### 02 · Promete poco y da mucho

Entra hacia 0:14. Guárdalo como `02.mp3`.

```text
Por fuera parece poca cosa. Paredes largas, fuertes y bajas.

Pero hoy está llena de gente. Hoy estrenan IGLESIA.
```

### 03 · La iglesia nueva

Entra hacia 0:24. Guárdalo como `03.mp3`.

```text
La vieja era baja, muy antigua, y se estaba cayendo. Así que la levantaron otra vez, desde los cimientos.

En octubre de mil seiscientos cuatro, los frailes piden AYUDA a Cartagena. La ciudad les da trescientos ducados.
```

### 04 · La torre fuerte

Entra hacia 0:42. Guárdalo como `04.mp3`.

```text
Mientras duró la obra, lo más sagrado se guardó aquí: en esta torre, la parte más ANTIGUA de la casa.

Y fíjate arriba. Son esmeriles, unos cañones pequeños. ¿Qué hacen en un CONVENTO?
```

### 05 · De cara al mar

Entra hacia 0:56. Guárdalo como `05.mp3`.

```text
[quietly] El mar está ahí mismo. Y por esta costa desembarcan CORSARIOS.

Cuando hay alarma, los soldados y los caballos de la ciudad se recogen aquí dentro.
```

### 06 · Sale de la torre

Entra hacia 1:06. Guárdalo como `06.mp3`.

```text
[warmly] Bajo el palio va el SANTÍSIMO. Sale de la torre vieja, camino de la iglesia nueva.

El Concejo ha mandado dos comisarios, y otros trescientos ducados, entre la fiesta y los frailes.
```

### 07 · Dentro

Entra hacia 1:19. Guárdalo como `07.mp3`.

```text
Le quitamos el tejado. Una sola nave, sencilla. Huele a cal y a madera NUEVA.

Han sido más de siete años de obras. Y por fin se enciende el altar.
```

### 08 · Naranjos enanos

Entra hacia 1:33. Guárdalo como `08.mp3`.

```text
Cruza la puerta. Un escritor, Francisco Cascales, contó lo que vio en este patio.

Muchos naranjos, muy juntos. Y todos ENANOS.
```

### 09 · El santo de la columna

Entra hacia 1:44. Guárdalo como `09.mp3`.

```text
En el centro, una columna de mármol. Y arriba, san SIMEÓN.

Según la tradición, vivió muchos años en lo alto de una columna, para estar solo. Buen ejemplo para un fraile.
```

### 10 · Aún en obras

Entra hacia 1:57. Guárdalo como `10.mp3`.

```text
La obra no ha terminado. De los cuatro lados del claustro, ahora se acaba uno: el de levante.

Ladrillo, cal y PACIENCIA. Construyen según va llegando el dinero.
```

### 11 · Los que vienen de lejos

Entra hacia 2:10. Guárdalo como `11.mp3`.

```text
Esto es la cuadra, y la hospedería. Mucha gente viene a cumplir una PROMESA.

Se quedan a dormir. Rezan una novena: nueve días seguidos.
```

### 12 · El huerto

Entra hacia 2:22. Guárdalo como `12.mp3`.

```text
Detrás está el huerto. Da de comer a los frailes, y también sirve para rezar.

Entre las plantas hay capillas pequeñas. Cada una recuerda un MISTERIO del Rosario.
```

### 13 · Nueve ermitas

Entra hacia 2:34. Guárdalo como `13.mp3`.

```text
Y ahora, mira el monte. Cuéntalas: NUEVE ermitas.

Están dedicadas a santos que lo dejaron todo para vivir solos. Aquí arriba solo se oye el viento.
```

### 14 · Sigue ahí

Entra hacia 2:47. Guárdalo como `14.mp3`.

```text
Después vendrán el campanario, otras obras, el ABANDONO y la ruina.

[softly] Pero la casa sigue al pie del Miral. Mirando al mismo MAR.
```
