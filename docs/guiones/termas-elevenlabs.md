# Termas del Puerto: guion para ElevenLabs

Voz: **Cora - Relaxed & Natural** (`Sp57wugtIMQc3lhms94f`). Modelo: **Eleven v4**. Idioma: español de España. Son 12 bloques, uno por escena.

Este archivo sale de `src/diorama/recorridos/termas.js`. Para cambiar una frase, cámbiala allí y ejecuta `node scripts/recorridos-guion.mjs termas`.

## Cómo grabarlo

1. Pega cada bloque por separado y descarga cada uno como 01.mp3, 02.mp3… en una carpeta.
2. Mantén la misma voz y los mismos ajustes en todos los bloques, y pide una sola toma: cada una se cobra. Si ignora las indicaciones o exagera, prueba a mover **Stability** en un solo bloque antes de grabar el resto.
3. Ejecuta `python scripts/recorridos-voz.py termas es --grabado CARPETA`. Une los bloques, busca dónde empieza cada frase y vuelve a sincronizar cámara y subtítulos.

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

### 01 · Una tarde de baños

Entra hacia 0:01. Guárdalo como `01.mp3`.

```text
[softly] Hacia el año noventa, al pie del Molinete.

[happy] Ha terminado la jornada y media ciudad tiene el mismo plan: ir a las TERMAS.

[warmly] Aquí uno se lava, sí. [playfully] Pero sobre todo se ENCUENTRA con los demás.
```

### 02 · La entrada

Entra hacia 0:15. Guárdalo como `02.mp3`.

```text
La puerta da a la calle, entre tiendas y vendedores.

[curious] Encima se lee «balineum»: baño. [playfully] El rótulo es nuestro; la palabra, muy romana.

[warmly] Dentro se deja la calle, [softly] y a veces también las preocupaciones.
```

### 03 · El patio

Entra hacia 0:31. Guárdalo como `03.mp3`.

```text
[awe] Al entrar, un gran PATIO con columnas. Es el peristilo.

[warmly] El suelo es de ladrillo, puesto en espina de pez. Las columnas, de ladrillo estucado, con capiteles pintados.

[happy] Hoy puedes ver ese mismo suelo, en el Barrio del Foro Romano.
```

### 04 · El juego de pelota

Entra hacia 0:48. Guárdalo como `04.mp3`.

```text
[excited] Antes del agua, ejercicio. Tres amigos juegan a la pelota.

[playfully] Séneca vivió encima de unos baños, en otra ciudad, y se quejaba del RUIDO.

Golpes, resoplidos, vendedores a gritos [short pause] y el que canta mientras se baña.
```

### 05 · La diosa

Entra hacia 1:04. Guárdalo como `05.mp3`.

```text
[awe] Al fondo, entre dos columnas de travertino rojo, preside una DIOSA.

[warmly] Lleva el cuerno de la abundancia. Es casi lo único que se conoce de la estatua.

[softly] A quién representaba, sigue siendo un misterio.
```

### 06 · La sala fría

Entra hacia 1:19. Guárdalo como `06.mp3`.

```text
La sala FRÍA. Aquí se empieza, y aquí se acaba.

Tres escalones bajan a la piscina. [excited] El primero que entra, GRITA.

[warmly] El agua fría cierra los poros y despierta a cualquiera. [happy] Luego toca entrar en calor.
```

### 07 · Aceite y masaje

Entra hacia 1:34. Guárdalo como `07.mp3`.

```text
[softly] En la sala templada, el cuerpo se acostumbra. Aceite, manos expertas y ningún reloj.

[warmly] Las puertas entre las salas no están enfrentadas. Así no se escapa el calor.

[playfully] Un detalle pequeño, de arquitecto que sabe lo que cuesta la leña.
```

### 08 · El secreto del suelo

Entra hacia 1:52. Guárdalo como `08.mp3`.

```text
[curious] ¿Y el calor? [warmly] Hemos quitado un trozo de suelo para que lo veas.

El pavimento descansa sobre pilares de ladrillo. Por debajo corre el aire caliente.

Y sube por dentro de las paredes, que están HUECAS. [awe] Calefacción central, hace casi dos mil años.
```

### 09 · La sala caliente

Entra hacia 2:09. Guárdalo como `09.mp3`.

```text
[softly] La sala caliente. Vapor, luz que entra por la ventana y nadie con ganas de salir.

[warmly] Los arqueólogos conocen solo una parte: casi toda sigue bajo la calle Honda.

[whispers] Cada día la gente pasa por encima [short pause] sin saberlo.
```

### 10 · La sauna

Entra hacia 2:26. Guárdalo como `10.mp3`.

```text
[playfully] Y para los más valientes, la SAUNA. Aire seco, piedras calientes y conversación corta.

[warmly] Se aguanta un rato, se suda [short pause] [playfully] y se vuelve corriendo a la sala fría.
```

### 11 · Los que no se bañan

Entra hacia 2:38. Guárdalo como `11.mp3`.

```text
[sorrowful] Todo ese bienestar tiene otra cara. Está detrás, junto a la calle.

[warmly] Aquí alguien alimenta el horno, palada a palada, para que el agua no se enfríe.

[softly] Las termas funcionaban gracias a gente que casi nadie VEÍA.
```

### 12 · Cuando se apagó el fuego

Entra hacia 2:54. Guárdalo como `12.mp3`.

```text
Con el tiempo hubo cambios: se abrió una taberna, y alguien pintó en ella un cazador.

[slowly] Hasta que un día el horno se apagó [short pause] y la ciudad siguió creciendo por encima.

[happy] Hoy se puede volver a pasear por su patio. [playfully] Solo falta el agua.
```
