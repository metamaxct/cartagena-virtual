// Recorrido guiado de la excavación del Teatro Romano. Datos: los de su ficha.
import { vistas, CICLO } from '../excavacion-datos.js';
import { escena, planosDe } from '../tomas.js';
const p = planosDe(vistas), h = (s) => [s, CICLO];
export const recorrido = [
  escena('llegada', ['Un solar cualquiera', 'Just another plot', 'Un terrain comme un autre'], [p(0, 'conjunto', { g: 0.35, z: [1.0, 0.8], hora: h(2) })], [
    ['[softly] Cartagena, febrero de mil novecientos noventa. Un solar, una valla de tablas, y gente que cava de rodillas.', 'Cartagena, February {1990|nineteen ninety}. An empty plot, a plank fence, and people digging on their knees.', 'Carthagène, février {1990|mille neuf cent quatre-vingt-dix}. Un terrain vide, une palissade, et des gens qui creusent à genoux.'],
    ['Las fábricas cierran, y la ciudad pasa un mal momento. Está a punto de encontrar algo *enorme*.', 'The factories are closing, and the city is going through hard times. It is about to find something huge.', 'Les usines ferment, et la ville va mal. Elle est sur le point de trouver quelque chose d’énorme.'],
  ]),
  escena('barrio', ['Arriba, el barrio', 'On top, the quarter', 'En haut, le quartier'], [p(0, 'barrio', { corte: true, g: 0.4, z: [1.1, 0.9], hora: h(12) })], [
    ['Este es el Barrio de Pescadores. Casas pequeñas en cuesta, muchas ya medio caídas.', 'This is the Fishermen’s Quarter. Small houses on a slope, many of them already half in ruins.', 'Voici le quartier des Pêcheurs. De petites maisons en pente, dont beaucoup tombent déjà en ruine.'],
    ['Abajo hubo un palacio, el de la Condesa de Peralta. Ya no está. Aquí se va a construir un centro de artesanía.', 'A palace stood below, the Countess of Peralta’s. It is gone now. A crafts centre is going to be built here.', 'En bas, il y avait l’hôtel de la comtesse de Peralta. Il a disparu. On va construire ici un centre d’artisanat.'],
  ]),
  escena('escalera', ['La escalera del tiempo', 'The staircase of time', 'L’escalier du temps'], [p(0, 'corte', { corte: true, g: 0.35, z: [1.1, 0.88], hora: h(24) })], [
    ['Pero antes hay que mirar debajo. Y debajo hay *de todo*.', 'But first someone has to look underneath. And underneath, there is a bit of everything.', 'Mais d’abord, il faut regarder dessous. Et dessous, il y a de tout.'],
    ['[curious] Cada escalón que baja son varios siglos. Vamos a bajarlos.', 'Every step down is several centuries. Let us go down them.', 'Chaque marche vers le bas, ce sont plusieurs siècles. Descendons.'],
  ]),
  escena('tinte', ['Rojo, azul y amarillo', 'Red, blue and yellow', 'Rouge, bleu et jaune'], [p(0, 'tinte', { corte: true, g: 0.4, z: [1.1, 0.88], hora: h(34) })], [
    ['Hace unos cuatrocientos años, aquí se teñía ropa. Un horno redondo, de tres metros, y balsas alrededor.', 'Some four hundred years ago, cloth was dyed here. A round furnace, three metres across, with vats all around.', 'Il y a environ quatre cents ans, on teignait ici le tissu. Un four rond de trois mètres, et des cuves autour.'],
    ['El suelo sobre el que lo montaron era durísimo. Nadie se preguntó *por qué*.', 'The floor they set it on was as hard as rock. Nobody wondered why.', 'Le sol où on l’avait installé était très dur. Personne ne s’est demandé pourquoi.'],
  ]),
  escena('islamica', ['Una casa andalusí', 'An Andalusi house', 'Une maison andalouse'], [p(0, 'islamica', { corte: true, g: 0.35, z: [1.08, 0.88], hora: h(44), ancho: 1 })], [
    ['Más abajo, una casa andalusí de hace ochocientos años. Paredes de cal, un patio, un horno de alfarero.', 'Further down, an Andalusi house, eight hundred years old. Limewashed walls, a courtyard, a potter’s kiln.', 'Plus bas, une maison andalouse vieille de huit cents ans. Des murs chaulés, une cour, un four de potier.'],
    ['Y la vajilla: platos con vidriado verde y color miel.', 'And the dishes: bowls glazed in green and honey.', 'Et la vaisselle : des plats vernissés, verts et couleur de miel.'],
  ]),
  escena('bizantina', ['Venidos de Oriente', 'People from the East', 'Venus d’Orient'], [p(0, 'bizantina', { corte: true, g: 0.35, z: [1.08, 0.88], hora: h(54), ancho: 1 })], [
    ['Otro escalón. Año seiscientos. Cartagena es *bizantina*, y aquí viven apretados.', 'Another step. The year {600|six hundred}. Cartagena is Byzantine, and here people live packed together.', 'Encore une marche. L’an {600|six cents}. Carthagène est byzantine, et ici on vit serrés.'],
    ['Un fogón, un molino de mano, ánforas de África. Todo quedó bajo un metro de escombros.', 'A hearth, a hand mill, amphorae from Africa. It all ended up under a metre of rubble.', 'Un foyer, un moulin à main, des amphores d’Afrique. Tout a fini sous un mètre de décombres.'],
  ]),
  escena('mercado', ['Piezas que no encajan', 'Pieces that do not fit', 'Des pièces qui détonnent'], [p(0, 'mercado', { corte: true, g: 0.4, z: [1.1, 0.88], hora: h(64) })], [
    ['Y ahora, un mercado del siglo quinto. Tiendas estrechas, hechas con piedras *muy* buenas. Demasiado buenas.', 'And now, a market from the fifth century. Narrow shops, built with very fine stone. Too fine.', 'Et maintenant, un marché du cinquième siècle. Des boutiques étroites, bâties avec de très belles pierres. Trop belles.'],
    ['Columnas rosas. Capiteles de mármol blanco. ¿De dónde habían salido? Se pensó en un templo.', 'Pink columns. Capitals of white marble. Where had they come from? A temple, people thought.', 'Des colonnes roses. Des chapiteaux de marbre blanc. D’où venaient-ils ? On a pensé à un temple.'],
  ]),
  escena('puerta', ['Seis de febrero', 'The sixth of February', 'Le six février'], [p(0, 'aditus', { corte: true, g: 0.4, z: [1.12, 0.9], hora: h(74) })], [
    ['[quietly] Llegamos al fondo. Un pasillo, dos muros de más de tres metros, y una *puerta*.', 'We have reached the bottom. A passage, two walls over three metres high, and a doorway.', 'Nous voici au fond. Un couloir, deux murs de plus de trois mètres, et une porte.'],
    ['Y caída junto a ella, la piedra que la coronaba.', 'And fallen beside it, the stone that once crowned it.', 'Et tombée à côté, la pierre qui la couronnait.'],
  ]),
  escena('dintel', ['Unas letras', 'A few letters', 'Quelques lettres'], [p(0, 'dintel', { corte: true, g: 0.3, z: [1.1, 0.9], hora: h(82), ancho: 1 }), p(1, 'letras', { g: 0.12, z: [1.05, 0.92], hora: h(90), ancho: 1 })], [
    ['Está partida en dos y le falta un trozo. Pero se lee: *Augusti*. El emperador Augusto.', 'It is broken in two, and a piece is missing. But it can be read: Augusti. The emperor Augustus.', 'Elle est brisée en deux, et il en manque un bout. Mais on lit : Augusti. L’empereur Auguste.'],
    ['Seguramente nombra a su nieto Cayo César. Hace dos mil años, la ciudad le dedicó este edificio.', 'It probably names his grandson, Gaius Caesar. Two thousand years ago, the city dedicated this building to him.', 'Elle nomme sans doute son petit-fils, Caius César. Il y a deux mille ans, la ville lui a dédié cet édifice.'],
    ['[excited] Y no era un templo. Una puerta así, junto a un semicírculo, solo puede ser una cosa: un *teatro*.', 'And it was not a temple. A door like this, beside a half circle, can only mean one thing: a theatre.', 'Et ce n’était pas un temple. Une telle porte, au bord d’un demi-cercle, ne peut être qu’une chose : un théâtre.'],
  ]),
  escena('plataforma', ['A la vista de todos', 'In plain sight', 'Sous les yeux de tous'], [p(0, 'escena', { corte: true, g: 0.4, z: [1.1, 0.88], hora: h(102) })], [
    ['[chuckles] ¿Y aquel suelo tan duro? Era el *escenario*. Hormigón romano, de unos cuarenta y cinco metros de largo.', 'And that rock-hard floor? It was the stage. Roman concrete, some forty-five metres long.', 'Et ce sol si dur ? C’était la scène. Du béton romain, long d’environ quarante-cinq mètres.'],
    ['Durante años fue el suelo de un patio. La gente lo pisaba sin saberlo.', 'For years it was the floor of a courtyard. People walked on it without knowing.', 'Pendant des années, ce fut le sol d’une cour. Les gens marchaient dessus sans le savoir.'],
  ]),
  escena('oficio', ['Pinceles y paciencia', 'Brushes and patience', 'Pinceaux et patience'], [p(0, 'nivel', { corte: true, g: 0.3, z: [1.08, 0.92], hora: h(112) }), p(1, 'mesa', { corte: true, g: 0.35, z: [1.08, 0.9], hora: h(120) })], [
    ['Ahora toca medirlo todo. Lo que se saca de la tierra no se puede volver a poner.', 'Now everything must be measured. What comes out of the ground can never be put back.', 'Maintenant, il faut tout mesurer. Ce qu’on sort de la terre, on ne peut plus le remettre.'],
    ['Y cada trozo de plato se lava, se numera y se dibuja. Miles de veces.', 'And every scrap of pottery is washed, numbered and drawn. Thousands of times over.', 'Et chaque morceau de vaisselle est lavé, numéroté et dessiné. Des milliers de fois.'],
  ]),
  escena('debajo', ['Lo que había debajo', 'What lay beneath', 'Ce qu’il y avait dessous'], [p(0, 'teatro', { corte: true, g: 0.4, z: [1.08, 0.86], hora: h(132) })], [
    ['[awe] Levantamos el barrio. Ahí está: un graderío para *siete mil* personas.', 'Let us lift the quarter away. There it is: seating for seven thousand people.', 'Soulevons le quartier. Le voilà : des gradins pour sept mille personnes.'],
    ['En una esquina, la Catedral Vieja se apoya encima. Y nadie había escrito una sola línea sobre él.', 'In one corner, the Old Cathedral rests on top. And nobody had ever written a single line about it.', 'Dans un coin, l’ancienne cathédrale repose dessus. Et personne n’avait jamais écrit une ligne à son sujet.'],
  ]),
  escena('final', ['Los que miran', 'The onlookers', 'Ceux qui regardent'], [p(0, 'valla', { corte: true, g: 0.3, z: [1.08, 0.94], hora: h(142) }), p(1, 'conjunto', { corte: true, g: 0.25, z: [0.8, 1.0], hora: h(149) })], [
    ['Harán falta casi veinte años para abrirlo al público. El museo llega en dos mil ocho.', 'It will take almost twenty years to open it to the public. The museum arrives in {2008|two thousand and eight}.', 'Il faudra presque vingt ans pour l’ouvrir au public. Le musée arrive en {2008|deux mille huit}.'],
    ['[softly] Hoy, los vecinos miran por encima de la valla. Llevaban toda la vida viviendo encima de un *teatro*.', 'Today, the neighbours look over the fence. All their lives, they had been living on top of a theatre.', 'Aujourd’hui, les voisins regardent par-dessus la palissade. Toute leur vie, ils avaient habité sur un théâtre.'],
  ]),
];
