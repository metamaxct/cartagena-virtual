# Carthagineses y Romanos: guion para ElevenLabs

Voz: **Cora - Relaxed & Natural** (`Sp57wugtIMQc3lhms94f`). Modelo: **Eleven v4**. Idioma: español de España. Son 10 bloques, uno por escena.

Este archivo sale de `src/diorama/recorridos/campamento.js`. Para cambiar una frase, cámbiala allí y ejecuta `node scripts/recorridos-guion.mjs campamento`.

## Cómo grabarlo

1. Pega cada bloque por separado y descarga cada uno como 01.mp3, 02.mp3… en una carpeta.
2. Mantén la misma voz y los mismos ajustes en todos los bloques, y pide una sola toma: cada una se cobra. Si ignora las indicaciones o exagera, prueba a mover **Stability** en un solo bloque antes de grabar el resto.
3. Ejecuta `python scripts/recorridos-voz.py campamento es --grabado CARPETA`. Une los bloques, busca dónde empieza cada frase y vuelve a sincronizar cámara y subtítulos.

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

### 01 · Una ciudad de diez días

Entra hacia 0:01. Guárdalo como `01.mp3`.

```text
Domingo, veintisiete de septiembre de dos mil veintiséis. [happy] Última noche de fiestas.

[awe] Junto al estadio ha crecido una ciudad que solo existe DIEZ días al año.

[warmly] Dentro se juega a algo muy serio: [softly] volver a contar la historia.
```

### 02 · La Vía Aníbal

Entra hacia 0:17. Guárdalo como `02.mp3`.

```text
El campamento tiene dos calles, y cada una tiene su bando.

[dramatically] Esta es la Vía Aníbal. Aquí mandan los CARTHAGINESES.

[warmly] Son los herederos de quienes fundaron Qart Hadasht, la ciudad nueva.

[excited] ¡Ya viene una tropa! Tambores, pieles, escudos [short pause] [playfully] y muchas horas de costura.
```

### 03 · Las casetas

Entra hacia 0:38. Guárdalo como `03.mp3`.

```text
Cada grupo levanta su caseta, con una fachada de película.

[happy] Esta es la de los Navegantes de Bomílcar: olas, columnas azules y dos caballitos de mar.

[warmly] Más allá, los Caballeros e Isis de Carthago, detrás de sus columnas.

[happy] Banderines, bombillas y olor a cena.

[warmly] En total son unas cincuenta tropas y legiones. Aquí ves la mitad del campamento.
```

### 04 · La Vía Scipión

Entra hacia 1:03. Guárdalo como `04.mp3`.

```text
[dramatically] Al otro lado, la Vía Scipión. Territorio ROMANO.

La legión avanza en bloque: escudos, crestas y un solo paso.

[softly] Detrás de cada coraza hay alguien que lleva meses esperando este día.

[playfully] El lunes, muchos volverán a la oficina. [dramatically] Hoy son la legión.
```

### 05 · Piedra de mentira

Entra hacia 1:24. Guárdalo como `05.mp3`.

```text
El Ara Pacis imita un altar de Roma. Parece mármol; [playfully] es ILUSIÓN.

[curious] Y esos dos elefantes guardan la puerta de los Rehenes de Carthago.

[warmly] Las portadas que hemos podido comprobar siguen fotografías. Las demás, el estilo del campamento.
```

### 06 · Dentro, la gente

Entra hacia 1:40. Guárdalo como `06.mp3`.

```text
[softly] Pero el corazón del campamento está DENTRO: una mesa, una silla y alguien que te invita a pasar.

[happy] Se cena, se canta, se discute [short pause] y se empieza a preparar el año que viene.

[warmly] Las fiestas nacieron en mil novecientos noventa. Ya hay familias enteras que las han heredado.
```

### 07 · Todos juntos

Entra hacia 1:59. Guárdalo como `07.mp3`.

```text
[excited] Esta noche, los dos bandos se MEZCLAN frente al escenario.

[warmly] Durante estos días han revivido bodas, batallas y desembarcos: la guerra entre Cartago y Roma por esta ciudad.

[softly] Hoy no hay vencedores. [warmly] Hoy hay despedida.
```

### 08 · El Fuego Sagrado

Entra hacia 2:17. Guárdalo como `08.mp3`.

```text
[dramatically] Queda lo más difícil: apagar el Fuego Sagrado, que ha ardido todas las fiestas.

[softly] Alrededor, los personajes de la historia guardan silencio.

[whispers] La llama baja. [short pause] Baja un poco más.
```

### 09 · El cielo

Entra hacia 2:33. Guárdalo como `09.mp3`.

```text
[excited] ¡Y el cielo RESPONDE!

[playfully] En el programa, los fuegos empiezan media hora después. Aquí no hemos querido hacerte esperar.
```

### 10 · Hasta el próximo año

Entra hacia 2:44. Guárdalo como `10.mp3`.

```text
[sorrowful] En unos días se desmontarán las columnas y los templos. [warmly] La explanada volverá a ser explanada.

Cada columna se guardará hasta el próximo septiembre.

Hace más de dos mil años, aquella guerra [dramatically] la ganó ROMA.

[happy] Esta, cada septiembre [short pause] la ganan los DOS.
```
