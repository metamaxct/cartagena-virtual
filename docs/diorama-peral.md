# Diorama del submarino Peral

[diorama.html#peral](../diorama.html#peral) es una maqueta animada del submarino Peral durante la inmersión del 7 de junio de 1890, frente a Cádiz. Se abre desde **Cartagena en miniatura → Siglo XIX**. El manejo es el del [Teatro](diorama-teatro.md#manejo).

- **El costado está cortado** y deja ver a los once tripulantes, el tubo lanzatorpedos, los acumuladores y los motores. El botón **Abrir el casco** lo cierra y lo vuelve a abrir.
- **El aparato de profundidades** corrige la hondura en un ciclo de 48 segundos: las hélices verticales solo giran cuando hacen falta.
- **Arriba**, una lancha de vapor lo busca.
- **Sonido** (o **M**) activa motores, hélices, bomba, aire, órdenes y mar. Empieza apagado.

## Qué está documentado

| Elemento | Dato | Fuente |
| --- | --- | --- |
| Pruebas, colores y máquinas | Una hora y tres minutos a diez metros; negro por debajo y plomo azulado por arriba; dos motores de 30 caballos y más de 600 acumuladores | [Náyades 18](https://www.regmurcia.com/docs/nayades/N018/N18-002.pdf) |
| Medidas y dotación | 22 × 2,87 × 2,76 m; once personas | [Vida Marítima](https://vidamaritima.com/2010/11/las-pruebas-del-prototipo-de-sumergible-peral/) |
| Reparto interior | Tubo a proa, torreta en el centro, motores a popa, hélices verticales en los extremos | [Plano del Museo Naval](https://artsandculture.google.com/asset/drawing-of-the-isaac-peral-submarine-plan-and-profile/BQGaiV8Wim_vZw) (solo consultado) |
| Peso de los acumuladores, mesa del tubo óptico y ataque nocturno | 50 kg cada uno; imagen sobre una mesa; el ataque de noche salió bien y el de día no | [Wikipedia en inglés](https://en.wikipedia.org/wiki/Spanish_submarine_Peral), Náyades 18 (el peso) |
| Alumbrado eléctrico | En la lista de material comprado | Vida Marítima |
| Traslado y museo | 2012 y 2013 | [Fundación Juanelo Turriano](https://www.juaneloturriano.com/docs/default-source/Actividades.-Juanelo-Turriano/trasladoperal_red2.pdf) |

## Qué es interpretación o invención

El puesto de cada tripulante no consta. La forma de las máquinas, los colores de dentro, el fondo, los peces y la lancha son propuestas. Los 613 vasos son más pequeños que los reales para que quepan a la vista. Ninguna persona es un retrato, tampoco de Isaac Peral.

## Cómo está hecho

- `peral-datos.js` fija el casco con una sola función (`grueso`, `casco`), los acumuladores, los puestos (`GENTE`) y el reloj (`ciclo`). `-obra.js` construye; `-escena.js`, gente y movimiento; `-sonido.js` y `-ficha.js`, lo demás.
- La gente sale de `peral.bin.gz` (`node scripts/escultura/hacer.mjs peral`).
- Pruebas: `node --test tests/diorama-peral.test.mjs`. Una comprueba que cabezas, hombros y pies caben dentro del casco.
