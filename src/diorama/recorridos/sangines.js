// Recorrido guiado de San Ginés de la Jara en 1612. Datos: los de su ficha.
import { vistas, CICLO } from '../sangines-datos.js';
import { escena, planosDe } from '../tomas.js';
const p = planosDe(vistas), h = (s) => [s, CICLO];
export const recorrido = [
  escena('llegada', ['Junto al Mar Menor', 'Beside the Mar Menor', 'Au bord de la Mar Menor'], [p(0, 'conjunto', { g: 0.35, z: [1.0, 0.8], hora: h(20) })], [
    ['[softly] Febrero de mil seiscientos doce. A un lado, el monte Miral. Al otro, el *Mar Menor*.', 'February {1612|sixteen twelve}. On one side, Monte Miral. On the other, the Mar Menor.', 'Février {1612|mille six cent douze}. D’un côté, le mont Miral. De l’autre, la Mar Menor.'],
    ['Y en medio, la casa de unos frailes franciscanos: San Ginés de la Jara.', 'And between them, the house of some Franciscan friars: San Ginés de la Jara.', 'Et au milieu, la maison de frères franciscains : San Ginés de la Jara.'],
  ]),
  escena('casa', ['Promete poco y da mucho', 'Plain outside', 'Humble dehors'], [p(0, 'monasterio', { corte: true, g: 0.4, z: [1.05, 0.86], hora: h(30) })], [
    ['Por fuera parece poca cosa. Paredes largas, fuertes y bajas.', 'From the outside it does not look like much. Long, strong, low walls.', 'De l’extérieur, elle ne paie pas de mine. De longs murs, solides et bas.'],
    ['Pero hoy está llena de gente. Hoy estrenan *iglesia*.', 'But today it is full of people. Today is the day they open their new church.', 'Mais aujourd’hui, elle est pleine de monde. On inaugure une nouvelle église.'],
  ]),
  escena('iglesia', ['La iglesia nueva', 'The new church', 'La nouvelle église'], [p(0, 'fachada', { corte: true, g: 0.35, z: [1.08, 0.88], hora: h(44) })], [
    ['La vieja era baja, muy antigua, y se estaba cayendo. Así que la levantaron otra vez, desde los cimientos.', 'The old one was low, very ancient, and falling down. So they built it again, from the foundations up.', 'L’ancienne était basse, très vieille, et elle tombait. Ils l’ont donc rebâtie, depuis les fondations.'],
    ['En octubre de mil seiscientos cuatro, los frailes piden *ayuda* a Cartagena. La ciudad les da trescientos ducados.', 'In October {1604|sixteen oh four}, the friars ask Cartagena for help. The city gives them three hundred ducats.', 'En octobre {1604|mille six cent quatre}, les frères demandent de l’aide à Carthagène. La ville donne trois cents ducats.'],
  ]),
  escena('torre', ['La torre fuerte', 'The strong tower', 'La tour forte'], [p(0, 'torre', { corte: true, g: 0.35, z: [1.05, 0.9], hora: h(8) }), p(1, 'esmeriles', { corte: true, g: 0.3, z: [1.1, 0.9], hora: h(16) })], [
    ['Mientras duró la obra, lo más sagrado se guardó aquí: en esta torre, la parte más *antigua* de la casa.', 'While the work went on, the most sacred thing was kept here: in this tower, the oldest part of the house.', 'Pendant les travaux, le plus sacré a été gardé ici : dans cette tour, la partie la plus ancienne de la maison.'],
    ['Y fíjate arriba. Son esmeriles, unos cañones pequeños. ¿Qué hacen en un *convento*?', 'And look up there. Those are swivel guns, small cannons. What are they doing in a friary?', 'Et regarde là-haut. Ce sont des pierriers, de petits canons. Que font-ils dans un couvent ?'],
  ]),
  escena('costa', ['De cara al mar', 'Facing the sea', 'Face à la mer'], [p(0, 'mar', { corte: true, g: 0.4, z: [1.05, 0.85], hora: h(28) })], [
    ['[quietly] El mar está ahí mismo. Y por esta costa desembarcan *corsarios*.', 'The sea is right there. And corsairs land on this coast.', 'La mer est juste là. Et sur cette côte débarquent des corsaires.'],
    ['Cuando hay alarma, los soldados y los caballos de la ciudad se recogen aquí dentro.', 'When the alarm is raised, the city’s soldiers and horses take shelter in here.', 'Quand l’alerte est donnée, les soldats et les chevaux de la ville s’abritent ici.'],
  ]),
  escena('procesion', ['Sale de la torre', 'Out of the tower', 'Hors de la tour'], [p(0, 'santisimo', { corte: true, g: 0.4, z: [1.1, 0.88], hora: h(52) }), p(1, 'explanada', { corte: true, g: 0.4, z: [1.05, 0.88], hora: h(66) })], [
    ['[warmly] Bajo el palio va el *Santísimo*. Sale de la torre vieja, camino de la iglesia nueva.', 'Under the canopy goes the Blessed Sacrament. It leaves the old tower for the new church.', 'Sous le dais avance le Saint-Sacrement. Il quitte la vieille tour pour la nouvelle église.'],
    ['El Concejo ha mandado dos comisarios, y otros trescientos ducados, entre la fiesta y los frailes.', 'The city council has sent two commissioners, and another three hundred ducats for the feast and the friars.', 'La ville a envoyé deux commissaires, et trois cents ducats de plus, pour la fête et pour les frères.'],
  ]),
  escena('dentro', ['Dentro', 'Inside', 'À l’intérieur'], [p(0, 'nave', { corte: true, g: 0.3, z: [1.05, 0.88], hora: h(146) }), p(1, 'altar', { corte: true, g: 0.3, z: [1.08, 0.9], hora: h(158) })], [
    ['Le quitamos el tejado. Una sola nave, sencilla. Huele a cal y a madera *nueva*.', 'Let us take off the roof. A single, simple nave. You can still smell the lime and the new timber.', 'Retirons le toit. Une seule nef, toute simple. Elle sent la chaux et le bois neuf.'],
    ['Han sido más de siete años de obras. Y por fin se enciende el altar.', 'The work has taken more than seven years. And at last the altar is lit.', 'Les travaux ont duré plus de sept ans. Et enfin, l’autel s’illumine.'],
  ]),
  escena('patio', ['Naranjos enanos', 'Dwarf orange trees', 'Des orangers nains'], [p(0, 'patio', { corte: true, g: 0.4, z: [1.08, 0.88], hora: h(80) })], [
    ['Cruza la puerta. Un escritor, Francisco Cascales, contó lo que vio en este patio.', 'Come through the gate. A writer, Francisco Cascales, described what he saw in this courtyard.', 'Passe la porte. Un écrivain, Francisco Cascales, a raconté ce qu’il a vu dans cette cour.'],
    ['Muchos naranjos, muy juntos. Y todos *enanos*.', 'Orange trees, many of them, close together. And all of them, every single one, dwarfs.', 'Des orangers, nombreux, serrés les uns contre les autres. Et tous nains.'],
  ]),
  escena('columna', ['El santo de la columna', 'The saint on the column', 'Le saint sur la colonne'], [p(0, 'columna', { corte: true, g: 0.5, z: [1.1, 0.88], hora: h(88), ancho: 1 })], [
    ['En el centro, una columna de mármol. Y arriba, san *Simeón*.', 'In the middle, a marble column. And on top, Saint Simeon.', 'Au centre, une colonne de marbre. Et en haut, saint Siméon.'],
    ['Según la tradición, vivió muchos años en lo alto de una columna, para estar solo. Buen ejemplo para un fraile.', 'Tradition says he lived for many years on top of a pillar, to be alone. A fine example for a friar.', 'Selon la tradition, il vécut des années en haut d’une colonne, pour être seul. Un bel exemple pour un frère.'],
  ]),
  escena('claustro', ['Aún en obras', 'Still being built', 'Encore en chantier'], [p(0, 'claustro', { corte: true, g: 0.35, z: [1.08, 0.88], hora: h(96) })], [
    ['La obra no ha terminado. De los cuatro lados del claustro, ahora se acaba uno: el de levante.', 'The work is not over. Of the four sides of the cloister, one is now being finished: the eastern one.', 'Le chantier n’est pas fini. Des quatre côtés du cloître, on en achève un : celui de l’est.'],
    ['Ladrillo, cal y *paciencia*. Construyen según va llegando el dinero.', 'Brick, lime and patience. They build a little at a time, as the money comes in.', 'De la brique, de la chaux et de la patience. On construit à mesure que l’argent arrive.'],
  ]),
  escena('hospederia', ['Los que vienen de lejos', 'Those who come from afar', 'Ceux qui viennent de loin'], [p(0, 'hospederia', { corte: true, g: 0.35, z: [1.08, 0.9], hora: h(104) })], [
    ['Esto es la cuadra, y la hospedería. Mucha gente viene a cumplir una *promesa*.', 'Here are the stables, and beside them the guest house. Many people come here to fulfil a vow.', 'Voici l’écurie et l’hôtellerie. Beaucoup de gens viennent ici accomplir un vœu.'],
    ['Se quedan a dormir. Rezan una novena: nueve días seguidos.', 'They stay the night, and they pray a novena: that means nine days in a row.', 'Ils restent dormir. Ils prient une neuvaine : neuf jours de suite.'],
  ]),
  escena('huerto', ['El huerto', 'The garden', 'Le jardin'], [p(0, 'huerto', { corte: true, g: 0.35, z: [1.06, 0.88], hora: h(112) }), p(1, 'capilla', { corte: true, g: 0.3, z: [1.1, 0.9], hora: h(120) })], [
    ['Detrás está el huerto. Da de comer a los frailes, y también sirve para rezar.', 'Behind the house is the garden. It feeds the friars, and it is also a place of prayer.', 'Derrière la maison, le jardin. Il nourrit les frères, et il sert aussi à prier.'],
    ['Entre las plantas hay capillas pequeñas. Cada una recuerda un *misterio* del Rosario.', 'Among the plants there are small chapels. Each one recalls a mystery of the Rosary.', 'Parmi les plantes, de petites chapelles. Chacune rappelle un mystère du Rosaire.'],
  ]),
  escena('ermitas', ['Nueve ermitas', 'Nine hermitages', 'Neuf ermitages'], [p(0, 'miral', { corte: true, g: 0.35, z: [1.06, 0.86], hora: h(128) }), p(1, 'ermita', { corte: true, g: 0.3, z: [1.1, 0.9], hora: h(136) })], [
    ['Y ahora, mira el monte. Cuéntalas: *nueve* ermitas.', 'And now, take a good look at the hill. You can count them: nine hermitages.', 'Et maintenant, regarde la colline. Compte-les : neuf ermitages.'],
    ['Están dedicadas a santos que lo dejaron todo para vivir solos. Aquí arriba solo se oye el viento.', 'They honour saints who left everything behind to live alone. Up here, all you can hear is the wind.', 'Ils sont dédiés à des saints qui ont tout quitté pour vivre seuls. Là-haut, on n’entend que le vent.'],
  ]),
  escena('final', ['Sigue ahí', 'Still there', 'Toujours là'], [p(0, 'conjunto', { corte: true, g: 0.35, z: [0.8, 1.05], hora: h(176) })], [
    ['Después vendrán el campanario, otras obras, el *abandono* y la ruina.', 'Later will come the bell tower, and more building. And then, neglect and ruin.', 'Plus tard viendront le clocher, d’autres travaux, l’abandon et la ruine.'],
    ['[softly] Pero la casa sigue al pie del Miral. Mirando al mismo *mar*.', 'But the old house still stands there, at the foot of Miral. Looking out at the same sea.', 'Mais la maison est toujours au pied du Miral. Face à la même mer.'],
  ]),
];
