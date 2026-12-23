# El puerto y El Batel: guion para ElevenLabs

Voz: **Cora - Relaxed & Natural** (`Sp57wugtIMQc3lhms94f`). Modelo: **Eleven v4**. Idioma: español de España. Son 11 bloques, uno por escena.

Este archivo sale de `src/diorama/recorridos/batel.js`. Para cambiar una frase, cámbiala allí y ejecuta `node scripts/recorridos-guion.mjs batel`.

## Cómo grabarlo

1. Pega cada bloque por separado y descarga cada uno como 01.mp3, 02.mp3… en una carpeta.
2. Mantén la misma voz y los mismos ajustes en todos los bloques, y pide una sola toma: cada una se cobra. Si ignora las indicaciones o exagera, prueba a mover **Stability** en un solo bloque antes de grabar el resto.
3. Ejecuta `python scripts/recorridos-voz.py batel es --grabado CARPETA`. Une los bloques, busca dónde empieza cada frase y vuelve a sincronizar cámara y subtítulos.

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

### 01 · Un atardecer de verano

Entra hacia 0:01. Guárdalo como `01.mp3`.

```text
[softly] Verano de dos mil veintiséis. El sol se va, [happy] y el puerto se enciende.

[awe] Esta es la bahía que hace más de dos mil años eligió Cartago.

[warmly] Sigue llegando gente por mar. [playfully] Pero ahora viene de VACACIONES.
```

### 02 · El paseo

Entra hacia 0:15. Guárdalo como `02.mp3`.

```text
El paseo de madera corre junto al agua, bajo las palmeras.

[happy] En la terraza, algo frío y ninguna prisa.

[playfully] Unos caminan, otros miran, y casi todos acaban haciendo la misma FOTO.

[softly] Es la hora buena: la luz es naranja y el calor afloja.
```

### 03 · Los mástiles

Entra hacia 0:33. Guárdalo como `03.mp3`.

```text
Veleros, motoras y un bosque de mástiles. [whispers] Si cierras los ojos, se oyen los cabos golpear.

[softly] Aquí duermen barcos de todos los tamaños, atados a la ciudad por un cabo.

[warmly] Ningún barco de la maqueta copia uno real.
```

### 04 · El crucero

Entra hacia 0:50. Guárdalo como `04.mp3`.

```text
[awe] Al fondo, un crucero: una ciudad de luces que hoy duerme aquí.

[playfully] No lleva nombre ni bandera de compañía: es un barco inventado.

[warmly] Lo hemos acercado. En la realidad el muelle queda a unos ciento ochenta metros.

[happy] Los pasajeros bajan por la pasarela. Tienen unas horas para descubrir más de DOS mil años.
```

### 05 · Los remeros

Entra hacia 1:11. Guárdalo como `05.mp3`.

```text
[whispers] Entre tanto motor, un sonido antiguo: el de los remos.

[warmly] Todos tiran a una. Si uno se pierde, [short pause] se nota en el agua.

[curious] Un batel es esto: una barca de remo. [warmly] Y con ese mismo nombre se conoce el edificio de enfrente.

[softly] Y un velero vuelve a casa, despacio, con el último viento de la tarde.
```

### 06 · El Batel

Entra hacia 1:33. Guárdalo como `06.mp3`.

```text
[awe] Ahí está El Batel, el auditorio. DOSCIENTOS metros de largo.

[warmly] Lo diseñaron José Selgas y Lucía Cano, y dio su primer concierto en dos mil once.

[curious] La piel es de plástico translúcido y aluminio. [playfully] De día recuerda a unos contenedores apilados.

[awe] De noche, la luz sale de DENTRO.
```

### 07 · Llega el público

Entra hacia 1:53. Guárdalo como `07.mp3`.

```text
[happy] Hoy hay concierto. Reencuentros, abrazos y la entrada en el móvil.

[warmly] Una rampa roja los lleva hacia dentro, y hacia abajo.

[playfully] Ese muro naranja parece decir algo. Sus signos los hemos inventado nosotros.
```

### 08 · Bajo el nivel del mar

Entra hacia 2:08. Guárdalo como `08.mp3`.

```text
[curious] Vamos a levantar la tapa. Mira hasta dónde baja.

[surprised] La sala se hunde por debajo del nivel del mar. En la realidad, todavía MÁS que aquí.

[warmly] Así el edificio parece bajo desde el paseo, y guarda dentro una sala enorme.
```

### 09 · La sala

Entra hacia 2:24. Guárdalo como `09.mp3`.

```text
[awe] Por dentro, un mar TURQUESA. Caben mil cuatrocientas personas, entre el patio y dos anfiteatros.

[whispers] Se apagan los murmullos.
```

### 10 · El concierto

Entra hacia 2:35. Guárdalo como `10.mp3`.

```text
[dramatically] El director alza los brazos, y la caja de madera se llena de música.

[warmly] La orquesta es imaginaria y la pieza es nuestra. [softly] El escalofrío es el de siempre.
```

### 11 · Mirar al mar

Entra hacia 2:48. Guárdalo como `11.mp3`.

```text
Durante siglos, una muralla separó la ciudad de su puerto.

[happy] Hoy se llega paseando.

[warmly] Por aquí llegaron plata, soldados, mármol, noticias. Y gente.

[softly] Barcos, música y una última luz sobre el agua. [short pause] [happy] Cartagena, al atardecer.
```
