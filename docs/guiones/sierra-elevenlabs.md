# La sierra minera: guion para ElevenLabs

Voz: **Cora - Relaxed & Natural** (`Sp57wugtIMQc3lhms94f`). Modelo: **Eleven v4**. Idioma: español de España. Son 13 bloques, uno por escena.

Este archivo sale de `src/diorama/recorridos/sierra.js`. Para cambiar una frase, cámbiala allí y ejecuta `node scripts/recorridos-guion.mjs sierra`.

## Cómo grabarlo

1. Pega cada bloque por separado y descarga cada uno como 01.mp3, 02.mp3… en una carpeta.
2. Mantén la misma voz y los mismos ajustes en todos los bloques, y pide una sola toma: cada una se cobra. Si ignora las indicaciones o exagera, prueba a mover **Stability** en un solo bloque antes de grabar el resto.
3. Ejecuta `python scripts/recorridos-voz.py sierra es --grabado CARPETA`. Une los bloques, busca dónde empieza cada frase y vuelve a sincronizar cámara y subtítulos.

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

### 01 · Una montaña hueca

Entra hacia 0:01. Guárdalo como `01.mp3`.

```text
[softly] Entre Cartagena y La Unión hay una sierra que está HUECA por dentro.

Estamos hacia mil ochocientos ochenta. Vamos a cortarla, como una tarta, para ver quién trabaja ahí abajo.
```

### 02 · El malacate

Entra hacia 0:13. Guárdalo como `02.mp3`.

```text
[curious] ¿Ves la mula? Da vueltas todo el día. Con ella gira ese gran tambor de madera: el MALACATE.

Tiene dos cables. Mientras una cuba sube, la otra baja. Después la mula da media vuelta, y al revés.

Llegó a haber casi SEISCIENTOS en la sierra. Hoy queda uno.
```

### 03 · Bajar en cubo

Entra hacia 0:31. Guárdalo como `03.mp3`.

```text
En esa cuba sube el mineral. Y al principio también bajaban en ella los HOMBRES.

[quietly] Abajo no hay más luz que la que uno lleva. Una llama, y a su alrededor, todo negro.

Muchos trabajan descalzos, o con alpargatas de esparto.
```

### 04 · El manto

Entra hacia 0:46. Guárdalo como `04.mp3`.

```text
El mineral de plomo se extiende como una manta entre las capas de roca. Por eso la cueva es ancha y BAJA.

Se arranca con pico, con maza y a fuerza de espalda. Y se dejan pilares, para que el techo aguante.
```

### 05 · La gavia

Entra hacia 1:00. Guárdalo como `05.mp3`.

```text
[slowly] Ahora mira esta fila. Son NIÑOS.

Se llama la gavia. Se pasan los capazos de mano en mano, desde el tajo hasta el pozo, hora tras hora.
```

### 06 · Once kilos y medio

Entra hacia 1:10. Guárdalo como `06.mp3`.

```text
[sorrowful] Cada capazo pesa más de once kilos. La ley prohíbe emplear a menores de diez años. Aquí se empieza con OCHO.

En las minas de plomo de Murcia, casi cuatro de cada diez trabajadores no han cumplido los dieciocho.
```

### 07 · Llega el vapor

Entra hacia 1:24. Guárdalo como `07.mp3`.

```text
Algunas minas ya no necesitan mula. Tienen una máquina de VAPOR, traída de Inglaterra.

La caldera empuja, el volante gira y el tambor recoge el cable. Pero son pocas: catorce en toda la sierra.
```

### 08 · Separar el plomo

Entra hacia 1:38. Guárdalo como `08.mp3`.

```text
Arriba hay que separar lo que vale de lo que no. Estas son las cribas CARTAGENERAS.

[playfully] El truco es sencillo. Se sacude el mineral en el agua: el plomo pesa más y se va al fondo.
```

### 09 · El horno

Entra hacia 1:50. Guárdalo como `09.mp3`.

```text
Y lo que queda va al fuego. El plomo sale líquido y se enfría en moldes.

A esos lingotes los llaman GALÁPAGOS, como las tortugas. Se embarcan rumbo al extranjero.
```

### 10 · El humo

Entra hacia 2:02. Guárdalo como `10.mp3`.

```text
¿Y ese gusano de piedra que sube por el monte? Es una CHIMENEA tumbada.

Lleva los humos de los hornos hasta arriba, lejos de las casas y de la gente.
```

### 11 · Cobrar en vales

Entra hacia 2:12. Guárdalo como `11.mp3`.

```text
[quietly] El minero cobra cuando se vende el mineral. Pueden pasar MESES.

Mientras tanto le dan vales, que solo sirven en ciertas tiendas. Si los quiere cambiar por dinero, pierde una parte.
```

### 12 · El tren y los burros

Entra hacia 2:24. Guárdalo como `12.mp3`.

```text
[warmly] Desde mil ochocientos setenta y cuatro hay un tranvía de vapor hasta CARTAGENA.

Pero los burros siguen ahí, con los serones llenos. El futuro llega, y lo de siempre no se va.
```

### 13 · Quién la vació

Entra hacia 2:36. Guárdalo como `13.mp3`.

```text
El plomo de esta sierra cruzó el MAR. Las manos que lo sacaron casi nunca salieron de aquí.

[softly] Algunas eran muy pequeñas. Si pasas por la sierra, y ves un castillete, acuérdate de ellas.
```
