// Recorrido guiado de Escombreras hacia 1960. Datos: los de su ficha.
import { vistas, CICLO } from '../refineria-datos.js';
import { escena, planosDe } from '../tomas.js';
const p = planosDe(vistas), h = (s) => [s, CICLO];
export const recorrido = [
  escena('llegada', ['El valle que cambió', 'The valley that changed', 'La vallée qui a changé'], [p(0, 'conjunto', { g: 0.4, z: [1.0, 0.78], hora: h(2) })], [
    ['[softly] Escombreras, a las puertas de Cartagena. Hacia mil novecientos sesenta.', 'Escombreras, on Cartagena’s doorstep. Around {1960|nineteen sixty}.', 'Escombreras, aux portes de Carthagène. Vers {1960|mille neuf cent soixante}.'],
    ['Hace poco más de diez años, aquí había barcas, redes y un pueblo de *pescadores*.', 'Little more than ten years ago, this was a place of small boats, nets and a fishing village.', 'Il y a un peu plus de dix ans, il y avait ici des barques, des filets et un village de pêcheurs.'],
    ['Míralo ahora. Torres, chimeneas y una llama que no se apaga. Vamos a seguir el camino del *petróleo*.', 'Look at it now. Towers, chimneys and a flame that never goes out. Let us follow the path of the oil.', 'Regarde maintenant. Des tours, des cheminées et une flamme qui ne s’éteint pas. Suivons le chemin du pétrole.'],
  ]),
  escena('buque', ['Llega el petrolero', 'The tanker arrives', 'Le pétrolier arrive'], [p(0, 'buque', { g: 0.4, z: [1.12, 0.86], hora: h(14) })], [
    ['Todo empieza en el mar. Este barco no lleva bodegas: lleva *tanques*, uno detrás de otro, bajo la cubierta.', 'It all begins at sea. This ship has no ordinary holds: it has tanks, one after another, below the deck.', 'Tout commence en mer. Ce navire n’a pas de cales ordinaires : il a des citernes, l’une derrière l’autre, sous le pont.'],
    ['El puente va en el centro, y las máquinas, atrás. Lejos de la carga, por si acaso.', 'The bridge stands in the middle, and the engines are right at the back. Well away from the cargo, just in case.', 'La passerelle est au centre, et les machines tout à l’arrière. Loin de la cargaison, au cas où.'],
  ]),
  escena('descarga', ['Las mangueras', 'The hoses', 'Les tuyaux'], [p(0, 'descarga', { corte: true, g: 0.35, z: [1.1, 0.86], hora: h(26) })], [
    ['En el pantalán, cuatro mangueras gruesas unen el barco con la tierra. Suben y bajan con la *mar*.', 'At the jetty, four thick hoses join the ship to the land. They rise and fall with the sea.', 'Sur l’appontement, quatre gros tuyaux relient le navire à la terre. Ils montent et descendent avec la mer.'],
    ['[whispers] Aquí, ni un cigarrillo.', 'And out here, not even a cigarette.', 'Et ici, pas même une cigarette.'],
  ]),
  escena('tuberias', ['El camino', 'The way in', 'Le chemin'], [p(0, 'tuberias', { corte: true, g: 0.4, z: [1.12, 0.86], hora: h(36) })], [
    ['El crudo llegó por primera vez en octubre de mil novecientos cuarenta y nueve.', 'The first crude oil arrived in October {1949|nineteen forty-nine}.', 'Le premier pétrole brut est arrivé en octobre {1949|mille neuf cent quarante-neuf}.'],
    ['Tres meses después ya se refinaba. Era la primera refinería de la *Península*.', 'Three months later it was being refined. It was the first refinery on the Spanish mainland.', 'Trois mois plus tard, on le raffinait déjà. C’était la première raffinerie de la Péninsule.'],
  ]),
  escena('hornos', ['Al rojo vivo', 'Red hot', 'Chauffé au rouge'], [p(0, 'hornos', { corte: true, g: 0.3, z: [1.1, 0.88], hora: h(46) }), p(1, 'volante', { corte: true, g: 0.3, z: [1.02, 0.92], hora: h(53) })], [
    ['Primero, el *horno*. El petróleo pasa por dentro de unos tubos, y el fuego lo calienta hasta que gran parte se hace vapor.', 'First, the furnace. The oil runs through tubes, and the fire heats it until much of it turns to vapour.', 'D’abord, le four. Le pétrole passe dans des tubes, et le feu le chauffe jusqu’à ce qu’une grande partie devienne vapeur.'],
    ['Y para mandar sobre todo eso, dos manos y un *volante*.', 'And to keep all that under control, two hands and a wheel.', 'Et pour commander tout cela, deux mains et un volant.'],
  ]),
  escena('torres', ['Una torre que separa', 'A tower that sorts', 'Une tour qui sépare'], [p(0, 'torres', { corte: true, g: 0.4, z: [1.12, 0.86], hora: h(64) })], [
    ['El vapor sube por la torre y se va enfriando. Lo pesado se queda *abajo*. Lo ligero llega hasta arriba.', 'The vapour climbs the tower and cools as it goes. The heavy part stays low down. The light part reaches the top.', 'La vapeur monte dans la tour et refroidit peu à peu. Le lourd reste en bas. Le léger arrive tout en haut.'],
    ['Así, de un mismo líquido negro salen fuel, gasóleo, queroseno y *gasolina*. Cada uno, a su altura.', 'And so, out of one black liquid come fuel oil, diesel, paraffin and petrol. Each one at its own height.', 'Ainsi, d’un même liquide noir sortent le fioul, le gazole, le kérosène et l’essence. Chacun à sa hauteur.'],
  ]),
  escena('tanques', ['Ocre y plata', 'Ochre and silver', 'Ocre et argent'], [p(0, 'tanques', { corte: true, g: 0.35, z: [1.1, 0.88], hora: h(78) }), p(1, 'antorcha', { corte: true, g: 0.3, z: [1.1, 0.9], hora: h(84) })], [
    ['Después, a los tanques. Un murete los rodea: si uno se rompe, el líquido no se escapa.', 'Then, off to the tanks. Each group has a low wall around it: if one breaks, the liquid cannot get away.', 'Ensuite, direction les réservoirs. Un muret les entoure : si l’un d’eux se rompt, le liquide ne s’échappe pas.'],
    ['¿Y la *llama*? Quema el gas que sobra. De día y de noche.', 'And the flame? It burns off the spare gas. By day and by night, without a break.', 'Et la flamme ? Elle brûle le gaz en trop. De jour comme de nuit.'],
  ]),
  escena('central', ['La vecina', 'The neighbour', 'La voisine'], [p(0, 'central', { corte: true, g: 0.4, z: [1.12, 0.86], hora: h(94) })], [
    ['El fuel tiene cliente al lado: la central *térmica*. La levantaron en treinta y cuatro meses.', 'The fuel oil has a customer next door: the power station. It was put up in thirty-four months.', 'Le fioul a un client juste à côté : la centrale thermique. On l’a construite en trente-quatre mois.'],
    ['Las calderas están al aire libre, como un edificio al que se le olvidó la fachada.', 'The boilers stand out in the open, like a building that forgot to put its walls on.', 'Les chaudières sont en plein air, comme un immeuble qui aurait oublié sa façade.'],
  ]),
  escena('turbinas', ['La luz', 'The light', 'La lumière'], [p(0, 'turbinas', { corte: true, g: 0.3, z: [1.02, 0.86], hora: h(106) })], [
    ['Quitamos el techo. Tres grupos: el vapor empuja la *turbina*, y la turbina hace la electricidad.', 'Let us lift the roof. Three sets: steam pushes the turbine, and the turbine makes the electricity.', 'Enlevons le toit. Trois groupes : la vapeur pousse la turbine, et la turbine produit l’électricité.'],
    ['Parte de esa luz se va por los cables hasta *Valencia*.', 'Some of that power travels along the cables all the way to Valencia.', 'Une partie de ce courant file par les câbles jusqu’à Valence.'],
  ]),
  escena('poblado', ['Un pueblo a estrenar', 'A brand-new village', 'Un village tout neuf'], [p(0, 'poblado', { corte: true, g: 0.4, z: [1.12, 0.86], hora: h(116) }), p(1, 'recreo', { corte: true, g: 0.3, z: [1.05, 0.88], hora: h(122) })], [
    ['Para los trabajadores se hace un pueblo entero, con más de *cuatrocientas* casas.', 'A whole village is built for the workers, with more than four hundred homes.', 'Pour les ouvriers, on construit un village entier, avec plus de quatre cents logements.'],
    ['[happy] Tiene escuela, iglesia, tiendas, campo de deporte y autobús a Cartagena.', 'It has a school, a church, shops, a sports ground and a bus to Cartagena.', 'Il a une école, une église, des commerces, un terrain de sport et un bus pour Carthagène.'],
  ]),
  escena('pueblo', ['El pueblo de antes', 'The village from before', 'Le village d’avant'], [p(0, 'pueblo', { corte: true, g: 0.4, z: [1.12, 0.88], hora: h(130) })], [
    ['Pero en la playa sigue el otro pueblo. Las casas *balcones*, la iglesia en alto, las barcas.', 'But down on the beach the other village is still there. The balcony houses, the church on its rise, the boats.', 'Mais sur la plage, l’autre village est toujours là. Les maisons à balcons, l’église en hauteur, les barques.'],
    ['Aquí asaban sardinas sobre cuerdas viejas de *esparto*. Donde estaba el estanco, pusieron las bombas de la central.', 'Here they grilled sardines over old esparto ropes. Where the tobacconist’s used to be, they put the power station’s pumps.', 'Ici, on grillait les sardines sur de vieilles cordes de sparte. À la place du tabac, on a mis les pompes de la centrale.'],
  ]),
  escena('jabega', ['Tirar juntos', 'Pulling together', 'Tirer ensemble'], [p(0, 'jabega', { corte: true, g: 0.35, z: [1.1, 0.88], hora: h(138) })], [
    ['[quietly] Esto es la *jábega*: una red en el mar y dos filas de hombres tirando desde la arena.', 'This is the jábega: a net out at sea, and two lines of men hauling it in from the sand.', 'Voici la jábega : un filet en mer, et deux rangées d’hommes qui tirent depuis le sable.'],
    ['Cada año quedan menos manos. Muchos cambian la red por el *mono* azul.', 'Every year there are fewer hands. Many swap the net for blue overalls.', 'Chaque année, il reste moins de bras. Beaucoup échangent le filet contre le bleu de travail.'],
  ]),
  escena('final', ['Los últimos', 'The last ones', 'Les derniers'], [p(0, 'puerta', { corte: true, g: 0.3, z: [0.95, 1.2], hora: h(144) })], [
    ['[sorrowful] En mil novecientos setenta y cuatro se van los últimos vecinos, a un barrio nuevo.', 'In {1974|nineteen seventy-four} the last neighbours leave for a new district.', 'En {1974|mille neuf cent soixante-quatorze}, les derniers habitants partent vers un nouveau quartier.'],
    ['Del poblado de los trabajadores tampoco queda nada en pie.', 'Nothing is left standing of the workers’ village either.', 'Du village des ouvriers, il ne reste rien debout non plus.'],
    ['[softly] La refinería sigue ahí. Y quizá alguien en Cartagena te diga: yo nací en *Escombreras*.', 'The refinery is still there. And if you ask around in Cartagena, perhaps someone will tell you: I was born in Escombreras.', 'La raffinerie est toujours là. Et peut-être qu’à Carthagène, quelqu’un te dira : je suis né à Escombreras.'],
  ]),
];
