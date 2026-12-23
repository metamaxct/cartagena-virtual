# Calle Mayor: guion para ElevenLabs

Voz: **Cora - Relaxed & Natural** (`Sp57wugtIMQc3lhms94f`). Modelo: **Eleven v4**. Idioma: español de España. Son 10 bloques, uno por escena.

Este archivo sale de `src/diorama/recorridos/mayor.js`. Para cambiar una frase, cámbiala allí y ejecuta `node scripts/recorridos-guion.mjs mayor`.

## Cómo grabarlo

1. Pega cada bloque por separado y descarga cada uno como 01.mp3, 02.mp3… en una carpeta.
2. Mantén la misma voz y los mismos ajustes en todos los bloques, y pide una sola toma: cada una se cobra. Si ignora las indicaciones o exagera, prueba a mover **Stability** en un solo bloque antes de grabar el resto.
3. Ejecuta `python scripts/recorridos-voz.py mayor es --grabado CARPETA`. Une los bloques, busca dónde empieza cada frase y vuelve a sincronizar cámara y subtítulos.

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

### 01 · El salón de la ciudad

Entra hacia 0:01. Guárdalo como `01.mp3`.

```text
[softly] Cartagena, mil novecientos dieciséis. Una mañana cualquiera en la calle Mayor.

Aquí se compra, se saluda y se MIRA. Sobre todo, se mira.

Las minas han dejado dinero, y el dinero ha dejado FACHADAS.
```

### 02 · A pie de calle

Entra hacia 0:15. Guárdalo como `02.mp3`.

```text
La calle apenas mide SIETE metros y medio de ancho.

Por eso las casas crecen hacia arriba, y se asoman con miradores.

Un mirador es una ventana con PACIENCIA: se ve todo sin salir de casa.

Toldos, pavimento liso, sombreros: así aparece en las fotografías ANTIGUAS.
```

### 03 · Casa Cervantes

Entra hacia 0:34. Guárdalo como `03.mp3`.

```text
Esta es la Casa Cervantes. La primera obra en Cartagena del arquitecto Víctor BELTRÍ.

Se terminó en mil novecientos. Mira sus grandes miradores BLANCOS, uno en cada extremo.

[curious] Beltrí acabaría cambiando la cara de media ciudad.

El escudo de arriba corona la fachada como una FIRMA.
```

### 04 · El Casino

Entra hacia 0:54. Guárdalo como `04.mp3`.

```text
Al lado, de ROJO, el Casino. Por dentro es un palacio del siglo dieciocho.

En mil ochocientos noventa y seis le pusieron traje nuevo: hierro, madera en los bajos y adornos de zinc.

No es una sala de juego. Es un CLUB: tertulia, prensa y café.

Desde sus balcones se ve pasar a TODO el mundo. Y todo el mundo lo sabe.
```

### 05 · Casa Llagostera

Entra hacia 1:16. Guárdalo como `05.mp3`.

```text
Y la recién llegada: la Casa Llagostera, terminada este MISMO año.

[awe] Su fachada se lee como un CUADRO. Es cerámica pintada.

Arriba y abajo, dos dioses: Mercurio, el del comercio, y MINERVA, la de la sabiduría.

Y cuatro escudos: Cartagena, Murcia, Barcelona y Manlleu. [softly] El mapa de una FAMILIA.
```

### 06 · Música en la acera

Entra hacia 1:37. Guárdalo como `06.mp3`.

```text
[excited] ¡Escucha! Un organillo. Basta girar la manivela para que la calle cambie de HUMOR.

La tonada la hemos compuesto para esta maqueta.

Un poco más allá, el limpiabotas. [quietly] No todos los que están en la calle Mayor vienen a PASEAR.
```

### 07 · El café

Entra hacia 1:52. Guárdalo como `07.mp3`.

```text
Hemos abierto las casas de enfrente para que veas las TIENDAS. Son imaginadas, y por eso no llevan nombre.

En el café, veladores de mármol y un piano. Aquí se arregla el MUNDO cada tarde.

Un camarero cruza la sala con la bandeja en ALTO. Nadie tiene prisa.
```

### 08 · Telas y navajas

Entra hacia 2:10. Guárdalo como `08.mp3`.

```text
En la tienda de telas, el género se TOCA antes de comprarlo. Se mide, se corta y se apunta.

En la barbería, toalla caliente y NAVAJA. Y las últimas noticias, sin haberlas pedido.
```

### 09 · Dulces y remedios

Entra hacia 2:23. Guárdalo como `09.mp3`.

```text
[mischievously] La confitería huele a azúcar TOSTADA. Difícil pasar de largo.

Y si te excedes, al lado está la BOTICA, con sus tarros en fila y un remedio para cada cosa.

Tras el mostrador se pesa, se mezcla y se envuelve, todo a MANO.
```

### 10 · La misma calle

Entra hacia 2:39. Guárdalo como `10.mp3`.

```text
Han pasado más de cien años. Ya no hay organillo [pause] ni sombreros.

Pero las tres casas siguen en su SITIO.

[softly] Cuando pases por la calle Mayor, levanta la vista por encima de los ESCAPARATES. Lo mejor está arriba.
```
