# El submarino Peral: guion para ElevenLabs

Voz: **Cora - Relaxed & Natural** (`Sp57wugtIMQc3lhms94f`). Modelo: **Eleven v4**. Idioma: español de España. Son 12 bloques, uno por escena.

Este archivo sale de `src/diorama/recorridos/peral.js`. Para cambiar una frase, cámbiala allí y ejecuta `node scripts/recorridos-guion.mjs peral`.

## Cómo grabarlo

1. Pega cada bloque por separado y descarga cada uno como 01.mp3, 02.mp3… en una carpeta.
2. Mantén la misma voz y los mismos ajustes en todos los bloques, y pide una sola toma: cada una se cobra. Si ignora las indicaciones o exagera, prueba a mover **Stability** en un solo bloque antes de grabar el resto.
3. Ejecuta `python scripts/recorridos-voz.py peral es --grabado CARPETA`. Une los bloques, busca dónde empieza cada frase y vuelve a sincronizar cámara y subtítulos.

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

### 01 · Nadie lo ve

Entra hacia 0:01. Guárdalo como `01.mp3`.

```text
[softly] Siete de junio de mil ochocientos noventa, frente a la costa de Cádiz.

Varios barcos buscan algo entre las olas. Y no lo encuentran.

[mischievously] Está justo DEBAJO, a diez metros de profundidad.
```

### 02 · El submarino Peral

Entra hacia 0:14. Guárdalo como `02.mp3`.

```text
Es el submarino Peral: veintidós metros de acero, sin chimenea y sin vela.

Lo inventó un marino de Cartagena, Isaac Peral, y se construyó en San Fernando.

Por debajo iba pintado de negro. Por arriba, de color plomo, casi azul.
```

### 03 · Once personas

Entra hacia 0:30. Guárdalo como `03.mp3`.

```text
[curious] ¿Lo abrimos? Dentro iban ONCE personas, encerradas con sus máquinas.

Sabemos sus nombres. El puesto de cada uno, en cambio, lo hemos imaginado.

También la luz era eléctrica, cuando muchas casas aún se alumbraban con velas y candiles.
```

### 04 · Seiscientas baterías

Entra hacia 0:47. Guárdalo como `04.mp3`.

```text
Bajo el suelo está su secreto: más de seiscientos acumuladores eléctricos.

Cada uno pesaba unos cincuenta kilos, más o menos como un saco de cemento.

Nada de fuego ni de humo. Todo se movía con ELECTRICIDAD.
```

### 05 · Dos motores

Entra hacia 1:02. Guárdalo como `05.mp3`.

```text
Aquí atrás, dos motores de treinta caballos.

Cada uno hacía girar una hélice. Eso era todo lo que lo empujaba.
```

### 06 · No subir, no bajar

Entra hacia 1:10. Guárdalo como `06.mp3`.

```text
Lo difícil no era hundirse. Era quedarse QUIETO a la misma profundidad.

Peral ideó esta máquina, el aparato de profundidades. Se quiso mantener en SECRETO.

Mandaba dos hélices pequeñas, una en cada punta, que empujaban hacia arriba o hacia abajo.

[awe] En una prueba, contó Peral, el error no pasó de dos o tres decímetros.
```

### 07 · Mirar desde abajo

Entra hacia 1:33. Guárdalo como `07.mp3`.

```text
En la torreta, un tubo óptico salía por encima del casco.

Cerca de la superficie, la imagen de fuera caía sobre esta MESA, como un dibujo que se mueve.
```

### 08 · El rumbo

Entra hacia 1:43. Guárdalo como `08.mp3`.

```text
A diez metros ya no se veía nada de arriba. Se navegaba con la brújula.

Y era una brújula especial, porque tanta electricidad podía ENGAÑARLA.
```

### 09 · Respirar

Entra hacia 1:54. Guárdalo como `09.mp3`.

```text
[quietly] Once personas gastan mucho aire.

Lo llevaban comprimido, y una bomba lo limpiaba y lo renovaba.
```

### 10 · Un arma

Entra hacia 2:02. Guárdalo como `10.mp3`.

```text
Porque era un arma. Llevaba tres torpedos.

Salían por este tubo, en la proa, sin que el barco tuviera que asomarse.

Días después, en una prueba nocturna, se acercó a un crucero sin que lo DESCUBRIERAN.
```

### 11 · Una hora y tres minutos

Entra hacia 2:16. Guárdalo como `11.mp3`.

```text
Aquel día le pidieron una hora bajo el agua.

Aguantaron una hora y TRES minutos.

[happy] Y salieron frente a Chipiona, mientras los demás los buscaban en vano.
```

### 12 · La vuelta a casa

Entra hacia 2:27. Guárdalo como `12.mp3`.

```text
La comisión reconoció sus méritos, pero también le puso muchos reparos.

[sighs] Pocos meses después, el proyecto se cerró. Todavía hoy se discute por qué.

El casco vacío estuvo a punto de acabar como chatarra.

En mil novecientos veintinueve lo remolcaron hasta Cartagena, la ciudad de su inventor.

[warmly] Hoy está en el Museo Naval. Puedes ponerte a su lado… y ESCUCHAR el silencio.
```
