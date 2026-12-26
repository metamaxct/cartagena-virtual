# La crisis de 1992: guion para ElevenLabs

Voz: **Cora - Relaxed & Natural** (`Sp57wugtIMQc3lhms94f`). Modelo: **Eleven v4**. Idioma: español de España. Son 13 bloques, uno por escena.

Este archivo sale de `src/diorama/recorridos/asamblea.js`. Para cambiar una frase, cámbiala allí y ejecuta `node scripts/recorridos-guion.mjs asamblea`.

## Cómo grabarlo

1. Pega cada bloque por separado y descarga cada uno como 01.mp3, 02.mp3… en una carpeta.
2. Mantén la misma voz y los mismos ajustes en todos los bloques, y pide una sola toma: cada una se cobra. Si ignora las indicaciones o exagera, prueba a mover **Stability** en un solo bloque antes de grabar el resto.
3. Ejecuta `python scripts/recorridos-voz.py asamblea es --grabado CARPETA`. Une los bloques, busca dónde empieza cada frase y vuelve a sincronizar cámara y subtítulos.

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

### 01 · Una ciudad que se para

Entra hacia 0:01. Guárdalo como `01.mp3`.

```text
[softly] Cartagena. Tres de febrero de mil novecientos noventa y dos. Lunes.

En Sevilla preparan la Expo. En Barcelona, los Juegos. Y aquí se están cerrando las FÁBRICAS.
```

### 02 · Lo que piden

Entra hacia 0:12. Guárdalo como `02.mp3`.

```text
Los trabajadores se han reunido ante el parlamento de la Región. Dentro hay sesión.

Piden algo muy sencillo: seguir TRABAJANDO.
```

### 03 · Quiénes son

Entra hacia 0:22. Guárdalo como `03.mp3`.

```text
Hay gente de los astilleros de BAZÁN, de la fundición de Peñarroya y de las fábricas de abonos.

Algunos llevan tres meses sin cobrar.

Todo cae a la vez. La prensa habla de unos quince mil empleos PERDIDOS.
```

### 04 · Meses de protesta

Entra hacia 0:36. Guárdalo como `04.mp3`.

```text
No es la primera protesta. En diciembre hubo una huelga general.

Y hace dos semanas, unas cuatro mil personas rodearon la sede del Gobierno regional, en MURCIA.

El motivo es siempre el mismo. Solo Bazán quiere prescindir de media PLANTILLA.
```

### 05 · La Asamblea

Entra hacia 0:53. Guárdalo como `05.mp3`.

```text
El edificio está casi recién estrenado. Unos pilares de piedra, un balcón curvo y dos grandes uves del revés.

Y arriba, MOSAICO en pedazos, como en los bancos de un parque. Bajo el arco, la Región, en mármol blanco.
```

### 06 · La tarde

Entra hacia 1:07. Guárdalo como `06.mp3`.

```text
[slowly] Horas después, la calle es OTRA. Ha habido cargas, carreras y piedras.

Arden neumáticos. Arden contenedores. A los niños de un colegio cercano han tenido que sacarlos.
```

### 07 · Doscientos frente a dos mil

Entra hacia 1:19. Guárdalo como `07.mp3`.

```text
La policía forma en fila, detrás de los ESCUDOS. Son unos doscientos. Los trabajadores, unos dos mil.

A un lado y al otro hay gente de la misma edad. Y el mismo miedo a que esto acabe MAL.
```

### 08 · El fuego

Entra hacia 1:32. Guárdalo como `08.mp3`.

```text
Y a media tarde sale humo NEGRO de la primera planta.

Por una ventana rota ha entrado una botella con gasolina. Prenden las cortinas, y detrás, la sala entera.

Nunca se supo quién la lanzó.
```

### 09 · Los escaños vacíos

Entra hacia 1:47. Guárdalo como `09.mp3`.

```text
Quitamos el tejado. Los diputados ya no están: SALIERON antes, en un rato de calma.

Esa misma mañana había aquí un pleno. Y desde los escaños se oía la CALLE.
```

### 10 · El agua

Entra hacia 1:58. Guárdalo como `10.mp3`.

```text
Llegan los bomberos. Tres hombres para una manguera: con presión, tira como un CABALLO.

Su rapidez evita que el fuego se coma el edificio.
```

### 11 · Los que miran

Entra hacia 2:08. Guárdalo como `11.mp3`.

```text
Enfrente, la gente mira en SILENCIO. Casi todos conocen a alguien que se queda sin trabajo.

Aquel día hubo unos cuarenta heridos, entre policías y trabajadores. No murió NADIE.
```

### 12 · Hoy

Entra hacia 2:21. Guárdalo como `12.mp3`.

```text
[warmly] Y esto es HOY. La fachada se arregló. Los plátanos dan sombra y pasa el autobús.

Al año siguiente se aprobó un plan especial para Cartagena. Pero muchas de aquellas fábricas ya no volvieron.
```

### 13 · Memoria

Entra hacia 2:34. Guárdalo como `13.mp3`.

```text
En dos mil veinte, una PELÍCULA volvió a contarlo, con la voz de quienes lo vivieron. Ganó dos premios Goya.

Cuando pases por aquí, mira ese balcón. Una ciudad entera se jugó ahí su FUTURO.
```
