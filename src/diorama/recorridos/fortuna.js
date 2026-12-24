// Recorrido guiado de la Casa de la Fortuna. Datos: los de su ficha; lo que es propuesta o invención, se dice.
import { vistas, CICLO } from '../fortuna-datos.js';
import { escena, planosDe } from '../tomas.js';
const p = planosDe(vistas), h = (s) => [s, CICLO];
export const recorrido = [
  escena('llegada', ['Una casa de hace casi dos mil años', 'A house almost two thousand years old', 'Une maison de presque deux mille ans'], [p(0, 'conjunto', { g: 0.4, z: [1.0, 0.72], hora: h(2) })], [
    ['[softly] Carthago Nova, hacia el año {150|ciento cincuenta}. Vamos a entrar en una casa.', 'Carthago Nova, around the year {150|one hundred and fifty}. We are going inside a house.', 'Carthago Nova, vers l’an {150|cent cinquante}. Nous allons entrer dans une maison.'],
    ['Está entre dos calles, bajo la actual plaza del Risueño.', 'It stands between two streets, beneath what is now Plaza del Risueño.', 'Elle se trouve entre deux rues, sous l’actuelle plaza del Risueño.'],
    ['Las casas vecinas las hemos cortado bajas, para que se vea bien.', 'We have cut the neighbouring houses low, so that you can see it properly.', 'Nous avons coupé bas les maisons voisines, pour bien la voir.'],
  ]),
  escena('calle', ['La calle', 'The street', 'La rue'], [p(0, 'calle', { g: 0.3, z: [1.05, 0.82], hora: h(10) }), p(1, 'cloaca', { g: 0.35, z: [1.1, 0.85], hora: h(16) })], [
    ['Esta calle se ha conservado, con sus grandes losas de caliza.', 'This street has survived to our own day, with its great limestone slabs.', 'Cette rue s’est conservée, avec ses grandes dalles de calcaire.'],
    ['[curious] Debajo corre una cloaca. Aquí hemos levantado una losa para enseñártela.', 'A drain runs underneath. We have lifted a slab here to show it to you.', 'Un égout passe dessous. Nous avons soulevé une dalle pour te le montrer.'],
  ]),
  escena('puerta', ['La puerta', 'The front door', 'La porte'], [p(0, 'entrada', { g: 0.35, z: [1.12, 0.78], hora: h(30) })], [
    ['La puerta principal tiene un umbral de piedra y dos hojas de madera.', 'The front door has a stone threshold and two wooden leaves.', 'La porte principale a un seuil de pierre et deux battants de bois.'],
    ['No sabemos quién vivía aquí. Seguramente, una familia con *dinero*.', 'We do not know who lived here. Most likely, a family with money.', 'Nous ne savons pas qui vivait ici. Sans doute une famille aisée.'],
    ['La gente que verás es imaginada.', 'The people you will see are imagined.', 'Les gens que tu verras sont imaginés.'],
  ]),
  escena('atrio', ['El atrio', 'The atrium', 'L’atrium'], [p(0, 'atrio', { g: 0.45, z: [1.1, 0.82], hora: h(38) })], [
    ['Quitamos el techo. Este es el atrio, el centro de la casa.', 'Let us lift off the roof. This is the atrium, the heart of the house.', 'Enlevons le toit. Voici l’atrium, le cœur de la maison.'],
    ['No tenía estanque para la lluvia, como otros. Era una sala cubierta.', 'Unlike others, it had no pool for the rain. It was a covered room.', 'Contrairement à d’autres, il n’avait pas de bassin pour la pluie. C’était une salle couverte.'],
    ['[warmly] Hoy hay visitas esperando, y una niña que juega con el perro.', 'Today there are visitors waiting, and a girl playing with the dog.', 'Aujourd’hui, des visiteurs attendent, et une fillette joue avec le chien.'],
  ]),
  escena('letrero', ['El letrero', 'The inscription', 'L’inscription'], [p(0, 'fortuna', { g: 0.25, z: [1.15, 0.72], hora: h(2) })], [
    ['[awe] Y en el suelo, escrito con piedrecitas: {FORTVNA PROPITIA|Fortuna propitia}.', 'And on the floor, written in tiny stones: {FORTVNA PROPITIA|Fortuna propitia}.', 'Et au sol, écrit en petites pierres : {FORTVNA PROPITIA|Fortuna propitia}.'],
    ['«Que la fortuna te sea favorable». De ahí viene el nombre de la casa.', '“May fortune favour you.” That is where the house gets its name.', '« Que la fortune te soit favorable ». C’est de là que vient le nom de la maison.'],
    ['Estaba cerca de la puerta de atrás, para desear suerte al que pasaba.', 'It lay near the back door, to wish luck to whoever passed by.', 'Elle était près de la porte de derrière, pour souhaiter bonne chance à qui passait.'],
  ]),
  escena('comedor', ['La cena', 'Dinner', 'Le dîner'], [p(0, 'triclinio', { corte: true, g: 0.4, z: [1.1, 0.82], hora: h(16) })], [
    ['[happy] ¡Llegamos a la cena! Los romanos ricos comían recostados.', 'We are just in time for dinner! Wealthy Romans ate lying down.', 'Nous arrivons pour le dîner ! Les Romains aisés mangeaient allongés.'],
    ['Las paredes imitan mármoles de colores. Es solo *pintura*.', 'The walls imitate coloured marbles. It is only paint.', 'Les murs imitent des marbres de couleur. Ce n’est que de la peinture.'],
    ['Encima había cuadros con frutas. Se reconocen unas cerezas.', 'Above them were pictures of fruit. Some cherries can be made out.', 'Au-dessus, il y avait des tableaux de fruits. On y reconnaît des cerises.'],
  ]),
  escena('techo', ['Mira hacia arriba', 'Look up', 'Regarde en haut'], [p(0, 'techo', { g: 0.3, z: [1.0, 0.85], b: 0, corte: true, hora: h(34) })], [
    ['[whispers] Mira hacia arriba.', 'Now look up.', 'Maintenant, regarde en haut.'],
    ['Guirnaldas, flores y plumas de *pavo real*. El techo estaba hecho pedazos y se ha recompuesto.', 'Garlands, flowers and peacock feathers. The ceiling was in pieces, and has been put back together.', 'Des guirlandes, des fleurs et des plumes de paon. Le plafond était en morceaux et on l’a recomposé.'],
    ['También había una cabeza de hombre. No sabemos quién es, y esta cara es inventada.', 'There was a man’s head too. We do not know who he is, and this face is invented.', 'Il y avait aussi une tête d’homme. On ne sait pas qui c’est, et ce visage est inventé.'],
  ]),
  escena('sala', ['La sala roja y negra', 'The red and black room', 'La salle rouge et noire'], [p(0, 'tablino', { g: 0.35, z: [1.1, 0.86], corte: true, hora: h(6) }), p(2, 'candelabros', { g: 0.25, z: [1.1, 0.86], hora: h(16) })], [
    ['Aquí el dueño recibía. Es la sala más llamativa de la casa.', 'This is where the owner received people. It is the most striking room in the house.', 'Ici, le maître recevait. C’est la salle la plus spectaculaire de la maison.'],
    ['El suelo dibuja un meandro con teselas blancas.', 'On the floor, white tesserae trace a meander.', 'Au sol, des tesselles blanches dessinent un méandre.'],
    ['En los paneles rojos hay sátiros y cisnes con las alas *abiertas*.', 'On the red panels there are satyrs, and swans with their wings spread.', 'Sur les panneaux rouges, il y a des satyres et des cygnes aux ailes déployées.'],
    ['[mischievously] Y alguien escribió en la pared con un carbón. La travesura tiene siglos.', 'And somebody scribbled on the wall with charcoal. Mischief that is centuries old.', 'Et quelqu’un a écrit sur le mur au charbon. Une bêtise vieille de plusieurs siècles.'],
  ]),
  escena('pasillo', ['Por la puerta de atrás', 'By the back door', 'Par la porte de derrière'], [p(0, 'fauces', { corte: true, g: 0.15, z: [1.05, 0.86], hora: h(6) }), p(2, 'cocina', { corte: true, g: 0.35, z: [1.1, 0.88], hora: h(16) })], [
    ['Este pasillo lleva a la otra calle. También estaba pintado.', 'This passage leads out to the other street. Its walls were painted too.', 'Ce couloir mène à l’autre rue. Il était peint, lui aussi.'],
    ['Por aquí pasa quien sirve la cena, sin parar.', 'Whoever serves dinner comes and goes this way, without a rest.', 'Celui qui sert le dîner passe par ici, sans s’arrêter.'],
    ['La cocina, con su letrina al lado, es una propuesta de los arqueólogos.', 'The kitchen, with its latrine alongside, is a proposal by the archaeologists.', 'La cuisine, avec ses latrines à côté, est une proposition des archéologues.'],
    ['[chuckles] Sí: *al lado*. En aquella época era corriente.', 'Yes: right alongside. In those days it was common.', 'Oui : juste à côté. À l’époque, c’était courant.'],
  ]),
  escena('telar', ['El telar', 'The loom', 'Le métier à tisser'], [p(0, 'telar', { corte: true, g: 0.4, z: [1.12, 0.92], hora: h(20) }), p(2, 'cubiculos', { corte: true, g: 0.2, z: [1.05, 0.88], hora: h(32) })], [
    ['Aparecieron muchas pesas de telar. Por eso hemos puesto a alguien *tejiendo*.', 'Many loom weights were found. That is why we have placed someone weaving.', 'On a trouvé de nombreux pesons de métier. Voilà pourquoi quelqu’un tisse ici.'],
    ['Las pesas tiran de los hilos y los mantienen tensos.', 'The weights hang from the threads, pull them down and keep them taut.', 'Les pesons tirent sur les fils et les gardent tendus.'],
    ['Al lado, dos dormitorios pequeños. De esta parte falta un trozo y lo hemos completado.', 'Next door, two small bedrooms. Part of this side is missing, and we have filled it in.', 'À côté, deux petites chambres. Il manque un morceau de cette partie, et nous l’avons complété.'],
  ]),
  escena('capilla', ['El rincón de los dioses', 'A corner for the gods', 'Le coin des dieux'], [p(0, 'capilla', { corte: true, g: 0.12, z: [1.1, 0.92], hora: h(38) })], [
    ['[quietly] Este cuartito quizá fue el rincón de los dioses de la casa.', 'This little room may have been a corner for the gods of the house.', 'Cette petite pièce était peut-être le coin des dieux de la maison.'],
    ['Una luz, un poco de incienso y una petición en voz baja.', 'A small light, a little incense, and a request made in a low voice.', 'Une lumière, un peu d’encens et une demande à voix basse.'],
  ]),
  escena('despues', ['Después', 'Afterwards', 'Ensuite'], [p(0, 'planta', { corte: true, g: 0.35, z: [0.8, 1.0], hora: h(2) }), p(2, 'conjunto', { g: -0.35, z: [0.74, 1.0], hora: h(12) })], [
    ['La casa se abandonó a finales del siglo segundo, o poco después.', 'The house was abandoned at the end of the second century, or a little later.', 'La maison fut abandonnée à la fin du deuxième siècle, ou peu après.'],
    ['Los muros de adobe cayeron, y la tierra guardó los colores.', 'The mud-brick walls fell, and the earth kept the colours safe.', 'Les murs de brique crue tombèrent, et la terre garda les couleurs.'],
    ['[warmly] Hoy se puede visitar. Y el suelo sigue deseando lo mismo: *buena fortuna*.', 'Today you can visit it. And the floor still makes the same wish: good fortune.', 'Aujourd’hui, on peut la visiter. Et le sol fait toujours le même vœu : bonne fortune.'],
  ]),
];
