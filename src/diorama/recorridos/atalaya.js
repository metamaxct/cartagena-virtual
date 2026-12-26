// Recorrido guiado de la Atalaya, el Jardín Botánico y el sitio de 1823. Datos: los de su ficha.
import { vistas, CICLO } from '../atalaya-datos.js';
import { escena, planosDe } from '../tomas.js';
const p = planosDe(vistas), h = (s) => [s, CICLO];
export const recorrido = [
  escena('llegada', ['Un jardín en Cartagena', 'A garden in Cartagena', 'Un jardin à Carthagène'], [p(0, 'jardin', { g: 0.4, z: [1.0, 0.72], hora: h(2) })], [
    ['[softly] Cartagena tuvo un *jardín* que casi nadie recuerda. Con plantas del otro lado del océano.', 'Cartagena once had a garden that almost nobody remembers. With plants from across the ocean.', 'Carthagène a eu un jardin que presque personne ne connaît. Avec des plantes de l’autre côté de l’océan.'],
    ['Es mil setecientos ochenta y siete. El *Jardín Botánico* acaba de abrir, junto a Santa Lucía.', 'It is {1787|seventeen eighty-seven}. The Botanical Garden has just opened, by Santa Lucía.', 'Nous sommes en {1787|mille sept cent quatre-vingt-sept}. Le Jardin botanique vient d’ouvrir, près de Santa Lucía.'],
  ]),
  escena('cajas', ['De América, en maceta', 'From America, in pots', 'D’Amérique, en pot'], [p(0, 'cajas', { corte: true, g: 0.4, z: [1.12, 0.86], hora: h(12) })], [
    ['[curious] ¿Qué traen los barcos de América? Plata, sí. Pero también *esto*.', 'What do ships bring from America? Silver, yes. But also this.', 'Que rapportent les bateaux d’Amérique ? De l’argent, oui. Mais aussi ceci.'],
    ['La *Armada* desembarca plantas vivas. Aquí las cuidan para que se acostumbren a esta tierra y a este sol.', 'The Navy unloads living plants. Here they are nursed until they get used to this soil and this sun.', 'La Marine débarque des plantes vivantes. Ici, on les soigne pour qu’elles s’habituent à cette terre et à ce soleil.'],
  ]),
  escena('papeletas', ['Con su nombre', 'With a name', 'Avec son nom'], [p(0, 'papeletas', { corte: true, g: 0.35, z: [1.14, 0.88], hora: h(19) })], [
    ['Cada planta lleva su *papeleta*, con el nombre escrito. Nada de «esa de ahí, la que pincha».', 'Every plant has its label, with the name written on it. No "that one there, the prickly one".', 'Chaque plante a son étiquette, avec son nom. Pas de « celle-là, celle qui pique ».'],
    ['Y no están de adorno. De aquí salen *remedios* para la botica del Hospital de Marina.', 'And they are not for show. They supply remedies for the pharmacy of the Naval Hospital.', 'Et elles ne décorent pas. Elles fournissent des remèdes à la pharmacie de l’Hôpital de la Marine.'],
  ]),
  escena('escuela', ['Una escuela entre plantas', 'A school among the plants', 'Une école parmi les plantes'], [p(0, 'escuela', { corte: true, g: 0.35, z: [1.12, 0.88], hora: h(27) })], [
    ['Levantamos el tejado: el jardín también era *escuela*. Aula, biblioteca y plantas secas sobre la mesa.', 'Let us lift the roof: the garden was a school, too. A classroom, a library and dried plants on the table.', 'Soulevons le toit : le jardin était aussi une école. Une classe, une bibliothèque et des plantes séchées sur la table.'],
    ['Lo dirigía Gregorio *Bacas*. En aquella época, saber de plantas era saber de medicina.', 'Gregorio Bacas was in charge. In those days, knowing plants meant knowing medicine.', 'Gregorio Bacas le dirigeait. À cette époque, connaître les plantes, c’était connaître la médecine.'],
  ]),
  escena('agua', ['Lo que siempre falta', 'What is always missing', 'Ce qui manque toujours'], [p(0, 'noria', { corte: true, g: 0.4, z: [1.12, 0.88], hora: h(35) })], [
    ['Su problema fue el de siempre por aquí: el *agua*. Sin ella, el jardín cerró en mil setecientos noventa y cinco.', 'Its problem was the usual one around here: water. Without it, the garden closed in {1795|seventeen ninety-five}.', 'Son problème fut celui de toujours, par ici : l’eau. Sans elle, le jardin ferma en {1795|mille sept cent quatre-vingt-quinze}.'],
  ]),
  escena('saqueo', ['Marzo de 1808', 'March 1808', 'Mars 1808'], [p(0, 'saqueo', { corte: true, g: 0.45, z: [1.05, 0.82], hora: h(47) }), p(2, 'destrozo', { corte: true, g: 0.4, z: [1.12, 0.88], hora: h(62) })], [
    ['[softly] Y luego vino *marzo de mil ochocientos ocho*. Hay motín en Aranjuez, y la rabia llega hasta aquí.', 'And then came March {1808|eighteen oh eight}. There is a mutiny in Aranjuez, and the anger reaches this far.', 'Puis vint mars {1808|mille huit cent huit}. Une émeute éclate à Aranjuez, et la colère arrive jusqu’ici.'],
    ['Se suele culpar a los franceses. Pero no fueron ellos: fue gente de la *propia ciudad*.', 'The French usually get the blame. But it was not them: it was people from the city itself.', 'On accuse souvent les Français. Mais ce n’étaient pas eux : c’étaient des gens de la ville même.'],
    ['Arrancaron las plantas y rompieron los tiestos. *Años* de cuidados se perdieron de golpe.', 'They tore up the plants and smashed the pots. Years of care, lost all at once.', 'Ils arrachèrent les plantes et brisèrent les pots. Des années de soins, perdues d’un coup.'],
    ['Y dos años después, por miedo a un asedio francés, la Junta de Defensa derribó lo que *quedaba*.', 'And two years later, fearing a French siege, the Defence Junta pulled down whatever was left.', 'Et deux ans plus tard, par peur d’un siège français, la Junte de défense abattit ce qui restait.'],
  ]),
  escena('castillo', ['La Atalaya', 'La Atalaya', 'La Atalaya'], [p(0, 'conjunto', { corte: true, g: 0.45, z: [1.0, 0.74], hora: h(80) })], [
    ['[awe] Cambiamos de cerro. Este es el castillo de la *Atalaya*, a doscientos cuarenta y dos metros de altura.', 'To another hill. This is the castle of La Atalaya, two hundred and forty-two metres up.', 'Changeons de colline. Voici le château de La Atalaya, à deux cent quarante-deux mètres d’altitude.'],
    ['Tiene *cinco* puntas, los baluartes. Así, desde cada una se ve y se defiende la de al lado.', 'It has five points, the bastions. So from each one you can see and defend the next.', 'Il a cinq pointes, les bastions. Ainsi, de chacune, on voit et on défend sa voisine.'],
  ]),
  escena('puente', ['Una entrada con trampa', 'An entrance with a trick', 'Une entrée piégée'], [p(0, 'puente', { corte: true, g: 0.35, z: [1.12, 0.88], hora: h(90) })], [
    ['[playfully] ¿Buscas la puerta? Está *escondida*, en un costado. Hay que cruzar el foso y torcer.', 'Looking for the door? It is tucked away, on one side. You have to cross the ditch and turn.', 'Vous cherchez la porte ? Elle est cachée, sur un côté. Il faut franchir le fossé et tourner.'],
    ['El foso está *seco*. No hace falta agua: con la altura del muro ya es bastante.', 'The ditch is dry. It needs no water: the height of the wall is quite enough.', 'Le fossé est sec. Pas besoin d’eau : la hauteur du mur suffit bien.'],
  ]),
  escena('cuartel', ['Doscientos hombres', 'Two hundred men', 'Deux cents hommes'], [p(0, 'patio', { corte: true, g: 0.35, z: [1.1, 0.88], hora: h(98) }), p(1, 'cuartel', { corte: true, g: 0.3, z: [1.1, 0.86], hora: h(104) })], [
    ['Arriba, un cuartel en forma de *U*, con su patio y su aljibe para guardar la lluvia.', 'On top, a U-shaped barracks, with its courtyard and a cistern to store the rain.', 'En haut, une caserne en forme de U, avec sa cour et une citerne pour garder la pluie.'],
    ['Quitamos el techo. Aquí cabían *doscientos* hombres. Camas, cocina, pólvora y poca intimidad.', 'Off with the roof. Two hundred men could fit in here. Beds, a kitchen, gunpowder and little privacy.', 'Ôtons le toit. Deux cents hommes tenaient ici. Des lits, une cuisine, de la poudre et peu d’intimité.'],
  ]),
  escena('sitio', ['Los franceses, otra vez', 'The French, again', 'Les Français, encore'], [p(0, 'sitio', { corte: true, g: 0.4, z: [1.0, 0.76], hora: h(120) }), p(1, 'campamento', { corte: true, g: 0.35, z: [1.12, 0.9], hora: h(127) })], [
    ['Contra Napoleón, Cartagena *resistió*. Nunca llegó a tomarla.', 'Against Napoleon, Cartagena held out. He never took it.', 'Contre Napoléon, Carthagène a tenu bon. Il ne l’a jamais prise.'],
    ['Pero en mil ochocientos veintitrés vuelven los franceses. Los llaman los *Cien Mil Hijos de San Luis*.', 'But in {1823|eighteen twenty-three} the French come back. They are called the Hundred Thousand Sons of Saint Louis.', 'Mais en {1823|mille huit cent vingt-trois}, les Français reviennent. On les appelle les Cent Mille Fils de Saint Louis.'],
    ['Vienen a devolverle a Fernando Séptimo *todo* el poder. Y la ciudad, que es liberal, cierra las puertas.', 'They have come to give Ferdinand the Seventh back all his power. And the city, which is liberal, shuts its gates.', 'Ils viennent rendre à Ferdinand Sept tout son pouvoir. Et la ville, qui est libérale, ferme ses portes.'],
  ]),
  escena('combate', ['Siete de agosto', 'The seventh of August', 'Le sept août'], [p(0, 'sanantonio', { corte: true, g: 0.35, z: [1.1, 0.88], hora: h(134) }), p(1, 'bateria', { corte: true, g: 0.35, z: [1.1, 0.9], hora: h(140) })], [
    ['El siete de agosto se combate en *San Antonio Abad*, entre las casas. Los franceses tienen que retroceder.', 'On the seventh of August there is fighting at San Antonio Abad, among the houses. The French have to fall back.', 'Le sept août, on se bat à San Antonio Abad, entre les maisons. Les Français doivent reculer.'],
    ['Quedan tres meses de espera, con los cañones apuntando a la *muralla*.', 'Three months of waiting follow, with the guns aimed at the wall.', 'Suivent trois mois d’attente, les canons pointés vers le rempart.'],
  ]),
  escena('entrega', ['Las llaves', 'The keys', 'Les clés'], [p(0, 'llaves', { corte: true, g: 0.4, z: [1.12, 0.9], hora: h(158) }), p(1, 'columna', { corte: true, g: 0.35, z: [1.08, 0.86], hora: h(165) })], [
    ['[softly] El tres de noviembre la ciudad se *rinde*. Al día siguiente, un regidor entrega las llaves.', 'On the third of November the city surrenders. The next day, a councillor hands over the keys.', 'Le trois novembre, la ville se rend. Le lendemain, un échevin remet les clés.'],
    ['Por las Puertas de Madrid *entran* los franceses. Por las de San José salen los últimos defensores.', 'The French march in through the Madrid Gate. The last defenders march out through the San José Gate.', 'Les Français entrent par la porte de Madrid. Les derniers défenseurs sortent par celle de San José.'],
  ]),
  escena('hoy', ['Lo que queda', 'What is left', 'Ce qu’il en reste'], [p(0, 'hoy', { corte: true, g: 0.4, z: [1.0, 0.76], hora: h(194) }), p(1, 'ruina', { corte: true, g: 0.35, z: [1.12, 0.9], hora: h(203) })], [
    ['Hoy la Atalaya está *vacía*. Se sube andando, y desde arriba se ve toda la ciudad.', 'Today La Atalaya stands empty. You walk up, and from the top you can see the whole city.', 'Aujourd’hui, La Atalaya est vide. On y monte à pied, et d’en haut on voit toute la ville.'],
    ['El castillo aguantó dos siglos. Del jardín, en cambio, no quedó *nada*.', 'The castle has lasted two centuries. Of the garden, nothing was left.', 'Le château a tenu deux siècles. Du jardin, en revanche, il n’est rien resté.'],
    ['[softly] Y a veces me pregunto cuál de los dos nos hacía más *falta*.', 'And sometimes I wonder which of the two we needed more.', 'Et parfois, je me demande lequel des deux nous manquait le plus.'],
  ]),
];
