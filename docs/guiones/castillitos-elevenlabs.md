# La batería de Castillitos: guion para ElevenLabs

Voz: **Cora - Relaxed & Natural** (`Sp57wugtIMQc3lhms94f`). Modelo: **Eleven v4**. Idioma: español de España. Son 12 bloques, uno por escena.

Este archivo sale de `src/diorama/recorridos/castillitos.js`. Para cambiar una frase, cámbiala allí y ejecuta `node scripts/recorridos-guion.mjs castillitos`.

## Cómo grabarlo

1. Pega cada bloque por separado y descarga cada uno como 01.mp3, 02.mp3… en una carpeta.
2. Mantén la misma voz y los mismos ajustes en todos los bloques, y pide una sola toma: cada una se cobra. Si ignora las indicaciones o exagera, prueba a mover **Stability** en un solo bloque antes de grabar el resto.
3. Ejecuta `python scripts/recorridos-voz.py castillitos es --grabado CARPETA`. Une los bloques, busca dónde empieza cada frase y vuelve a sincronizar cámara y subtítulos.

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

### 01 · Cabo Tiñoso

Entra hacia 0:01. Guárdalo como `01.mp3`.

```text
[softly] Cabo Tiñoso, cerca de Cartagena. Es junio de mil novecientos setenta y siete.

Esta es la batería de Castillitos. Hemos cortado el monte para ver lo que ESCONDE.

La gente es imaginada, y las distancias están encogidas.
```

### 02 · Un castillo que no lo es

Entra hacia 0:17. Guárdalo como `02.mp3`.

```text
[curious] Parece un castillo medieval, con sus torres y sus almenas.

[mischievously] Pero es de los años treinta del siglo pasado. Es la fachada de una fortaleza moderna.

Solo se ve desde tierra. Detrás empiezan los túneles.
```

### 03 · El cañón

Entra hacia 0:31. Guárdalo como `03.mp3`.

```text
[awe] Y este es su secreto. El tubo mide más de diecisiete metros y pesa más de ochenta toneladas.

Se fabricó en Sheffield, en Inglaterra. Hay otro igual muy cerca, que asoma al fondo.

Para traerlos se hizo una carretera de nueve kilómetros. Los movían sobre raíles que iban quitando y poniendo.
```

### 04 · El túnel

Entra hacia 0:52. Guárdalo como `04.mp3`.

```text
Entramos en el monte. El pasillo da un quiebro antes de llegar a las salas.

Aquí están las máquinas. Un motor diésel mueve las bombas que dan fuerza a la pieza.

Otro, más pequeño, da la corriente.
```

### 05 · Los proyectiles

Entra hacia 1:07. Guárdalo como `05.mp3`.

```text
En esta sala duermen los proyectiles. Cada uno pesa ochocientos ochenta y cinco kilos.

[chuckles] Nadie puede con eso a mano. Una grúa lo levanta y lo deja en la vagoneta.
```

### 06 · La pólvora

Entra hacia 1:19. Guárdalo como `06.mp3`.

```text
Enfrente, SEPARADA, se guarda la pólvora. Va dentro de saquetes de tela.

Un solo disparo gasta casi doscientos kilos.

[softly] Por esta sala se anda con mucho cuidado.
```

### 07 · La sala de carga

Entra hacia 1:32. Guárdalo como `07.mp3`.

```text
Aquí se juntan los dos. El proyectil va a un ascensor y la pólvora, a otro.

Suben unos once metros, desde los túneles hasta la superficie.

[curious] ¿Y si el cañón apunta a otro lado? No importa: el cargador gira con él.
```

### 08 · Bajo la coraza

Entra hacia 1:48. Guárdalo como `08.mp3`.

```text
Quitamos la cubierta. Impresiona, pero es una chapa de pocos milímetros.

El atacador empuja el proyectil dentro del tubo. Detrás entra la pólvora.

[quietly] Se cierra la culata. Todo está listo.
```

### 09 · El puesto de observación

Entra hacia 2:03. Guárdalo como `09.mp3`.

```text
Desde lo alto se vigila el mar. Los datos bajan por teléfono hasta la pieza.

El cañón alcanza unos treinta y cinco kilómetros, mucho más allá de lo que se ve en la maqueta.
```

### 10 · El disparo

Entra hacia 2:15. Guárdalo como `10.mp3`.

```text
[whispers] Los artilleros se tapan los oídos. [pause]

[awe] Casi novecientos kilos de acero, camino del horizonte.

Después un chorro de aire limpia el tubo, y vuelta a empezar.
```

### 11 · Lo que se cuenta

Entra hacia 2:28. Guárdalo como `11.mp3`.

```text
¿Disparó en la Guerra Civil? Las fuentes no se ponen de acuerdo.

Unas hablan de un único tiro a un submarino. Otras, del crucero CANARIAS.

En lo que sí coinciden es en que apenas llegó a disparar en la guerra.
```

### 12 · Silencio

Entra hacia 2:42. Guárdalo como `12.mp3`.

```text
[softly] El ejercicio de aquel junio es el último que consta con fuego real.

En los años noventa la batería dejó de prestar servicio.

[warmly] Hoy se puede visitar. Y los dos cañones siguen ahí, MIRANDO AL MAR.
```
