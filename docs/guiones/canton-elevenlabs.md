# La sublevación cantonal: guion para ElevenLabs

Voz: **Cora - Relaxed & Natural** (`Sp57wugtIMQc3lhms94f`). Modelo: **Eleven v4**. Idioma: español de España. Son 12 bloques, uno por escena.

Este archivo sale de `src/diorama/recorridos/canton.js`. Para cambiar una frase, cámbiala allí y ejecuta `node scripts/recorridos-guion.mjs canton`.

## Cómo grabarlo

1. Pega cada bloque por separado y descarga cada uno como 01.mp3, 02.mp3… en una carpeta.
2. Mantén la misma voz y los mismos ajustes en todos los bloques, y pide una sola toma: cada una se cobra. Si ignora las indicaciones o exagera, prueba a mover **Stability** en un solo bloque antes de grabar el resto.
3. Ejecuta `python scripts/recorridos-voz.py canton es --grabado CARPETA`. Une los bloques, busca dónde empieza cada frase y vuelve a sincronizar cámara y subtítulos.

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

### 01 · Una ciudad contra Madrid

Entra hacia 0:01. Guárdalo como `01.mp3`.

```text
[softly] Diciembre de mil ochocientos setenta y tres. Cartagena lleva meses SITIADA.

En julio se declaró cantón: quería gobernarse a sí misma, dentro de una república federal.

Aquí todo está más cerca. Las baterías del Gobierno quedaban mucho más lejos.
```

### 02 · La bandera roja

Entra hacia 0:18. Guárdalo como `02.mp3`.

```text
Todo empezó en el castillo de Galeras, con un cañonazo y una bandera roja.

[mischievously] Se cuenta que no tenían ninguna, y que izaron la de Turquía.

Y que un voluntario tapó la media luna con su propia SANGRE.
```

### 03 · La Numancia

Entra hacia 0:34. Guárdalo como `03.mp3`.

```text
Parte de la escuadra se unió a ellos, y con ella la fragata Numancia.

Casi cien metros de barco, con una coraza de hierro de trece centímetros.

Tenía máquina de vapor y tres palos para navegar a vela. RECORDAD este barco.
```

### 04 · Hacer dinero

Entra hacia 0:50. Guárdalo como `04.mp3`.

```text
[curious] ¿Y cómo se paga a la gente en una ciudad cerrada? Haciendo monedas.

La plata venía de las minas de Mazarrón y de objetos incautados.

Al girar el volante, el troquel baja y marca el metal: cinco PESETAS.

[chuckles] Dicen que los moldes los grabaron presos condenados por falsificar.
```

### 05 · El periódico

Entra hacia 1:10. Guárdalo como `05.mp3`.

```text
También tenían su periódico: El Cantón Murciano.

La hoja entra, la palanca aprieta y sale otra copia con las noticias del día.
```

### 06 · La cola del pan

Entra hacia 1:20. Guárdalo como `06.mp3`.

```text
Con los meses, la comida se fue acabando.

Quedaban sardinas saladas, bacalao y un pan muy malo.
```

### 07 · Las bombas

Entra hacia 1:29. Guárdalo como `07.mp3`.

```text
[dramatically] El veintiséis de noviembre, sin avisar, el Gobierno empezó a bombardear.

Cestos llenos de tierra protegían a los soldados, muchos de ellos lejos de casa.

Dispararon unas veintisiete mil veces. Muchos cañones quedaron INSERVIBLES.
```

### 08 · La respuesta

Entra hacia 1:46. Guárdalo como `08.mp3`.

```text
La ciudad contestaba. Entre murallas, castillos y costa sumaba trescientos veintitrés cañones.

En esos meses, la plaza disparó más de dieciséis mil veces.
```

### 09 · Lo que quedaba

Entra hacia 1:59. Guárdalo como `09.mp3`.

```text
[sorrowful] Pero las bombas también caían en las CASAS, un día tras otro.

Había tres médicos para dos hospitales.

Cuántas personas murieron no se sabe. Las cuentas no coinciden.
```

### 10 · La tregua

Entra hacia 2:12. Guárdalo como `10.mp3`.

```text
[softly] La Cruz Roja consiguió treguas para sacar a mujeres y niños.

Barcos británicos e italianos los recogieron. Cada viaje dejaba a alguien en el muelle.
```

### 11 · El Parque

Entra hacia 2:23. Guárdalo como `11.mp3`.

```text
Muchas familias se refugiaron aquí, en el Parque de Artillería. Parecía un sitio seguro.

[quietly] Pero dormían junto a la pólvora.

[sighs] El seis de enero, por la mañana, el edificio ESTALLÓ. Quizá murieron cientos.
```

### 12 · La salida

Entra hacia 2:39. Guárdalo como `12.mp3`.

```text
El doce de enero, la Numancia rompió el cerco y huyó hacia Orán, llena de gente.

Al día siguiente entraron las tropas. El cantón había durado seis meses.

[softly] Quedó una ciudad en ruinas, y unas monedas que decían: Cartagena, SITIADA.
```
