// Recorrido guiado del Castillo de Olite. Datos: los de su ficha (Gallén, elDiario.es, Murcia Today, Revista General de Marina, AFORCA). Lo inventado se dice.
import { vistas, CICLO } from '../olite-datos.js';
import { escena, planosDe } from '../tomas.js';
const p = planosDe(vistas), h = (s) => [s, CICLO];
export const recorrido = [
  escena('llegada', ['Un barco solo', 'A ship alone', 'Un navire seul'], [p(0, 'conjunto', { g: 0.36, z: [1.02, 0.74], hora: h(2) })], [
    ['[softly] Cartagena, {7|siete} de marzo de {1939|mil novecientos treinta y nueve}. Se acerca el mediodía.', 'Cartagena, {7|the seventh of} March {1939|nineteen thirty-nine}. It is almost midday.', 'Carthagène, {7|sept} mars {1939|mille neuf cent trente-neuf}. Il est presque midi.'],
    ['Un carguero lento viene hacia el puerto. Es el *Castillo de Olite*.', 'A slow cargo ship is heading for the harbour. She is the Castillo de Olite.', 'Un cargo lent approche du port. C’est le Castillo de Olite.'],
    ['[quietly] La guerra está a punto de terminar.', 'The war is about to end.', 'La guerre est sur le point de finir.'],
  ]),
  escena('buque', ['El Castillo de Olite', 'The Castillo de Olite', 'Le Castillo de Olite'], [p(0, 'buque', { g: 0.5, z: [1.05, 0.9], hora: h(8), corte: true })], [
    ['Mide ciento diez metros. Se terminó en Róterdam, dieciocho años antes, y ha tenido otros cuatro nombres.', 'She is a hundred and ten metres long, built in Rotterdam eighteen years earlier, and has had four other names.', 'Il mesure cent dix mètres. Achevé à Rotterdam dix-huit ans plus tôt, il a porté quatre autres noms.'],
    ['Forma parte de una expedición franquista de unos treinta barcos, enviada a apoyar una sublevación en la ciudad.', 'She belongs to a Francoist expedition of some thirty ships, sent to support an uprising in the city.', 'Il fait partie d’une expédition franquiste d’une trentaine de navires, envoyée soutenir un soulèvement.'],
    ['[slowly] Pero la sublevación ha fracasado, y los demás han recibido la orden de volver.', 'But the uprising has failed, and the others have been ordered back.', 'Mais le soulèvement a échoué, et les autres ont reçu l’ordre de rentrer.'],
  ]),
  escena('puente', ['La radio callada', 'The silent radio', 'La radio muette'], [p(0, 'puente', { g: 0.4, hora: h(6), corte: true })], [
    ['El Castillo de Olite lleva la radio averiada. [pause] Nadie a bordo sabe que la ciudad ha cambiado de manos.', 'The Castillo de Olite’s radio is broken. Nobody on board knows the city has changed hands.', 'La radio du Castillo de Olite est en panne. À bord, personne ne sait que la ville a changé de mains.'],
    ['Salió ayer de Castellón. Es lento y navega solo, sin nadie que pueda avisarle.', 'She left Castellón yesterday. She is slow and sails alone, with no one to warn her.', 'Il a quitté Castellón hier. Il est lent et navigue seul, sans personne pour l’avertir.'],
  ]),
  escena('bodega', ['La bodega', 'The hold', 'La cale'], [p(0, 'tropa', { g: 0.4, hora: h(10), corte: true }), p(1, 'bodega', { g: 0.4, z: [1.3, 0.92], hora: h(18), corte: true })], [
    ['Lleva más de dos mil hombres, repartidos por la cubierta y las bodegas.', 'She carries more than two thousand men, on deck and in the holds.', 'Il transporte plus de deux mille hommes, sur le pont et dans les cales.'],
    ['Hemos abierto el costado para verlos. Muchos venían de Galicia, y en realidad iban mucho más apretados.', 'We have opened the side to show them. Many came from Galicia, and they were far more crowded than this.', 'Nous avons ouvert la coque pour les montrer. Beaucoup venaient de Galice, et ils étaient bien plus serrés.'],
  ]),
  escena('bateria', ['La Parajola', 'La Parajola', 'La Parajola'], [p(0, 'bateria', { g: 0.42, z: [1.15, 0.95], hora: h(20), corte: true })], [
    ['Las baterías de la costa vuelven a estar en manos republicanas. Esta es La Parajola.', 'The coastal batteries are back in Republican hands. This is La Parajola.', 'Les batteries côtières sont de nouveau aux mains des républicains. Voici La Parajola.'],
    ['Tiene un aire egipcio, con dos pilonos en la entrada y cañones de largo alcance.', 'It has an Egyptian look, with two pylons at the entrance and long-range guns.', 'Elle a un air égyptien, avec deux pylônes à l’entrée et des canons à longue portée.'],
    ['Está a casi cinco kilómetros. En la maqueta la hemos puesto aparte, en su propia peana.', 'It stands almost five kilometres away. In the model we have set it apart, on its own base.', 'Elle est à près de cinq kilomètres. Dans la maquette, nous l’avons placée à part, sur son propre socle.'],
  ]),
  escena('aviso', ['El aviso', 'The warning', 'L’avertissement'], [p(0, 'aviso', { g: 0.3, z: [1.15, 0.95], hora: h(35.5), corte: true })], [
    ['Un pescador que lo vio contó que el primer disparo cayó al agua, como un aviso.', 'A fisherman who saw it said the first shot fell in the water, like a warning.', 'Un pêcheur qui l’a vu raconta que le premier tir tomba à l’eau, comme un avertissement.'],
    ['El barco giró hacia mar abierto. [pause] El segundo alcanzó el puente; el tercero, la parte de proa.', 'The ship turned towards the open sea. The second hit the bridge; the third, the forward part.', 'Le navire vira vers le large. Le deuxième toucha la passerelle ; le troisième, l’avant.'],
  ]),
  escena('humo', ['El hundimiento', 'The sinking', 'Le naufrage'], [p(0, 'rescate', { g: 0.4, z: [0.72, 0.88], hora: h(60), corte: true })], [
    ['[sorrowful] Hubo una explosión enorme. Se partió en dos y se hundió en pocos minutos.', 'There was a huge explosion. She broke in two and sank within minutes.', 'Il y eut une énorme explosion. Il se brisa en deux et coula en quelques minutes.'],
    ['[softly] La cifra más repetida es de mil cuatrocientos setenta y seis muertos.', 'The most quoted figure is one thousand four hundred and seventy-six dead.', 'Le chiffre le plus cité est de mille quatre cent soixante-seize morts.'],
    ['No hubo en toda la guerra otro barco con tantas víctimas.', 'No other ship in the whole war lost so many lives.', 'Aucun autre navire de toute la guerre ne fit autant de victimes.'],
    ['En la maqueta no se ve la explosión. Solo el humo, y lo que vino después.', 'The model does not show the explosion. Only the smoke, and what came afterwards.', 'La maquette ne montre pas l’explosion. Seulement la fumée, et ce qui vint ensuite.'],
  ]),
  escena('pecio', ['Bajo el agua', 'Under the water', 'Sous l’eau'], [p(0, 'pecio', { g: 0.42, z: [1, 0.86], hora: h(74), corte: true })], [
    ['Quedó en el fondo, a unos veinticuatro metros. La postura de las dos mitades es una interpretación.', 'She lay on the bottom, some twenty-four metres down. How the two halves rest is our interpretation.', 'Il reposa au fond, à quelque vingt-quatre mètres. La position des deux moitiés est une interprétation.'],
  ]),
  escena('palo', ['Los palos', 'The masts', 'Les mâts'], [p(0, 'palo', { g: 0.45, hora: h(5), corte: true }), p(1, 'paca', { g: 0.4, hora: h(20), corte: true })], [
    ['[softly] Los palos quedaron fuera del agua. A ellos se agarraron algunos hombres.', 'The masts stayed above the water. Some men clung to them.', 'Les mâts restèrent hors de l’eau. Des hommes s’y accrochèrent.'],
    ['Los pescadores salieron a buscarlos. Uno de los patrones, Jaime Gallén, contó que hizo *siete viajes*.', 'The fishermen went out for them. One skipper, Jaime Gallén, said he made seven trips.', 'Les pêcheurs allèrent les chercher. L’un des patrons, Jaime Gallén, raconta avoir fait sept voyages.'],
  ]),
  escena('bote', ['A la deriva', 'Adrift', 'À la dérive'], [p(0, 'bote', { g: 0.4, hora: h(30), corte: true })], [
    ['Recogió a hombres del palo y de un bote a la deriva, mientras aún caían proyectiles.', 'He picked up men from the mast and from a drifting boat, while shells were still falling.', 'Il recueillit des hommes sur le mât et dans un canot à la dérive, alors que des obus tombaient encore.'],
    ['En aquel bote iba un capitán con una pierna rota. Los subió a todos.', 'In that boat was a captain with a broken leg. He took them all aboard.', 'Dans ce canot, il y avait un capitaine à la jambe cassée. Il les prit tous à bord.'],
  ]),
  escena('isla', ['La isla', 'The island', 'L’île'], [p(0, 'rocas', { g: 0.4, z: [1.15, 0.95], hora: h(40), corte: true }), p(1, 'faro', { g: 0.4, z: [1.1, 0.9], hora: h(48), corte: true })], [
    ['En las rocas de Escombreras esperaban unos doscientos. El último viaje terminó a las dos de la madrugada.', 'Some two hundred were waiting on the rocks of Escombreras. The last trip ended at two in the morning.', 'Deux cents hommes environ attendaient sur les rochers. Le dernier voyage s’acheva à deux heures du matin.'],
    ['[warmly] En el faro, Carmen Hevia, la mujer del torrero, curó a los heridos que llegaban.', 'At the lighthouse, Carmen Hevia, the keeper’s wife, tended the wounded who arrived.', 'Au phare, Carmen Hevia, l’épouse du gardien, soigna les blessés qui arrivaient.'],
  ]),
  escena('muelle', ['Las velas en el suelo', 'Sails on the ground', 'Les voiles au sol'], [p(0, 'muelle', { g: 0.45, z: [1.12, 0.9], hora: h(58), corte: true })], [
    ['Al llegar a tierra, Gallén tendió las velas de su barca para que los náufragos no se sentaran en el suelo.', 'On reaching land, Gallén spread his boat’s sails so that the survivors would not sit on the bare ground.', 'À terre, Gallén étendit les voiles de sa barque pour que les naufragés ne s’assoient pas à même le sol.'],
    ['En un almacén se improvisó un puesto de socorro.', 'A makeshift aid post was set up in a warehouse.', 'On improvisa un poste de secours dans un entrepôt.'],
    ['[quietly] Habían venido como enemigos. Aquel día eran náufragos.', 'They had come as enemies. That day, they were castaways.', 'Ils étaient venus en ennemis. Ce jour-là, c’étaient des naufragés.'],
  ]),
  escena('memoria', ['Memoria', 'Memory', 'Mémoire'], [p(0, 'rescate', { g: -0.4, z: [0.74, 1.04], hora: h(4), corte: true })], [
    ['El barco se desguazó años después. La gente de esta maqueta es inventada y no retrata a nadie.', 'The ship was scrapped years later. The people in this model are invented and portray no one.', 'Le navire fut démantelé des années plus tard. Les personnes de cette maquette sont inventées.'],
    ['[softly] La guerra terminó veinticinco días más tarde.', 'The war ended twenty-five days later.', 'La guerre prit fin vingt-cinq jours plus tard.'],
  ]),
];
