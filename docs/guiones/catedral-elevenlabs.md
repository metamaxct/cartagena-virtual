# La Catedral Vieja: guion para ElevenLabs

Voz: **Cora - Relaxed & Natural** (`Sp57wugtIMQc3lhms94f`). Modelo: **Eleven v4**. Idioma: español de España. Son 13 bloques, uno por escena.

Este archivo sale de `src/diorama/recorridos/catedral.js`. Para cambiar una frase, cámbiala allí y ejecuta `node scripts/recorridos-guion.mjs catedral`.

## Cómo grabarlo

1. Pega cada bloque por separado y descarga cada uno como 01.mp3, 02.mp3… en una carpeta.
2. Mantén la misma voz y los mismos ajustes en todos los bloques, y pide una sola toma: cada una se cobra. Si ignora las indicaciones o exagera, prueba a mover **Stability** en un solo bloque antes de grabar el resto.
3. Ejecuta `python scripts/recorridos-voz.py catedral es --grabado CARPETA`. Une los bloques, busca dónde empieza cada frase y vuelve a sincronizar cámara y subtítulos.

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

### 01 · Una iglesia, tres vidas

Entra hacia 0:01. Guárdalo como `01.mp3`.

```text
[softly] Cartagena, hacia mil novecientos diez. Santa María la Vieja está ENTERA.

Vamos a verla tres veces: en pie, herida, y tal como está hoy.
```

### 02 · La vieja catedral

Entra hacia 0:12. Guárdalo como `02.mp3`.

```text
Todos la llaman CATEDRAL, y no es capricho.

En mil doscientos cincuenta, una bula del papa devolvió a Cartagena su obispado.

Pero la sede se marchó a Murcia cuarenta años después. Aquí quedó el RECUERDO.
```

### 03 · Casi una iglesia nueva

Entra hacia 0:28. Guárdalo como `03.mp3`.

```text
A finales del siglo diecinueve cedieron los cimientos, y el ábside se HUNDIÓ.

El arquitecto Víctor Beltrí la levantó otra vez.

Arcos redondos, como en la Edad Media, con algún guiño MODERNISTA.

El resultado confunde a cualquiera: parece medieval, y en buena parte es del siglo VEINTE.
```

### 04 · Tres naves

Entra hacia 0:48. Guárdalo como `04.mp3`.

```text
[curious] Quitamos el tejado. Por dentro son tres naves, con capillas a los lados.

Los pilares llevan columnas pegadas, y encima corren los arcos.

Muchas de estas piedras ya eran viejas cuando se pusieron. Luego verás de dónde SALIERON.
```

### 05 · Una mañana de misa

Entra hacia 1:04. Guárdalo como `05.mp3`.

```text
[softly] El cura reza de espaldas, como se hacía ENTONCES. Las mujeres se cubren la cabeza.

Cruje un banco, alguien tose, se apaga una vela.

Nadie imagina lo que viene.
```

### 06 · 1939

Entra hacia 1:17. Guárdalo como `06.mp3`.

```text
[quietly] Mil novecientos treinta y nueve.

Al empezar la guerra la saquearon, y después fue CÁRCEL.

En los últimos meses, las bombas se llevaron los tejados.
```

### 07 · La nave a cielo abierto

Entra hacia 1:29. Guárdalo como `07.mp3`.

```text
[sorrowful] Donde había bancos, vigas. Donde había bóvedas, CIELO.

Las capillas de este lado desaparecieron por completo.

Los vecinos se acercan, miran, y casi no hablan.
```

### 08 · Lo que se salvó

Entra hacia 1:43. Guárdalo como `08.mp3`.

```text
[warmly] No todo se perdió. Al empezar la guerra, Federico Casal puso a salvo los CUATRO SANTOS de Salzillo, y a la Virgen del Rosell.

Hoy están en Santa María de Gracia, a unas calles de aquí.
```

### 09 · Hoy

Entra hacia 1:56. Guárdalo como `09.mp3`.

```text
Y así ha llegado hasta nosotros: sin techo, pero EN PIE.

Mira lo que ha cambiado delante. Las casas ya no están.

Los muros aguantan. Y la lluvia cae donde antes caía la cera de las velas.
```

### 10 · La sorpresa

Entra hacia 2:11. Guárdalo como `10.mp3`.

```text
[awe] Debajo de aquel barrio dormía un TEATRO ROMANO.

Apareció en mil novecientos ochenta y ocho. La iglesia llevaba siglos sentada en sus gradas más altas.

Quienes la construyeron sacaron de allí parte de la PIEDRA.
```

### 11 · Heridas a la vista

Entra hacia 2:27. Guárdalo como `11.mp3`.

```text
Quedan pilares cortados, capiteles, ventanas sin vidrio.

Con esas pocas piezas la hemos vuelto a levantar. Así la viste al PRINCIPIO.
```

### 12 · La capilla del Socorro

Entra hacia 2:38. Guárdalo como `12.mp3`.

```text
Este tejado de ocho lados cubre la capilla del Cristo del SOCORRO, de mil seiscientos noventa y uno.

La pagó un duque, el de Veragua. Es la parte que mejor ha resistido, y se restauró en dos mil diecinueve.
```

### 13 · Sigue siendo la catedral

Entra hacia 2:53. Guárdalo como `13.mp3`.

```text
[warmly] Hace más de ochenta años que no tiene tejado.

[softly] Y en Cartagena, cuando alguien dice LA CATEDRAL, todo el mundo sabe adónde mirar.
```
