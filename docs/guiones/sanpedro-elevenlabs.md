# San Pedro pide permiso: guion para ElevenLabs

Voz: **Cora - Relaxed & Natural** (`Sp57wugtIMQc3lhms94f`). Modelo: **Eleven v4**. Idioma: español de España. Son 14 bloques, uno por escena.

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

### 02 · Ante el balcón

Entra hacia 0:13. Guárdalo como `02.mp3`.

```text
El trono se ha parado ante la residencia del Almirante, de cara al balcón principal.

Todavía está en recinto militar. [curious] Sin licencia, no puede cruzar la puerta.
```

### 03 · La petición

Entra hacia 0:24. Guárdalo como `03.mp3`.

```text
Quien habla por él es el Ayudante Mayor, su jefe en el Arsenal.

[slowly] Saluda, y pide que San Pedro pueda salir hasta el jueves.
```

### 04 · La respuesta

Entra hacia 0:33. Guárdalo como `04.mp3`.

```text
[warmly] Desde el balcón, el Almirante contesta con un discurso y le concede el permiso.

El acto es joven: se celebra desde la segunda década de este siglo.

[softly] Las figuras son inventadas. Ninguna retrata a un mando real.
```

### 05 · Pedro Marina Cartagena

Entra hacia 0:48. Guárdalo como `05.mp3`.

```text
[mischievously] Aquí tiene hasta apellidos: Pedro Marina Cartagena, operario del Arsenal.

Y tiene NÓMINA. [chuckles] El sueldo es la ayuda de la Marina a la agrupación.

El vínculo es viejo. En mil setecientos sesenta y tres, los calafates se hicieron cargo de su trono.
```

### 06 · Una talla propia

Entra hacia 1:05. Guárdalo como `06.mp3`.

```text
La imagen que sale es de José Sánchez Lozano, de mil novecientos cuarenta.

[softly] Esta la hemos esculpido nosotros. No copia aquella ni su rostro.

Sí lleva lo suyo: túnica roja bordada en oro, manto negro y las dos llaves.
```

### 07 · El gallo

Entra hacia 1:20. Guárdalo como `07.mp3`.

```text
[curious] A sus pies, un gallo. Recuerda la noche en que Pedro negó tres veces a Jesús.
```

### 08 · Una cúpula de plata

Entra hacia 1:26. Guárdalo como `08.mp3`.

```text
[awe] Lo sostiene una cúpula plateada. Reproduce la del Vaticano.

Alrededor, cuatro torres de flor blanca con luces dentro.
```

### 09 · Oro y hombros

Entra hacia 1:35. Guárdalo como `09.mp3`.

```text
Debajo, volutas, conchas y guirnaldas doradas. [softly] Acércate y verás hasta las perlas de la moldura.

Una carta del Almirante habla de ciento sesenta portapasos y dos mil kilos.

Van de blanco, con fajín negro. En la maqueta caben menos.
```

### 10 · La formación

Entra hacia 1:52. Guárdalo como `10.mp3`.

```text
Lo escoltan granaderos con uniforme de la antigua artillería de marina.

Y a los lados del trono, veintitrés guardiamarinas de la Escuela Naval, como en la carta de dos mil veinticuatro.
```

### 11 · Una marcha de verdad

Entra hacia 2:04. Guárdalo como `11.mp3`.

```text
[warmly] La marcha que oyes es «Mektub», de Mariano San Miguel, de mil novecientos veinticinco.

Es la marcha de San Pedro. La toca un sintetizador nuestro, con acordes propios.

[curious] No sabemos qué suena durante el permiso. Aquí hemos elegido esta.
```

### 12 · Lo que es y lo que no

Entra hacia 2:21. Guárdalo como `12.mp3`.

```text
La fachada es interpretación: no hemos encontrado una descripción de la residencia.

También hemos juntado los edificios. Y el buque es inventado, sin nombre ni número.
```

### 13 · La puerta y el reloj

Entra hacia 2:33. Guárdalo como `13.mp3`.

```text
Esta es la puerta del Arsenal, con su torre del reloj. Es el camino a la ciudad.

[slowly] Los penitentes, de terciopelo rojo, ya la cruzan. El rojo es el color de los californios.
```

### 14 · Permiso concedido

Entra hacia 2:45. Guárdalo como `14.mp3`.

```text
[playfully] Pero San Pedro no siempre cumple. En dos mil veintitrés se retrasó al volver de la procesión.

[chuckles] El Almirante lo ARRESTÓ hasta la primavera siguiente.

[softly] Esta noche la puerta está abierta. [whispers] Y la ciudad lo espera.
```
