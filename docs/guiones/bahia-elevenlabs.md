# La bahía de Portmán: guion para ElevenLabs

Voz: **Cora - Relaxed & Natural** (`Sp57wugtIMQc3lhms94f`). Modelo: **Eleven v4**. Idioma: español de España. Son 13 bloques, uno por escena.

Este archivo sale de `src/diorama/recorridos/bahia.js`. Para cambiar una frase, cámbiala allí y ejecuta `node scripts/recorridos-guion.mjs bahia`.

## Cómo grabarlo

1. Pega cada bloque por separado y descarga cada uno como 01.mp3, 02.mp3… en una carpeta.
2. Mantén la misma voz y los mismos ajustes en todos los bloques, y pide una sola toma: cada una se cobra. Si ignora las indicaciones o exagera, prueba a mover **Stability** en un solo bloque antes de grabar el resto.
3. Ejecuta `python scripts/recorridos-voz.py bahia es --grabado CARPETA`. Une los bloques, busca dónde empieza cada frase y vuelve a sincronizar cámara y subtítulos.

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

### 01 · 1957

Entra hacia 0:01. Guárdalo como `01.mp3`.

```text
[softly] La Unión, mil novecientos cincuenta y siete. Esta es la bahía de PORTMÁN.

Agua honda, una playa larga y un pueblo detrás. Mírala bien, porque no va a DURAR.
```

### 02 · Las barcas

Entra hacia 0:14. Guárdalo como `02.mp3`.

```text
En este rincón, al oeste, está el puerto de los PESCADORES.

Las barcas llegan hasta el mismo muelle. Quédate con este SITIO.
```

### 03 · El pueblo

Entra hacia 0:23. Guárdalo como `03.mp3`.

```text
Las casas quedan un poco más arriba. La playa les pilla a un PASEO.

Aquí se vive del mar y de la MINA.
```

### 04 · Lavar piedra

Entra hacia 0:31. Guárdalo como `04.mp3`.

```text
Y esta nave tan grande es un LAVADERO. Pero no lava ropa. Lava piedra.

Muelen la roca, y separan el mineral. Lo que sobra es un barro muy FINO.

[curious] ¿Y dónde se mete todo ese BARRO?
```

### 05 · Al mar

Entra hacia 0:46. Guárdalo como `05.mp3`.

```text
En el MAR. A finales de los cincuenta, la empresa empieza a echarlo por una tubería.

El Estado lo autoriza: unas tres mil toneladas al DÍA.

Con una condición. La empresa tiene que DRAGAR la bahía, para que no se ciegue.
```

### 06 · Por donde las barcas

Entra hacia 1:03. Guárdalo como `06.mp3`.

```text
La tierra entra por el oeste. Justo por donde estaban las BARCAS.

Y entonces se autoriza el DOBLE. Y se quita la obligación de dragar.

El Ayuntamiento recurre. En mil novecientos setenta y dos, el Tribunal Supremo dice que NO.
```

### 07 · Negro y amarillo

Entra hacia 1:19. Guárdalo como `07.mp3`.

```text
Fíjate en las franjas. Las negras llevan mineral de HIERRO.

Las amarillas son de arcilla. Así va creciendo, curva tras CURVA.
```

### 08 · Lo que queda

Entra hacia 1:30. Guárdalo como `08.mp3`.

```text
En mil novecientos setenta y ocho, de la bahía solo queda un BRAZO de agua.

A los pescadores les ofrecen otro puerto. Está en Cabo de PALOS.

[quietly] Casi NINGUNO lo usó.
```

### 09 · 31 de julio de 1986

Entra hacia 1:43. Guárdalo como `09.mp3`.

```text
Julio de mil novecientos ochenta y seis. Un grupo ecologista viene a CERRAR la salida.

Es un cierre simbólico. El vertido de verdad no para hasta marzo de mil novecientos NOVENTA.
```

### 10 · Una bahía de tierra

Entra hacia 1:56. Guárdalo como `10.mp3`.

```text
Habían echado cerca de SESENTA millones de toneladas.

[awe] Donde había barcos, se podía CAMINAR.

Y la orilla estaba más de QUINIENTOS metros mar adentro.
```

### 11 · El muelle en seco

Entra hacia 2:08. Guárdalo como `11.mp3`.

```text
Este MUELLE, en medio de la nada, se hizo para tocar el agua.

Sigue en su sitio. El que se fue es el MAR.
```

### 12 · Hoy

Entra hacia 2:17. Guárdalo como `12.mp3`.

```text
Y así está hoy. En dos mil dieciséis se encargó la obra para RECUPERARLA.

Tres años después, un tribunal la ANULÓ.

En dos mil veintiséis se volvió a mover el proyecto. Pero la bahía sigue ESPERANDO.
```

### 13 · Las barcas y el faro

Entra hacia 2:32. Guárdalo como `13.mp3`.

```text
Las barcas de ahora están aquí, en la otra PUNTA.

En El LASTRE, donde el mar todavía entra.

Y arriba, el faro. Encendido desde mil ochocientos sesenta y CINCO.

[softly] Desde ahí se ha visto TODO: la bahía, y el hueco que dejó.
```
