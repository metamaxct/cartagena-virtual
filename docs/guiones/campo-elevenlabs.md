# El Campo de Cartagena: guion para ElevenLabs

Voz: **Cora - Relaxed & Natural** (`Sp57wugtIMQc3lhms94f`). Modelo: **Eleven v4**. Idioma: español de España. Son 13 bloques, uno por escena.

Este archivo sale de `src/diorama/recorridos/campo.js`. Para cambiar una frase, cámbiala allí y ejecuta `node scripts/recorridos-guion.mjs campo`.

## Cómo grabarlo

1. Pega cada bloque por separado y descarga cada uno como 01.mp3, 02.mp3… en una carpeta.
2. Mantén la misma voz y los mismos ajustes en todos los bloques, y pide una sola toma: cada una se cobra. Si ignora las indicaciones o exagera, prueba a mover **Stability** en un solo bloque antes de grabar el resto.
3. Ejecuta `python scripts/recorridos-voz.py campo es --grabado CARPETA`. Une los bloques, busca dónde empieza cada frase y vuelve a sincronizar cámara y subtítulos.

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

### 01 · Velas en tierra

Entra hacia 0:01. Guárdalo como `01.mp3`.

```text
[softly] Hay velas que nunca han visto el MAR.

[warmly] Estamos en el Campo de Cartagena, hacia mil novecientos. Mucho sol, mucho viento y muy poca agua.
```

### 02 · El molino de harina

Entra hacia 0:12. Guárdalo como `02.mp3`.

```text
[awe] Este gigante es un molino de HARINA. Por eso está en un alto: allí el viento llega limpio.

La torre ronda los diez metros. Es de piedra enlucida, y se estrecha un poco hacia arriba.
```

### 03 · Ocho velas

Entra hacia 0:26. Guárdalo como `03.mp3`.

```text
Las velas son TRIANGULARES, como las de los barcos de la costa. Y casi siempre van en ocho palos.

Antes eran cuatro, y rectangulares. Cambiaron a mediados del siglo diecinueve.

[curious] ¿Y si cambia el viento? Gira la CAPERUZA entera, que es de madera de pino.
```

### 04 · Tres pisos

Entra hacia 0:43. Guárdalo como `04.mp3`.

```text
[excited] Vamos a abrirlo. Tiene tres plantas, unidas por una escalera pegada al muro.

Arriba, el eje de las velas mueve una rueda dentada. La rueda hace girar un árbol vertical.
```

### 05 · Piedra contra piedra

Entra hacia 0:56. Guárdalo como `05.mp3`.

```text
Y el árbol mueve la PIEDRA. La de abajo está quieta: es la solera. La de arriba gira: la volandera.

El grano cae por la tolva y sale hecho harina. [playfully] El molinero solo tiene que vigilar… y no dormirse.
```

### 06 · El molino de agua

Entra hacia 1:12. Guárdalo como `06.mp3`.

```text
[curious] Este otro parece su hermano, pero no muele nada. SACA AGUA.

Tiene un piso menos, y se levanta sobre un andén de piedra.
```

### 07 · La fuerza baja

Entra hacia 1:21. Guárdalo como `07.mp3`.

```text
Dentro, la fuerza del viento baja por el árbol, cambia de dirección abajo y sale por ese eje.

[excited] Y aquí está el truco: los ARCADUCES. Vasijas de barro atadas con sogas.

Bajan vacías al pozo, suben llenas y se vuelcan arriba. Una y otra vez.
```

### 08 · La balsa

Entra hacia 1:39. Guárdalo como `08.mp3`.

```text
El agua corre por el canal hasta la BALSA. Todos los molinos de agua tenían una.

Las redondas medían, de media, unos dieciocho metros. Era guardar el viento de hoy para regar MAÑANA.
```

### 09 · Cuando no hay viento

Entra hacia 1:53. Guárdalo como `09.mp3`.

```text
¿Y cuando el viento no sopla? Entonces trabaja la MULA.

Da vueltas y vueltas, y la noria sube el agua del pozo. Aquí las llamaban ACEÑAS.

A principios del siglo veinte había casi QUINIENTAS en la comarca.
```

### 10 · El agua de la lluvia

Entra hacia 2:09. Guárdalo como `10.mp3`.

```text
[softly] Para beber estaba el aljibe. El suelo empedrado recoge la lluvia y la lleva dentro.

Bajo la bóveda se mantiene fresca y a oscuras. Donde llueve poco, cada GOTA cuenta.
```

### 11 · La era

Entra hacia 2:22. Guárdalo como `11.mp3`.

```text
[happy] Y en verano, a la ERA. La mula arrastra el trillo, y el trillo separa el grano de la espiga.

Después se lanza al aire con la horca. El viento se lleva la paja, y el trigo cae a los pies.

[playfully] Aquí, hasta para limpiar hacía falta VIENTO.
```

### 12 · La casa

Entra hacia 2:40. Guárdalo como `12.mp3`.

```text
[warmly] La casa es baja y blanca, para defenderse del sol. Fuera, la parra da sombra y el horno da pan.
```

### 13 · Los que quedan

Entra hacia 2:48. Guárdalo como `13.mp3`.

```text
Hacia mil novecientos había en la comarca más de DOSCIENTOS molinos de viento.

[sorrowful] Muchos han perdido las velas. De los de agua, la mitad ya no existe.

[softly] La próxima vez que veas una torre sola en medio del campo, imagínala GIRANDO.
```
