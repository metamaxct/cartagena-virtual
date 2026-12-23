# El Arsenal: guion para ElevenLabs

Voz: **Cora - Relaxed & Natural** (`Sp57wugtIMQc3lhms94f`). Modelo: **Eleven v4**. Idioma: español de España. Son 14 bloques, uno por escena.

Este archivo sale de `src/diorama/recorridos/arsenal.js`. Para cambiar una frase, cámbiala allí y ejecuta `node scripts/recorridos-guion.mjs arsenal`.

## Cómo grabarlo

1. Pega cada bloque por separado y descarga cada uno como 01.mp3, 02.mp3… en una carpeta.
2. Mantén la misma voz y los mismos ajustes en todos los bloques, y pide una sola toma: cada una se cobra. Si ignora las indicaciones o exagera, prueba a mover **Stability** en un solo bloque antes de grabar el resto.
3. Ejecuta `python scripts/recorridos-voz.py arsenal es --grabado CARPETA`. Une los bloques, busca dónde empieza cada frase y vuelve a sincronizar cámara y subtítulos.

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

### 01 · El Arsenal

Entra hacia 0:01. Guárdalo como `01.mp3`.

```text
[warmly] Cartagena, una mañana de octubre de mil setecientos setenta y cinco.

Esto es el Arsenal: una ciudad dentro de la ciudad, donde se construyen y se reparan los barcos del rey.

Vemos solo una parte. Las distancias se han encogido, y la gente es imaginada.
```

### 02 · El dique grande

Entra hacia 0:19. Guárdalo como `02.mp3`.

```text
[curious] Un barco enorme, en tierra firme. ¿Cómo ha llegado hasta aquí? [pause] FLOTANDO.

Entra con el dique lleno, se cierran las puertas y se saca toda el agua.

En otros mares ayuda la marea. Aquí casi no hay, y todo se hace a fuerza de bombas.
```

### 03 · La carena

Entra hacia 0:37. Guárdalo como `03.mp3`.

```text
Ahora se puede trabajar en el fondo del casco. Los calafates meten estopa entre las tablas, a golpe de mazo.

Luego la tapan con brea. [playfully] Si lo hacen bien, no entra ni una gota.
```

### 04 · Las gradas

Entra hacia 0:50. Guárdalo como `04.mp3`.

```text
Los diques los proyectó Jorge Juan. Él quería paredes curvas, muy cerca del casco.

El ingeniero Sebastián Feringán las cambió por gradas: más fáciles y más baratas de construir.

Suelen citarse como los primeros diques secos del Mediterráneo.
```

### 05 · El dique pequeño

Entra hacia 1:08. Guárdalo como `05.mp3`.

```text
Hemos cortado el dique pequeño por la mitad para verlo por dentro.

Debajo hay un bosque: pilotes de madera, clavados uno a uno para sujetar el suelo.

Mira cómo baja el agua. [pause] Aquí tarda un minuto; de verdad eran MUCHAS HORAS.
```

### 06 · Las compuertas

Entra hacia 1:26. Guárdalo como `06.mp3`.

```text
Las dos hojas se cierran en ángulo hacia el mar. El agua empuja, y ella misma las aprieta.

Se mueven con cadenas y un cabrestante.
```

### 07 · Las bombas

Entra hacia 1:36. Guárdalo como `07.mp3`.

```text
[quietly] Entre los dos diques está el lugar más duro del Arsenal: la caseta de bombas.

Cada bomba es una cadena con discos, como un rosario, que sube el agua por un tubo de madera.

Hay más de cuarenta, en dos pisos, y casi siempre hay alguna en marcha: el agua nunca deja de filtrarse.
```

### 08 · Los hombres de las bombas

Entra hacia 1:56. Guárdalo como `08.mp3`.

```text
[sorrowful] Las mueven presos condenados a trabajos forzados y esclavos, muchos de ellos norteafricanos.

Trabajan por turnos, de día y de noche, con el grillete puesto.

[softly] El propio Jorge Juan escribió que en esta faena habían muerto MUCHOS HOMBRES.
```

### 09 · La máquina de fuego

Entra hacia 2:14. Guárdalo como `09.mp3`.

```text
[awe] Y aquí está el futuro. La llaman MÁQUINA DE FUEGO. Es una máquina de vapor.

El vapor llena el cilindro. Un chorro de agua fría lo enfría de golpe, y el aire empuja el émbolo hacia abajo.

Al otro lado del balancín, sube el agua del pozo. Doce veces por minuto.

Funciona desde el año pasado. Fue probablemente la primera de España. Jorge Juan murió sin verla en marcha.
```

### 10 · Un navío en grada

Entra hacia 2:40. Guárdalo como `10.mp3`.

```text
Al otro lado crece un barco nuevo, como el San Dámaso, de setenta cañones.

Aquel navío se botó en la primavera siguiente. No sabemos cuánto llevaba hecho este día.
```

### 11 · Las cuadernas

Entra hacia 2:52. Guárdalo como `11.mp3`.

```text
Primero la quilla. Después las costillas, que se llaman cuadernas. Y al final, la piel de tablas.

[excited] Es un bosque entero, trabajado a hacha y azuela.
```

### 12 · Sierra y fuego

Entra hacia 3:04. Guárdalo como `12.mp3`.

```text
En el tinglado sierran los troncos entre dos: uno arriba y otro abajo. [chuckles] Al de abajo le cae todo el serrín.

En la fragua se hacen pernos, clavos y argollas. Que había fraguas consta; el sitio y la forma son nuestros.
```

### 13 · La galera

Entra hacia 3:22. Guárdalo como `13.mp3`.

```text
A mediodía, bizcocho, legumbres y un poco de vino.

[quietly] Por la noche, muchos presos y esclavos duermen encadenados en galeras viejas como esta.
```

### 14 · Hoy

Entra hacia 3:33. Guárdalo como `14.mp3`.

```text
El Arsenal sigue siendo una base naval, dos siglos y medio después.

[warmly] Aquí se cruzaron la ciencia más nueva y el trabajo más duro. Conviene recordar las dos cosas.
```
