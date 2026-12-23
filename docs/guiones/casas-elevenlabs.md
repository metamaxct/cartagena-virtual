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

Cuatro casas, una calle y la vida de CADA día.

[mischievously] Y debajo, un secreto que nadie RECUERDA ya.
```

### 02 · El secreto

Entra hacia 0:12. Guárdalo como `02.mp3`.

```text
Mira el corte del terreno. Esos escalones de piedra son las gradas del TEATRO Romano.

Donde antes se sentaban miles de personas, ahora se barre, se cocina y se DUERME.

Los arqueólogos encontraron este barrio justo ENCIMA. La profundidad que ves es aproximada.
```

### 03 · La calle

Entra hacia 0:31. Guárdalo como `03.mp3`.

```text
La calle es estrecha y casi muda. Muros altos, pocas ventanas.

Los escalones salvan la cuesta; el burro ya se los sabe de MEMORIA.

No es descuido. Es INTIMIDAD: lo bonito se guarda dentro.
```

### 04 · Entrar sin ver

Entra hacia 0:45. Guárdalo como `04.mp3`.

```text
La entrada hace un QUIEBRO. Así, con la puerta abierta, nadie ve el patio desde fuera.

Al lado, la cuadra, con su propia puerta para los burros.

Y muy cerca de la puerta, la LETRINA. En las casas grandes de la región estaba ahí.
```

### 05 · El patio

Entra hacia 1:01. Guárdalo como `05.mp3`.

```text
[awe] Y de pronto, la LUZ. Un patio con alberca y jardín hundido.

Toda la casa mira hacia aquí. El patio da aire, agua, luz [pause] y conversación.

En Siyasa, en Cieza, se excavaron DIECINUEVE casas de esta época. De ellas hemos aprendido casi todo.
```

### 06 · El salón

Entra hacia 1:18. Guárdalo como `06.mp3`.

```text
El salón se pone casi siempre al norte, mirando al SOL del invierno.

Puerta doble, arcos de yeso y alfombras. Aquí se recibe a las visitas.

A los lados, tras un arco, las alcobas: una cama en ALTO y una cortina.
```

### 07 · La cocina

Entra hacia 1:34. Guárdalo como `07.mp3`.

```text
En la cocina, una mujer amasa y otra vigila el fuego. No hay CHIMENEA: el humo sale como puede.

[softly] Pan, aceite, legumbres. Aquí empieza y acaba el DÍA.

La alacena, el banco, las tinajas del agua: [pause] todo tiene su SITIO.
```

### 08 · El piso de arriba

Entra hacia 1:49. Guárdalo como `08.mp3`.

```text
Arriba, una galería de MADERA para ver sin ser visto.

Desde el terrado se ven los demás terrados, uno tras otro, bajando hacia el PUERTO.

Es una solución posible: muchas casas de Siyasa tuvieron segundo piso.
```

### 09 · La casa del telar

Entra hacia 2:04. Guárdalo como `09.mp3`.

```text
En la casa de al lado se TRABAJA. El telar golpea, la lana espera en ovillos de colores.

Quién vivía en cada casa, no lo sabemos. Los oficios los hemos REPARTIDO nosotros.

[softly] Pero bajo un naranjo como este, alguien tendió su ropa al sol.
```

### 10 · El pozo y el esparto

Entra hacia 2:20. Guárdalo como `10.mp3`.

```text
Al otro lado de la calle, dos vecinas charlan junto al POZO, bajo la parra.

El pozo ahorra viajes, y de paso trae NOTICIAS.

Y los hombres trenzan ESPARTO, la planta que daba nombre a la ciudad.
```

### 11 · Una casa a medias

Entra hacia 2:34. Guárdalo como `11.mp3`.

```text
La cuarta casa está en OBRAS, y así te enseña cómo se hacían las demás.

Paredes de tierra apisonada dentro de un cajón de tablas.

Encima, vigas, cañas y una capa de barro. [quietly] Eso es un TERRADO.
```

### 12 · Capas

Entra hacia 2:48. Guárdalo como `12.mp3`.

```text
[softly] También este barrio desapareció, y otros se levantaron encima.

Cuando se excavó el Teatro, volvieron a aparecer los PATIOS.

[slowly] En Cartagena, cada casa tiene OTRA debajo.
```
