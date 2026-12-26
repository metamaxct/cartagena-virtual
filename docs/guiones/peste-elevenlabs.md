# La peste de 1648: guion para ElevenLabs

Voz: **Cora - Relaxed & Natural** (`Sp57wugtIMQc3lhms94f`). Modelo: **Eleven v4**. Idioma: español de España. Son 13 bloques, uno por escena.

Este archivo sale de `src/diorama/recorridos/peste.js`. Para cambiar una frase, cámbiala allí y ejecuta `node scripts/recorridos-guion.mjs peste`.

## Cómo grabarlo

1. Pega cada bloque por separado y descarga cada uno como 01.mp3, 02.mp3… en una carpeta.
2. Mantén la misma voz y los mismos ajustes en todos los bloques, y pide una sola toma: cada una se cobra. Si ignora las indicaciones o exagera, prueba a mover **Stability** en un solo bloque antes de grabar el resto.
3. Ejecuta `python scripts/recorridos-voz.py peste es --grabado CARPETA`. Une los bloques, busca dónde empieza cada frase y vuelve a sincronizar cámara y subtítulos.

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

### 01 · Una ciudad callada

Entra hacia 0:01. Guárdalo como `01.mp3`.

```text
[softly] Cartagena, verano de mil seiscientos cuarenta y ocho. Casi no hay nadie en la calle.

La peste lleva aquí desde abril. Y esta semana, por fin, parece que se marcha.
```

### 02 · Primero, el hambre

Entra hacia 0:14. Guárdalo como `02.mp3`.

```text
Antes que la enfermedad llegó el HAMBRE. Quien no tenía pan comía algarrobas, hierbas y palmitos.

En enero, un regidor pide guardar el trigo con tres candados. Una llave para el alcalde, y dos para los regidores.
```

### 03 · Nadie entra

Entra hacia 0:30. Guárdalo como `03.mp3`.

```text
En abril se cierran las puertas. Hay guardias en los caminos, con orden de DISPARAR a quien insista.

Las familias ricas ya se han ido al campo. Fuera espera quien llega tarde.
```

### 04 · Ni médicos ni boticas

Entra hacia 0:42. Guárdalo como `04.mp3`.

```text
[quietly] No sirve de nada. En abril, tres médicos firman que el contagio ya está dentro.

En mayo no queda NINGUNO. De los cuatro boticarios, uno ha muerto y tres han desaparecido.
```

### 05 · El hospital de Santa Ana

Entra hacia 0:56. Guárdalo como `05.mp3`.

```text
Abrimos el hospital de Santa Ana. Todas las camas, ocupadas o recién vacías.

¿Quién cuida de toda esta gente, si no hay médicos?
```

### 06 · Salvador Álvarez

Entra hacia 1:05. Guárdalo como `06.mp3`.

```text
[warmly] Un BARBERO. Se llama Salvador Álvarez, y no se ha ido.

Sangra a los enfermos y los cura como puede. Se juega la vida cada día.
```

### 07 · Papeles al fuego

Entra hacia 1:16. Guárdalo como `07.mp3`.

```text
Como no caben todos, el archivo del Ayuntamiento también se convierte en hospital.

Hace falta agua caliente, y se echa mano de los PAPELES: historia de la ciudad, para calentar una tisana.
```

### 08 · Agua limpia

Entra hacia 1:29. Guárdalo como `08.mp3`.

```text
Mucha gente sospecha del agua de los pozos. Hay que arreglar la fuente de San Sebastián.

El Concejo no tiene dinero. Lo presta un mercader. Y el agua vuelve a correr.
```

### 09 · La ropa, al fuego

Entra hacia 1:41. Guárdalo como `09.mp3`.

```text
El veinte de julio se pregona por las plazas: la ropa de los enfermos, a la calle. Y al fuego.

Ese mismo día se quema una casa entera, con los muebles dentro. Allí había muerto toda una familia.
```

### 10 · El arrabal de San Roque

Entra hacia 1:57. Guárdalo como `10.mp3`.

```text
Este es el arrabal de San Roque. Ningún barrio perdió a tantos vecinos.

[slowly] En agosto, las puertas de las casas vacías se TAPIAN. Una detrás de otra.
```

### 11 · Un hombre sin nombre

Entra hacia 2:10. Guárdalo como `11.mp3`.

```text
Alguien tenía que retirar a los muertos. Nadie quiso hacerlo, por ningún dinero.

[quietly] Lo hizo él. Un hombre ESCLAVIZADO, un moro. Los papeles dan el nombre de su dueño, pero no el suyo.

El Concejo le prometió la libertad. El dueño dijo que no, si antes no cobraba.
```

### 12 · Arde el carro

Entra hacia 2:30. Guárdalo como `12.mp3`.

```text
Este carro llevó a los muertos, y también a los que se curaban. El veintisiete de julio lo QUEMAN aquí. Se acabó.

¿Y la promesa? En agosto, el Concejo decide cumplirla: pagar al dueño, y dar a ese hombre su LIBERTAD.
```

### 13 · Los que quedaron

Entra hacia 2:46. Guárdalo como `13.mp3`.

```text
¿Cuántos murieron? Los regidores calcularon más de mil quinientos. Otros papeles dicen catorce mil. Nadie lo sabe.

[softly] El día de San Miguel hubo procesión, y salvas de pólvora. Después del silencio, por fin, un poco de ruido.
```
