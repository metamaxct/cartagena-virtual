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
[softly] Domingo, veintisiete de septiembre de dos mil veintiséis. Última noche de FIESTAS.

Junto al estadio ha crecido una ciudad que solo existe DIEZ días al año.

Dentro se juega a algo muy serio: volver a contar la historia.
```

### 02 · La Vía Aníbal

Entra hacia 0:16. Guárdalo como `02.mp3`.

```text
El campamento tiene dos calles, y cada una tiene su BANDO.

Esta es la Vía Aníbal. Aquí mandan los CARTHAGINESES.

Son los herederos de quienes fundaron QART Hadasht, la ciudad nueva.

[excited] ¡Ya viene una tropa! Tambores, pieles, escudos [pause] y muchas horas de costura.
```

### 03 · Las casetas

Entra hacia 0:35. Guárdalo como `03.mp3`.

```text
Cada grupo levanta su caseta, con una fachada de PELÍCULA.

Esta es la de los Navegantes de Bomílcar: olas, columnas azules y dos caballitos de MAR.

Más allá, los Caballeros e Isis de Carthago, detrás de sus columnas.

Banderines, bombillas y olor a CENA.

En total son unas CINCUENTA tropas y legiones. Aquí ves la mitad del campamento.
```

### 04 · La Vía Scipión

Entra hacia 0:59. Guárdalo como `04.mp3`.

```text
Al otro lado, la Vía Scipión. Territorio ROMANO.

La legión avanza en bloque: escudos, crestas y un solo PASO.

Detrás de cada coraza hay alguien que lleva meses ESPERANDO este día.

[mischievously] El lunes, muchos volverán a la oficina. Hoy son la legión.
```

### 05 · Piedra de mentira

Entra hacia 1:17. Guárdalo como `05.mp3`.

```text
El Ara Pacis imita un altar de Roma. Parece mármol; es ILUSIÓN.

Y esos dos elefantes guardan la puerta de los REHENES de Carthago.

[softly] Las portadas que hemos podido comprobar siguen fotografías. Las demás, el estilo del campamento.
```

### 06 · Dentro, la gente

Entra hacia 1:34. Guárdalo como `06.mp3`.

```text
Pero el corazón del campamento está DENTRO: una mesa, una silla y alguien que te invita a pasar.

Se cena, se canta, se discute [pause] y se empieza a preparar el año que VIENE.

Las fiestas nacieron en mil novecientos noventa. Ya hay familias enteras que las han heredado.
```

### 07 · Todos juntos

Entra hacia 1:52. Guárdalo como `07.mp3`.

```text
Esta noche, los dos bandos se MEZCLAN frente al escenario.

Durante estos días han revivido bodas, batallas y desembarcos: la guerra entre Cartago y Roma por esta CIUDAD.

[softly] Hoy no hay vencedores. Hoy hay DESPEDIDA.
```

### 08 · El Fuego Sagrado

Entra hacia 2:08. Guárdalo como `08.mp3`.

```text
Queda lo más difícil: apagar el Fuego SAGRADO, que ha ardido todas las fiestas.

Alrededor, los personajes de la historia guardan SILENCIO.

[whispers] La llama baja. [pause] Baja un poco más.
```

### 09 · El cielo

Entra hacia 2:22. Guárdalo como `09.mp3`.

```text
[excited] ¡Y el cielo RESPONDE!

En el programa, los fuegos empiezan media hora después. Aquí no hemos querido hacerte ESPERAR.
```

### 10 · Hasta el próximo año

Entra hacia 2:32. Guárdalo como `10.mp3`.

```text
En unos días se desmontarán las columnas y los templos. La explanada volverá a ser EXPLANADA.

Cada columna se guardará hasta el próximo SEPTIEMBRE.

Hace más de dos mil años, aquella guerra la ganó ROMA.

[softly] Esta, cada septiembre [pause] la ganan los DOS.
```
