# Diorama: El puerto de las galeras

[diorama.html#galeras](../diorama.html#galeras) es una maqueta animada, diciembre de 1601. El puerto con las galeras del rey y, en una peana vecina, la torre de vigía y la galeota corsaria. Se abre desde **Cartagena en miniatura → De los Austrias**. El manejo es el del [Teatro](diorama-teatro.md#manejo).

- **Vistas**: El puerto y las galeras · De popa al muelle · Cuatro hombres por remo · El pasillo del cómitre · Invierno bajo la lona · El espolón y los cañones · A golpe de remo · Cuatrocientos soldados · La ciudad y su muralla · Carena en la playa · La torre de vigía · La galeota corsaria.
- **Quitar las lonas** enseña los bancos de la galera que inverna.
- **Sonido** (o **M**) activa los sonidos de la escena: agua, madera, muelle, calafate, campana, gaviotas, hoguera, cabo, viento. Empieza apagado.
- La escena dura 150 segundos y se repite.
- El recorrido guiado está en `src/diorama/recorridos/galeras.js` y su guion, en [guiones/galeras-elevenlabs.md](guiones/galeras-elevenlabs.md).

## Qué está documentado

- La fecha. En diciembre de 1601 había diez galeras en el puerto, al mando del conde de Buendía.
- El ofrecimiento. La ciudad puso a su disposición 400 soldados para salir contra cinco galeotas corsarias. El conde no aceptó.
- La carta. El Concejo acordó el 11 de diciembre escribir al rey y pedirle una escuadra que limpiara la costa.
- Las torres. Los vigías avisaban con señales de fuego de una torre a otra.
- El verano siguiente. En agosto de 1602, el corsario Morato Arráez asaltó la torre de Cope con nueve galeotas y fondeó en Escombreras para negociar rescates. Allí quedaron libres cinco cautivos.
- La ciudad. Tenía una muralla por el lado del puerto, la plaza Mayor junto al muelle, la Casa del Rey para los almacenes y un castillo en el cerro de la Concepción.
- Los remeros. Remaban condenados por la justicia, esclavos y algunos hombres a sueldo. Las condenas a galeras solían ser de dos a diez años.
- La base fija. La escuadra de galeras de España tuvo su base en Cartagena desde 1668.

## Qué es interpretación

- Las galeras. Se han dibujado como una galera ordinaria de la época, con veinticuatro bancos por banda y cuatro hombres por remo. No se conservan los planos de aquellas diez.
- La lona de invierno, la carroza de popa, el espolón y los tres cañones de proa. Son propios de las galeras de entonces.
- La muralla, la Casa del Rey y las casas del Concejo. Constan, pero su forma se ha supuesto.
- La torre de vigía. Resume las torres de la costa y no copia ninguna.

## Qué es invención

- El encuentro en el muelle entre los regidores y el capitán.
- La galera que da vueltas por el puerto y la galeota frente al cabo.
- El bergantín en carena, las barcas, la carga y las casas del cerro.
- La distancia entre el puerto y el cabo: se han puesto en dos peanas vecinas.
- Los colores, las banderas y los sonidos.
- Las personas. Ninguna es un retrato.

## Fuentes

- [Corsarios en las costas de Murcia, F. Velasco Hernández, Murgetana 125 (PDF)](https://www.regmurcia.com/docs/murgetana/N125/N125_003.pdf)
- [Corsarios en la costa de Cartagena, Archivo Municipal](https://archivo.cartagena.es/corsarios_costas.asp)
- [Galeras y galeotes, Viajes Jurídicos](https://viajesjuridicos.com/2020/06/02/cartagena-el-teatro-romano-y-la-lex-iulia-theatralis-galeras-y-galeotes-el-caso-odyssey/)
- [Cartagena en el siglo XVII, Aforca](https://aforca.org/antigua/siglo_xvii.htm)

## Cómo está hecho

- `galeras-datos.js` tiene medidas, terreno y vistas; `-obra.js`, la arquitectura; `-escena.js`, la gente y el movimiento; `-sonido.js` y `-ficha.js`, lo demás. Las figuras van en `assets/dioramas/galeras.bin.gz` y salen de `node scripts/escultura/hacer.mjs galeras`.
- Pruebas: `node --test tests/diorama-siete.test.mjs`.
