# El submarino S-80 Plus: guion para ElevenLabs

Voz: **Cora - Relaxed & Natural** (`Sp57wugtIMQc3lhms94f`). Modelo: **Eleven v4**. Idioma: español de España. Son 14 bloques, uno por escena.

Este archivo sale de `src/diorama/recorridos/s80.js`. Para cambiar una frase, cámbiala allí y ejecuta `node scripts/recorridos-guion.mjs s80`.

## Cómo grabarlo

1. Pega cada bloque por separado y descarga cada uno como 01.mp3, 02.mp3… en una carpeta.
2. Mantén la misma voz y los mismos ajustes en todos los bloques, y pide una sola toma: cada una se cobra. Si ignora las indicaciones o exagera, prueba a mover **Stability** en un solo bloque antes de grabar el resto.
3. Ejecuta `python scripts/recorridos-voz.py s80 es --grabado CARPETA`. Une los bloques, busca dónde empieza cada frase y vuelve a sincronizar cámara y subtítulos.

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

### 01 · Hecho en Cartagena

Entra hacia 0:01. Guárdalo como `01.mp3`.

```text
[softly] Un submarino está hecho para que NO lo veas. Aprovecha.

Es un S ochenta PLUS. Ochenta y un metros, y se construye aquí, en Cartagena.
```

### 02 · La hélice, con cuidado

Entra hacia 0:11. Guárdalo como `02.mp3`.

```text
Por detrás, los timones forman una CRUZ. Del más alto sale un sonar que se remolca, como una cola.

[mischievously] La forma de la hélice es SECRETA. Esta es de las corrientes, no te emociones.
```

### 03 · A pie de casco

Entra hacia 0:25. Guárdalo como `03.mp3`.

```text
Visto desde abajo impone. El primero, el ISAAC PERAL, se entregó a la Armada en noviembre de dos mil veintitrés.

Lleva el nombre de un marino CARTAGENERO, que ya había hecho un submarino eléctrico en el siglo diecinueve.
```

### 04 · Vamos a abrirlo

Entra hacia 0:40. Guárdalo como `04.mp3`.

```text
[curious] ¿Y si le quitamos un COSTADO? Dos pisos, máquinas detrás, gente en medio y torpedos delante.

Vamos a recorrerlo de POPA a proa. Agáchate en las puertas.
```

### 05 · Un motor que no se oye

Entra hacia 0:52. Guárdalo como `05.mp3`.

```text
Lo verde es el motor ELÉCTRICO. Él solo mueve casi tres mil toneladas, y sin hacer ruido.

Los tres diésel solo cargan las BATERÍAS. Pero respiran aire, así que hay que subir a buscarlo.
```

### 06 · El momento peligroso

Entra hacia 1:06. Guárdalo como `06.mp3`.

```text
Para eso saca un tubo fuera del agua. Y mientras está ASOMADO, lo pueden descubrir.

[whispers] Un submarino que se asoma es un submarino NERVIOSO.
```

### 07 · Alcohol para no respirar

Entra hacia 1:17. Guárdalo como `07.mp3`.

```text
La solución es BIOETANOL: alcohol. Aquí se convierte en hidrógeno, y el hidrógeno en electricidad.

Con ese alcohol y este depósito de OXÍGENO, puede pasar semanas sin subir.

El Isaac Peral aún no la lleva. El primero en estrenarla será el tercero de la serie, el COSME GARCÍA.
```

### 08 · Aquí se decide todo

Entra hacia 1:38. Guárdalo como `08.mp3`.

```text
La cámara de MANDO. No hay ventanas. Nadie ve el mar: lo escuchan.

A babor, los que CONDUCEN. A estribor, los del sonar y las armas.

Y en el centro, el clásico: el PERISCOPIO. Hay cosas que no pasan de moda.
```

### 09 · ¿Qué hay de comer?

Entra hacia 1:56. Guárdalo como `09.mp3`.

```text
Justo debajo, la COCINA. Pequeña de verdad, y para unas cuarenta personas.

[playfully] Cuando llevas semanas sin ver el sol, el menú es lo más EMOCIONANTE del día.
```

### 10 · Adiós a la cama caliente

Entra hacia 2:07. Guárdalo como `10.mp3`.

```text
Antes se dormía por turnos en la misma cama: uno salía y otro entraba. Aquí cada uno tiene la SUYA.

Camarote individual solo hay UNO: el de quien manda. Una cama, una mesita y poco más.
```

### 11 · Seis tubos

Entra hacia 2:24. Guárdalo como `11.mp3`.

```text
Delante, los TORPEDOS. Son largos, pesan muchísimo y hay que moverlos por este pasillo.

Salen por seis tubos de medio metro de ancho. Ojalá no SALGAN nunca.
```

### 12 · Lo que hay bajo el suelo

Entra hacia 2:36. Guárdalo como `12.mp3`.

```text
Bajo los pies, las BATERÍAS. Trescientas sesenta en total, entre proa y popa.

Tu móvil también vive de una. Pero no lo metas en el AGUA.
```

### 13 · Todo oídos

Entra hacia 2:47. Guárdalo como `13.mp3`.

```text
Y en la punta, el SONAR. Los oídos del barco.

[whispers] Aquí gana el que escucha mejor. Y el que hace menos RUIDO.
```

### 14 · Y desaparece

Entra hacia 2:56. Guárdalo como `14.mp3`.

```text
Cerramos el casco, y SILENCIO.

Si un día miras el mar desde Cartagena y no ves nada… puede que esté AHÍ.
```
