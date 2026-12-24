// Recorrido guiado de las minas romanas de plata. Datos: los de su ficha; lo que es deducción o invención, se dice.
import { vistas, CICLO } from '../minas-datos.js';
import { escena, planosDe } from '../tomas.js';
const p = planosDe(vistas), h = (s) => [s, CICLO];
export const recorrido = [
  escena('llegada', ['Un cerro por dentro', 'Inside a hill', 'L’intérieur d’une colline'], [p(0, 'conjunto', { g: 0.35, z: [1.0, 0.7], hora: h(96) })], [
    ['[softly] Sierra de Cartagena, unos cien años antes de Cristo.', 'The hills near Cartagena, about a hundred years before Christ.', 'La sierra de Carthagène, environ cent ans avant Jésus-Christ.'],
    ['Hemos cortado el cerro para ver lo que esconde: *plata*.', 'We have sliced the hill open to see what it is hiding: silver.', 'Nous avons coupé la colline pour voir ce qu’elle cache : de l’argent.'],
    ['Esta mina no existió así. Reúne hallazgos de varios lugares.', 'No mine was exactly like this one. It brings together finds from several places in these hills.', 'Aucune mine n’était exactement ainsi. Elle réunit des découvertes faites à plusieurs endroits.'],
  ]),
  escena('veta', ['La veta', 'The vein', 'Le filon'], [p(0, 'veta', { corte: true, g: 0.3, z: [1.15, 0.85], hora: h(108) })], [
    ['La franja gris es galena: *plomo*, con un poco de plata.', 'The grey band is galena: lead ore, with a little silver in it.', 'La bande grise est de la galène : du minerai de plomb, avec un peu d’argent.'],
    ['Se arranca a golpes de pico, a la luz de una lucerna.', 'They break it loose with picks, by the light of an oil lamp.', 'On l’arrache à coups de pic, à la lumière d’une lampe à huile.'],
    ['Dentro hace calor, y el humo de la mecha se queda en el techo.', 'It is hot in here, and the smoke from the wick hangs under the roof.', 'Il fait chaud ici, et la fumée de la mèche reste sous le plafond.'],
    ['[curious] Vamos a seguir uno de esos cestos hasta la superficie.', 'Let us follow one of those baskets on its way up.', 'Suivons l’un de ces paniers dans sa montée.'],
  ]),
  escena('torno', ['El torno', 'The winch', 'Le treuil'], [p(0, 'torno', { corte: true, g: 0.45, z: [1.12, 0.88], hora: h(20) })], [
    ['Dos hombres empujan la palanca, giran las ruedas y el cesto sube.', 'Two men push the bar, the wheels turn, and up comes the basket.', 'Deux hommes poussent la barre, les roues tournent et le panier monte.'],
    ['La cuerda es de esparto, untada con brea para que dure más.', 'The rope is made of esparto grass, coated with tar to make it last longer.', 'La corde est en sparte, enduite de goudron pour durer plus longtemps.'],
    ['Este torno se dedujo de unas piezas sueltas. Quizá no era *igual*.', 'This winch was worked out from a few loose parts. The real one may have looked different.', 'Ce treuil a été déduit de quelques pièces isolées. Le vrai était peut-être différent.'],
  ]),
  escena('sala', ['El anchurón', 'The great chamber', 'La grande chambre'], [p(0, 'sala', { corte: true, g: 0.3, z: [1.05, 0.8], hora: h(34) }), p(2, 'pilar', { corte: true, g: 0.35, z: [1.1, 0.9], hora: h(46) })], [
    ['[awe] Donde había mucho mineral, vaciaban la montaña.', 'Where the ore was plentiful, they hollowed out the mountain.', 'Là où le minerai abondait, on vidait la montagne.'],
    ['La mayor de estas salas medía treinta metros de alto.', 'The largest of these chambers was thirty metres high.', 'La plus grande de ces chambres mesurait trente mètres de haut.'],
    ['Los pilares también son mineral. Se dejaban para que el techo *no cayera*.', 'The pillars are ore too. They were left standing to hold up the roof.', 'Les piliers aussi sont du minerai. On les laissait pour soutenir le plafond.'],
  ]),
  escena('gente', ['Quién trabajaba aquí', 'Who worked here', 'Qui travaillait ici'], [p(0, 'cesto', { corte: true, g: 0.3, z: [1.2, 1.0], hora: h(45) })], [
    ['[quietly] Polibio habló de cuarenta mil hombres en estas minas.', 'The historian Polybius wrote of forty thousand men in these mines.', 'L’historien Polybe parlait de quarante mille hommes dans ces mines.'],
    ['Muchos eran esclavos. En la sierra aparecieron cadenas y grilletes.', 'Many of them were slaves. Chains and shackles have been found in these hills.', 'Beaucoup étaient des esclaves. On a trouvé des chaînes et des fers dans cette sierra.'],
    ['[sorrowful] De casi ninguno sabemos el nombre. Estas caras son *imaginadas*.', 'We know the names of almost none of them. Not one of the faces you see here is real.', 'De presque aucun d’eux nous ne connaissons le nom.'],
  ]),
  escena('agua', ['El agua', 'The water', 'L’eau'], [p(0, 'noria', { corte: true, g: 0.4, z: [1.12, 0.86], hora: h(60) })], [
    ['Al cavar tan hondo, aparece el agua, y hay que sacarla.', 'Dig this deep and you strike water, and it has to be taken out.', 'En creusant si profond, on trouve de l’eau, et il faut l’évacuer.'],
    ['Aquí la rueda la sube hasta un canal de madera.', 'Here the wheel lifts it up to a wooden channel.', 'Ici, la roue la fait monter jusqu’à un canal de bois.'],
    ['Cuentan que aquí se encontró una noria. Su forma es *imaginada*.', 'A water wheel is said to have been found here. We have imagined its shape.', 'On raconte qu’une noria fut trouvée ici. Nous avons imaginé sa forme.'],
  ]),
  escena('pozo', ['El pozo', 'The shaft', 'Le puits'], [p(0, 'forro', { corte: true, g: 0.25, z: [1.1, 0.95], hora: h(70) }), p(2, 'pozo', { g: 0.35, z: [0.95, 1.1], hora: h(77) })], [
    ['El cesto sale por el pozo. Los tablones forman un hexágono.', 'The basket leaves by the shaft. Its wooden lining forms a hexagon.', 'Le panier sort par le puits. Ses planches forment un hexagone.'],
    ['Así las paredes no se venían abajo sobre la gente.', 'It kept the walls from caving in.', 'Ainsi, les parois ne s’effondraient pas.'],
    ['[surprised] Uno de los pozos de verdad pasaba de los *cien metros*.', 'One of the real shafts went down more than a hundred metres.', 'L’un des vrais puits descendait à plus de cent mètres.'],
  ]),
  escena('machacar', ['A golpes', 'Crushing', 'À coups de masse'], [p(0, 'machaca', { g: 0.4, z: [1.1, 0.85], hora: h(94) })], [
    ['Fuera, el mineral se machaca sobre piedras llenas de huecos.', 'Outside, the ore is crushed on stones worn full of hollows.', 'Dehors, le minerai est broyé sur des pierres pleines de creux.'],
    ['Golpe a golpe, todo el día, hasta que parece arena.', 'Blow after blow, all day long, until it looks like sand.', 'Coup après coup, jusqu’à ressembler à du sable.'],
    ['Al lado, otros separan a mano lo bueno de la roca que no sirve.', 'Beside them, others pick out the good ore by hand and throw away the waste rock.', 'À côté, d’autres séparent à la main le bon minerai de la roche inutile.'],
  ]),
  escena('lavar', ['Lavar y cribar', 'Washing and sieving', 'Laver et tamiser'], [p(0, 'lava', { g: 0.4, z: [1.05, 0.8], hora: h(12) })], [
    ['Luego se criba en agua. Lo que pesa se hunde: es lo que *vale*.', 'Then it is sieved in water. The heavy part sinks, and that is the part worth keeping.', 'Puis on le tamise dans l’eau. Ce qui est lourd coule : c’est ce qui a de la valeur.'],
    ['Se machacaba y se cribaba varias veces, una tras otra.', 'They crushed it and sieved it several times over.', 'On le broyait et on le tamisait plusieurs fois de suite.'],
    ['Estos calderos de plomo existieron. Para qué servían exactamente, no se sabe.', 'These lead cauldrons were real. What exactly they were for, nobody knows.', 'Ces chaudrons de plomb ont existé. À quoi servaient-ils exactement ? On l’ignore.'],
  ]),
  escena('fuego', ['El fuego', 'The fire', 'Le feu'], [p(0, 'horno', { g: 0.35, z: [1.08, 0.82], hora: h(24) }), p(2, 'plata', { g: 0.3, z: [1.15, 0.85], hora: h(32) })], [
    ['Los fuelles avivan el horno, y del mineral sale plomo líquido.', 'The bellows feed the furnace, and liquid lead runs out of the ore.', 'Les soufflets attisent le four, et du plomb liquide sort du minerai.'],
    ['Falta separar la plata. Se vuelve a calentar con mucho aire.', 'Now for the silver. The lead is heated again, with plenty of air.', 'Reste à séparer l’argent. On chauffe de nouveau, avec beaucoup d’air.'],
    ['[whispers] El plomo se aparta, y al final queda un botón *brillante*.', 'The lead is drawn away, and at the end a shining button is left behind.', 'Le plomb s’écarte et, à la fin, il reste un petit bouton brillant.'],
  ]),
  escena('lingotes', ['Los lingotes', 'The ingots', 'Les lingots'], [p(0, 'lingotes', { g: 0.4, z: [1.05, 0.85], hora: h(40) })], [
    ['El plomo también se vendía, en lingotes de unos treinta y seis kilos.', 'The lead was sold too, in ingots of about thirty-six kilos.', 'Le plomb se vendait aussi, en lingots d’environ trente-six kilos.'],
    ['Llevaban el sello de cada familia, y viajaban en barco.', 'They bore the stamp of each family, and they travelled by ship.', 'Ils portaient le sceau de chaque famille et voyageaient en bateau.'],
    ['Muchos han aparecido en el fondo del mar, con su barco hundido.', 'Many have turned up on the seabed, along with the ships that went down.', 'On en a retrouvé beaucoup au fond de la mer, avec leur navire naufragé.'],
  ]),
  escena('despues', ['La casa y el cerro', 'The house and the hill', 'La maison et la colline'], [p(0, 'casa', { corte: true, g: 0.3, z: [1.05, 0.9], hora: h(52) }), p(2, 'conjunto', { g: -0.3, z: [0.7, 1.0], hora: h(62) })], [
    ['Desde esta casa, alguien llevaba las cuentas de la mina.', 'Somebody kept the accounts from this house.', 'Depuis cette maison, quelqu’un tenait les comptes.'],
    ['Es una propuesta: solo quedaban los suelos de losetas.', 'That is a suggestion: only the tiled floors were left.', 'C’est une proposition : il ne restait que les sols carrelés.'],
    ['Según Polibio, la sierra daba a Roma veinticinco mil dracmas al día.', 'According to Polybius, these hills gave Rome twenty-five thousand drachmas a day.', 'Selon Polybe, cette sierra donnait à Rome vingt-cinq mille drachmes par jour.'],
    ['[softly] Y todo empezaba aquí abajo, con un *cesto* y una luz pequeña.', 'And it all began down here, with a basket and one small light.', 'Et tout commençait ici, en bas, avec un panier et une petite lumière.'],
  ]),
];
