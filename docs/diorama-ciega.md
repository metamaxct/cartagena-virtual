# Diorama: La Torre Ciega

[diorama.html#ciega](../diorama.html#ciega) es una maqueta animada, hacia el año 20. La Torre Ciega y su necrópolis, junto al camino de Tarraco. Se abre desde **Cartagena en miniatura → Romana**. El manejo es el del [Teatro](diorama-teatro.md#manejo).

- **Vistas**: La ciudad de los muertos · La Torre Ciega · La inscripción · Piedras del volcán · El remate · El camino de Tarraco · El epitafio de Calena · Lalo, setenta y tres años · Comer con los muertos · El que graba las letras · La pira · Bajo el suelo · Vidrio, plomo y barro.
- **Abrir el suelo** corta el terreno y enseña los siete enterramientos.
- **Sonido** (o **M**) activa los sonidos de la escena: flauta, cincel, pira, comida, camino, mula, pájaros, aire. Empieza apagado.
- La escena dura 120 segundos y se repite.
- El recorrido guiado está en `src/diorama/recorridos/ciega.js` y su guion, en [guiones/ciega-elevenlabs.md](guiones/ciega-elevenlabs.md).

## Qué está documentado

- El monumento. Tiene planta casi cuadrada, de unos cinco metros y medio de lado: tres hiladas de sillares, una moldura en gola y, encima, el cuerpo de la torre.
- El muro. Las caras son de opus reticulatum: piedrecitas de roca volcánica puestas en rombo, con las esquinas de caliza.
- La inscripción. Está en la cara este, la que miraba al camino. Decía T. DIDI P. F. COR.: de Tito Didio, hijo de Publio, de la tribu Cornelia. Hoy no se puede leer.
- La fecha. Se sitúa en la segunda mitad del siglo I a. C.
- El nombre. Un documento de 1597 ya advierte que no tenía puerta, ventana ni respiradero, y que se sospechaba un tesoro. En el siglo XVIII la perforaron.
- Los vecinos. El humanista Francisco Cascales habló de al menos otros diez monumentos funerarios a su alrededor.
- Los enterramientos. En la necrópolis aparecieron cenizas en urnas de plomo, de vidrio y de barro, con platos y copas de vajilla roja, ungüentarios, monedas y jarras.
- El epitafio de Calena. Se fecha en los primeros treinta años de nuestra era y se guarda en el Museo Arqueológico Municipal. Apareció en unas obras de alcantarillado de la ciudad.
- El epitafio de Lalo, que murió con setenta y tres años.
- Los ritos. Los romanos comían junto a las tumbas de los suyos y cerraban el duelo al noveno día.

## Qué es interpretación

- La altura y el remate. El cuerpo redondo de arriba y su media esfera siguen descripciones de los siglos XVII y XVIII; las proporciones están calculadas. En total, unos once metros y medio.
- Quién era Tito Didio. La tradición lo une a un gobernador del año 94 a. C., pero no está demostrado.
- El epitafio de Calena. Seguimos la lectura de que fue la madre, liberta, quien enterró a su hija. La última palabra está completada por los especialistas.
- Las tejas sobre las fosas y los tubos para las ofrendas de vino. Son costumbres conocidas en otras necrópolis romanas.

## Qué es invención

- La forma y el sitio de los otros monumentos. Son tipos conocidos en el mundo romano, colocados a nuestro criterio.
- Que las tumbas de Calena y de Lalo estuvieran aquí. Sus lápidas se reúnen en la maqueta, y el texto de la de Lalo se ha resumido.
- El recinto con lechos, la pira, el taller del cantero y el corte del suelo con sus siete enterramientos.
- El color rojo de la inscripción y de algunos muros.
- La ciudad al fondo, los cipreses y el carro.
- Los sonidos y las personas. Ninguna es un retrato.

## Fuentes

- [La Torre Ciega, Simulacra Romae (Biblioteca Virtual Miguel de Cervantes)](https://www.cervantesvirtual.com/bib/portal/simulacraromae/cartagena/visita/visita4.htm)
- [Torre Ciega, Wikipedia](https://es.wikipedia.org/wiki/Torre_Ciega)
- [Epitafio de Calena, Epigraphic Database Heidelberg, HD037846](https://edh.ub.uni-heidelberg.de/edh/inschrift/HD037846)
- [Morir en Hispania. La Región de Murcia como paradigma, Náyades 11, 2022 (PDF)](https://www.regmurcia.com/docs/nayades/N011/N11-004.pdf)
- [La Torre Ciega, Cartagena Diario](https://cartagenadiario.es/desde-la-leyenda-la-torre-ciega/)
- [OpenStreetMap, planta de la Torre Ciega (ODbL)](https://www.openstreetmap.org/way/56061935)

## Cómo está hecho

- `ciega-datos.js` tiene medidas, terreno y vistas; `-obra.js`, la arquitectura; `-escena.js`, la gente y el movimiento; `-sonido.js` y `-ficha.js`, lo demás. Las figuras van en `assets/dioramas/ciega.bin.gz` y salen de `node scripts/escultura/hacer.mjs ciega`.
- Pruebas: `node --test tests/diorama-siete.test.mjs`.
