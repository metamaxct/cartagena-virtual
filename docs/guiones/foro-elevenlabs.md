# Foro y Augusteum: guion para ElevenLabs

Voz: **Cora - Relaxed & Natural** (`Sp57wugtIMQc3lhms94f`). Modelo: **Eleven v4**. Idioma: español de España. Son 11 bloques, uno por escena.

Este archivo sale de `src/diorama/recorridos/foro.js`. Para cambiar una frase, cámbiala allí y ejecuta `node scripts/recorridos-guion.mjs foro`.

## Cómo grabarlo

1. Pega cada bloque por separado y descarga cada uno como 01.mp3, 02.mp3… en una carpeta.
2. Mantén la misma voz y los mismos ajustes en todos los bloques, y pide una sola toma: cada una se cobra. Si ignora las indicaciones o exagera, prueba a mover **Stability** en un solo bloque antes de grabar el resto.
3. Ejecuta `python scripts/recorridos-voz.py foro es --grabado CARPETA`. Une los bloques, busca dónde empieza cada frase y vuelve a sincronizar cámara y subtítulos.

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

### 01 · El centro de la ciudad

Entra hacia 0:01. Guárdalo como `01.mp3`.

```text
[softly] Carthago Nova, finales del siglo primero.

Si algo importa en la ciudad, pasa AQUÍ: en el foro.

Política, religión, negocios [pause] y muchos rumores.
```

### 02 · La plaza

Entra hacia 0:12. Guárdalo como `02.mp3`.

```text
Se construyó en tres TERRAZAS, aprovechando la ladera.

La plaza ocupa la más baja. Los pórticos dan sombra; las estatuas, categoría.

[curious] El jinete de bronce lo hemos imaginado. Tener una estatua en el foro era un HONOR público.
```

### 03 · Día de mercado

Entra hacia 0:28. Guárdalo como `03.mp3`.

```text
[excited] ¡Y hoy es día de mercado! Toldos, cestas, regateo.

Los arqueólogos excavaron tiendas al sureste de la plaza, las TABERNAE.

Allí se vendía de todo, a dos pasos de los que MANDABAN.

Los puestos de la plaza y las voces son cosa nuestra.
```

### 04 · El templo

Entra hacia 0:45. Guárdalo como `04.mp3`.

```text
[awe] Levanta la vista. Sobre un muro enorme, con seis contrafuertes, está el TEMPLO.

Casi seis metros separan su terraza de la de abajo. Había que SUBIR para acercarse a los dioses.

[quietly] De su fachada no ha aparecido nada, y no sabemos a quién se dedicó. Es una hipótesis.
```

### 05 · La ofrenda

Entra hacia 1:03. Guárdalo como `05.mp3`.

```text
[whispers] Silencio. Un sacerdote se cubre la cabeza y hace su ofrenda al fuego.

Un joven le acerca lo necesario. Los demás callan y MIRAN.

Bajo sus pies hay un monumento de mármol gris. Pudo ser altar, pedestal o TRIBUNA.
```

### 06 · La curia

Entra hacia 1:18. Guárdalo como `06.mp3`.

```text
A un lado de la plaza se reúne el gobierno de la ciudad. Es la CURIA.

Unas pocas familias deciden aquí sobre obras, fiestas y DINERO.

Fíjate en el suelo: damero blanco y negro en la entrada, y rombos de mármoles de COLOR en la sala.

Sobre ese suelo apareció una estatua con toga y la cabeza velada. [slowly] Quizá, AUGUSTO.
```

### 07 · El Augusteum

Entra hacia 1:40. Guárdalo como `07.mp3`.

```text
Muy cerca, otro edificio, más RESERVADO. Lo llamamos Augusteum.

Se cree que era la sede de los AUGUSTALES, los encargados del culto al emperador.

Un patio con columnas prepara al visitante para lo que viene DESPUÉS.
```

### 08 · Caras en el tejado

Entra hacia 1:55. Guárdalo como `08.mp3`.

```text
[mischievously] ¿Te sientes observado? Son las ANTEFIJAS, las piezas que rematan el tejado.

Una máscara de teatro, asociada a Apolo. Y una Victoria entre dos capricornios.

Las originales son de barro cocido, y se han CONSERVADO.
```

### 09 · El agua

Entra hacia 2:10. Guárdalo como `09.mp3`.

```text
[softly] Dentro, el rumor del agua. Hay dos fuentes, una a cada lado.

Los romanos las llamaban NINFEOS, por las ninfas de los manantiales.

El agua también era una forma de presumir: traerla hasta aquí costaba MUCHO.
```

### 10 · La sala

Entra hacia 2:25. Guárdalo como `10.mp3`.

```text
[awe] Y al fondo, la gran sala. Mármol blanco con vetas azules y listones de PÓRFIDO rojo.

El pórfido venía de Egipto. Pisarlo era pisar el PODER.

La estatua de Augusto y el techo los hemos imaginado; el suelo y la tribuna están DOCUMENTADOS.
```

### 11 · Bajo tus pies

Entra hacia 2:42. Guárdalo como `11.mp3`.

```text
[quietly] Quizá no todos estos edificios se vieron terminados a la vez.

Con los siglos, la ciudad creció ENCIMA. Las plazas de hoy taparon la de ayer.

Pero el foro sigue ahí, y se puede VISITAR. [softly] La próxima vez que camines por el centro, piensa en lo que pisas.
```
