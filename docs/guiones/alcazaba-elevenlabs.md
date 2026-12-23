# Alcazaba: guion para ElevenLabs

Voz: **Cora - Relaxed & Natural** (`Sp57wugtIMQc3lhms94f`). Modelo: **Eleven v4**. Idioma: español de España. Son 12 bloques, uno por escena.

Este archivo sale de `src/diorama/recorridos/alcazaba.js`. Para cambiar una frase, cámbiala allí y ejecuta `node scripts/recorridos-guion.mjs alcazaba`.

## Cómo grabarlo

1. Pega cada bloque por separado y descarga cada uno como 01.mp3, 02.mp3… en una carpeta.
2. Mantén la misma voz y los mismos ajustes en todos los bloques, y pide una sola toma: cada una se cobra. Si ignora las indicaciones o exagera, prueba a mover **Stability** en un solo bloque antes de grabar el resto.
3. Ejecuta `python scripts/recorridos-voz.py alcazaba es --grabado CARPETA`. Une los bloques, busca dónde empieza cada frase y vuelve a sincronizar cámara y subtítulos.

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

### 01 · La del esparto

Entra hacia 0:01. Guárdalo como `01.mp3`.

```text
[slowly] Qartayannat al-Halfa. [short pause] [warmly] Hacia el año mil doscientos.

[happy] «Cartagena, la del ESPARTO». Así la nombran las fuentes árabes, por la planta que cubría su campo.

[dramatically] En lo alto del cerro de la Concepción, una fortaleza vigila el puerto y la ciudad.
```

### 02 · La subida

Entra hacia 0:19. Guárdalo como `02.mp3`.

```text
Se sube andando, despacio, con las mulas cargadas.

[playfully] Cada curva da TIEMPO a los de arriba para verte venir.

[warmly] El trazado de siete lados es la hipótesis de un investigador. Las alturas las hemos puesto nosotros.

[whispers] De aquel castillo quedan algunas torres, escondidas dentro del que ves hoy.
```

### 03 · Un muro de tierra

Entra hacia 0:39. Guárdalo como `03.mp3`.

```text
[curious] ¿De qué está hecha una fortaleza así? [surprised] De TIERRA.

[warmly] Se monta un cajón de tablas, se llena de tierra y cal, y se apisona. [slowly] Golpe [short pause] a golpe.

[warmly] Luego se quita el cajón y se empieza encima. Es el tapial.

[curious] Esos agujeros en fila son la huella de los palos que lo sujetaban.
```

### 04 · La puerta en recodo

Entra hacia 0:59. Guárdalo como `04.mp3`.

```text
[playfully] La puerta tiene TRAMPA: no se entra recto.

[dramatically] Hay que girar en ángulo, a oscuras y bajo las armas de la guardia.

[warmly] Así era la del castillo de Alhama, y en ella nos hemos fijado.
```

### 05 · La vida dentro

Entra hacia 1:12. Guárdalo como `05.mp3`.

```text
[softly] Del interior no se conoce nada. [playfully] Lo que ves a partir de aquí es imaginado.

[warmly] Pero una fortaleza necesita un herrero, que repare armas y herraduras.

Y un horno. [playfully] Sin pan [short pause] no hay defensa que aguante.
```

### 06 · El esparto

Entra hacia 1:27. Guárdalo como `06.mp3`.

```text
[softly] A la sombra, unas manos trenzan la planta que dio nombre a la ciudad.

[warmly] Con esparto se hacían cuerdas, cestos, esteras y suelas.

[playfully] Media vida colgaba de una cuerda de ESPARTO.
```

### 07 · El tesoro escondido

Entra hacia 1:40. Guárdalo como `07.mp3`.

```text
[awe] Y bajo el suelo, el mayor tesoro de un castillo: el AGUA.

[warmly] El aljibe guarda la lluvia del invierno. Sus paredes solían enlucirse y pintarse de rojo.

[curious] En este cerro se aprovecharon cisternas mucho más antiguas.
```

### 08 · La residencia

Entra hacia 1:56. Guárdalo como `08.mp3`.

```text
El gobernador vive aquí. Por fuera, un muro liso.

[awe] Por dentro, un patio con alberca, tres arcos y un salón al fresco.

[softly] Suena un laúd. La melodía es nuestra; [happy] el gusto por escucharla, muy antiguo.
```

### 09 · Los arqueros

Entra hacia 2:14. Guárdalo como `09.mp3`.

```text
[dramatically] En la explanada se entrenan los arqueros. Tensar, respirar [short pause] y soltar.

[slowly] Otra flecha. [short pause] Y otra. [warmly] La guerra se prepara en los días tranquilos.

Las siete torres que los rodean siguen el modelo de otro castillo cercano, el de Pliego.
```

### 10 · La guardia

Entra hacia 2:34. Guárdalo como `10.mp3`.

```text
[softly] El centinela hace su ronda. Mira al mar, mira al campo, y vuelve a empezar.

[warmly] Desde aquí arriba, nada llega por sorpresa. [dramatically] Ni las velas [short pause] ni la lluvia.
```

### 11 · La linterna

Entra hacia 2:47. Guárdalo como `11.mp3`.

```text
[awe] Y al caer la noche, arde la LINTERNA: un faro para guiar a los barcos.

[warmly] Un punto de luz sobre el cerro, y el marino sabe que está en casa.

[playfully] La tradición la hace andalusí. Su forma, aquí, es inventada.
```

### 12 · Lo que queda

Entra hacia 3:02. Guárdalo como `12.mp3`.

```text
[dramatically] A finales del siglo trece, Alfonso décimo levantó en este cerro una gran torre cristiana.

[warmly] El castillo cambió de manos, de forma y de nombre.

[curious] Pero si subes al castillo de la Concepción y buscas muros de tierra con agujeros en fila, los encontrarás. [short pause] [happy] Son ESTOS.
```
