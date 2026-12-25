# La plaza del Icue: guion para ElevenLabs

Voz: **Cora - Relaxed & Natural** (`Sp57wugtIMQc3lhms94f`). Modelo: **Eleven v4**. Idioma: español de España. Son 12 bloques, uno por escena.

Este archivo sale de `src/diorama/recorridos/icue.js`. Para cambiar una frase, cámbiala allí y ejecuta `node scripts/recorridos-guion.mjs icue`.

## Cómo grabarlo

1. Pega cada bloque por separado y descarga cada uno como 01.mp3, 02.mp3… en una carpeta.
2. Mantén la misma voz y los mismos ajustes en todos los bloques, y pide una sola toma: cada una se cobra. Si ignora las indicaciones o exagera, prueba a mover **Stability** en un solo bloque antes de grabar el resto.
3. Ejecuta `python scripts/recorridos-voz.py icue es --grabado CARPETA`. Une los bloques, busca dónde empieza cada frase y vuelve a sincronizar cámara y subtítulos.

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

### 01 · Donde se cruzan las calles

Entra hacia 0:01. Guárdalo como `01.mp3`.

```text
[softly] Es una plaza pequeña, y por ella pasa media CARTAGENA.

Aquí se juntan cinco calles: Carmen, Jabonerías, Puerta de Murcia, Santa Florentina y Sagasta.
```

### 02 · El niño del pez

Entra hacia 0:13. Guárdalo como `02.mp3`.

```text
[playfully] Y en medio, él: un niño con un pescado en la mano. Es el ICUE.

Así llamaban a los críos pobres del puerto, que iban descalzos y recogían pescado menudo.

[warmly] Los bloques donde se sube imitan los del ROMPEOLAS.
```

### 03 · El Palacio Pedreño

Entra hacia 0:28. Guárdalo como `03.mp3`.

```text
[awe] Detrás, haciendo de proa entre dos calles, el Palacio PEDREÑO.

Lo proyectó Carlos Mancha en mil ochocientos setenta y dos para Andrés Pedreño, dueño de una gran fundición.

Mientras lo construían, la ciudad se sublevó y fue sitiada. Aun así, lo TERMINARON.
```

### 04 · Un dios vigila

Entra hacia 0:46. Guárdalo como `04.mp3`.

```text
[curious] Levanta la vista. Entre las urnas hay una cabeza con ALAS en el casco.

Es Mercurio, el dios del comercio. [playfully] Muy apropiado para un hombre de negocios.
```

### 05 · Lo que quedó dentro

Entra hacia 0:57. Guárdalo como `05.mp3`.

```text
[excited] Abrimos la fachada. Mira esa escalera: oval, de MÁRMOL BLANCO.

Encima, el salón de baile, blanco y oro.

En los años ochenta se derribó parte del interior, pero la escalera y el salón se CONSERVARON.

Hoy es un centro cultural.
```

### 06 · Esquinas de cristal

Entra hacia 1:14. Guárdalo como `06.mp3`.

```text
[warmly] Las casas de enfrente también presumen. Esta luce ladrillo, balcones blancos y miradores en la esquina.

Y esta, la de la calle del Carmen, hace lo mismo: tres miradores, uno sobre otro.

[curious] Son para MIRAR la calle sin mojarse.
```

### 07 · Sagasta

Entra hacia 1:30. Guárdalo como `07.mp3`.

```text
A este lado, la calle Sagasta. Antes se llamaba el VAL de San Antolín.

[curious] Era un cauce por donde bajaba el agua de lluvia. ¿Y para qué servía?
```

### 08 · Aquí acababa la ciudad

Entra hacia 1:41. Guárdalo como `08.mp3`.

```text
[awe] Para ESTO. Siglo dieciséis: la muralla de Felipe Segundo, con el cauce como foso.

Por aquí se abría la puerta de MURCIA. La puerta ya no está. El nombre, sí.

Al salir empezaban el arrabal de San Roque y el camino real.
```

### 09 · La ciudad salta el muro

Entra hacia 1:58. Guárdalo como `09.mp3`.

```text
[warmly] Luego la ciudad creció, y aquel arrabal pasó a ser la calle del CARMEN, por el convento de los carmelitas.

Hacia mil novecientos cinco por aquí pasaban CARROS, burros y vendedores, entre toldos.

El palacio era entonces el Banco de España. Lo fue hasta mil novecientos cincuenta y siete.
```

### 10 · Mayo de 1969

Entra hacia 2:17. Guárdalo como `10.mp3`.

```text
[excited] Veintidós de mayo de mil novecientos sesenta y nueve. ¡Llega el ICUE!

Lo hizo en bronce el escultor Manuel Ardil. Alrededor todavía había coches, y un guardia que ponía orden.

[playfully] El niño ni se inmutó. Él, a su pez.
```

### 11 · A pie

Entra hacia 2:33. Guárdalo como `11.mp3`.

```text
En dos mil nueve, los coches se fueron DEL TODO. Hoy mandan las terrazas, los naranjos y los bancos.

Y entre las fachadas antiguas asoma este bloque más moderno, con los balcones en PICO.
```

### 12 · Un símbolo descalzo

Entra hacia 2:47. Guárdalo como `12.mp3`.

```text
[softly] Con los años, aquel crío del puerto se ha vuelto un SÍMBOLO de la ciudad.

[warmly] Si pasas por la plaza, saluda al Icue. Seguro que ya te ha visto llegar.
```
