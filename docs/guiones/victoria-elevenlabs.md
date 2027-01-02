# La Cueva Victoria: guion para ElevenLabs

Voz: **Cora - Relaxed & Natural** (`Sp57wugtIMQc3lhms94f`). Modelo: **Eleven v4**. Idioma: español de España. Son 14 bloques, uno por escena.

Este archivo sale de `src/diorama/recorridos/victoria.js`. Para cambiar una frase, cámbiala allí y ejecuta `node scripts/recorridos-guion.mjs victoria`.

## Cómo grabarlo

1. Pega cada bloque por separado y descarga cada uno como 01.mp3, 02.mp3… en una carpeta.
2. Mantén la misma voz y los mismos ajustes en todos los bloques, y pide una sola toma: cada una se cobra. Si ignora las indicaciones o exagera, prueba a mover **Stability** en un solo bloque antes de grabar el resto.
3. Ejecuta `python scripts/recorridos-voz.py victoria es --grabado CARPETA`. Une los bloques, busca dónde empieza cada frase y vuelve a sincronizar cámara y subtítulos.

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

### 01 · Debajo del monte

Entra hacia 0:01. Guárdalo como `01.mp3`.

```text
[softly] Cartagena, hace unos novecientos mil años.

Si cortamos este monte por la mitad, debajo hay una cueva. Y dentro, vive ALGUIEN.
```

### 02 · Las dueñas de la casa

Entra hacia 0:11. Guárdalo como `02.mp3`.

```text
HIENAS. Pero no como las de ahora. Estas son gigantes.

Encuentran comida fuera, y se la traen a casa a TROZOS.

[whispers] Mejor no hacer ruido.
```

### 03 · Lo que queda de la cena

Entra hacia 0:23. Guárdalo como `03.mp3`.

```text
Por eso el suelo está cubierto de HUESOS. Muchos conservan la marca de sus dientes.

[curious] Hasta hay huesos de FOCA. Y una foca no sube sola hasta aquí.
```

### 04 · El gigante

Entra hacia 0:34. Guárdalo como `04.mp3`.

```text
Arriba hay un bosque abierto, con charcas. Hace un poco más de fresco que hoy, y llueve BASTANTE más.

[awe] Y por él pasa el MAMUT. Un adulto podía medir más de cuatro metros de alto.

De uno de ellos queda una costilla entera. Mide dos metros y VEINTE centímetros.
```

### 05 · Los africanos

Entra hacia 0:55. Guárdalo como `05.mp3`.

```text
¿Y esos de ahí? Son monos. Monos grandes, de los que viven en el SUELO.

Su especie es africana. En toda Europa, solo ha aparecido AQUÍ.
```

### 06 · Un ciervo nuevo

Entra hacia 1:06. Guárdalo como `06.mp3`.

```text
Este ciervo enorme tampoco lo conocía nadie. Se describió por primera vez con los huesos de ESTA cueva.

Por eso su nombre científico lleva dentro el de CARTAGENA.
```

### 07 · La cueva desaparece

Entra hacia 1:18. Guárdalo como `07.mp3`.

```text
Pasa el tiempo. Barro abajo, huesos en medio, y encima, una costra de PIEDRA.

La cueva se llena casi hasta arriba. La entrada se CIERRA.

[quietly] Y desde fuera, ya no se VE nada.
```

### 08 · 1891

Entra hacia 1:32. Guárdalo como `08.mp3`.

```text
Mil ochocientos noventa y uno. En este monte hay hierro y MANGANESO.

Los mineros no buscan una cueva. Buscan TIERRA que se pueda vender.

Y sin saberlo, seguramente, bajando detrás del mineral, dieron con ELLA.
```

### 09 · Huesos muy blancos

Entra hacia 1:48. Guárdalo como `09.mp3`.

```text
En la mina trabajan veintiséis hombres y dieciocho MUCHACHOS.

Pican, cargan y vuelven a picar. Y entre la tierra roja asoman huesos muy BLANCOS.
```

### 10 · Todo para arriba

Entra hacia 2:00. Guárdalo como `10.mp3`.

```text
El mineral sube por pozos, con tornos de mano.

Y este de aquí es un MALACATE. Un torno grande, al que da vueltas un animal.

Solo ese año salieron más de tres mil quinientas TONELADAS.
```

### 11 · La cueva vuelve

Entra hacia 2:15. Guárdalo como `11.mp3`.

```text
Y así, capazo a capazo, le fueron devolviendo su FORMA.

[sighs] Pero con el mineral se fue casi todo. De cada diez partes de tierra con fósiles, se perdieron OCHO.
```

### 12 · Mira hacia arriba

Entra hacia 2:28. Guárdalo como `12.mp3`.

```text
¿Ves esa repisa, a la izquierda? Por ahí iba el suelo ANTIGUO. Está a más de ocho metros de altura.

Lo demás, todo este HUECO, lo vació la mina.
```

### 13 · Excavar en alto

Entra hacia 2:39. Guárdalo como `13.mp3`.

```text
Hoy la mejor capa de huesos está pegada a la pared, muy ALTA. Por eso se excava en un andamio.

Aquí la tierra se ha vuelto piedra. Y aun así, han salido cerca de CIEN especies de animales.
```

### 14 · Lo que hay debajo

Entra hacia 2:54. Guárdalo como `14.mp3`.

```text
Una escalera estrecha baja hasta ese mundo PERDIDO.

¿Y la costilla del mamut? La encontró un MINERO. Y su familia la guardó.

[softly] Alguien, allí abajo, sí se paró a MIRAR.
```
