# La excavación del Teatro: guion para ElevenLabs

Voz: **Cora - Relaxed & Natural** (`Sp57wugtIMQc3lhms94f`). Modelo: **Eleven v4**. Idioma: español de España. Son 13 bloques, uno por escena.

Este archivo sale de `src/diorama/recorridos/excavacion.js`. Para cambiar una frase, cámbiala allí y ejecuta `node scripts/recorridos-guion.mjs excavacion`.

## Cómo grabarlo

1. Pega cada bloque por separado y descarga cada uno como 01.mp3, 02.mp3… en una carpeta.
2. Mantén la misma voz y los mismos ajustes en todos los bloques, y pide una sola toma: cada una se cobra. Si ignora las indicaciones o exagera, prueba a mover **Stability** en un solo bloque antes de grabar el resto.
3. Ejecuta `python scripts/recorridos-voz.py excavacion es --grabado CARPETA`. Une los bloques, busca dónde empieza cada frase y vuelve a sincronizar cámara y subtítulos.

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

### 01 · Un solar cualquiera

Entra hacia 0:01. Guárdalo como `01.mp3`.

```text
[softly] Cartagena, febrero de mil novecientos noventa. Un solar, una valla de tablas, y gente que cava de rodillas.

Las fábricas cierran, y la ciudad pasa un mal momento. Está a punto de encontrar algo ENORME.
```

### 02 · Arriba, el barrio

Entra hacia 0:15. Guárdalo como `02.mp3`.

```text
Este es el Barrio de Pescadores. Casas pequeñas en cuesta, muchas ya medio caídas.

Abajo hubo un palacio, el de la Condesa de Peralta. Ya no está. Aquí se va a construir un centro de artesanía.
```

### 03 · La escalera del tiempo

Entra hacia 0:28. Guárdalo como `03.mp3`.

```text
Pero antes hay que mirar debajo. Y debajo hay DE TODO.

[curious] Cada escalón que baja son varios siglos. Vamos a bajarlos.
```

### 04 · Rojo, azul y amarillo

Entra hacia 0:37. Guárdalo como `04.mp3`.

```text
Hace unos cuatrocientos años, aquí se teñía ropa. Un horno redondo, de tres metros, y balsas alrededor.

El suelo sobre el que lo montaron era durísimo. Nadie se preguntó POR QUÉ.
```

### 05 · Una casa andalusí

Entra hacia 0:50. Guárdalo como `05.mp3`.

```text
Más abajo, una casa andalusí de hace ochocientos años. Paredes de cal, un patio, un horno de alfarero.

Y la vajilla: platos con vidriado verde y color miel.
```

### 06 · Venidos de Oriente

Entra hacia 1:02. Guárdalo como `06.mp3`.

```text
Otro escalón. Año seiscientos. Cartagena es BIZANTINA, y aquí viven apretados.

Un fogón, un molino de mano, ánforas de África. Todo quedó bajo un metro de escombros.
```

### 07 · Piezas que no encajan

Entra hacia 1:14. Guárdalo como `07.mp3`.

```text
Y ahora, un mercado del siglo quinto. Tiendas estrechas, hechas con piedras MUY buenas. Demasiado buenas.

Columnas rosas. Capiteles de mármol blanco. ¿De dónde habían salido? Se pensó en un templo.
```

### 08 · Seis de febrero

Entra hacia 1:27. Guárdalo como `08.mp3`.

```text
[quietly] Llegamos al fondo. Un pasillo, dos muros de más de tres metros, y una PUERTA.

Y caída junto a ella, la piedra que la coronaba.
```

### 09 · Unas letras

Entra hacia 1:37. Guárdalo como `09.mp3`.

```text
Está partida en dos y le falta un trozo. Pero se lee: AUGUSTI. El emperador Augusto.

Seguramente nombra a su nieto Cayo César. Hace dos mil años, la ciudad le dedicó este edificio.

[excited] Y no era un templo. Una puerta así, junto a un semicírculo, solo puede ser una cosa: un TEATRO.
```

### 10 · A la vista de todos

Entra hacia 1:57. Guárdalo como `10.mp3`.

```text
[chuckles] ¿Y aquel suelo tan duro? Era el ESCENARIO. Hormigón romano, de unos cuarenta y cinco metros de largo.

Durante años fue el suelo de un patio. La gente lo pisaba sin saberlo.
```

### 11 · Pinceles y paciencia

Entra hacia 2:09. Guárdalo como `11.mp3`.

```text
Ahora toca medirlo todo. Lo que se saca de la tierra no se puede volver a poner.

Y cada trozo de plato se lava, se numera y se dibuja. Miles de veces.
```

### 12 · Lo que había debajo

Entra hacia 2:20. Guárdalo como `12.mp3`.

```text
[awe] Levantamos el barrio. Ahí está: un graderío para SIETE MIL personas.

En una esquina, la Catedral Vieja se apoya encima. Y nadie había escrito una sola línea sobre él.
```

### 13 · Los que miran

Entra hacia 2:32. Guárdalo como `13.mp3`.

```text
Harán falta casi veinte años para abrirlo al público. El museo llega en dos mil ocho.

[softly] Hoy, los vecinos miran por encima de la valla. Llevaban toda la vida viviendo encima de un TEATRO.
```
