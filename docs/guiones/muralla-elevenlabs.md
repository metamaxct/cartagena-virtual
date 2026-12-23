# Muralla púnica: guion para ElevenLabs

Voz: **Cora - Relaxed & Natural** (`Sp57wugtIMQc3lhms94f`). Modelo: **Eleven v4**. Idioma: español de España. Son 13 bloques, uno por escena.

Este archivo sale de `src/diorama/recorridos/muralla.js`. Para cambiar una frase, cámbiala allí y ejecuta `node scripts/recorridos-guion.mjs muralla`.

## Cómo grabarlo

1. Pega cada bloque por separado y descarga cada uno como 01.mp3, 02.mp3… en una carpeta.
2. Mantén la misma voz y los mismos ajustes en todos los bloques, y pide una sola toma: cada una se cobra. Si ignora las indicaciones o exagera, prueba a mover **Stability** en un solo bloque antes de grabar el resto.
3. Ejecuta `python scripts/recorridos-voz.py muralla es --grabado CARPETA`. Une los bloques, busca dónde empieza cada frase y vuelve a sincronizar cámara y subtítulos.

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

### 01 · Antes de Roma

Entra hacia 0:01. Guárdalo como `01.mp3`.

```text
Qart Hadasht, [short pause] hacia el año doscientos diez antes de Cristo.

[curious] Así llamaban a esta ciudad los cartagineses: [slowly] «ciudad NUEVA».

[dramatically] Está en guerra con Roma, y esta muralla es su escudo.
```

### 02 · La puerta

Entra hacia 0:15. Guárdalo como `02.mp3`.

```text
[curious] Los textos antiguos hablan de una puerta hacia el istmo, la lengua de tierra que unía la ciudad con el campo.

Por ahí se entraba, [dramatically] y por ahí llegaría el enemigo.

[softly] Nadie sabe dónde estaba [short pause] ni cómo era. [playfully] Esta la hemos imaginado.

La altura también es una propuesta: unos diez metros.
```

### 03 · Dos muros, no uno

Entra hacia 0:36. Guárdalo como `03.mp3`.

```text
[whispers] Aquí está el secreto: no es un muro. [excited] Son DOS.

[warmly] Corren en paralelo, separados unos seis metros, y el hueco entre ellos se aprovecha.

Cada sillar mide más de un metro de largo. [slowly] La grúa los sube uno a uno.

[playfully] La obra es un recurso nuestro, para enseñarte la muralla por dentro.
```

### 04 · Tierra, agua y paja

Entra hacia 0:56. Guárdalo como `04.mp3`.

```text
Arriba, por el lado de la ciudad, la piedra dejaba paso al adobe.

[playfully] Barro pisado, un molde de madera y MUCHO sol.

[curious] Y encima, enlucido blanco. Han quedado restos.
```

### 05 · Vivir en la muralla

Entra hacia 1:09. Guárdalo como `05.mp3`.

```text
[surprised] Entre los dos muros había habitaciones: [slowly] las casamatas.

[warmly] Se excavaron tres. Cada una se dividía en otras tres, y se entraba por la del centro.

En el suelo de tierra apareció un hogar. [softly] Alguien se calentó aquí las manos.
```

### 06 · Víveres y armas

Entra hacia 1:26. Guárdalo como `06.mp3`.

```text
Se cree que alojaban tropa y guardaban víveres y armas.

Qué había en cada cuarto, no lo sabemos. [playfully] Las ánforas y las lanzas las hemos colocado nosotros.

[curious] Lo que SÍ apareció al excavar fueron monedas, conchas y cerámica.
```

### 07 · El piso alto

Entra hacia 1:42. Guárdalo como `07.mp3`.

```text
Encima, un segundo piso, según la reconstrucción más difundida.

Esteras, mantas, una partida para matar el rato. [sighs] [softly] La guerra también es esperar.
```

### 08 · El paseo de ronda

Entra hacia 1:55. Guárdalo como `08.mp3`.

```text
[awe] Y en lo más alto, el paseo de ronda. [warmly] Desde aquí se vigila el campo.

[curious] Esa máquina de madera es una catapulta.

[surprised] Tito Livio cuenta que los romanos encontraron CENTENARES en la ciudad.
```

### 09 · Los honderos

Entra hacia 2:08. Guárdalo como `09.mp3`.

```text
Fuera, los honderos practican. Una correa, una piedra [short pause] [playfully] y buen ojo.

Con eso bastaba para mantener lejos a quien se acercara.

[warmly] Los ejércitos de Cartago reunían gentes de medio Mediterráneo.
```

### 10 · El elefante

Entra hacia 2:23. Guárdalo como `10.mp3`.

```text
[excited] ¡Y un ELEFANTE! [warmly] Cartago los llevó a la guerra, y su fama llegó hasta hoy.

[playfully] No hay prueba de que uno pasara por aquí. [chuckles] Nos hemos dado el gusto.
```

### 11 · La hora del rancho

Entra hacia 2:34. Guárdalo como `11.mp3`.

```text
[happy] Al otro lado de la muralla, huele a guiso.

[warmly] La vida de una guarnición es sobre todo esto: turnos, polvo y una olla compartida.
```

### 12 · Desde la ciudad

Entra hacia 2:44. Guárdalo como `12.mp3`.

```text
[softly] Vista desde las casas, la muralla tranquiliza. Parece INVENCIBLE.

[warmly] Bajaba escalonada por la ladera, adaptándose a la cuesta.

[playfully] Cuando los romanos atacaron, muchas de sus escalas se quedaban cortas.
```

### 13 · La caída

Entra hacia 2:58. Guárdalo como `13.mp3`.

```text
[sorrowful] Y sin embargo, cayó. [slowly] En el año doscientos nueve antes de Cristo, Escipión tomó la ciudad.

[dramatically] Mientras unos atacaban la muralla, otros cruzaron la laguna, por donde NADIE los esperaba.

[slowly] Qart Hadasht pasó a ser Carthago Nova.

[warmly] De aquel escudo quedan unas hiladas de piedra. [happy] Puedes verlas hoy, muy cerca de la calle San Diego.
```
