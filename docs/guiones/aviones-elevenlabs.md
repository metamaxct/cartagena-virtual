# Neandertales en la cueva: guion para ElevenLabs

Voz: **Cora - Relaxed & Natural** (`Sp57wugtIMQc3lhms94f`). Modelo: **Eleven v4**. Idioma: español de España. Son 13 bloques, uno por escena.

Este archivo sale de `src/diorama/recorridos/aviones.js`. Para cambiar una frase, cámbiala allí y ejecuta `node scripts/recorridos-guion.mjs aviones`.

## Cómo grabarlo

1. Pega cada bloque por separado y descarga cada uno como 01.mp3, 02.mp3… en una carpeta.
2. Mantén la misma voz y los mismos ajustes en todos los bloques, y pide una sola toma: cada una se cobra. Si ignora las indicaciones o exagera, prueba a mover **Stability** en un solo bloque antes de grabar el resto.
3. Ejecuta `python scripts/recorridos-voz.py aviones es --grabado CARPETA`. Une los bloques, busca dónde empieza cada frase y vuelve a sincronizar cámara y subtítulos.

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

### 01 · Antes de todo

Entra hacia 0:01. Guárdalo como `01.mp3`.

```text
[softly] Cartagena, hace unos ciento quince mil años.

No hay ciudad. No hay puerto. Ni siquiera hay gente como NOSOTROS.

[curious] Pero mira: en esa cueva, alguien ha encendido un FUEGO.
```

### 02 · Los de la cueva

Entra hacia 0:14. Guárdalo como `02.mp3`.

```text
Son NEANDERTALES. Frente baja, nariz ancha, cuerpo fuerte.

Vivieron por toda Europa mucho antes de que llegáramos NOSOTROS.

Hoy llamamos a este sitio Cueva de los Aviones. Está junto a la entrada del puerto.
```

### 03 · Una playa de piedra

Entra hacia 0:30. Guárdalo como `03.mp3`.

```text
Fíjate en el suelo de la entrada: cantos y conchas pegados, duros como la roca.

Era una playa. El mar llegaba hasta aquí dentro, y acaba de RETIRARSE.

[mischievously] Bueno, hace unos miles de años.
```

### 04 · Meses de frío

Entra hacia 0:46. Guárdalo como `04.mp3`.

```text
Es temporada de marisco. ¿Cómo lo sabemos? Por las propias CONCHAS.

Al crecer, guardan la temperatura del agua. Son un termómetro de hace cien mil años.

Y dicen que casi todo se cogía entre noviembre y ABRIL.
```

### 05 · Las grandes

Entra hacia 1:01. Guárdalo como `05.mp3`.

```text
Buscan lapas y caracolillos, y escogen los GRANDES. Los pequeños se quedan en la roca.

[chuckles] Igual que haría cualquiera.
```

### 06 · La comida

Entra hacia 1:11. Guárdalo como `06.mp3`.

```text
[warmly] Alrededor del fuego se come, se habla y se entra en calor.

Y el suelo se va llenando de conchas. Gracias a esa BASURA sabemos qué comían.

No todo viene del mar. Aquí quedaron también restos de caballo, de cabra y de CONEJO.
```

### 07 · Conchas vacías

Entra hacia 1:27. Guárdalo como `07.mp3`.

```text
[curious] Pero estos no buscan comida. Recogen conchas VACÍAS.

¿Para qué quieres una concha que no se come?
```

### 08 · Un agujero

Entra hacia 1:34. Guárdalo como `08.mp3`.

```text
Esta tiene un agujero. Lo ha hecho la NATURALEZA, no una mano.

Pero alguien la vio, le gustó… y se la llevó a casa.

[playfully] ¿No has hecho TÚ lo mismo alguna vez?
```

### 09 · Para lucir

Entra hacia 1:47. Guárdalo como `09.mp3`.

```text
En la cueva aparecieron tres conchas así. Quienes las estudiaron creen que eran COLGANTES.

Eran de moluscos que viven más hondo. No se cogían para COMER.

Y una guardaba todavía un resto de color ROJO.
```

### 10 · Rojo que brilla

Entra hacia 2:03. Guárdalo como `10.mp3`.

```text
Otra concha sirvió de cuenco. Dentro había polvo rojo, mezclado con trocitos de PIRITA molida.

Recién molida, la pirita brilla. [awe] Rojo con PURPURINA, hace más de cien mil años.
```

### 11 · Un puñado de amarillo

Entra hacia 2:18. Guárdalo como `11.mp3`.

```text
También apareció un montón de terrones AMARILLOS, todos juntos.

Como si hubieran estado en una bolsa. La bolsa se pudrió; el color sigue ahí.
```

### 12 · Sobre la piel

Entra hacia 2:29. Guárdalo como `12.mp3`.

```text
¿Y para qué tanto color? Quizá, para la PIEL.

Un hueso de caballo, acabado en punta, tenía pigmento justo en el extremo.

[whispers] Quieta… que ya casi está.
```

### 13 · Alguien como tú

Entra hacia 2:41. Guárdalo como `13.mp3`.

```text
Con el tiempo, una costra de piedra lo tapó todo. Al medir su edad llegó la SORPRESA.

Estas conchas eran al menos veinte mil años más ANTIGUAS que otras parecidas, encontradas en África.

[softly] La próxima vez que guardes una concha de la playa, acuérdate de ELLOS.
```
