# Cabo de Palos: guion para ElevenLabs

Voz: **Cora - Relaxed & Natural** (`Sp57wugtIMQc3lhms94f`). Modelo: **Eleven v4**. Idioma: español de España. Son 16 bloques, uno por escena.

Este archivo sale de `src/diorama/recorridos/cabo.js`. Para cambiar una frase, cámbiala allí y ejecuta `node scripts/recorridos-guion.mjs cabo`.

## Cómo grabarlo

1. Pega cada bloque por separado y descarga cada uno como 01.mp3, 02.mp3… en una carpeta.
2. Mantén la misma voz y los mismos ajustes en todos los bloques, y pide una sola toma: cada una se cobra. Si ignora las indicaciones o exagera, prueba a mover **Stability** en un solo bloque antes de grabar el resto.
3. Ejecuta `python scripts/recorridos-voz.py cabo es --grabado CARPETA`. Une los bloques, busca dónde empieza cada frase y vuelve a sincronizar cámara y subtítulos.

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

### 01 · Dos mundos

Entra hacia 0:01. Guárdalo como `01.mp3`.

```text
[warmly] Bienvenidos a Cabo de Palos.

Arriba, un FARO. Abajo, el mar, cortado como si fuera una tarta.
```

### 02 · La torre vieja

Entra hacia 0:09. Guárdalo como `02.mp3`.

```text
La roca se levanta unos treinta metros. Y antes del faro hubo aquí otra torre.

Era de vigía, del siglo dieciséis. Desde ella se avisaba de los PIRATAS.

La derribaron, y sus piedras sirvieron para levantar el faro.
```

### 03 · Cincuenta metros

Entra hacia 0:25. Guárdalo como `03.mp3`.

```text
Se encendió en enero de mil ochocientos sesenta y cinco.

[awe] La torre pasa de los cincuenta metros. Mira la cornisa: la sujetan dieciséis ménsulas de piedra.
```

### 04 · Dos destellos

Entra hacia 0:37. Guárdalo como `04.mp3`.

```text
[softly] Dos destellos blancos cada diez segundos. Alcanzan veintitrés millas.

[playfully] En la maqueta brilla también de día. Licencia nuestra.
```

### 05 · Abrimos el faro

Entra hacia 0:47. Guárdalo como `05.mp3`.

```text
[curious] ¿Lo abrimos? Aquí vivían los torreros, los que cuidaban la luz.

Y durante años hubo una ESCUELA para aprender el oficio.

El aula y los muebles los hemos imaginado.
```

### 06 · La pesa

Entra hacia 0:59. Guárdalo como `06.mp3`.

```text
Por el centro de la torre bajaba una pesa, como en un reloj antiguo. Así giraba la luz.

Y cada día, el torrero tenía que SUBIRLA.
```

### 07 · Al agua

Entra hacia 1:09. Guárdalo como `07.mp3`.

```text
[excited] Y ahora, ¡al agua! Esa bandera avisa: hay BUZOS abajo.

Esto es una reserva marina. Para bucear hace falta permiso.
```

### 08 · La pradera

Entra hacia 1:20. Guárdalo como `08.mp3`.

```text
[softly] Primero, la pradera. Parece un alga, pero no lo es.

La POSIDONIA es una planta, con raíces y con flores. Crece donde todavía llega bien la luz.
```

### 09 · La montaña hundida

Entra hacia 1:32. Guárdalo como `09.mp3`.

```text
[awe] Más afuera están los BAJOS: montañas sumergidas que casi rozan la superficie.

Uno de ellos baja hasta los cincuenta metros. En la maqueta, el fondo está a treinta.
```

### 10 · Las gorgonias

Entra hacia 1:45. Guárdalo como `10.mp3`.

```text
En la penumbra crecen las gorgonias. Parecen arbustos, pero son colonias de ANIMALES diminutos.

El agua se traga el rojo. La linterna lo devuelve.
```

### 11 · Los meros

Entra hacia 1:57. Guárdalo como `11.mp3`.

```text
[warmly] Y aquí, el señor del bajo: el MERO.

La reserva se creó en mil novecientos noventa y cinco.

Veintitrés años después, un estudio contó una cantidad excepcional de peces cazadores. Y seguía creciendo.
```

### 12 · Barracudas

Entra hacia 2:12. Guárdalo como `12.mp3`.

```text
[excited] ¡Barracudas! Dan vueltas todas juntas, como un remolino de plata.
```

### 13 · Los pescadores

Entra hacia 2:19. Guárdalo como `13.mp3`.

```text
La pesca submarina está prohibida. La artesanal, la de siempre, puede seguir en parte de la reserva.
```

### 14 · El Naranjito

Entra hacia 2:26. Guárdalo como `14.mp3`.

```text
[sorrowful] Y ya fuera de la reserva, un naufragio: el Isla Gomera, apodado El Naranjito.

Una noche de abril de mil novecientos cuarenta y seis se le corrió la carga de naranjas.

Se hundió. No todos se salvaron.
```

### 15 · Entre los hierros

Entra hacia 2:42. Guárdalo como `15.mp3`.

```text
[quietly] Su máquina sigue ahí. Ahora, entre los hierros, viven congrios y morenas.

El pecio está más hondo y más lejos. Aquí lo hemos acercado.
```

### 16 · Dejarlo en paz

Entra hacia 2:54. Guárdalo como `16.mp3`.

```text
[warmly] Arriba, una luz para no perderse. Abajo, un mar que se recupera cuando lo dejan en PAZ.
```
