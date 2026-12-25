// Recorrido guiado del barrio bizantino. Datos: los de su ficha.
import { vistas, CICLO } from '../bizantina-datos.js';
import { escena, planosDe } from '../tomas.js';
const p = planosDe(vistas), h = (s) => [s, CICLO];
export const recorrido = [
  escena('llegada', ['Un barrio sobre un teatro', 'A neighbourhood on a theatre', 'Un quartier sur un théâtre'], [p(0, 'conjunto', { g: 0.4, z: [1.0, 0.74], hora: h(4) })], [
    ['[softly] Cartagena, hacia el año quinientos noventa.', 'Cartagena, around the year {590|five hundred and ninety}.', 'Carthagène, vers l’an {590|cinq cent quatre-vingt-dix}.'],
    ['El Teatro Romano ya no existe para nadie. Encima ha crecido un *barrio*.', 'Nobody remembers the Roman Theatre any more. A neighbourhood has grown on top of it.', 'Plus personne ne se souvient du Théâtre romain. Un quartier a poussé dessus.'],
  ]),
  escena('imperio', ['La capital de Spania', 'The capital of Spania', 'La capitale de Spania'], [p(0, 'plaza', { g: 0.35, z: [1.15, 0.85], hora: h(14) })], [
    ['La ciudad no obedece al rey visigodo, sino a un emperador que vive en *Constantinopla*.', 'The city does not answer to the Visigothic king, but to an emperor in Constantinople.', 'La ville n’obéit pas au roi wisigoth, mais à un empereur qui vit à Constantinople.'],
    ['Es la capital de Spania, la provincia bizantina del sur de la península.', 'It is the capital of Spania, the Byzantine province in the south of the peninsula.', 'C’est la capitale de Spania, la province byzantine du sud de la péninsule.'],
    ['Por eso hay murallas reforzadas, y oficiales que llegan de muy lejos.', 'That is why its walls have been strengthened, and officers arrive from far away.', 'D’où des murailles renforcées, et des officiers venus de très loin.'],
    ['Justiniano quiso recuperar el viejo Imperio romano. Esta costa fue una de las *últimas* piezas.', 'Justinian wanted the old Roman Empire back. This coast was one of the last pieces.', 'Justinien voulait retrouver le vieil Empire romain. Cette côte en fut l’une des dernières pièces.'],
  ]),
  escena('casas', ['Casas diminutas', 'Tiny houses', 'Des maisons minuscules'], [p(0, 'casas', { corte: true, g: 0.3, z: [1.1, 0.85], hora: h(24) })], [
    ['[curious] Quitamos los tejados. Mira qué pequeñas son las casas.', 'Let us take off the roofs. See how small the houses are.', 'Ôtons les toits. Regarde comme les maisons sont petites.'],
    ['Dos o tres habitaciones, y un patio *minúsculo* para respirar.', 'Two or three rooms, and a tiny courtyard to breathe in.', 'Deux ou trois pièces, et une cour minuscule pour respirer.'],
    ['Aquí vive gente humilde. Muchos se ganan el pan en el puerto.', 'Humble people live here. Many earn their bread at the harbour.', 'Des gens modestes vivent ici. Beaucoup gagnent leur pain au port.'],
    ['Se levantaron en pocos años, unas pegadas a otras.', 'They went up in just a few years, one against the next.', 'Elles furent bâties en quelques années, serrées les unes contre les autres.'],
  ]),
  escena('callejon', ['El callejón', 'The alley', 'La ruelle'], [p(0, 'callejon', { corte: true, g: 0.4, z: [1.12, 0.88], hora: h(34) })], [
    ['Entre las casas, callejones estrechos que se tuercen.', 'Between the houses, narrow alleys twist and turn.', 'Entre les maisons, des ruelles étroites et tortueuses.'],
    ['¿Por qué hacen *curva*? Porque siguen las gradas del teatro, que están debajo.', 'Why do they curve? Because they follow the theatre steps lying underneath.', 'Pourquoi cette courbe ? Parce qu’elles suivent les gradins du théâtre, juste dessous.'],
    ['Aquí apenas caben dos personas a la vez. Y todos saben lo que cena el de *enfrente*.', 'There is barely room for two people. And everyone knows what the house opposite is having for dinner.', 'Deux personnes y passent à peine. Et chacun sait ce que mange le voisin d’en face.'],
  ]),
  escena('gradas', ['Las gradas como suelo', 'Steps for a floor', 'Des gradins pour plancher'], [p(0, 'gradas', { corte: true, g: 0.4, z: [1.1, 0.85], hora: h(44) })], [
    ['[mischievously] En algunas casas ni siquiera las taparon.', 'In some houses they did not even cover them up.', 'Dans certaines maisons, on ne les a même pas recouverts.'],
    ['Donde se sentaba el público, ahora se pisa. La grada es el *suelo* de la habitación.', 'Where the audience once sat, people now walk. The step is the floor of the room.', 'Là où s’asseyait le public, on marche. Le gradin est le sol de la pièce.'],
  ]),
  escena('muros', ['Muros de retales', 'Patchwork walls', 'Des murs de récupération'], [p(0, 'muros', { g: 0.45, z: [1.1, 0.8], hora: h(54) })], [
    ['Y lo que sobra del teatro, a la pared.', 'And whatever was left of the theatre went into the walls.', 'Et ce qui restait du théâtre finissait dans les murs.'],
    ['Un sillar, un trozo de columna, una moldura. Nada se compra si se puede *reaprovechar*.', 'A block, a piece of column, a moulding. Why buy what you can reuse?', 'Un bloc, un bout de colonne, une moulure. Rien ne s’achète si l’on peut le réutiliser.'],
  ]),
  escena('molino', ['El patio', 'The courtyard', 'La cour'], [p(0, 'molino', { corte: true, g: 0.4, z: [1.12, 0.88], hora: h(64) })], [
    ['En el patio se hace la vida: se muele el grano, se guarda el agua, se habla con la vecina.', 'Life goes on in the courtyard: grinding grain, storing water, chatting with the neighbour.', 'On vit dans la cour : on moud le grain, on garde l’eau, on parle à la voisine.'],
    ['La muela gira a mano. El pan de cada día empieza aquí, y pesa en los brazos.', 'The mill is turned by hand. Daily bread begins here, and your arms feel it.', 'Le moulin tourne à la main. Le pain quotidien commence ici, et les bras le sentent.'],
  ]),
  escena('almacen', ['Ánforas de medio mundo', 'Jars from half the world', 'Des amphores de partout'], [p(0, 'almacen', { corte: true, g: 0.4, z: [1.1, 0.85], hora: h(74) })], [
    ['[awe] Y en esta otra casa, el Mediterráneo *entero*.', 'And in this other house, the whole Mediterranean.', 'Et dans cette autre maison, toute la Méditerranée.'],
    ['Las ánforas largas vienen del norte de África, con vino y aceite.', 'The long jars come from North Africa, with wine and oil.', 'Les amphores allongées viennent d’Afrique du Nord, avec du vin et de l’huile.'],
    ['Otras han cruzado el mar desde Palestina.', 'Others have crossed the sea from Palestine.', 'D’autres ont traversé la mer depuis la Palestine.'],
    ['Y con ellas viajaba la vajilla buena: platos rojos y brillantes, también africanos.', 'The good tableware travelled with them: shiny red plates, African too.', 'La belle vaisselle voyageait avec elles : des assiettes rouges et brillantes, africaines aussi.'],
  ]),
  escena('monedas', ['Monedas diminutas', 'Tiny coins', 'Des pièces minuscules'], [p(0, 'monedas', { corte: true, g: 0.4, z: [1.15, 0.85], hora: h(84) })], [
    ['Para pagar, monedas de cobre más pequeñas que una *uña*.', 'To pay, copper coins smaller than a fingernail.', 'Pour payer, des pièces de cuivre plus petites qu’un ongle.'],
    ['Algunas llevan una cruz. Han aparecido muchas. De oro, ninguna.', 'Some bear a cross. Many have been found. Of gold, not one.', 'Certaines portent une croix. On en a trouvé beaucoup. En or, aucune.'],
    ['Son tan pequeñas que es muy fácil perder una. Por *suerte* para los arqueólogos.', 'They are so small that it is easy to lose one. Lucky for the archaeologists.', 'Elles sont si petites qu’on en perd facilement. Une chance pour les archéologues.'],
  ]),
  escena('aguja', ['Lo que perdieron', 'What they lost', 'Ce qu’ils ont perdu'], [p(0, 'aguja', { corte: true, g: 0.45, z: [1.15, 0.85], hora: h(94) })], [
    ['[warmly] También se han encontrado cosas pequeñas: un peine, unas agujas, una cuenta de collar.', 'Small things have turned up too: a comb, some needles, a bead from a necklace.', 'On a aussi trouvé de petites choses : un peigne, des aiguilles, une perle de collier.'],
    ['Y un *anillo*, en el suelo de una habitación.', 'And a ring, on the floor of a room.', 'Et un anneau, sur le sol d’une pièce.'],
    ['Alguien lo buscaría durante días.', 'Someone must have searched for it for days.', 'Quelqu’un a dû le chercher pendant des jours.'],
  ]),
  escena('letrero', ['Griego y latín', 'Greek and Latin', 'Grec et latin'], [p(0, 'letrero', { g: 0.35, z: [1.1, 0.85], hora: h(104) })], [
    ['En este barrio se cruzan dos lenguas. Hay nombres en griego: Ciriaco, Kitura.', 'Two languages meet in this quarter. There are names in Greek: Kyriakos, Kitoura.', 'Deux langues se croisent ici. Il y a des noms en grec : Cyriaque, Kitoura.'],
    ['Y una lápida en latín que se quedó *a medias*. No sabemos por qué.', 'And a Latin tombstone left half finished. We do not know why.', 'Et une stèle en latin restée inachevée. On ignore pourquoi.'],
  ]),
  escena('teatro', ['El teatro dormido', 'The sleeping theatre', 'Le théâtre endormi'], [p(0, 'teatro', { g: 0.4, z: [1.0, 1.25], hora: h(8) })], [
    ['Detrás asoman las últimas gradas. Pronto las cubrirá la tierra.', 'Behind, the last steps still show. Soon the soil will cover them.', 'Derrière, les derniers gradins affleurent. Bientôt la terre les couvrira.'],
    ['Nadie volverá a verlas hasta *mil novecientos ochenta y ocho*.', 'Nobody will see them again until {1988|nineteen eighty-eight}.', 'Personne ne les reverra avant {1988|mille neuf cent quatre-vingt-huit}.'],
  ]),
  escena('final', ['El fuego', 'The fire', 'Le feu'], [p(0, 'conjunto', { g: 0.7, z: [0.7, 1.05], hora: h(30) })], [
    ['[quietly] Todo esto acabó hacia el año seiscientos veinticinco, con los visigodos a las puertas.', 'All this ended around the year {625|six hundred and twenty-five}, with the Visigoths at the gates.', 'Tout cela prit fin vers {625|six cent vingt-cinq}, avec les Wisigoths aux portes.'],
    ['El barrio ardió. Bajo la ceniza quedaron las ánforas, las monedas y el *anillo*.', 'The quarter burned. Under the ashes lay the jars, the coins and the ring.', 'Le quartier brûla. Sous la cendre restèrent les amphores, les pièces et l’anneau.'],
    ['[softly] Gracias a eso, hoy sabemos que estuvieron aquí.', 'Thanks to them, we know today that these people were here.', 'Grâce à eux, nous savons aujourd’hui qu’ils étaient là.'],
  ]),
];
