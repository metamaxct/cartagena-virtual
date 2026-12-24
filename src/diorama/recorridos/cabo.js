// Recorrido guiado de Cabo de Palos. Datos: los de su ficha; lo que es deducción o invención, se dice.
import { vistas, CICLO } from '../cabo-datos.js';
import { escena, planosDe } from '../tomas.js';
const p = planosDe(vistas), h = (s) => [s, CICLO];
export const recorrido = [
  escena('llegada', ['Dos mundos', 'Two worlds', 'Deux mondes'], [p(0, 'conjunto', { g: 0.4, z: [1.05, 0.82], hora: h(2) })], [
    ['[warmly] Bienvenidos a Cabo de Palos.', 'Welcome to Cabo de Palos.', 'Bienvenue à Cabo de Palos.'],
    ['Arriba, un *faro*. Abajo, el mar, cortado como si fuera una tarta.', 'Above, a lighthouse. Below, the sea, sliced open as if it were a cake.', 'En haut, un phare. En bas, la mer, coupée comme un gâteau.'],
  ]),
  escena('faro', ['La torre vieja', 'The old tower', 'La vieille tour'], [p(0, 'faro', { g: 0.35, z: [1.12, 0.86], hora: h(12) })], [
    ['La roca se levanta unos treinta metros. Y antes del faro hubo aquí otra torre.', 'The rock rises some thirty metres. And before the lighthouse, another tower stood here.', 'Le rocher s’élève d’une trentaine de mètres. Et avant le phare, il y eut ici une autre tour.'],
    ['Era de vigía, del siglo dieciséis. Desde ella se avisaba de los *piratas*.', 'It was a watchtower, from the sixteenth century. From it, guards gave warning of pirates.', 'C’était une tour de guet du seizième siècle. De là, on signalait les pirates.'],
    ['La derribaron, y sus piedras sirvieron para levantar el faro.', 'It was pulled down, and its stones were used to build the lighthouse.', 'On l’abattit, et ses pierres servirent à bâtir le phare.'],
  ]),
  escena('capitel', ['Cincuenta metros', 'Fifty metres', 'Cinquante mètres'], [p(0, 'capitel', { g: 0.5, z: [1.2, 0.9], hora: h(21) })], [
    ['Se encendió en enero de mil ochocientos sesenta y cinco.', 'It was first lit in January eighteen sixty-five.', 'Il fut allumé en janvier mille huit cent soixante-cinq.'],
    ['[awe] La torre pasa de los cincuenta metros. Mira la cornisa: la sujetan dieciséis ménsulas de piedra.', 'The tower is over fifty metres tall. Look at the cornice: sixteen stone brackets hold it up.', 'La tour dépasse les cinquante mètres. Voyez la corniche : seize consoles de pierre la soutiennent.'],
  ]),
  escena('linterna', ['Dos destellos', 'Two flashes', 'Deux éclats'], [p(0, 'linterna', { g: 0.5, z: [1.15, 0.85], hora: h(30) })], [
    ['[softly] Dos destellos blancos cada diez segundos. Alcanzan veintitrés millas.', 'Two white flashes, every ten seconds. They reach twenty-three nautical miles.', 'Deux éclats blancs toutes les dix secondes. Ils portent à vingt-trois milles.'],
    ['[playfully] En la maqueta brilla también de día. Licencia nuestra.', 'In the model it shines in the daytime too. That is our own licence.', 'Sur la maquette, il brille aussi en plein jour. Une licence de notre part.'],
  ]),
  escena('interior', ['Abrimos el faro', 'Opening the lighthouse', 'On ouvre le phare'], [p(0, 'interior', { corte: true, g: 0.3, z: [1.1, 0.88], hora: h(38) })], [
    ['[curious] ¿Lo abrimos? Aquí vivían los torreros, los que cuidaban la luz.', 'Shall we open it? This is where the keepers lived, the people who looked after the light.', 'On l’ouvre ? Ici vivaient les gardiens, ceux qui veillaient sur la lumière.'],
    ['Y durante años hubo una *escuela* para aprender el oficio.', 'And for years there was a school here, where people learned the trade.', 'Et pendant des années, il y eut une école pour apprendre le métier.'],
    ['El aula y los muebles los hemos imaginado.', 'The classroom and the furniture are our own invention.', 'La salle de classe et les meubles, nous les avons imaginés.'],
  ]),
  escena('escalera', ['La pesa', 'The weight', 'Le poids'], [p(0, 'escalera', { corte: true, g: 0.3, z: [1.1, 0.9], hora: h(48) })], [
    ['Por el centro de la torre bajaba una pesa, como en un reloj antiguo. Así giraba la luz.', 'Down the middle of the tower ran a weight, as in an old clock. That is what turned the light.', 'Au centre de la tour descendait un poids, comme dans une vieille horloge. Il faisait tourner la lumière.'],
    ['Y cada día, el torrero tenía que *subirla*.', 'And every single day, the keeper had to wind it back up.', 'Et chaque jour, le gardien devait le remonter.'],
  ]),
  escena('barco', ['Al agua', 'Into the water', 'À l’eau'], [p(0, 'barco', { g: 0.5, z: [1.15, 0.9], hora: h(56) })], [
    ['[excited] Y ahora, ¡al agua! Esa bandera avisa: hay *buzos* abajo.', 'And now, into the water! That flag is a warning: there are divers below.', 'Et maintenant, à l’eau ! Ce drapeau prévient : il y a des plongeurs en dessous.'],
    ['Esto es una reserva marina. Para bucear hace falta permiso.', 'This is a marine reserve. To dive here, you need a permit.', 'C’est une réserve marine. Pour plonger, il faut une autorisation.'],
  ]),
  escena('pradera', ['La pradera', 'The meadow', 'La prairie'], [p(0, 'pradera', { g: 0.4, z: [1.12, 0.9], hora: h(63) })], [
    ['[softly] Primero, la pradera. Parece un alga, pero no lo es.', 'First, the meadow. It looks like seaweed, but it is not.', 'D’abord, la prairie. On dirait une algue, mais ce n’en est pas une.'],
    ['La *posidonia* es una planta, con raíces y con flores. Crece donde todavía llega bien la luz.', 'Posidonia is a true plant, with roots and flowers. It grows where the light still reaches well.', 'La posidonie est une plante, avec des racines et des fleurs. Elle pousse là où la lumière arrive encore bien.'],
  ]),
  escena('bajo', ['La montaña hundida', 'The sunken mountain', 'La montagne engloutie'], [p(0, 'bajo', { g: 0.35, z: [1.1, 0.8], hora: h(72) })], [
    ['[awe] Más afuera están los *bajos*: montañas sumergidas que casi rozan la superficie.', 'Farther out are the shoals: sunken mountains that almost touch the surface.', 'Plus au large, les hauts-fonds : des montagnes englouties qui frôlent presque la surface.'],
    ['Uno de ellos baja hasta los cincuenta metros. En la maqueta, el fondo está a treinta.', 'One of them goes down to fifty metres. In the model, the bottom lies at thirty.', 'L’un d’eux descend jusqu’à cinquante mètres. Sur la maquette, le fond est à trente.'],
  ]),
  escena('gorgonias', ['Las gorgonias', 'The gorgonians', 'Les gorgones'], [p(0, 'gorgonias', { g: 0.35, z: [1.15, 0.9], hora: h(79) })], [
    ['En la penumbra crecen las gorgonias. Parecen arbustos, pero son colonias de *animales* diminutos.', 'In the half-light grow the gorgonians. They look like bushes, but they are colonies of tiny animals.', 'Dans la pénombre poussent les gorgones. On dirait des buissons, mais ce sont des colonies d’animaux minuscules.'],
    ['El agua se traga el rojo. La linterna lo devuelve.', 'Water swallows the colour red. The torch brings it back.', 'L’eau avale le rouge. La lampe le fait revenir.'],
  ]),
  escena('meros', ['Los meros', 'The groupers', 'Les mérous'], [p(0, 'meros', { g: 0.35, z: [1.2, 0.92], hora: h(4) })], [
    ['[warmly] Y aquí, el señor del bajo: el *mero*.', 'And here is the lord of the shoal: the dusky grouper.', 'Et voici le seigneur du haut-fond : le mérou.'],
    ['La reserva se creó en mil novecientos noventa y cinco.', 'The reserve was created in nineteen ninety-five.', 'La réserve fut créée en mille neuf cent quatre-vingt-quinze.'],
    ['Veintitrés años después, un estudio contó una cantidad excepcional de peces cazadores. Y seguía creciendo.', 'Twenty-three years later, a study counted an exceptional amount of predatory fish. And it was still growing.', 'Vingt-trois ans plus tard, une étude compta une quantité exceptionnelle de poissons prédateurs. Et elle augmentait encore.'],
  ]),
  escena('barracudas', ['Barracudas', 'Barracudas', 'Barracudas'], [p(0, 'barracudas', { g: 0.4, z: [1.1, 0.8], hora: h(16) })], [
    ['[excited] ¡Barracudas! Dan vueltas todas juntas, como un remolino de plata.', 'Barracudas! They circle all together, like a whirlpool of silver.', 'Des barracudas ! Elles tournent toutes ensemble, comme un tourbillon d’argent.'],
  ]),
  escena('pesca', ['Los pescadores', 'The fishermen', 'Les pêcheurs'], [p(0, 'pesca', { g: 0.4, z: [1.15, 0.9], hora: h(24) })], [
    ['La pesca submarina está prohibida. La artesanal, la de siempre, puede seguir en parte de la reserva.', 'Spearfishing is banned. Small-scale fishing, the traditional kind, can go on in part of the reserve.', 'La chasse sous-marine est interdite. La pêche artisanale, celle de toujours, continue dans une partie de la réserve.'],
  ]),
  escena('pecio', ['El Naranjito', 'El Naranjito', 'El Naranjito'], [p(0, 'pecio', { g: 0.35, z: [1.1, 0.82], hora: h(33) })], [
    ['[sorrowful] Y ya fuera de la reserva, un naufragio: el Isla Gomera, apodado El Naranjito.', 'And outside the reserve, a shipwreck: the Isla Gomera, known as El Naranjito, the little orange.', 'Et hors de la réserve, une épave : l’Isla Gomera, dit El Naranjito, la petite orange.'],
    ['Una noche de abril de mil novecientos cuarenta y seis se le corrió la carga de naranjas.', 'One night in April nineteen forty-six, its cargo of oranges shifted.', 'Une nuit d’avril mille neuf cent quarante-six, sa cargaison d’oranges se déplaça.'],
    ['Se hundió. No todos se salvaron.', 'It sank. Not everyone was saved.', 'Il coula. Tous ne furent pas sauvés.'],
  ]),
  escena('maquinas', ['Entre los hierros', 'Among the ironwork', 'Parmi les ferrailles'], [p(0, 'maquinas', { g: 0.3, z: [1.1, 0.92], hora: h(45) })], [
    ['[quietly] Su máquina sigue ahí. Ahora, entre los hierros, viven congrios y morenas.', 'Its engine is still there. Now, among the ironwork, live conger eels and morays.', 'Sa machine est toujours là. Aujourd’hui, parmi les ferrailles, vivent des congres et des murènes.'],
    ['El pecio está más hondo y más lejos. Aquí lo hemos acercado.', 'The real wreck lies deeper and farther away. Here we have brought it closer.', 'La vraie épave est plus profonde et plus loin. Ici, nous l’avons rapprochée.'],
  ]),
  escena('final', ['Dejarlo en paz', 'Leaving it in peace', 'La laisser en paix'], [p(0, 'conjunto', { g: -0.4, z: [0.85, 1.05], hora: h(54) })], [
    ['[warmly] Arriba, una luz para no perderse. Abajo, un mar que se recupera cuando lo dejan en *paz*.', 'Above, a light so that no one gets lost. Below, a sea that recovers when it is left in peace.', 'En haut, une lumière pour ne pas se perdre. En bas, une mer qui se rétablit quand on la laisse en paix.'],
  ]),
];
