# El barco fenicio: guion para ElevenLabs

Voz: **Cora - Relaxed & Natural** (`Sp57wugtIMQc3lhms94f`). Modelo: **Eleven v4**. Idioma: español de España. Son 14 bloques, uno por escena.

Este archivo sale de `src/diorama/recorridos/pecio.js`. Para cambiar una frase, cámbiala allí y ejecuta `node scripts/recorridos-guion.mjs pecio`.

## Cómo grabarlo

1. Pega cada bloque por separado y descarga cada uno como 01.mp3, 02.mp3… en una carpeta.
2. Mantén la misma voz y los mismos ajustes en todos los bloques, y pide una sola toma: cada una se cobra. Si ignora las indicaciones o exagera, prueba a mover **Stability** en un solo bloque antes de grabar el resto.
3. Ejecuta `python scripts/recorridos-voz.py pecio es --grabado CARPETA`. Une los bloques, busca dónde empieza cada frase y vuelve a sincronizar cámara y subtítulos.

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

### 01 · El mar y el laboratorio

Entra hacia 0:01. Guárdalo como `01.mp3`.

```text
[softly] Esta historia empieza en una playa y termina en una sala blanca.

Entre las dos han pasado unos DOS MIL SEISCIENTOS AÑOS.
```

### 02 · Rumbo a la costa

Entra hacia 0:10. Guárdalo como `02.mp3`.

```text
Estamos en MAZARRÓN, al oeste de Cartagena, unos seis siglos antes de Cristo.

Pasa un barco pequeño, sin cubierta. Mide ocho metros, poco más que una furgoneta larga.

Lo empuja una vela cuadrada. Dos palas, atrás, hacen de TIMÓN.
```

### 03 · Casi tres toneladas

Entra hacia 0:29. Guárdalo como `03.mp3`.

```text
Pero mira lo que lleva dentro. LITARGIRIO, un óxido de plomo. Unos dos mil ochocientos kilos.

Es lo que queda al separar la PLATA del plomo.

Debajo pusieron una cama de ramas, para que el peso no dañara la madera.
```

### 04 · Muy cerca de tierra

Entra hacia 0:44. Guárdalo como `04.mp3`.

```text
[sorrowful] Y a cincuenta metros de la playa, se hunde. No sabemos por qué.

Queda en el fondo, con solo dos metros y medio de agua encima.
```

### 05 · La arena lo guarda

Entra hacia 0:55. Guárdalo como `05.mp3`.

```text
Entonces llega la suerte: la arena lo cubre.

Sin aire no viven los bichos que se comen la madera. El barco se queda DORMIDO.

Por encima pasan romanos, pescadores, veraneantes. Nadie sabe que está AHÍ.
```

### 06 · Otra vez la luz

Entra hacia 1:11. Guárdalo como `06.mp3`.

```text
[excited] Y aquí está, a la luz otra vez. Lo llamamos MAZARRÓN DOS.

En el año dos mil lo taparon con una caja de metal. Durante más de veinte años, eso lo protegió.
```

### 07 · Tablas cosidas

Entra hacia 1:24. Guárdalo como `07.mp3`.

```text
Acércate a las tablas. ¿Ves las puntadas? Este barco está COSIDO.

Las maderas encajan unas en otras y, además, van atadas con fibra vegetal. Como un zapato.
```

### 08 · Una temporada bajo el agua

Entra hacia 1:37. Guárdalo como `08.mp3`.

```text
En otoño de dos mil veinticuatro, un equipo de catorce personas baja a buscarlo.

La madera está tan blanda que no aguantaría sacarla de una vez.

Abajo no se puede hablar. Todo se dice con las MANOS.
```

### 09 · Pieza a pieza

Entra hacia 1:51. Guárdalo como `09.mp3`.

```text
Así que lo sacan en VEINTIDÓS PIEZAS, siguiendo las grietas que ya tenía.

Cada una sube tumbada en su cuna, hecha a su medida.

Aparte viajan el ancla y las cuadernas, que son las COSTILLAS del barco.
```

### 10 · A Cartagena

Entra hacia 2:06. Guárdalo como `10.mp3`.

```text
Y ahora sí, llegamos a CARTAGENA. Al laboratorio de arqueología subacuática.

Aquí nadie corre. El trabajo durará, por lo menos, cuatro años.
```

### 11 · Quitar la sal

Entra hacia 2:18. Guárdalo como `11.mp3`.

```text
Primero, un baño de meses para sacarle la sal del mar.

Después, el agua de la madera se cambia poco a poco por una especie de CERA, que le da fuerza.

Si se secara de golpe, la madera se encogería y se partiría.
```

### 12 · Secar con frío

Entra hacia 2:33. Guárdalo como `12.mp3`.

```text
Y por último, a esta máquina. Congela la pieza y le quita el hielo sin que llegue a ser agua.

Es lo mismo que se hace con el café SOLUBLE.
```

### 13 · La vida a bordo

Entra hacia 2:43. Guárdalo como `13.mp3`.

```text
En esta mesa está el día a día: el ánfora del agua, el molino de mano, una espuerta de fibra.

Y en esta otra, el ANCLA: madera, con plomo fundido dentro para que pesara.
```

### 14 · Coser otra vez

Entra hacia 2:57. Guárdalo como `14.mp3`.

```text
[softly] Alguien cosió este barco, tabla a tabla, con sus manos.

Hoy, otras manos trabajan para que un día podamos verlo ENTERO.
```
