# Santa Lucía: guion para ElevenLabs

Voz: **Cora - Relaxed & Natural** (`Sp57wugtIMQc3lhms94f`). Modelo: **Eleven v4**. Idioma: español de España. Son 14 bloques, uno por escena.

Este archivo sale de `src/diorama/recorridos/lucia.js`. Para cambiar una frase, cámbiala allí y ejecuta `node scripts/recorridos-guion.mjs lucia`.

## Cómo grabarlo

1. Pega cada bloque por separado y descarga cada uno como 01.mp3, 02.mp3… en una carpeta.
2. Mantén la misma voz y los mismos ajustes en todos los bloques, y pide una sola toma: cada una se cobra. Si ignora las indicaciones o exagera, prueba a mover **Stability** en un solo bloque antes de grabar el resto.
3. Ejecuta `python scripts/recorridos-voz.py lucia es --grabado CARPETA`. Une los bloques, busca dónde empieza cada frase y vuelve a sincronizar cámara y subtítulos.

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

### 01 · El barrio del fuego y del mar

Entra hacia 0:01. Guárdalo como `01.mp3`.

```text
[softly] Cartagena, una mañana hacia mil novecientos. Al este del puerto está SANTA LUCÍA.

Un barrio con dos olores: a pescado, y a humo.
```

### 02 · La ciudad carbón

Entra hacia 0:12. Guárdalo como `02.mp3`.

```text
El humo viene de aquí. La fábrica de vidrio de los VALARINO tiene hasta muelle y vía de tren propios.

Entra carbón, y salen copas.

Alrededor hay fundiciones de plomo. El polvo negro lo mancha TODO, y los vecinos llevan años quejándose.
```

### 03 · Dos naves

Entra hacia 0:29. Guárdalo como `03.mp3`.

```text
[awe] Quitamos los tejados. Dentro trabajan más de TRESCIENTAS SESENTA personas.

Lleva abierta desde mil ochocientos treinta y cuatro. Es una de las grandes fábricas de vidrio de España.
```

### 04 · El corazón naranja

Entra hacia 0:42. Guárdalo como `04.mp3`.

```text
Este es el corazón: el HORNO. Funciona con gas y no se deja enfriar.

Dentro, la arena se ha vuelto una miel que quema.
```

### 05 · Un pulmón y una caña

Entra hacia 0:53. Guárdalo como `05.mp3`.

```text
El soplador recoge un poco con la caña y SOPLA. Ni muy fuerte, ni muy flojo.

Tiene unos segundos. Después, el vidrio ya no obedece.
```

### 06 · La plaza

Entra hacia 1:04. Guárdalo como `06.mp3`.

```text
Nadie trabaja solo. Cada equipo se llama PLAZA, y son de cinco a siete.

Unos soplan, otros ayudan, y los aprendices aprenden CORRIENDO.

Al principio casi todos los maestros vinieron de Francia. El oficio se quedó aquí, de padres a hijos.
```

### 07 · Dibujar en el cristal

Entra hacia 1:22. Guárdalo como `07.mp3`.

```text
En la otra nave, el ruido cambia. Aquí se TALLA: la rueda gira, y la copa se dibuja a mano.

Un mal pulso, y hay que volver a empezar.
```

### 08 · Entre paja

Entra hacia 1:33. Guárdalo como `08.mp3`.

```text
Copas, vasos, botellas, globos para la luz. Se envuelven en paja y a viajar.

Un bache en el camino, y adiós al pedido.

En Barcelona, en mil ochocientos ochenta y ocho, ganaron un PREMIO.
```

### 09 · La plaza de la Fuente

Entra hacia 1:48. Guárdalo como `09.mp3`.

```text
Salimos a la calle. En la plaza de la FUENTE, las mujeres vienen a por agua.

Un cántaro lleno pesa lo suyo. Y las noticias del barrio, aquí, vuelan.
```

### 10 · Casas de una planta

Entra hacia 2:00. Guárdalo como `10.mp3`.

```text
Las casas son bajas, de una sola planta, con la silla en la puerta.

Este barrio llegó a ser MUNICIPIO, con su propio alcalde. Duró poco más de un año.
```

### 11 · ¿Quién da más?

Entra hacia 2:12. Guárdalo como `11.mp3`.

```text
[excited] En el muelle acaba de llegar el pescado. ¡Hay que venderlo YA!

Sin hielo, por la tarde no vale nada.

Se mira, se huele, se regatea. Y a la cesta.
```

### 12 · Coser la red

Entra hacia 2:23. Guárdalo como `12.mp3`.

```text
Y en la playa se secan las redes. Los viejos y las mujeres buscan los rotos y los cosen, NUDO A NUDO.

El trabajo del mar también se hace en TIERRA.
```

### 13 · La iglesia de Santiago

Entra hacia 2:35. Guárdalo como `13.mp3`.

```text
La iglesia es la de SANTIAGO. Una vieja tradición cuenta que el apóstol desembarcó en este barrio.

Mide más de cuarenta metros de largo. Para un barrio así, es ENORME.
```

### 14 · Mira tu vaso

Entra hacia 2:48. Guárdalo como `14.mp3`.

```text
[softly] La fábrica cerró en mil novecientos cincuenta y cinco. Hoy, un museo del barrio guarda sus piezas.

Quizá en alguna alacena de Cartagena quede un vaso NACIDO AQUÍ.
```
