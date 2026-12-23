# La toma de Cartago Nova: guion para ElevenLabs

Voz: **Cora - Relaxed & Natural** (`Sp57wugtIMQc3lhms94f`). Modelo: **Eleven v4**. Idioma: español de España. Son 13 bloques, uno por escena.

Este archivo sale de `src/diorama/recorridos/escipion.js`. Para cambiar una frase, cámbiala allí y ejecuta `node scripts/recorridos-guion.mjs escipion`.

## Cómo grabarlo

1. Pega cada bloque por separado y descarga cada uno como 01.mp3, 02.mp3… en una carpeta.
2. Mantén la misma voz y los mismos ajustes en todos los bloques, y pide una sola toma: cada una se cobra. Si ignora las indicaciones o exagera, prueba a mover **Stability** en un solo bloque antes de grabar el resto.
3. Ejecuta `python scripts/recorridos-voz.py escipion es --grabado CARPETA`. Une los bloques, busca dónde empieza cada frase y vuelve a sincronizar cámara y subtítulos.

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

### 01 · El asalto

Entra hacia 0:01. Guárdalo como `01.mp3`.

```text
[dramatically] Año doscientos nueve antes de Cristo. Roma y Cartago están en guerra.

Esto es Cartago Nova, la gran base cartaginesa en Hispania. Y está a punto de caer.

Hemos juntado en una esquina lo que estaba a cientos de metros. La gente es imaginada.
```

### 02 · Escipión

Entra hacia 0:20. Guárdalo como `02.mp3`.

```text
Manda el ataque Publio Cornelio Escipión. No ha cumplido los treinta años.

Trae veinticinco mil soldados de a pie. Tres hombres con grandes escudos lo protegen mientras mira.
```

### 03 · El campamento

Entra hacia 0:32. Guárdalo como `03.mp3`.

```text
Ha acampado en el istmo, la lengua de tierra que une la ciudad con el resto.

Por detrás cavó un foso doble, que aquí queda fuera. Hacia la ciudad no puso ninguna defensa.
```

### 04 · Los defensores

Entra hacia 0:45. Guárdalo como `04.mp3`.

```text
Dentro, el cartaginés Magón solo tiene mil soldados. Nadie esperaba un ataque aquí.

Ha armado a unos dos mil vecinos. Casi todos son artesanos y pescadores.
```

### 05 · Las escalas

Entra hacia 0:57. Guárdalo como `05.mp3`.

```text
Es el segundo asalto del día. El primero fracasó: el muro es muy alto.

Algunas escalas se partían con el peso. Y había quien, al llegar arriba, se mareaba.

[mischievously] Ahora Escipión ataca con más escalas y tropas frescas. Y tiene OTRO PLAN.
```

### 06 · Los pescadores

Entra hacia 1:17. Guárdalo como `06.mp3`.

```text
[quietly] Al norte, la ciudad da a una laguna. Por ahí nadie teme nada.

Pero él ha preguntado a los pescadores: se puede cruzar a pie, y por la tarde baja el agua.
```

### 07 · Con el agua a la cintura

Entra hacia 1:29. Guárdalo como `07.mp3`.

```text
Quinientos hombres entran con sus escalas. A unos les llega a la rodilla; a otros, a la cintura.

[curious] ¿Por qué bajó el agua? Polibio habla de la marea. Tito Livio añade un fuerte viento del norte.

Aquí la marea casi no se nota, así que hay quien piensa en unas compuertas. Se sigue discutiendo.
```

### 08 · La promesa de Neptuno

Entra hacia 1:51. Guárdalo como `08.mp3`.

```text
Escipión había dicho a sus tropas que Neptuno, en sueños, le prometió ayuda.

[awe] Al verlos correr por la laguna, todo el ejército creyó en el milagro.

[chuckles] Livio cuenta que él ya sabía que el agua bajaría… y se lo atribuyó a los dioses.
```

### 09 · Hachas en la puerta

Entra hacia 2:09. Guárdalo como `09.mp3`.

```text
[excited] Los del istmo se crecen. Juntan los escudos sobre la cabeza, como un tejado…

…y golpean la puerta con hachas. Que hubo puerta consta; su forma y su torre son nuestras.
```

### 10 · Detrás de la puerta

Entra hacia 2:22. Guárdalo como `10.mp3`.

```text
Al otro lado, todos empujan. Hay gritos, carreras y mucha confusión.

La ciudad entera mira hacia esta puerta. [pause] Y NADIE mira hacia la laguna.
```

### 11 · La muralla vacía

Entra hacia 2:35. Guárdalo como `11.mp3`.

```text
Los quinientos llegan al pie del muro y apoyan las escalas.

Suben, saltan el pretil… [short pause] [whispers] y no hay nadie. Han tomado la muralla sin un solo golpe.

Ahora corren por lo alto hacia la puerta, para abrirla desde dentro.
```

### 12 · El precio

Entra hacia 2:51. Guárdalo como `12.mp3`.

```text
[sorrowful] La ciudad cayó aquel mismo día. Escipión ordenó matar a cuantos encontraran, y después, el saqueo.

[softly] Luego dejó libres a los ciudadanos presos. A unos dos mil artesanos los hizo esclavos de Roma.

Les prometió la libertad al acabar la guerra, si trabajaban bien.
```

### 13 · Hoy

Entra hacia 3:10. Guárdalo como `13.mp3`.

```text
Aquella laguna ya no existe. Pero un trozo de la muralla sigue en pie, y se puede visitar.

[warmly] Cartago perdió su gran base en Hispania. Y Cartagena empezó a ser romana.
```
