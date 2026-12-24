# La carrera de la Virgen: guion para ElevenLabs

Voz: **Cora - Relaxed & Natural** (`Sp57wugtIMQc3lhms94f`). Modelo: **Eleven v4**. Idioma: español de España. Son 14 bloques, uno por escena.

Este archivo sale de `src/diorama/recorridos/resucitado.js`. Para cambiar una frase, cámbiala allí y ejecuta `node scripts/recorridos-guion.mjs resucitado`.

## Cómo grabarlo

1. Pega cada bloque por separado y descarga cada uno como 01.mp3, 02.mp3… en una carpeta.
2. Mantén la misma voz y los mismos ajustes en todos los bloques, y pide una sola toma: cada una se cobra. Si ignora las indicaciones o exagera, prueba a mover **Stability** en un solo bloque antes de grabar el resto.
3. Ejecuta `python scripts/recorridos-voz.py resucitado es --grabado CARPETA`. Une los bloques, busca dónde empieza cada frase y vuelve a sincronizar cámara y subtítulos.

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

### 01 · Domingo de Resurrección

Entra hacia 0:01. Guárdalo como `01.mp3`.

```text
[warmly] Domingo de Resurrección de dos mil veintiséis. Son las tres menos cuarto de la tarde.

La última procesión de la Semana Santa de Cartagena vuelve a casa.

[curious] Y aún falta lo mejor: una CARRERA.
```

### 02 · La Virgen, casi a la carrera

Entra hacia 0:14. Guárdalo como `02.mp3`.

```text
[excited] Mírala. La Virgen del Amor Hermoso sube la calle casi corriendo, a hombros.

Va al encuentro de su hijo.
```

### 03 · El encuentro

Entra hacia 0:23. Guárdalo como `03.mp3`.

```text
[slowly] Él ha vuelto a salir de la iglesia para recibirla.

Los dos tronos quedan frente a frente, ante la puerta de Santa María de Gracia.
```

### 04 · La reverencia

Entra hacia 0:33. Guárdalo como `04.mp3`.

```text
[softly] Entonces se inclinan los dos a la vez. Es un saludo.

En la maqueta lo repiten cada medio minuto, para que no te lo pierdas.
```

### 05 · El Resucitado

Entra hacia 0:42. Guárdalo como `05.mp3`.

```text
La imagen de la cofradía es de Juan González Moreno, de mil novecientos cuarenta y tres.

[softly] Ya no hay clavos ni corona de espinas. Solo alguien que se levanta.

Un brazo en alto, un manto dorado y una nube bajo los pies.
```

### 06 · Flor blanca y cristal azul

Entra hacia 0:58. Guárdalo como `06.mp3`.

```text
[awe] Lo rodean grandes ramos de flor blanca, con lirios y tulipas de cristal azul.

El trono es de talla dorada con aplicaciones de caoba. Se hizo en mil novecientos noventa y nueve.

Pesa unos mil seiscientos kilos. [warmly] Lo llevan cien portapasos.
```

### 07 · La Virgen del Amor Hermoso

Entra hacia 1:17. Guárdalo como `07.mp3`.

```text
[warmly] Y esta es ella. No llora: su gesto es sereno.

La original, también de González Moreno, llegó en marzo de mil novecientos cuarenta y seis.

[chuckles] El domingo de su estreno llovió. Tuvo que salir el lunes.
```

### 08 · Corona y palio

Entra hacia 1:32. Guárdalo como `08.mp3`.

```text
Lleva corona, y detrás una ráfaga de rayos y estrellas.

El palio es de terciopelo azul, con flecos, cordones y borlas de oro.

Por dentro también está bordado. [softly] Esa parte casi solo la ve ella.
```

### 09 · A hombros

Entra hacia 1:48. Guárdalo como `09.mp3`.

```text
Debajo, los portapasos: túnica blanca y fajín azul.

En mil novecientos cuarenta y seis eran treinta y dos trabajadores del puerto.
```

### 10 · Treinta y nueve mujeres

Entra hacia 1:59. Guárdalo como `10.mp3`.

```text
Aquel año, treinta y nueve mujeres formaron su tercio. [curious] La cofradía las considera PIONERAS en España.

Entonces iban enteras de azul. Hoy el tercio viste de blanco, con capa azul.
```

### 11 · Soldados y banda

Entra hacia 2:12. Guárdalo como `11.mp3`.

```text
Los soldados romanos desfilan con la cofradía desde los años cuarenta.

[happy] Y la música también ha cambiado. Hoy suena a fiesta.
```

### 12 · Santa María de Gracia

Entra hacia 2:21. Guárdalo como `12.mp3`.

```text
La iglesia es Santa María de Gracia: ladrillo, puertas verdes y un remate de curvas con su cruz.

Se empezó en mil setecientos trece. [curious] Y la fachada nunca se terminó: el ladrillo se quedó a la vista.

Arriba, la Virgen. [softly] Y junto a las puertas laterales, cuatro santos de piedra.
```

### 13 · La cofradía más joven

Entra hacia 2:42. Guárdalo como `13.mp3`.

```text
La del Resucitado es la más joven de las cuatro cofradías. Salió por primera vez en mil novecientos cuarenta y tres.

Su color es el blanco. [warmly] Y su día, el más alegre de la semana.
```

### 14 · Hasta el año que viene

Entra hacia 2:56. Guárdalo como `14.mp3`.

```text
[slowly] A las tres, entre cohetes, la Virgen entrará en la iglesia.

Las puertas se cerrarán, y con ellas la Semana Santa.

[whispers] Pero ese último saludo se queda en la calle.
```
