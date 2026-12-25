// Recorrido guiado del Hospital de Marina. Datos: los de su ficha.
import { vistas, CICLO } from '../marina-datos.js';
import { escena, planosDe } from '../tomas.js';
const p = planosDe(vistas), h = (s) => [s, CICLO];
export const recorrido = [
  escena('llegada', ['Mil camas junto al mar', 'A thousand beds by the sea', 'Mille lits au bord de la mer'], [p(0, 'conjunto', { g: 0.4, z: [1.0, 0.76], hora: h(4) })], [
    ['[softly] Cartagena, otoño de mil setecientos ochenta y cinco.', 'Cartagena, autumn of {1785|seventeen eighty-five}.', 'Carthagène, automne {1785|mille sept cent quatre-vingt-cinq}.'],
    ['Este edificio enorme no es un palacio. Es un *hospital*, y está lleno.', 'This huge building is not a palace. It is a hospital, and it is full.', 'Cet immense bâtiment n’est pas un palais. C’est un hôpital, et il est plein.'],
  ]),
  escena('fachada', ['El hospital del rey', 'The king’s hospital', 'L’hôpital du roi'], [p(0, 'fachada', { g: 0.35, z: [1.12, 0.86], hora: h(14) })], [
    ['Se levantó para la gente de los barcos y del *Arsenal*.', 'It was built for the men of the ships and the Arsenal.', 'On l’a construit pour les hommes des navires et de l’Arsenal.'],
    ['La obra duró trece años. La empezó el ingeniero Feringán, que murió unos días antes de verla entregada.', 'It took thirteen years. The engineer Feringán began it, and died just days before it was handed over.', 'Le chantier dura treize ans. L’ingénieur Feringán le commença et mourut quelques jours avant la remise.'],
    ['Mide ciento treinta y siete metros de largo. Más que un campo de *fútbol*.', 'It is a hundred and thirty-seven metres long. That is longer than a football pitch.', 'Il mesure cent trente-sept mètres de long. Plus qu’un terrain de football.'],
  ]),
  escena('carro', ['Llegan más', 'More arrive', 'Il en arrive encore'], [p(0, 'carro', { g: 0.4, z: [1.15, 0.86], hora: h(24) })], [
    ['Cada día llegan carros a la puerta.', 'Every day carts pull up at the door.', 'Chaque jour, des charrettes arrivent à la porte.'],
    ['Marineros, soldados, presos del Arsenal… Todos con la misma *tiritona*.', 'Sailors, soldiers, convicts from the Arsenal… all with the same shivers.', 'Des marins, des soldats, des forçats de l’Arsenal… tous avec les mêmes frissons.'],
    ['Y los enfermeros ya no saben dónde ponerlos.', 'And by now the hospital orderlies no longer know where to put them all.', 'Et les infirmiers ne savent plus où les mettre.'],
  ]),
  escena('salas', ['Las salas', 'The wards', 'Les salles'], [p(0, 'salas', { corte: true, g: 0.35, z: [1.1, 0.84], hora: h(34) })], [
    ['[awe] Quitamos el tejado. Mira qué salas tan *largas*.', 'Let us lift the roof. Look how long the wards are.', 'Soulevons le toit. Regarde comme les salles sont longues.'],
    ['Unos arcos grandes las parten en dos. Hay camas a un lado, y camas al otro.', 'Great arches split them in two, with beds down each side.', 'De grands arcs les partagent en deux. Des lits d’un côté, des lits de l’autre.'],
    ['Se pensó para mil enfermos. Este otoño ha llegado a tener mil *cuatrocientos noventa y dos*.', 'It was planned for a thousand patients. This autumn it has held {1,492|one thousand four hundred and ninety-two}.', 'On l’avait prévu pour mille malades. Cet automne, il en a compté {1 492|mille quatre cent quatre-vingt-douze}.'],
  ]),
  escena('fiebre', ['Un día sí, otro no', 'One day on, one day off', 'Un jour sur deux'], [p(0, 'camas', { corte: true, g: 0.4, z: [1.12, 0.88], hora: h(44) })], [
    ['El mal se llama *tercianas*. La fiebre sube, tiemblas, sudas, y parece que se va.', 'The illness is called tertian fever. The fever climbs, you shake, you sweat, and it seems to leave.', 'Le mal s’appelle fièvre tierce. La fièvre monte, on tremble, on transpire, et elle semble partir.'],
    ['Pero a los dos días, vuelve.', 'But two days later, it is back.', 'Mais deux jours plus tard, elle revient.'],
    ['Así, semana tras semana, hasta dejarte sin *fuerzas*.', 'And so on, week after week, until you have no strength left.', 'Et ainsi de suite, semaine après semaine, jusqu’à épuiser toutes tes forces.'],
    ['Hoy lo llamamos paludismo.', 'Today we call it malaria.', 'Aujourd’hui, on l’appelle paludisme.'],
  ]),
  escena('escalera', ['La gran escalera', 'The great staircase', 'Le grand escalier'], [p(0, 'escalera', { corte: true, g: 0.4, z: [1.12, 0.86], hora: h(54) })], [
    ['En el centro, una escalera digna de un rey. Por ella suben los médicos, los frailes y el agua.', 'In the centre, a staircase fit for a king. Doctors, friars and water all go up it.', 'Au centre, un escalier digne d’un roi. Médecins, moines et eau montent par là.'],
    ['La luz le cae desde arriba, por las ventanas de una torre.', 'Light falls on it from above, through the windows of a tower.', 'La lumière lui tombe d’en haut, par les fenêtres d’une tour.'],
  ]),
  escena('patio', ['Aire limpio', 'Clean air', 'De l’air pur'], [p(0, 'patio', { g: 0.35, z: [1.08, 0.84], hora: h(62) })], [
    ['Dos patios grandes dan luz y aire. Siete arcos por cada lado.', 'Two large courtyards bring light and air. Seven arches on each side.', 'Deux grandes cours donnent lumière et air. Sept arcs de chaque côté.'],
    ['En esta época se cree que la enfermedad viaja en el *mal olor*. Por eso ventilar es tan importante.', 'In this age, disease is thought to travel in foul smells. That is why airing matters so much.', 'À cette époque, on croit que la maladie voyage dans les mauvaises odeurs. D’où l’importance d’aérer.'],
  ]),
  escena('botica', ['La botica', 'The pharmacy', 'La pharmacie'], [p(0, 'botica', { corte: true, g: 0.3, z: [1.15, 0.84], hora: h(70) })], [
    ['[curious] Y esta es la botica. ¿Ves los trozos de corteza sobre el mostrador?', 'And this is the pharmacy. Can you see the pieces of bark on the counter?', 'Et voici la pharmacie. Tu vois les morceaux d’écorce sur le comptoir ?'],
    ['Son de un árbol de América: la *quina*. Amarga como ella sola, pero baja la fiebre.', 'They come from an American tree: cinchona. Terribly bitter, but it brings the fever down.', 'Ils viennent d’un arbre d’Amérique : le quinquina. Très amer, mais il fait tomber la fièvre.'],
    ['Se muele fina, y a tomarla. Con vino pasa mejor.', 'It is ground fine, and down it goes. It goes down a little easier with a drop of wine.', 'On la moud finement, et on l’avale. Avec du vin, ça passe mieux.'],
  ]),
  escena('muralla', ['Una ciudad encerrada', 'A walled-in city', 'Une ville enfermée'], [p(0, 'garita', { corte: true, tope: 1, g: 0.4, z: [1.12, 0.88], hora: h(78) })], [
    ['Alrededor, la muralla de Carlos Tercero, todavía en obras.', 'All around runs the wall of Charles III, still being built.', 'Tout autour, la muraille de Charles III, encore en travaux.'],
    ['Cuatro kilómetros y tres puertas, que se cierran al ponerse el sol. Frena a los barcos enemigos. A la fiebre, *no*.', 'Four kilometres and three gates, shut at sunset. It stops enemy ships. It does not stop fever.', 'Quatre kilomètres et trois portes, fermées au coucher du soleil. Elle arrête les navires ennemis. Pas la fièvre.'],
  ]),
  escena('almarjal', ['El Almarjal', 'The Almarjal', 'L’Almarjal'], [p(0, 'almarjal', { corte: true, g: 0.4, z: [1.12, 0.84], hora: h(86) })], [
    ['El problema está aquí, al norte de la ciudad: una laguna que *lame* las murallas.', 'The trouble lies here, north of the city: a lagoon lapping at the walls.', 'Le problème est ici, au nord de la ville : une lagune qui lèche les murailles.'],
    ['[quietly] En verano el agua se queda quieta, y nadie quiere vivir cerca.', 'In summer the water lies still, and nobody wants to live nearby.', 'En été, l’eau ne bouge plus, et personne ne veut vivre à côté.'],
    ['En el convento de San Diego, el más cercano, cayeron enfermos todos los frailes. Eran treinta y cuatro. Murieron siete.', 'In the nearest convent, San Diego, every friar fell ill. There were thirty-four. Seven died.', 'Au couvent San Diego, le plus proche, tous les frères tombèrent malades. Ils étaient trente-quatre. Sept moururent.'],
  ]),
  escena('informe', ['Casi acierta', 'So nearly right', 'Il a presque trouvé'], [p(0, 'informe', { g: 0.4, z: [1.12, 0.86], hora: h(92) })], [
    ['Un regidor, Francisco Anrich, lo escribe en un informe: la culpa es del agua *estancada*.', 'A councillor, Francisco Anrich, writes it in a report: the standing water is to blame.', 'Un conseiller, Francisco Anrich, l’écrit dans un rapport : la faute est à l’eau stagnante.'],
    ['Él culpa a los vapores. Eran los *mosquitos*, pero eso no se sabrá hasta un siglo después.', 'He blames the vapours. It was the mosquitoes, but nobody would know for another century.', 'Il accuse les vapeurs. C’étaient les moustiques, mais on ne le saura qu’un siècle plus tard.'],
    ['Pide un canal que lleve la laguna al mar.', 'He asks for a canal to drain the lagoon into the sea.', 'Il demande un canal pour vider la lagune dans la mer.'],
  ]),
  escena('final', ['Lo que vino después', 'What came next', 'Ce qui vint ensuite'], [p(0, 'conjunto', { corte: true, g: 0.7, z: [0.74, 1.05], hora: h(30) })], [
    ['El desagüe se hizo por fin en *mil novecientos veintiséis*.', 'The drain was finally built in {1926|nineteen twenty-six}.', 'On construisit enfin l’évacuation en {1926|mille neuf cent vingt-six}.'],
    ['[warmly] Y el hospital sigue en pie. Donde hubo mil camas, hoy hay aulas: es la universidad.', 'And the hospital still stands. Where there were a thousand beds, there are now classrooms: it is a university.', 'Et l’hôpital est toujours debout. Là où il y avait mille lits, il y a des salles de cours : c’est l’université.'],
    ['[softly] Las mismas salas, los mismos patios. Pero ahora, de aquí se sale *sabiendo* más.', 'The same wards, the same courtyards. But now people leave knowing more.', 'Les mêmes salles, les mêmes cours. Mais aujourd’hui, on en sort plus savant.'],
  ]),
];
