# El Mar Menor tradicional: guion para ElevenLabs

Voz: **Cora - Relaxed & Natural** (`Sp57wugtIMQc3lhms94f`). Modelo: **Eleven v4**. Idioma: español de España. Son 14 bloques, uno por escena.

Este archivo sale de `src/diorama/recorridos/marmenor.js`. Para cambiar una frase, cámbiala allí y ejecuta `node scripts/recorridos-guion.mjs marmenor`.

## Cómo grabarlo

1. Pega cada bloque por separado y descarga cada uno como 01.mp3, 02.mp3… en una carpeta.
2. Mantén la misma voz y los mismos ajustes en todos los bloques, y pide una sola toma: cada una se cobra. Si ignora las indicaciones o exagera, prueba a mover **Stability** en un solo bloque antes de grabar el resto.
3. Ejecuta `python scripts/recorridos-voz.py marmenor es --grabado CARPETA`. Une los bloques, busca dónde empieza cada frase y vuelve a sincronizar cámara y subtítulos.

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

### 01 · Un mar pequeño

Entra hacia 0:01. Guárdalo como `01.mp3`.

```text
[warmly] Bienvenidos al Mar Menor. Son los primeros días de septiembre, hacia mil novecientos cincuenta y cinco.

Esta orilla no existe tal cual. Hemos JUNTADO aquí lo que estaba repartido por toda la laguna.
```

### 02 · Casas sobre el agua

Entra hacia 0:15. Guárdalo como `02.mp3`.

```text
La orilla era fangosa y cubría muy poco. Así que el baño se fue mar adentro, sobre pilotes de madera.

Los llamaban BALNEARIOS. Su mejor época fue entre mil novecientos cuarenta y cinco y mil novecientos sesenta.
```

### 03 · Prohibido pasar

Entra hacia 0:29. Guárdalo como `03.mp3`.

```text
[curious] Fíjate en la puerta. Es más ancha que la pasarela, para que nadie se colara por los lados.

Pero sus listones dejan ver el agua. Cerraba el paso, no la vista.

Cada junio se repintaba todo, y se colgaban esteras y cuerdas nuevas.
```

### 04 · Un baño secreto

Entra hacia 0:46. Guárdalo como `04.mp3`.

```text
[playfully] Y ahora, el secreto. Quitamos el tejado.

Dentro de cada caseta hay una TRAMPILLA con su escalerilla. La bañista se cambiaba y bajaba al agua sin que nadie la viera.

Las esteras de los bordes la tapaban también por fuera.
```

### 05 · La pagoda

Entra hacia 1:01. Guárdalo como `05.mp3`.

```text
Los había de varias formas. Este imita una PAGODA, con su linterna de celosía arriba.

El techo de cañizo se cambiaba todos los años.
```

### 06 · Un barco que no navega

Entra hacia 1:11. Guárdalo como `06.mp3`.

```text
Y este otro quiere ser un BARCO: ojos de buey, cabos y redes en la barandilla.

Decía la tradición que nueve baños daban salud para todo el invierno.

[chuckles] Quien andaba con prisa se los daba el mismo día.
```

### 07 · Vela latina

Entra hacia 1:25. Guárdalo como `07.mp3`.

```text
[excited] ¡Mira esas velas! Son triangulares y cuelgan de un palo inclinado: es la vela LATINA.

En mil novecientos sesenta y tres, más de la mitad de las barcas figuraban todavía como de vela y remo.
```

### 08 · A tirar de la red

Entra hacia 1:39. Guárdalo como `08.mp3`.

```text
Aquí cobran la red a mano. Salían doradas, lubinas, lenguados, langostinos…

Y mucho MÚJOL, el pez que verás saltar.
```

### 09 · El laberinto

Entra hacia 1:48. Guárdalo como `09.mp3`.

```text
[mischievously] La trampa más lista está al fondo: la ENCAÑIZADA, un laberinto de cañas clavado en la salida al Mediterráneo.

En primavera y verano, los peces entran en la laguna. En otoño, cuando quieren salir, quedan atrapados.

Se usa desde hace al menos seis siglos. Entonces trabajaban cinco; hoy queda una.
```

### 10 · Un molino sin harina

Entra hacia 2:08. Guárdalo como `10.mp3`.

```text
[curious] ¿Y este molino? No muele nada. Lo que mueve es AGUA.

Está hecho como el de Quintín, que sigue en pie en San Pedro del Pinatar.

Ocho velas de lona, y un timón de madera para ponerlo cara al viento.
```

### 11 · Dentro del molino

Entra hacia 2:22. Guárdalo como `11.mp3`.

```text
Lo abrimos. El viento mueve las velas, el eje baja por el centro y las ruedas suben el agua.

[softly] Pero cuidado: las fuentes no se ponen de acuerdo sobre el mecanismo. Este lo hemos deducido.
```

### 12 · Agua de colores

Entra hacia 2:34. Guárdalo como `12.mp3`.

```text
El agua pasa de charca en charca, y el sol la va espesando durante todo el verano.

[awe] ¿Por qué se pone ROSA? Por seres microscópicos que solo prosperan en agua muy salada.
```

### 13 · La cosecha blanca

Entra hacia 2:46. Guárdalo como `13.mp3`.

```text
Al final queda la SAL. Se recoge de septiembre a noviembre.

En aquellos años todavía se arrancaba a mano, a pleno sol. Era un trabajo muy duro.

Las herramientas y las personas son inventadas.
```

### 14 · Lo que se llevó el temporal

Entra hacia 3:00. Guárdalo como `14.mp3`.

```text
[sorrowful] Los temporales de mil novecientos cincuenta y siete y cincuenta y ocho destrozaron la mayoría de los balnearios.

Quedan unos pocos. También dos molinos, y quien sigue sacando la vela latina.

[softly] Quédate un rato. Aquí el agua apenas hace ruido.
```
