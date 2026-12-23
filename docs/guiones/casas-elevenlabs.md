# Casas con patio: guion para ElevenLabs

Voz: **Cora - Relaxed & Natural** (`Sp57wugtIMQc3lhms94f`). Modelo: **Eleven v4**. Idioma: español de España. Son 12 bloques, uno por escena.

Este archivo sale de `src/diorama/recorridos/casas.js`. Para cambiar una frase, cámbiala allí y ejecuta `node scripts/recorridos-guion.mjs casas`.

## Cómo grabarlo

1. Pega cada bloque por separado y descarga cada uno como 01.mp3, 02.mp3… en una carpeta.
2. Mantén la misma voz y los mismos ajustes en todos los bloques, y pide una sola toma: cada una se cobra. Si ignora las indicaciones o exagera, prueba a mover **Stability** en un solo bloque antes de grabar el resto.
3. Ejecuta `python scripts/recorridos-voz.py casas es --grabado CARPETA`. Une los bloques, busca dónde empieza cada frase y vuelve a sincronizar cámara y subtítulos.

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

### 01 · Un barrio sobre otro mundo

Entra hacia 0:01. Guárdalo como `01.mp3`.

```text
[softly] Hacia el año mil doscientos, en la ladera de la Concepción.

[warmly] Cuatro casas, una calle y la vida de CADA día.

[whispers] Y debajo, un secreto que nadie recuerda ya.
```

### 02 · El secreto

Entra hacia 0:13. Guárdalo como `02.mp3`.

```text
[surprised] Mira el corte del terreno. Esos escalones de piedra son las gradas del TEATRO Romano.

[warmly] Donde antes se sentaban miles de personas, [playfully] ahora se barre, se cocina y se duerme.

[warmly] Los arqueólogos encontraron este barrio justo encima. La profundidad que ves es aproximada.
```

### 03 · La calle

Entra hacia 0:32. Guárdalo como `03.mp3`.

```text
[softly] La calle es estrecha y casi muda. Muros altos, pocas ventanas.

[playfully] Los escalones salvan la cuesta; el burro ya se los sabe de MEMORIA.

[curious] No es descuido. Es intimidad: [softly] lo bonito se guarda dentro.
```

### 04 · Entrar sin ver

Entra hacia 0:47. Guárdalo como `04.mp3`.

```text
La entrada hace un QUIEBRO. Así, con la puerta abierta, nadie ve el patio desde fuera.

Al lado, la cuadra, con su propia puerta para los burros.

[playfully] Y muy cerca de la puerta, la letrina. En las casas grandes de la región estaba ahí.
```

### 05 · El patio

Entra hacia 1:04. Guárdalo como `05.mp3`.

```text
[awe] Y de pronto, la LUZ. Un patio con alberca y jardín hundido.

[happy] Toda la casa mira hacia aquí. El patio da aire, agua, luz [short pause] y conversación.

[warmly] En Siyasa, en Cieza, se excavaron DIECINUEVE casas de esta época. De ellas hemos aprendido casi todo.
```

### 06 · El salón

Entra hacia 1:25. Guárdalo como `06.mp3`.

```text
El salón se pone casi siempre al norte, mirando al sol del invierno.

[happy] Puerta doble, arcos de yeso y alfombras. Aquí se recibe a las visitas.

[warmly] A los lados, tras un arco, las alcobas: una cama en alto y una cortina.
```

### 07 · La cocina

Entra hacia 1:41. Guárdalo como `07.mp3`.

```text
En la cocina, una mujer amasa y otra vigila el fuego. No hay chimenea: [playfully] el humo sale como puede.

[softly] Pan, aceite, legumbres. Aquí empieza y acaba el día.

[warmly] La alacena, el banco, las tinajas del agua: [short pause] todo tiene su sitio.
```

### 08 · El piso de arriba

Entra hacia 2:00. Guárdalo como `08.mp3`.

```text
[playfully] Arriba, una galería de madera para ver sin ser visto.

[awe] Desde el terrado se ven los demás terrados, uno tras otro, bajando hacia el puerto.

[warmly] Es una solución posible: muchas casas de Siyasa tuvieron segundo piso.
```

### 09 · La casa del telar

Entra hacia 2:15. Guárdalo como `09.mp3`.

```text
En la casa de al lado se trabaja. El telar golpea, la lana espera en ovillos de colores.

[playfully] Quién vivía en cada casa, no lo sabemos. Los oficios los hemos repartido nosotros.

[softly] Pero bajo un naranjo como este, alguien tendió su ropa al sol.
```

### 10 · El pozo y el esparto

Entra hacia 2:33. Guárdalo como `10.mp3`.

```text
[happy] Al otro lado de la calle, dos vecinas charlan junto al pozo, bajo la parra.

[playfully] El pozo ahorra viajes, y de paso trae NOTICIAS.

[warmly] Y los hombres trenzan esparto, la planta que daba nombre a la ciudad.
```

### 11 · Una casa a medias

Entra hacia 2:46. Guárdalo como `11.mp3`.

```text
[playfully] La cuarta casa está en OBRAS, y así te enseña cómo se hacían las demás.

[warmly] Paredes de tierra apisonada dentro de un cajón de tablas.

Encima, vigas, cañas y una capa de barro. Eso es un terrado.
```

### 12 · Capas

Entra hacia 3:01. Guárdalo como `12.mp3`.

```text
[sorrowful] También este barrio desapareció, y otros se levantaron encima.

[happy] Cuando se excavó el Teatro, volvieron a aparecer los PATIOS.

[slowly] En Cartagena, cada casa tiene OTRA debajo.
```
