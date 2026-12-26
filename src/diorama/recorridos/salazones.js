// Recorrido guiado de la fábrica de salazones. Datos: los de su ficha.
import { vistas, CICLO } from '../salazones-datos.js';
import { escena, planosDe } from '../tomas.js';
const p = planosDe(vistas), h = (s) => [s, CICLO];
export const recorrido = [
  escena('bahia', ['Una playa que huele', 'A beach with a smell', 'Une plage qui sent fort'], [p(0, 'conjunto', { g: 0.35, z: [1.0, 0.8], hora: h(2) })], [
    ['[softly] Bahía de Mazarrón, hacia el año cuatrocientos. Una playa tranquila, unas barcas, humo al fondo.', 'The bay of Mazarrón, about the year {400|four hundred}. A quiet beach, a few boats, smoke in the distance.', 'La baie de Mazarrón, vers l’an {400|quatre cents}. Une plage tranquille, des barques, de la fumée au loin.'],
    ['Lo que esta maqueta no puede enseñarte es el *olor*. Y se notaba desde lejos.', 'What this model cannot show you is the smell. And you noticed it from far away.', 'Ce que cette maquette ne peut pas montrer, c’est l’odeur. Et on la sentait de loin.'],
  ]),
  escena('red', ['Todos a tirar', 'All together, pull', 'Tous ensemble'], [p(0, 'red', { corte: true, g: 0.4, z: [1.1, 0.88], hora: h(12) })], [
    ['[curious] Mira la orilla. Esos corchos en media luna no están ahí por casualidad.', 'Look at the shore. Those corks in a half-moon are not there by chance.', 'Regardez le rivage. Ces bouchons en demi-lune ne sont pas là par hasard.'],
    ['Todo empieza aquí. Dos cuadrillas tiran de la red, una por cada punta, y la cierran despacio.', 'It all starts here. Two crews haul the net, one at each end, and slowly close it.', 'Tout commence ici. Deux équipes tirent le filet, une à chaque bout, et le referment lentement.'],
    ['Si hoy viene llena, esta noche no descansa *nadie*.', 'If it comes in full today, nobody will rest tonight.', 'S’il arrive plein aujourd’hui, personne ne se reposera cette nuit.'],
  ]),
  escena('pescado', ['Contra el reloj', 'Against the clock', 'Contre la montre'], [p(0, 'playa', { corte: true, g: 0.45, z: [1.12, 0.88], hora: h(22) })], [
    ['El pescado fresco no espera. Al sol, en unas horas, ya no vale nada.', 'Fresh fish does not wait. In the sun, within hours, it is worth nothing.', 'Le poisson frais n’attend pas. Au soleil, en quelques heures, il ne vaut plus rien.'],
    ['Por eso la fábrica está a cuatro pasos de la orilla. De la arena, al cesto, y del cesto, adentro.', 'That is why the factory is a few steps from the shore. From sand to basket, and from basket to the door.', 'Voilà pourquoi la fabrique est à deux pas du rivage. Du sable au panier, et du panier à la porte.'],
  ]),
  escena('fabrica', ['Quitamos el tejado', 'Off comes the roof', 'On ôte le toit'], [p(0, 'fabrica', { corte: true, g: 0.35, z: [1.1, 0.86], hora: h(33) })], [
    ['Y esta es la fábrica. Le quitamos el tejado para verla trabajar.', 'And this is the factory. We take off its roof to watch it work.', 'Et voici la fabrique. On lui ôte le toit pour la voir travailler.'],
    ['Un patio, unas mesas, un almacén de sal, y alrededor, las piletas. Era una *industria*, y de las grandes.', 'A courtyard, tables, a salt store, and all around, the vats. This was an industry, and a big one.', 'Une cour, des tables, une réserve de sel et, tout autour, les cuves. C’était une vraie industrie, et une grande.'],
  ]),
  escena('mesas', ['Cuchillos rápidos', 'Quick knives', 'Des couteaux rapides'], [p(0, 'mesas', { corte: true, g: 0.45, z: [1.1, 0.88], hora: h(44), ancho: 1 })], [
    ['Primero, los cuchillos. Fuera tripas, fuera cabezas, y el pescado grande, en trozos.', 'First, the knives. Out go the guts, off come the heads, and the big fish is cut into pieces.', 'D’abord, les couteaux. On ôte les tripes, les têtes, et le gros poisson est coupé en morceaux.'],
    ['Pero las tripas no se tiran. [mischievously] Guárdalas en la memoria, que vuelven.', 'But the guts are not thrown away. Keep them in mind: they will be back.', 'Mais on ne jette pas les tripes. Gardez-les en tête : elles vont revenir.'],
  ]),
  escena('sal', ['Pescado y sal', 'Fish and salt', 'Poisson et sel'], [p(0, 'sal', { corte: true, g: 0.35, z: [1.12, 0.9], hora: h(55), ancho: 1 })], [
    ['A la pileta. Una capa de pescado, otra de sal. Otra de pescado, otra de sal. Hasta arriba.', 'Into the vat. A layer of fish, a layer of salt. More fish, more salt. Right to the top.', 'Dans la cuve. Une couche de poisson, une de sel. Encore du poisson, encore du sel. Jusqu’en haut.'],
    ['La sal le saca el agua, y lo que duraba un día ya puede cruzar *el mar*.', 'Salt draws out the water, and what lasted a day can now cross the sea.', 'Le sel en tire l’eau, et ce qui durait un jour peut maintenant traverser la mer.'],
    ['Sin neveras ni latas, la sal era la *gran* manera de guardar tanto pescado.', 'With no fridges and no tins, salt was how you kept that much fish.', 'Sans frigo ni boîtes de conserve, c’est le sel qui permettait de garder tout ce poisson.'],
  ]),
  escena('vacia', ['Hecha para no gotear', 'Built not to leak', 'Faite pour ne pas fuir'], [p(0, 'vacia', { corte: true, g: 0.4, z: [1.12, 0.92], hora: h(66), ancho: 1 })], [
    ['Esta la están fregando. Fíjate en las paredes: un mortero rojizo, que no deja pasar el agua.', 'This one is being scrubbed. Look at the walls: a reddish mortar that keeps the water in.', 'Celle-ci, on la récure. Regardez les parois : un mortier rougeâtre, qui retient l’eau.'],
    ['Y los rincones, redondeados. Así no se queda nada pegado. Dieciséis siglos después, sigue siendo buena idea.', 'And the corners are rounded, so nothing gets stuck. Sixteen centuries later, it is still a good idea.', 'Et les coins sont arrondis : rien n’y reste collé. Seize siècles plus tard, l’idée est toujours bonne.'],
  ]),
  escena('garum', ['Vuelven las tripas', 'The guts are back', 'Le retour des tripes'], [p(0, 'garum', { corte: true, g: 0.4, z: [1.12, 0.88], hora: h(77), ancho: 1 })], [
    ['[playfully] ¿Te acuerdas de las tripas? Aquí están. Con sal, peces pequeños, y mucho tiempo.', 'Remember the guts? Here they are. With salt, small fish, and plenty of time.', 'Vous vous souvenez des tripes ? Les voici. Avec du sel, de petits poissons et beaucoup de temps.'],
    ['Sale una salsa: el *garum*. En Roma lo echaban a casi todo, lo usaban de medicina, y lo pagaban carísimo.', 'Out comes a sauce: garum. In Rome it went on almost everything, served as medicine, and cost a fortune.', 'Il en sort une sauce : le garum. À Rome, on en mettait partout ; c’était aussi un remède, et il coûtait très cher.'],
  ]),
  escena('jarrita', ['Un regalo enterrado', 'A buried gift', 'Un cadeau enterré'], [p(0, 'jarrita', { corte: true, g: 0.4, z: [1.15, 0.9], hora: h(88), ancho: 1 })], [
    ['[curious] Y esto apareció junto a una pileta. Una jarrita enterrada, con restos de algo dentro.', 'And this turned up beside a vat. A little buried jar, with traces of something inside.', 'Et ceci est apparu à côté d’une cuve. Une petite jarre enterrée, avec des restes à l’intérieur.'],
    ['Quizá fue una ofrenda, para que la fábrica empezara con buena suerte.', 'Perhaps it was an offering, so the factory would start with good luck.', 'Peut-être une offrande, pour que la fabrique commence avec de la chance.'],
  ]),
  escena('alfar', ['Hacen falta envases', 'Containers needed', 'Il faut des récipients'], [p(0, 'alfar', { corte: true, g: 0.4, z: [1.1, 0.86], hora: h(100) }), p(1, 'horno', { g: 0.35, z: [1.1, 0.9], hora: h(108) })], [
    ['Tanto pescado necesita *envases*. Los hacían en El Mojón, en la misma bahía: ánforas de barro, una tras otra.', 'So much fish needs containers. They were made at El Mojón, on the same bay: clay amphorae, one after another.', 'Tant de poisson demande des récipients. On les faisait à El Mojón, dans la même baie : des amphores d’argile.'],
    ['Del fondo de la bahía han salido muchas. Las que se torcían en el horno acababan en ese montón.', 'Many have been dredged up from the bay. The ones that warped in the kiln ended up on that heap.', 'On en a dragué beaucoup dans la baie. Celles que le four déformait finissaient sur ce tas.'],
  ]),
  escena('tumbas', ['Los que trabajaban aquí', 'The people who worked here', 'Ceux qui travaillaient ici'], [p(0, 'tumbas', { corte: true, g: 0.35, z: [1.08, 0.88], hora: h(116) })], [
    ['[softly] Cerca del alfar hay un cementerio. Se excavaron cuarenta y nueve tumbas. Siete de los enterrados eran niños.', 'Near the pottery there is a cemetery. {49|Forty-nine} graves were excavated, with seven children among the dead.', 'Près de l’atelier, il y a un cimetière. On y a fouillé {49|quarante-neuf} tombes ; sept enfants y reposaient.'],
    ['Quizá eran las familias de los alfareros. No sabemos sus nombres. Sabemos lo que hacían con las *manos*.', 'Perhaps they were the potters’ families. We do not know their names. We know what their hands could make.', 'C’étaient peut-être les familles des potiers. Leurs noms sont perdus. On sait ce que faisaient leurs mains.'],
  ]),
  escena('muelle', ['Rumbo a otras mesas', 'Bound for other tables', 'Vers d’autres tables'], [p(0, 'muelle', { corte: true, g: 0.4, z: [1.1, 0.86], hora: h(127) })], [
    ['Un tapón, y que no entre ni una gota de aire. O eso esperaban.', 'A stopper on each one, to keep the air out. Or so they hoped.', 'Un bouchon sur chacune, pour que l’air n’entre pas. Du moins, ils l’espéraient.'],
    ['Llenas, tapadas y al barco. En la bodega caben muchas cenas.', 'Filled, sealed and onto the ship. There are many dinners in that hold.', 'Remplies, bouchées, et à bord. Il y a beaucoup de dîners dans cette cale.'],
    ['El imperio se tambalea, pero la gente sigue queriendo comer *bien*.', 'The empire is shaking, but people still want to eat well.', 'L’empire vacille, mais les gens veulent toujours bien manger.'],
  ]),
  escena('final', ['Debajo de un edificio', 'Under a building', 'Sous un immeuble'], [p(0, 'conjunto', { corte: true, g: 0.4, z: [0.72, 1.0], hora: h(138) })], [
    ['La fábrica se olvidó. En mil novecientos setenta y seis, al hacer los cimientos de un edificio, aparecieron las piletas.', 'The factory was forgotten. In {1976|nineteen seventy-six}, builders digging foundations came upon the vats.', 'La fabrique fut oubliée. En {1976|mille neuf cent soixante-seize}, en creusant des fondations, on a trouvé les cuves.'],
    ['Hoy es un museo, en el Puerto de Mazarrón. Ya no huele a nada. [chuckles] Los vecinos lo agradecen.', 'Today it is a museum, in Puerto de Mazarrón. It no longer smells of anything. The neighbours are grateful.', 'C’est aujourd’hui un musée, au Puerto de Mazarrón. Il ne sent plus rien. Les voisins apprécient.'],
  ]),
];
