# San Pedro pide permiso: guion para ElevenLabs

Voz: **Cora - Relaxed & Natural** (`Sp57wugtIMQc3lhms94f`). Modelo: **Eleven v4**. Idioma: español de España. Son 15 bloques, uno por escena.

Este archivo sale de `src/diorama/recorridos/sanpedro.js`. Para cambiar una frase, cámbiala allí y ejecuta `node scripts/recorridos-guion.mjs sanpedro`.

## Cómo grabarlo

1. Pega cada bloque por separado y descarga cada uno como 01.mp3, 02.mp3… en una carpeta.
2. Mantén la misma voz y los mismos ajustes en todos los bloques, y pide una sola toma: cada una se cobra. Si ignora las indicaciones o exagera, prueba a mover **Stability** en un solo bloque antes de grabar el resto.
3. Ejecuta `python scripts/recorridos-voz.py sanpedro es --grabado CARPETA`. Une los bloques, busca dónde empieza cada frase y vuelve a sincronizar cámara y subtítulos.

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

### 01 · Dentro del Arsenal

Entra hacia 0:01. Guárdalo como `01.mp3`.

```text
[softly] Martes Santo de dos mil veintiséis. Anochece dentro del Arsenal de Cartagena.

[curious] Un trabajador quiere salir, y necesita PERMISO.

[warmly] El trabajador es San Pedro.
```

### 02 · A hombros

Entra hacia 0:13. Guárdalo como `02.mp3`.

```text
Llega a hombros, con todos los portapasos al mismo paso.

[awe] Son ciento sesenta para mover dos mil kilos.

[curious] Fíjate en las varas: acaban en cabeza de pez, como manda un pescador.
```

### 03 · Ante la residencia

Entra hacia 0:27. Guárdalo como `03.mp3`.

```text
El trono se detiene ante la residencia del Almirante, engalanada con banderas.

Todavía está en recinto militar. [curious] Sin licencia, no puede cruzar la puerta.
```

### 04 · La petición

Entra hacia 0:38. Guárdalo como `04.mp3`.

```text
Quien habla por él es el Ayudante Mayor del Arsenal.

[slowly] Saluda, y pide que San Pedro pueda salir hasta el jueves.
```

### 05 · La respuesta

Entra hacia 0:47. Guárdalo como `05.mp3`.

```text
[mischievously] El Almirante contesta con un discurso. Un año empezó haciéndose de rogar.

[chuckles] Al final concedió el permiso, con una condición: nada de volver a ritmo de pasodoble.
```

### 06 · Pedro Marina Cartagena

Entra hacia 1:00. Guárdalo como `06.mp3`.

```text
[mischievously] Aquí tiene hasta apellidos: Pedro Marina Cartagena, carpintero del Arsenal.

Y tiene NÓMINA, desde mil novecientos cuarenta y uno.

El vínculo es mucho más viejo. En mil setecientos sesenta y tres, los calafates ya cuidaban de su trono.
```

### 07 · El apóstol

Entra hacia 1:17. Guárdalo como `07.mp3`.

```text
[softly] Acércate. La mano en el pecho, la frente arrugada, la barba gris y rizada.

Viste terciopelo rojo bordado en oro, bajo un manto negro.

Y en la mano izquierda, sus dos llaves: las del cielo.
```

### 08 · El gallo

Entra hacia 1:33. Guárdalo como `08.mp3`.

```text
[curious] A sus pies, un gallo. Recuerda la noche en que Pedro negó tres veces a Jesús.
```

### 09 · Una cúpula de plata

Entra hacia 1:40. Guárdalo como `09.mp3`.

```text
[awe] Lo sostiene una cúpula plateada, que recuerda a la del Vaticano.

Alrededor, torres de flor blanca y más de ciento cincuenta luces.
```

### 10 · Oro y caoba

Entra hacia 1:51. Guárdalo como `10.mp3`.

```text
Debajo, talla dorada, terciopelo y plata sobre madera oscura.

[softly] Las varas atraviesan el trono de punta a punta. Así se reparte el peso.
```

### 11 · La formación

Entra hacia 2:02. Guárdalo como `11.mp3`.

```text
Lo escoltan granaderos con uniforme de la antigua artillería de marina.

Junto al trono forman veintitrés guardiamarinas.

Y desde el muelle, la dotación de un buque mira en silencio.
```

### 12 · La marcha

Entra hacia 2:15. Guárdalo como `12.mp3`.

```text
[warmly] La marcha que oyes es «Mektub», de Mariano San Miguel, de mil novecientos veinticinco.

[softly] Es la marcha de San Pedro.
```

### 13 · La puerta y el reloj

Entra hacia 2:24. Guárdalo como `13.mp3`.

```text
Y esta es la puerta que quiere cruzar, con su torre del reloj.

El reloj da la hora desde febrero de mil ochocientos sesenta y seis. Tiene cuatro esferas.
```

### 14 · El tercio de capirotes

Entra hacia 2:35. Guárdalo como `14.mp3`.

```text
[awe] Delante, en dos filas, forma el tercio de San Pedro.

Túnica de terciopelo blanco, capa negra y un capirote blanco, muy alto.

[curious] Mira el hachote: tres ángeles rodean la luz, bajo la tiara y las llaves.

[slowly] Mañana, Miércoles Santo, los colores se invierten: túnica negra y capa blanca.
```

### 15 · Permiso concedido

Entra hacia 2:58. Guárdalo como `15.mp3`.

```text
[playfully] Pero San Pedro no siempre cumple. En dos mil veintitrés volvió tarde de la procesión.

[chuckles] El Almirante lo ARRESTÓ hasta la primavera siguiente.

[softly] Esta noche la puerta está abierta. [whispers] Y la ciudad lo espera.
```
