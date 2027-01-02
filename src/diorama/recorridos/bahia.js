// Recorrido guiado de la bahía de Portmán: el puerto de 1957, el vertido año a año y la bahía de hoy. Datos: los de su ficha.
import { vistas, CICLO } from '../bahia-datos.js';
import { escena, planosDe } from '../tomas.js';
const p = planosDe(vistas), h = (s) => [s, CICLO];
export const recorrido = [
  escena('llegada', ['1957', '1957', '1957'], [p(0, 'conjunto', { g: 0.3, z: [1.0, 0.8], hora: h(3) })], [
    ['[softly] La Unión, mil novecientos cincuenta y siete. Esta es la bahía de *Portmán*.', 'La Unión, {1957|nineteen fifty-seven}. This is the bay of Portmán.', 'La Unión, {1957|mille neuf cent cinquante-sept}. Voici la baie de Portmán.'],
    ['Agua honda, una playa larga y un pueblo detrás. Mírala bien, porque no va a *durar*.', 'Deep water, a long beach, and a village behind it. Take a good look at it now, because it is not going to last.', 'De l’eau profonde, une longue plage et un village derrière. Regarde-la bien, car elle ne va pas durer.'],
  ]),
  escena('puerto', ['Las barcas', 'The boats', 'Les barques'], [p(0, 'puerto', { g: 0.35, z: [1.12, 0.85], hora: h(8) })], [
    ['En este rincón, al oeste, está el puerto de los *pescadores*.', 'Over here in this corner, on the west side of the bay, is the harbour where the fishermen keep their boats.', 'Dans ce coin, à l’ouest, se trouve le port des pêcheurs.'],
    ['Las barcas llegan hasta el mismo muelle. Quédate con este *sitio*.', 'The boats come right up to the edge of the quay. Try to remember this spot.', 'Les barques viennent jusqu’au quai. Retiens bien cet endroit.'],
  ]),
  escena('pueblo', ['El pueblo', 'The village', 'Le village'], [p(0, 'pueblo', { g: 0.35, z: [1.1, 0.85], hora: h(14) })], [
    ['Las casas quedan un poco más arriba. La playa les pilla a un *paseo*.', 'The houses stand a little higher up, away from the water. The beach is just a short walk away.', 'Les maisons sont un peu plus haut. La plage est à deux pas.'],
    ['Aquí se vive del mar y de la *mina*.', 'People here live from the sea and from the mine.', 'Ici, on vit de la mer et de la mine.'],
  ]),
  escena('lavadero', ['Lavar piedra', 'Washing stone', 'Laver la pierre'], [p(0, 'lavadero', { g: 0.35, z: [1.12, 0.88], hora: h(20) })], [
    ['Y esta nave tan grande es un *lavadero*. Pero no lava ropa. Lava piedra.', 'And this huge shed is a washing plant. But it does not wash clothes. It washes stone.', 'Et ce grand hangar est une laverie. Mais on n’y lave pas de linge. On y lave de la pierre.'],
    ['Muelen la roca, y separan el mineral. Lo que sobra es un barro muy *fino*.', 'They grind the rock and take out the ore. What is left over is a very fine mud.', 'On broie la roche et on sépare le minerai. Ce qui reste est une boue très fine.'],
    ['[curious] ¿Y dónde se mete todo ese *barro*?', 'So the question is: where do you put all that mud?', 'Et où met-on toute cette boue ?'],
  ]),
  escena('vertido', ['Al mar', 'Into the sea', 'À la mer'], [p(0, 'vertido', { g: 0.35, z: [1.15, 0.85], hora: h(50.5) })], [
    ['En el *mar*. A finales de los cincuenta, la empresa empieza a echarlo por una tubería.', 'In the sea. In the late fifties, the company starts pouring it in through a pipe.', 'Dans la mer. À la fin des années cinquante, l’entreprise commence à l’y déverser par un tuyau.'],
    ['El Estado lo autoriza: unas tres mil toneladas al *día*.', 'The State allows it: about three thousand tonnes a day.', 'L’État l’autorise : environ trois mille tonnes par jour.'],
    ['Con una condición. La empresa tiene que *dragar* la bahía, para que no se ciegue.', 'On one condition. The company must dredge the bay, so that it does not fill up.', 'À une condition. L’entreprise doit draguer la baie, pour qu’elle ne se comble pas.'],
  ]),
  escena('setenta', ['Por donde las barcas', 'Where the boats were', 'Là où étaient les barques'], [p(0, 'setenta', { g: 0.3, z: [1.0, 0.84], hora: h(63) })], [
    ['La tierra entra por el oeste. Justo por donde estaban las *barcas*.', 'The new land comes in from the west side. Exactly where the fishing boats used to be.', 'La terre arrive par l’ouest. Juste là où étaient les barques.'],
    ['Y entonces se autoriza el *doble*. Y se quita la obligación de dragar.', 'And then twice as much is allowed. And the duty to dredge is dropped.', 'Et alors, on autorise le double. Et l’obligation de draguer est supprimée.'],
    ['El Ayuntamiento recurre. En mil novecientos setenta y dos, el Tribunal Supremo dice que *no*.', 'The town council appeals. In {1972|nineteen seventy-two}, the Supreme Court says no.', 'La mairie fait un recours. En {1972|mille neuf cent soixante-douze}, la Cour suprême dit non.'],
  ]),
  escena('franjas', ['Negro y amarillo', 'Black and yellow', 'Noir et jaune'], [p(0, 'franjas', { g: 0.35, z: [1.1, 0.88], hora: h(84) })], [
    ['Fíjate en las franjas. Las negras llevan mineral de *hierro*.', 'Look at the stripes. The black ones hold iron ore.', 'Regarde les bandes. Les noires contiennent du minerai de fer.'],
    ['Las amarillas son de arcilla. Así va creciendo, curva tras *curva*.', 'The yellow ones are made of clay. And that is how the land keeps growing, curve after curve.', 'Les jaunes sont de l’argile. C’est ainsi qu’elle avance, courbe après courbe.'],
  ]),
  escena('brazo', ['Lo que queda', 'What is left', 'Ce qui reste'], [p(0, 'brazo', { g: 0.3, z: [1.0, 0.84], hora: h(98) })], [
    ['En mil novecientos setenta y ocho, de la bahía solo queda un *brazo* de agua.', 'By {1978|nineteen seventy-eight}, only an arm of water is left of the bay.', 'En {1978|mille neuf cent soixante-dix-huit}, il ne reste de la baie qu’un bras d’eau.'],
    ['A los pescadores les ofrecen otro puerto. Está en Cabo de *Palos*.', 'The fishermen are offered another harbour. It is in Cabo de Palos.', 'On propose un autre port aux pêcheurs. Il est à Cabo de Palos.'],
    ['[quietly] Casi *ninguno* lo usó.', 'Hardly any of them used it.', 'Presque aucun ne l’a utilisé.'],
  ]),
  escena('protesta', ['31 de julio de 1986', '31 July 1986', '31 juillet 1986'], [p(0, 'protesta', { g: 0.35, z: [1.15, 0.9], hora: h(143) })], [
    ['Julio de mil novecientos ochenta y seis. Un grupo ecologista viene a *cerrar* la salida.', 'July {1986|nineteen eighty-six}. An environmental group comes to close the outlet.', 'Juillet {1986|mille neuf cent quatre-vingt-six}. Un groupe écologiste vient fermer la sortie.'],
    ['Es un cierre simbólico. El vertido de verdad no para hasta marzo de mil novecientos *noventa*.', 'It is a symbolic closure. The dumping does not really stop until March {1990|nineteen ninety}.', 'C’est une fermeture symbolique. Le déversement ne s’arrête vraiment qu’en mars {1990|mille neuf cent quatre-vingt-dix}.'],
  ]),
  escena('llano', ['Una bahía de tierra', 'A bay of earth', 'Une baie de terre'], [p(0, 'llano', { g: 0.35, z: [1.0, 0.84], hora: h(181) })], [
    ['Habían echado cerca de *sesenta* millones de toneladas.', 'Close to sixty million tonnes had been poured in.', 'On avait déversé près de soixante millions de tonnes.'],
    ['[awe] Donde había barcos, se podía *caminar*.', 'Where there had once been boats, you could now walk.', 'Là où il y avait des bateaux, on pouvait marcher.'],
    ['Y la orilla estaba más de *quinientos* metros mar adentro.', 'And the shore was more than five hundred metres further out.', 'Et le rivage était à plus de cinq cents mètres plus au large.'],
  ]),
  escena('seco', ['El muelle en seco', 'The dry pier', 'Le quai à sec'], [p(0, 'seco', { g: 0.35, z: [1.12, 0.86], hora: h(187) })], [
    ['Este *muelle*, en medio de la nada, se hizo para tocar el agua.', 'This pier, in the middle of nowhere, was built to reach the water.', 'Ce quai, au milieu de nulle part, a été fait pour toucher l’eau.'],
    ['Sigue en su sitio. El que se fue es el *mar*.', 'The pier is still exactly where it was. It is the sea that went away.', 'Il est toujours à sa place. C’est la mer qui est partie.'],
  ]),
  escena('hoy', ['Hoy', 'Today', 'Aujourd’hui'], [p(0, 'hoy', { g: 0.3, z: [1.0, 0.84], hora: h(210) })], [
    ['Y así está hoy. En dos mil dieciséis se encargó la obra para *recuperarla*.', 'And this is how it looks today. In {2016|twenty sixteen} a contract was awarded to bring it back.', 'Et la voici aujourd’hui. En {2016|deux mille seize}, on a confié les travaux pour la récupérer.'],
    ['Tres años después, un tribunal la *anuló*.', 'Three years later, a court cancelled it.', 'Trois ans plus tard, un tribunal les a annulés.'],
    ['En dos mil veintiséis se volvió a mover el proyecto. Pero la bahía sigue *esperando*.', 'In {2026|twenty twenty-six} the project started moving again. But the bay is still waiting.', 'En {2026|deux mille vingt-six}, le projet a redémarré. Mais la baie attend toujours.'],
  ]),
  escena('final', ['Las barcas y el faro', 'The boats and the lighthouse', 'Les barques et le phare'], [p(0, 'lastre', { g: 0.3, z: [1.12, 0.92], hora: h(211) }), p(2, 'faro', { g: 0.35, z: [1.15, 0.95], hora: h(217) })], [
    ['Las barcas de ahora están aquí, en la otra *punta*.', 'Today’s boats are over here, at the opposite end.', 'Les bateaux d’aujourd’hui sont ici, à l’autre bout.'],
    ['En El *Lastre*, donde el mar todavía entra.', 'In El Lastre, where the sea still comes in.', 'À El Lastre, là où la mer entre encore.'],
    ['Y arriba, el faro. Encendido desde mil ochocientos sesenta y *cinco*.', 'And up there, the lighthouse. Lit since {1865|eighteen sixty-five}.', 'Et là-haut, le phare. Allumé depuis {1865|mille huit cent soixante-cinq}.'],
    ['[softly] Desde ahí se ha visto *todo*: la bahía, y el hueco que dejó.', 'From up there, all of it could be seen: the bay as it was, and the empty space it left behind.', 'De là-haut, on a tout vu : la baie, et le vide qu’elle a laissé.'],
  ]),
];
