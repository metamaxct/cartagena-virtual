// Recorrido guiado de la desecación del Almarjal: 1887, hacia 1900 y hacia 1928. Datos: los de su ficha.
import { vistas, CICLO } from '../almarjal-datos.js';
import { escena, planosDe } from '../tomas.js';
const p = planosDe(vistas), h = (s) => [s, CICLO];
export const recorrido = [
  escena('llegada', ['Un pantano en la puerta', 'A marsh on the doorstep', 'Un marais devant la porte'], [p(0, 'conjunto', { g: 0.4, z: [1.02, 0.7], hora: h(2) })], [
    ['[softly] Si vives en el Ensanche de Cartagena, mira bien. Esto es lo que hay *debajo* de tu casa.', 'If you live in the Ensanche district of Cartagena, look closely. This is what lies under your house.', 'Si vous habitez l’Ensanche de Carthagène, regardez bien. Voici ce qu’il y a sous votre maison.'],
    ['Año mil ochocientos ochenta y siete. Se llama el *Almarjal*, y empieza donde acaba la muralla.', 'The year is {1887|eighteen eighty-seven}. It is called the Almarjal, and it begins where the city wall ends.', 'Nous sommes en {1887|mille huit cent quatre-vingt-sept}. On l’appelle l’Almarjal, et il commence là où finit la muraille.'],
  ]),
  escena('charca', ['Agua que no se va', 'Water with nowhere to go', 'Une eau qui ne part pas'], [p(0, 'charca', { corte: true, g: 0.4, z: [1.12, 0.84], hora: h(8) })], [
    ['Llueve, bajan las ramblas y el agua se queda aquí. El Arsenal le cerró la salida al mar. Y el agua *quieta*…', 'It rains, the gullies run, and the water stays here. The Arsenal shut off its way to the sea. And still water…', 'Il pleut, les ravins débordent et l’eau reste ici. L’Arsenal lui a fermé la sortie vers la mer. Et l’eau dormante…'],
    ['[whispers] ¿Los ves? *Mosquitos*. Son pequeños, y son lo más peligroso de toda la ciudad.', 'Do you see them? Mosquitoes. They are tiny, and nothing in the whole city is more dangerous.', 'Vous les voyez ? Des moustiques. Ils sont minuscules, et rien n’est plus dangereux dans toute la ville.'],
  ]),
  escena('fiebres', ['Las tercianas', 'The fevers', 'Les fièvres'], [p(0, 'enfermo', { corte: true, g: 0.4, z: [1.14, 0.84], hora: h(14) })], [
    ['[sorrowful] Una manta, en pleno sol. Eso es el *paludismo*: escalofríos, fiebre, y vuelta a empezar.', 'A blanket, in full sun. That is malaria: the shivers, the fever, and then all over again.', 'Une couverture, en plein soleil. C’est le paludisme : des frissons, de la fièvre, et tout recommence.'],
    ['En diez años mató a mil ochocientas ochenta y dos personas. Casi *una de cada diez* muertes de Cartagena.', 'In ten years it killed one thousand eight hundred and eighty-two people. Almost one in ten of all deaths in Cartagena.', 'En dix ans, il a tué mille huit cent quatre-vingt-deux personnes. Près d’un mort sur dix à Carthagène.'],
  ]),
  escena('lavanderas', ['Prohibido lavar', 'No washing here', 'Défense de laver'], [p(0, 'lavanderas', { corte: true, g: 0.45, z: [1.12, 0.84], hora: h(20) })], [
    ['Y aun así, aquí se lava la ropa. No es por gusto. Es que *no hay* otro lavadero.', 'And still, this is where the laundry gets done. Not by choice. There is no public wash-house.', 'Et pourtant, c’est ici qu’on lave le linge. Pas par plaisir. Il n’y a pas de lavoir municipal.'],
    ['En octubre llega una orden de Madrid: *prohibido* lavar en el canal. Y que el Ayuntamiento haga un lavadero, claro.', 'In October an order comes from Madrid: washing in the channel is forbidden. And the city must build a wash-house, of course.', 'En octobre, un ordre arrive de Madrid : défense de laver dans le canal. Et la ville doit bâtir un lavoir, bien sûr.'],
  ]),
  escena('remedios', ['Azadas y eucaliptos', 'Hoes and eucalyptus', 'Des houes et des eucalyptus'], [p(0, 'barrilla', { corte: true, g: 0.4, z: [1.12, 0.86], hora: h(30) }), p(1, 'eucaliptos', { corte: true, g: 0.4, z: [1.12, 0.86], hora: h(37) })], [
    ['La orden pide más. Una brigada que limpie el canal, dos veces por semana *como poco*.', 'The order asks for more. A crew to clean the channel, twice a week at the very least.', 'L’ordre en demande plus. Une équipe pour nettoyer le canal, deux fois par semaine au minimum.'],
    ['[curious] Y plantar *eucaliptos*. Junto a las norias, los cauces y las casas. ¿Un árbol contra la fiebre? Pues sí: bebe muchísimo.', 'And plant eucalyptus. By the waterwheels, the channels and the houses. A tree against fever? Yes: it drinks a great deal.', 'Et planter des eucalyptus. Près des norias, des canaux et des maisons. Un arbre contre la fièvre ? Oui : il boit beaucoup.'],
  ]),
  escena('muralla', ['Una ciudad sin sitio', 'A city with no room', 'Une ville sans place'], [p(0, 'muralla', { corte: true, g: 0.4, z: [1.12, 0.86], hora: h(46) })], [
    ['Mientras tanto, detrás de la muralla no cabe *un alma*. La ciudad necesita crecer, y solo puede crecer hacia el pantano.', 'Meanwhile, behind the wall there is not an inch to spare. The city has to grow, and it can only grow towards the marsh.', 'Pendant ce temps, derrière la muraille, plus un pouce de libre. La ville doit grandir, et il ne reste que le marais.'],
    ['Así que las dos cosas se vuelven una. Curar el Almarjal y *construir* encima.', 'So the two problems become one. Heal the Almarjal, and build on top of it.', 'Alors les deux problèmes n’en font plus qu’un. Guérir l’Almarjal, et construire dessus.'],
  ]),
  escena('derribo', ['Abajo el muro', 'Down with the wall', 'À bas le mur'], [p(0, 'derribo', { corte: true, g: 0.4, z: [1.12, 0.86], hora: h(76) })], [
    ['[excited] Mil ochocientos noventa y uno. ¡Cae el *primer* trozo de muralla!', '{1891|Eighteen ninety-one}. The first stretch of wall comes down!', '{1891|Mille huit cent quatre-vingt-onze}. Le premier pan de muraille tombe !'],
    ['Lo que protegió a la ciudad durante más de un siglo, ahora le *estorba*.', 'What protected the city for more than a century is now in its way.', 'Ce qui a protégé la ville pendant plus d’un siècle la gêne maintenant.'],
  ]),
  escena('plano', ['La salud del pueblo', 'The people’s health', 'La santé du peuple'], [p(0, 'plano', { corte: true, g: 0.45, z: [1.14, 0.84], hora: h(82) })], [
    ['Se convoca un concurso para diseñar la ciudad nueva. [chuckles] Se presenta *uno*. Y gana.', 'A competition is held to design the new city. Exactly one entry turns up. And it wins.', 'On ouvre un concours pour dessiner la ville neuve. Un seul projet se présente. Et il gagne.'],
    ['Se titula «Salus Populi», la salud del pueblo. Calles rectas, canales para el agua y un gran parque que *nunca* se hizo.', 'It is called “Salus Populi”, the health of the people. Straight streets, canals, and a great park that was never made.', 'Il s’appelle « Salus Populi », la santé du peuple. Des rues droites, des canaux et un grand parc qui n’a jamais vu le jour.'],
  ]),
  escena('relleno', ['Tapar un pantano', 'Burying a marsh', 'Enterrer un marais'], [p(0, 'relleno', { corte: true, g: 0.45, z: [0.78, 0.96], hora: h(88) }), p(1, 'vagonetas', { corte: true, g: 0.4, z: [1.12, 0.86], hora: h(94) }), p(2, 'carros', { corte: true, g: 0.4, z: [1.12, 0.88], hora: h(99) })], [
    ['¿Y cómo se seca un pantano? Primero, un *canal* que se lleve el agua. Y después, tierra.', 'So how do you dry a marsh? First, a canal to carry the water away. And after that, earth.', 'Et comment assèche-t-on un marais ? D’abord, un canal qui emporte l’eau. Et ensuite, de la terre.'],
    ['Mucha tierra. Hay que subir el suelo hasta *cinco metros* sobre el mar. Piensa en eso, carro a carro.', 'A lot of earth. The ground must rise to five metres above the sea. Think about that, one cart at a time.', 'Beaucoup de terre. Il faut monter le sol jusqu’à cinq mètres au-dessus de la mer. Pensez-y, charrette par charrette.'],
    ['[mischievously] Vale todo: barro de las ramblas, escombros… hasta el monte que cortaron para abrir la calle *Gisbert*.', 'Anything will do: mud from the gullies, rubble… even the hill they cut through to open Gisbert Street.', 'Tout est bon : la boue des ravins, les gravats… et même la colline qu’on a tranchée pour ouvrir la rue Gisbert.'],
  ]),
  escena('ensanche', ['Calles nuevas', 'New streets', 'Des rues neuves'], [p(0, 'ensanche', { corte: true, g: 0.4, z: [0.74, 0.95], hora: h(127) }), p(1, 'chaflan', { corte: true, g: 0.4, z: [1.1, 0.9], hora: h(133) })], [
    ['[awe] Y ahora, mira. Hacia mil novecientos veintiocho. Donde había juncos hay *aceras*.', 'And now, look. It is about {1928|nineteen twenty-eight}. Where there were reeds, there are pavements.', 'Et maintenant, regardez. Vers {1928|mille neuf cent vingt-huit}. Là où il y avait des roseaux, il y a des trottoirs.'],
    ['Fíjate en la esquina: está *cortada*. Las manzanas se dibujaron así, y así siguen en el Ensanche.', 'Notice the corner: it is cut off. The blocks were drawn that way, and in the Ensanche they still are.', 'Regardez l’angle : il est coupé. On a dessiné les îlots ainsi, et dans l’Ensanche ils le sont toujours.'],
  ]),
  escena('despacio', ['Sin prisa', 'In no hurry', 'Sans se presser'], [p(0, 'solar', { corte: true, g: 0.4, z: [1.1, 0.88], hora: h(139) }), p(1, 'hotelitos', { corte: true, g: 0.4, z: [1.1, 0.9], hora: h(145) })], [
    ['[playfully] ¿Una ciudad entera de golpe? ¡Qué va! En casi veinte años se entregaron *siete* edificios.', 'A whole city overnight? Not a chance! In almost twenty years, just seven buildings were handed over.', 'Une ville entière d’un coup ? Pensez-vous ! En près de vingt ans, on a livré sept immeubles.'],
    ['Lo demás eran solares, estupendos para jugar a la pelota. Luego llegaron los *hotelitos*, con su jardín.', 'The rest were empty plots, perfect for a ball game. Then came the little villas, each with its garden.', 'Le reste, c’étaient des terrains vides, parfaits pour jouer au ballon. Puis vinrent les villas, avec leur jardin.'],
  ]),
  escena('debajo', ['Debajo de la calle', 'Under the street', 'Sous la rue'], [p(0, 'debajo', { corte: true, g: 0.45, z: [1.12, 0.84], hora: h(151) })], [
    ['[mischievously] ¿Levantamos la calle? Arriba, el relleno, por capas. Y abajo, *negro*, el fango del Almarjal.', 'Shall we lift the street? On top, the fill, layer by layer. And below, black, the mud of the Almarjal.', 'On soulève la rue ? En haut, le remblai, couche par couche. Et en bas, noire, la vase de l’Almarjal.'],
    ['El pantano no se fue. Está *tapado*. Por eso aquí las casas necesitan cimientos muy hondos.', 'The marsh never left. It was covered over. That is why houses here need very deep foundations.', 'Le marais n’est pas parti. On l’a recouvert. C’est pour cela qu’ici les maisons ont besoin de fondations très profondes.'],
  ]),
  escena('vuelve', ['El agua se acuerda', 'Water remembers', 'L’eau se souvient'], [p(0, 'calle', { corte: true, g: 0.35, z: [1.14, 0.92], hora: h(157) }), p(1, 'ensanche', { corte: true, g: 0.4, z: [0.74, 1.0], hora: h(164) })], [
    ['Y el agua tiene memoria. En septiembre de mil novecientos diecinueve, una riada volvió a hacer de esto una *laguna*.', 'And water has a memory. In September {1919|nineteen nineteen}, a flood turned all this back into a lagoon.', 'Et l’eau a de la mémoire. En septembre {1919|mille neuf cent dix-neuf}, une crue a refait de tout cela une lagune.'],
    ['Pero la fiebre acabó marchándose. España quedó libre de paludismo en mil novecientos *sesenta y cuatro*.', 'But the fever did leave in the end. Spain was declared free of malaria in {1964|nineteen sixty-four}.', 'Mais la fièvre a fini par partir. L’Espagne fut déclarée libre de paludisme en {1964|mille neuf cent soixante-quatre}.'],
    ['[softly] La próxima vez que llueva y veas un charco en el Ensanche, no te enfades. Es el Almarjal, que *saluda*.', 'Next time it rains and you see a puddle in the Ensanche, do not be cross. It is the Almarjal, saying hello.', 'La prochaine fois qu’il pleut et que vous voyez une flaque dans l’Ensanche, ne vous fâchez pas. C’est l’Almarjal qui salue.'],
  ]),
];
