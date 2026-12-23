// Recorrido guiado del Arsenal. Datos: los de su ficha. Lo inventado se dice.
import { vistas, CICLO } from '../arsenal-datos.js';
import { escena, planosDe } from '../tomas.js';
const p = planosDe(vistas), h = (s) => [s, CICLO];
export const recorrido = [
  escena('llegada', ['El Arsenal', 'The Arsenal', 'L’Arsenal'], [p(0, 'conjunto', { g: 0.4, z: [1.02, 0.74], hora: h(1) })], [
    ['[warmly] Cartagena, una mañana de octubre de {1775|mil setecientos setenta y cinco}.', 'Cartagena, one October morning in {1775|seventeen seventy-five}.', 'Carthagène, un matin d’octobre {1775|mille sept cent soixante-quinze}.'],
    ['Esto es el Arsenal: una ciudad dentro de la ciudad, donde se construyen y se reparan los barcos del rey.', 'This is the Arsenal: a town within the town, where the king’s ships are built and repaired.', 'Voici l’Arsenal : une ville dans la ville, où l’on construit et répare les navires du roi.'],
    ['Vemos solo una parte. Las distancias se han encogido, y la gente es imaginada.', 'We see only part of it. Distances have been shortened, and the people are imagined.', 'Nous n’en voyons qu’une partie. Les distances sont réduites et les gens sont imaginés.'],
  ]),
  escena('dique', ['El dique grande', 'The large dock', 'La grande cale sèche'], [p(0, 'dique', { g: 0.5, z: [1.08, 0.88], hora: h(8), corte: true })], [
    ['[curious] Un barco enorme, en tierra firme. ¿Cómo ha llegado hasta aquí? [pause] *Flotando*.', 'A huge ship on dry land. How did it get here? It floated in.', 'Un énorme navire au sec. Comment est-il arrivé là ? En flottant.'],
    ['Entra con el dique lleno, se cierran las puertas y se saca toda el agua.', 'It comes in with the dock full, the gates close, and all the water is pumped out.', 'Il entre quand la cale est pleine, on ferme les portes et on pompe toute l’eau.'],
    ['En otros mares ayuda la marea. Aquí casi no hay, y todo se hace a fuerza de bombas.', 'In other seas the tide helps. Here there is hardly any, so the pumps must do it all.', 'Dans d’autres mers, la marée aide. Ici, il n’y en a presque pas : tout se fait à la pompe.'],
  ]),
  escena('carena', ['La carena', 'Careening', 'Le carénage'], [p(0, 'carena', { g: 0.3, z: [1.05, 0.9], hora: h(14), corte: true })], [
    ['Ahora se puede trabajar en el fondo del casco. Los calafates meten estopa entre las tablas, a golpe de mazo.', 'Now they can work on the bottom of the hull. Caulkers hammer oakum between the planks.', 'On peut maintenant travailler sous la coque. Les calfats enfoncent l’étoupe entre les planches.'],
    ['Luego la tapan con brea. [playfully] Si lo hacen bien, no entra ni una gota.', 'Then they seal it with pitch. If they do it well, not a drop gets in.', 'Puis ils la couvrent de brai. S’ils travaillent bien, pas une goutte n’entre.'],
  ]),
  escena('popa', ['Las gradas', 'The steps', 'Les gradins'], [p(0, 'popa', { g: 0.44, z: [1.1, 0.92], hora: h(20), corte: true })], [
    ['Los diques los proyectó Jorge Juan. Él quería paredes curvas, muy cerca del casco.', 'The docks were designed by Jorge Juan. He wanted curved walls, close to the hull.', 'Les cales furent conçues par Jorge Juan. Il voulait des parois courbes, près de la coque.'],
    ['El ingeniero Sebastián Feringán las cambió por gradas: más fáciles y más baratas de construir.', 'The engineer Sebastián Feringán changed them to steps, which were easier and cheaper to build.', 'L’ingénieur Sebastián Feringán les remplaça par des gradins, plus faciles et moins chers à construire.'],
    ['Suelen citarse como los primeros diques secos del Mediterráneo.', 'They are often cited as the first dry docks in the Mediterranean.', 'On les cite souvent comme les premières cales sèches de la Méditerranée.'],
  ]),
  escena('chico', ['El dique pequeño', 'The small dock', 'La petite cale'], [p(0, 'chico', { g: 0.36, z: [1.02, 0.9], hora: h(16), corte: true })], [
    ['Hemos cortado el dique pequeño por la mitad para verlo por dentro.', 'We have cut the small dock in half to show the inside.', 'Nous avons coupé la petite cale en deux pour montrer l’intérieur.'],
    ['Debajo hay un bosque: pilotes de madera, clavados uno a uno para sujetar el suelo.', 'Beneath it lies a forest: wooden piles, driven in one by one to firm up the ground.', 'Dessous, il y a une forêt : des pieux de bois, enfoncés un à un pour tenir le sol.'],
    ['Mira cómo baja el agua. [pause] Aquí tarda un minuto; de verdad eran *muchas horas*.', 'Watch the water go down. Here it takes a minute; in reality it took many hours.', 'Regardez l’eau descendre. Ici, une minute suffit ; en réalité, il fallait de longues heures.'],
  ]),
  escena('compuerta', ['Las compuertas', 'The gates', 'Les portes'], [p(0, 'compuerta', { g: 0.4, z: [1.08, 0.9], hora: h(40), corte: true })], [
    ['Las dos hojas se cierran en ángulo hacia el mar. El agua empuja, y ella misma las aprieta.', 'The two leaves close at an angle towards the sea. The water pushes, and presses them shut.', 'Les deux vantaux se ferment en angle vers la mer. L’eau pousse, et les serre elle-même.'],
    ['Se mueven con cadenas y un cabrestante.', 'They are moved with chains and a capstan.', 'On les manœuvre avec des chaînes et un cabestan.'],
  ]),
  escena('bombas', ['Las bombas', 'The pumps', 'Les pompes'], [p(0, 'bombas', { g: 0.42, z: [1.06, 0.88], hora: h(24), corte: true })], [
    ['[quietly] Entre los dos diques está el lugar más duro del Arsenal: la caseta de bombas.', 'Between the two docks is the hardest place in the Arsenal: the pump house.', 'Entre les deux cales se trouve le lieu le plus dur de l’Arsenal : la maison des pompes.'],
    ['Cada bomba es una cadena con discos, como un rosario, que sube el agua por un tubo de madera.', 'Each pump is a chain of discs, like a rosary, lifting water up a wooden pipe.', 'Chaque pompe est une chaîne de disques, comme un chapelet, qui monte l’eau dans un tuyau de bois.'],
    ['Hay más de cuarenta, en dos pisos, y casi siempre hay alguna en marcha: el agua nunca deja de filtrarse.', 'There are over forty, on two floors, and some are nearly always running: water never stops seeping in.', 'Il y en a plus de quarante, sur deux étages. L’eau s’infiltre sans cesse, et il faut toujours pomper.'],
  ]),
  escena('hombres', ['Los hombres de las bombas', 'The men at the pumps', 'Les hommes des pompes'], [p(0, 'bajas', { g: 0.36, z: [1.05, 0.9], hora: h(34), corte: true })], [
    ['[sorrowful] Las mueven presos condenados a trabajos forzados y esclavos, muchos de ellos norteafricanos.', 'They are worked by convicts sentenced to hard labour and by slaves, many of them North African.', 'Elles sont actionnées par des forçats et des esclaves, dont beaucoup sont nord-africains.'],
    ['Trabajan por turnos, de día y de noche, con el grillete puesto.', 'They work in shifts, day and night, in leg irons.', 'Ils travaillent par équipes, jour et nuit, les fers aux pieds.'],
    ['[softly] El propio Jorge Juan escribió que en esta faena habían muerto *muchos hombres*.', 'Jorge Juan himself wrote that many men had died at this work.', 'Jorge Juan lui-même écrivit que beaucoup d’hommes étaient morts à cette tâche.'],
  ]),
  escena('maquina', ['La máquina de fuego', 'The fire engine', 'La machine à feu'], [p(0, 'maquina', { g: 0.45, z: [1.1, 0.88], hora: h(10), corte: true })], [
    ['[awe] Y aquí está el futuro. La llaman *máquina de fuego*. Es una máquina de vapor.', 'And here is the future. They call it the fire engine. It is a steam engine.', 'Et voici l’avenir. On l’appelle la machine à feu. C’est une machine à vapeur.'],
    ['El vapor llena el cilindro. Un chorro de agua fría lo enfría de golpe, y el aire empuja el émbolo hacia abajo.', 'Steam fills the cylinder. A jet of cold water cools it, and the air pushes the piston down.', 'La vapeur emplit le cylindre. Un jet d’eau froide la refroidit, et l’air pousse le piston vers le bas.'],
    ['Al otro lado del balancín, sube el agua del pozo. Doce veces por minuto.', 'At the other end of the beam, water rises from the pit. Twelve times a minute.', 'À l’autre bout du balancier, l’eau monte du puits. Douze fois par minute.'],
    ['Funciona desde el año pasado. Fue probablemente la primera de España. Jorge Juan murió sin verla en marcha.', 'It has been running since last year, probably the first in Spain. Jorge Juan died before seeing it work.', 'Elle marche depuis l’an dernier : sans doute la première d’Espagne. Jorge Juan mourut sans la voir.'],
  ]),
  escena('grada', ['Un navío en grada', 'A ship on the slip', 'Un vaisseau en chantier'], [p(0, 'grada', { g: 0.5, z: [1.08, 0.86], hora: h(50), corte: true })], [
    ['Al otro lado crece un barco nuevo, como el San Dámaso, de setenta cañones.', 'Across the yard a new ship is growing, like the San Dámaso, of seventy guns.', 'De l’autre côté grandit un navire neuf, comme le San Dámaso, de soixante-dix canons.'],
    ['Aquel navío se botó en la primavera siguiente. No sabemos cuánto llevaba hecho este día.', 'That ship was launched the following spring. How far along she was on this day, we do not know.', 'Ce vaisseau fut lancé au printemps suivant. Où en était-il ce jour-là ? Nous l’ignorons.'],
  ]),
  escena('cuadernas', ['Las cuadernas', 'The frames', 'Les membrures'], [p(0, 'cuadernas', { g: 0.44, z: [1.1, 0.9], hora: h(58), corte: true })], [
    ['Primero la quilla. Después las costillas, que se llaman cuadernas. Y al final, la piel de tablas.', 'First the keel. Then the ribs, called frames. And last, the skin of planks.', 'D’abord la quille. Puis les côtes, appelées membrures. Et enfin, la peau de planches.'],
    ['[excited] Es un bosque entero, trabajado a hacha y azuela.', 'It is a whole forest, shaped with axe and adze.', 'C’est une forêt entière, taillée à la hache et à l’herminette.'],
  ]),
  escena('talleres', ['Sierra y fuego', 'Saws and fire', 'Scies et feu'], [p(0, 'sierra', { g: 0.3, z: [1.1, 0.94], hora: h(66), corte: true }), p(1, 'fragua', { g: 0.3, z: [1.08, 0.9], hora: h(74), corte: true })], [
    ['En el tinglado sierran los troncos entre dos: uno arriba y otro abajo. [chuckles] Al de abajo le cae todo el serrín.', 'In the shed two men saw each log: one above, one below. The one below gets all the sawdust.', 'Sous le hangar, on scie à deux : un en haut, un en bas. Celui d’en bas reçoit toute la sciure.'],
    ['En la fragua se hacen pernos, clavos y argollas. Que había fraguas consta; el sitio y la forma son nuestros.', 'The forge makes bolts, nails and rings. We know there were forges; its place and shape are our guess.', 'La forge fait boulons, clous et anneaux. Elle est attestée ; sa place et sa forme sont supposées.'],
  ]),
  escena('rancho', ['La galera', 'The galley', 'La galère'], [p(0, 'rancho', { g: 0.36, z: [1.1, 0.94], hora: h(80), corte: true }), p(1, 'galera', { g: 0.4, z: [1.08, 0.9], hora: h(4), corte: true })], [
    ['A mediodía, bizcocho, legumbres y un poco de vino.', 'At midday, ship’s biscuit, pulses and a little wine.', 'À midi, du biscuit de mer, des légumes secs et un peu de vin.'],
    ['[quietly] Por la noche, muchos presos y esclavos duermen encadenados en galeras viejas como esta.', 'At night, many convicts and slaves sleep chained aboard old galleys like this one.', 'La nuit, beaucoup de forçats et d’esclaves dorment enchaînés dans de vieilles galères comme celle-ci.'],
  ]),
  escena('final', ['Hoy', 'Today', 'Aujourd’hui'], [p(0, 'lancha', { g: 0.4, hora: h(20), corte: true }), p(1, 'conjunto', { g: 0.5, z: [0.62, 1], hora: h(30), corte: true })], [
    ['El Arsenal sigue siendo una base naval, dos siglos y medio después.', 'Two and a half centuries later, the Arsenal is still a naval base.', 'Deux siècles et demi plus tard, l’Arsenal est toujours une base navale.'],
    ['[warmly] Aquí se cruzaron la ciencia más nueva y el trabajo más duro. Conviene recordar las dos cosas.', 'Here the newest science met the hardest labour. Both are worth remembering.', 'Ici, la science la plus neuve côtoya le travail le plus dur. Souvenons-nous des deux.'],
  ]),
];
