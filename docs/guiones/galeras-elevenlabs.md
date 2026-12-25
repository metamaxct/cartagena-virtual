# El puerto de las galeras: guion para ElevenLabs

Voz: **Cora - Relaxed & Natural** (`Sp57wugtIMQc3lhms94f`). Modelo: **Eleven v4**. Idioma: español de España. Son 13 bloques, uno por escena.

Este archivo sale de `src/diorama/recorridos/galeras.js`. Para cambiar una frase, cámbiala allí y ejecuta `node scripts/recorridos-guion.mjs galeras`.

## Cómo grabarlo

1. Pega cada bloque por separado y descarga cada uno como 01.mp3, 02.mp3… en una carpeta.
2. Mantén la misma voz y los mismos ajustes en todos los bloques, y pide una sola toma: cada una se cobra. Si ignora las indicaciones o exagera, prueba a mover **Stability** en un solo bloque antes de grabar el resto.
3. Ejecuta `python scripts/recorridos-voz.py galeras es --grabado CARPETA`. Une los bloques, busca dónde empieza cada frase y vuelve a sincronizar cámara y subtítulos.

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

### 01 · Diez galeras

Entra hacia 0:01. Guárdalo como `01.mp3`.

```text
[softly] Cartagena, diciembre de mil seiscientos uno.

En el puerto hay diez GALERAS del rey. Y muy cerca, en la costa, hay corsarios.

Si vives de la pesca, esta noche no duermes tranquilo.
```

### 02 · De popa al muelle

Entra hacia 0:15. Guárdalo como `02.mp3`.

```text
Una galera es larga y muy estrecha: casi cincuenta metros por cinco.

La popa es para los que mandan. Tiene arcos, toldo y dorados. Lo demás… es otra cosa.
```

### 03 · Los bancos

Entra hacia 0:30. Guárdalo como `03.mp3`.

```text
[quietly] Aquí viven los que reman. Cuatro hombres por remo, encadenados a su banco.

En una galera como esta van casi doscientos.

Muchos son condenados por un juez: de dos a diez años. Otros son ESCLAVOS. Unos pocos reman por un sueldo.
```

### 04 · La crujía

Entra hacia 0:48. Guárdalo como `04.mp3`.

```text
Por el pasillo del centro camina el CÓMITRE. Manda la boga con un silbato.

Comen, duermen y enferman en el mismo sitio donde reman.

Un pitido, y entran todos los remos. Otro, y se PARAN.
```

### 05 · El invierno

Entra hacia 1:04. Guárdalo como `05.mp3`.

```text
En invierno casi no se navega. Se echa una lona por encima, y a esperar.

Levantamos la lona. Debajo no hay camas. Solo BANCOS.
```

### 06 · Boga

Entra hacia 1:15. Guárdalo como `06.mp3`.

```text
[excited] ¡Mira, esa sale! Se levantan todos a la vez, y se dejan CAER sobre el banco.

Con el mar en calma y sin viento, nada corre como una galera.
```

### 07 · Proa de guerra

Entra hacia 1:25. Guárdalo como `07.mp3`.

```text
Los cañones van delante, porque los lados son para los remos. Y el ESPOLÓN sirve de puente para saltar al otro barco.

Se dispara de cerca, muy de cerca. Y después, se salta.
```

### 08 · El ofrecimiento

Entra hacia 1:39. Guárdalo como `08.mp3`.

```text
En el muelle, la ciudad hace una oferta: CUATROCIENTOS soldados para salir contra cinco galeotas corsarias.

[sighs] El conde de Buendía, que manda las galeras, dice que no.

Nunca sabremos qué habría pasado si llega a decir que SÍ.
```

### 09 · La carta

Entra hacia 1:56. Guárdalo como `09.mp3`.

```text
Detrás de esa muralla vive poca gente, y con miedo. El once de diciembre, el Concejo acuerda escribir al REY.

Le pide barcos que limpien la costa.
```

### 10 · En la playa

Entra hacia 2:08. Guárdalo como `10.mp3`.

```text
En la playa reparan un barco. Estopa entre las tablas, brea caliente, y otra vez al agua.

Hay que hacerlo a menudo. En el mar vive un molusco que se COME la madera.
```

### 11 · Fuego en la torre

Entra hacia 2:20. Guárdalo como `11.mp3`.

```text
En los cabos vigilan las torres. Si ven velas enemigas, encienden FUEGO, y la torre siguiente responde.

De cabo en cabo, el aviso corre más que cualquier caballo.
```

### 12 · Morato Arráez

Entra hacia 2:33. Guárdalo como `12.mp3`.

```text
La galeota corsaria es más pequeña y más ligera. Llega, roba, captura gente y se va.

El verano siguiente, Morato Arráez trajo NUEVE. Tomó la torre de Cope y fondeó en Escombreras para cobrar rescates.

Solo cinco cautivos quedaron libres.
```

### 13 · Un puerto cerrado

Entra hacia 2:52. Guárdalo como `13.mp3`.

```text
En mil seiscientos sesenta y ocho, las galeras tuvieron aquí su base fija.

Cervantes conoció este puerto, y lo llamó «cerrado a todos vientos y encubierto».

[softly] Para muchos hombres, lo que estaba cerrado era EL BANCO.
```
