# Puerto púnico: guion para ElevenLabs

Voz: **Cora - Relaxed & Natural** (`Sp57wugtIMQc3lhms94f`). Modelo: **Eleven v4**. Idioma: español de España. Son 13 bloques, uno por escena.

Este archivo sale de `src/diorama/recorridos/puerto.js`. Para cambiar una frase, cámbiala allí y ejecuta `node scripts/recorridos-guion.mjs puerto`.

## Cómo grabarlo

1. Pega cada bloque por separado y descarga cada uno como 01.mp3, 02.mp3… en una carpeta.
2. Mantén la misma voz y los mismos ajustes en todos los bloques, y pide una sola toma: cada una se cobra. Si ignora las indicaciones o exagera, prueba a mover **Stability** en un solo bloque antes de grabar el resto.
3. Ejecuta `python scripts/recorridos-voz.py puerto es --grabado CARPETA`. Une los bloques, busca dónde empieza cada frase y vuelve a sincronizar cámara y subtítulos.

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

### 01 · La bahía

Entra hacia 0:01. Guárdalo como `01.mp3`.

```text
[softly] Hacia el año doscientos quince antes de Cristo. [warmly] Amanece el trabajo en la bahía.

[awe] Tito Livio la describió con admiración: una isla en la boca frena las olas, [warmly] y el mar abraza la ciudad.

Pocos puertos naturales había [short pause] como ESTE.
```

### 02 · Desde el agua

Entra hacia 0:18. Guárdalo como `02.mp3`.

```text
[whispers] Entramos como un marinero: por el agua.

[warmly] Los muelles púnicos de Cartagena no se han encontrado. [playfully] Esta orilla es una propuesta.

[curious] Lo que sí sabemos es lo que salía de aquí: plata, plomo, salazones, esparto y cereal.
```

### 03 · El mercante

Entra hacia 0:35. Guárdalo como `03.mp3`.

```text
Este mercante acaba de amarrar. Vientre ancho, vela recogida [short pause] [playfully] y un OJO pintado en la proa.

[curious] Esos ojos aparecen en imágenes de barcos fenicios. Quizá, para que la nave viera el camino.

[warmly] El mástil, los remos de gobierno, la cubierta: todo sigue lo que se sabe de la navegación antigua.
```

### 04 · La descarga

Entra hacia 0:57. Guárdalo como `04.mp3`.

```text
[dramatically] La grúa saca las ánforas de la bodega. Chirría la madera, se tensa el cabo.

[warmly] Las demás bajan a hombros, por la pasarela.

[playfully] Un mal paso, y la carga acaba en el agua.
```

### 05 · El almacén de ánforas

Entra hacia 1:10. Guárdalo como `05.mp3`.

```text
Las ánforas eran los envases de la Antigüedad: aceite, vino, pescado en salazón.

Las púnicas son alargadas y de asas pequeñas. [playfully] Caben más, bien apretadas.
```

### 06 · Plata y plomo

Entra hacia 1:24. Guárdalo como `06.mp3`.

```text
[awe] Aquí está la verdadera riqueza: el METAL de la sierra.

[warmly] Se pesa, se apunta y se apila. Con esta plata, Cartago paga su guerra.

[slowly] Por eso esta ciudad vale tanto. [dramatically] Y por eso Roma la quiere.
```

### 07 · Velas y cabos

Entra hacia 1:40. Guárdalo como `07.mp3`.

```text
Al lado, se cosen velas y se trenzan cabos de esparto, la planta de estos montes.

[playfully] Los tres almacenes son inventados. Los oficios, no: [warmly] Livio habla de unos dos mil artesanos.
```

### 08 · Un barco sin esqueleto

Entra hacia 1:54. Guárdalo como `08.mp3`.

```text
[curious] Mira este casco. Nosotros empezaríamos por las costillas. [surprised] Ellos, por la PIEL.

[warmly] Primero unían las tablas, canto con canto, con espigas de madera. Las cuadernas venían después.

[awe] Lo sabemos por una nave púnica hundida en Marsala, en Sicilia. [warmly] Conserva letras pintadas, como guía de montaje.
```

### 09 · Brea caliente

Entra hacia 2:15. Guárdalo como `09.mp3`.

```text
Para que no entre el agua, brea bien caliente en cada junta.

[curious] Y bajo la línea de flotación, láminas de plomo.
```

### 10 · Las redes

Entra hacia 2:23. Guárdalo como `10.mp3`.

```text
[softly] Más allá, unos pescadores remiendan sus redes. Sin prisa.

[warmly] Hay gestos que apenas han cambiado en más de dos mil AÑOS.
```

### 11 · La nave de guerra

Entra hacia 2:33. Guárdalo como `11.mp3`.

```text
[slowly] Y en medio de la bahía, la nave de guerra. [dramatically] Larga, baja, hecha para embestir.

[warmly] La flota de Cartago se resguardaba en este puerto.

Los remeros ensayan. [excited] Todos a una: si uno falla, fallan TODOS.

[playfully] El número de remos es una hipótesis nuestra.
```

### 12 · Un barco pequeño

Entra hacia 2:52. Guárdalo como `12.mp3`.

```text
En el embarcadero, un barco pequeño, de poco más de ocho metros.

Tiene las medidas del Mazarrón dos, un barco fenicio hallado cerca de aquí. [awe] Era ya ANTIGUO: cuatro siglos más viejo.

[surprised] Aquel llevaba en la bodega más de dos toneladas de mineral de plomo ya trabajado.
```

### 13 · Lo que encontraron los romanos

Entra hacia 3:12. Guárdalo como `13.mp3`.

```text
[sorrowful] Seis años después, los romanos entraron en la ciudad.

[warmly] Livio apunta el botín del puerto: [surprised] SESENTA Y TRES barcos de carga, con trigo, armas, bronce, velas y esparto.

[softly] Los barcos se fueron. [warmly] La bahía sigue aquí. [happy] Y tú ya sabes lo que guardaba.
```
