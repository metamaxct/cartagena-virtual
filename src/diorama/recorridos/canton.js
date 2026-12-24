// Recorrido guiado de la sublevación cantonal. Datos: los de su ficha; lo que es tradición, deducción o invención, se dice.
import { vistas, CICLO } from '../canton-datos.js';
import { escena, planosDe } from '../tomas.js';
const p = planosDe(vistas), h = (s) => [s, CICLO];
export const recorrido = [
  escena('llegada', ['Una ciudad contra Madrid', 'A city against Madrid', 'Une ville contre Madrid'], [p(0, 'conjunto', { g: 0.35, z: [1.0, 0.72], hora: h(12) })], [
    ['[softly] Diciembre de mil ochocientos setenta y tres. Cartagena lleva meses *sitiada*.', 'December, eighteen seventy-three. Cartagena has been under siege for months.', 'Décembre mille huit cent soixante-treize. Carthagène est assiégée depuis des mois.'],
    ['En julio se declaró cantón: quería gobernarse a sí misma, dentro de una república federal.', 'In July it declared itself a canton: it wanted to govern itself within a federal republic.', 'En juillet, elle s’est déclarée canton : elle voulait se gouverner elle-même, dans une république fédérale.'],
    ['Aquí todo está más cerca. Las baterías del Gobierno quedaban mucho más lejos.', 'Everything is closer together here. The government batteries were much further away.', 'Ici, tout est plus proche. Les batteries du gouvernement étaient bien plus loin.'],
  ]),
  escena('bandera', ['La bandera roja', 'The red flag', 'Le drapeau rouge'], [p(0, 'galeras', { g: 0.45, z: [1.12, 0.88], hora: h(24) })], [
    ['Todo empezó en el castillo de Galeras, con un cañonazo y una bandera roja.', 'It all began at Galeras castle, with a cannon shot and a red flag.', 'Tout commença au château de Galeras, par un coup de canon et un drapeau rouge.'],
    ['[mischievously] Se cuenta que no tenían ninguna, y que izaron la de Turquía.', 'The story goes that they had no red flag, so they raised the Turkish one.', 'On raconte qu’ils n’en avaient pas, et qu’ils hissèrent celui de la Turquie.'],
    ['Y que un voluntario tapó la media luna con su propia *sangre*.', 'And that a volunteer covered the crescent with his own blood.', 'Et qu’un volontaire couvrit le croissant de son propre sang.'],
  ]),
  escena('numancia', ['La Numancia', 'The Numancia', 'La Numancia'], [p(0, 'numancia', { g: 0.4, z: [1.08, 0.8], hora: h(34) }), p(2, 'cubierta', { g: 0.35, z: [1.1, 0.9], hora: h(43) })], [
    ['Parte de la escuadra se unió a ellos, y con ella la fragata Numancia.', 'Part of the fleet joined them, and with it the frigate Numancia.', 'Une partie de l’escadre les rejoignit, et avec elle la frégate Numancia.'],
    ['Casi cien metros de barco, con una coraza de hierro de trece centímetros.', 'Nearly a hundred metres of ship, behind thirteen centimetres of iron armour.', 'Près de cent mètres de navire, avec une cuirasse de fer de treize centimètres.'],
    ['Tenía máquina de vapor y tres palos para navegar a vela. *Recordad* este barco.', 'She had a steam engine, and three masts for her sails. Remember this ship.', 'Elle avait une machine à vapeur et trois mâts pour ses voiles. Retenez ce navire.'],
  ]),
  escena('moneda', ['Hacer dinero', 'Making money', 'Fabriquer de l’argent'], [p(0, 'ceca', { corte: true, g: 0.25, z: [1.08, 0.9], hora: h(54) }), p(2, 'volante', { corte: true, g: 0.4, z: [1.15, 0.85], hora: h(63) })], [
    ['[curious] ¿Y cómo se paga a la gente en una ciudad cerrada? Haciendo monedas.', 'And how do you pay people in a city cut off from the world? You make your own coins.', 'Et comment payer les gens dans une ville fermée ? En fabriquant des pièces.'],
    ['La plata venía de las minas de Mazarrón y de objetos incautados.', 'The silver came from the mines of Mazarrón, and from objects that had been seized.', 'L’argent venait des mines de Mazarrón et d’objets saisis.'],
    ['Al girar el volante, el troquel baja y marca el metal: cinco *pesetas*.', 'The great arm swings round, the die comes down and stamps the metal: five pesetas.', 'Le balancier tourne, le coin descend et marque le métal : cinq pesetas.'],
    ['[chuckles] Dicen que los moldes los grabaron presos condenados por falsificar.', 'They say the dies were cut by convicts, locked up for forging money.', 'On dit que les coins furent gravés par des prisonniers condamnés pour faux.'],
  ]),
  escena('imprenta', ['El periódico', 'The newspaper', 'Le journal'], [p(0, 'imprenta', { corte: true, g: 0.3, z: [1.1, 0.85], hora: h(72) })], [
    ['También tenían su periódico: El Cantón Murciano.', 'They had their own newspaper too: El Cantón Murciano.', 'Ils avaient aussi leur journal : El Cantón Murciano.'],
    ['La hoja entra, la palanca aprieta y sale otra copia con las noticias del día.', 'In goes the sheet, down comes the press, and out comes another copy of the day’s news.', 'La feuille entre, le levier serre, et voilà un autre exemplaire avec les nouvelles du jour.'],
  ]),
  escena('pan', ['La cola del pan', 'The bread queue', 'La queue pour le pain'], [p(0, 'pan', { g: 0.35, z: [1.12, 0.88], hora: h(82) })], [
    ['Con los meses, la comida se fue acabando.', 'As the months went by, the food ran low.', 'Au fil des mois, la nourriture se fit rare.'],
    ['Quedaban sardinas saladas, bacalao y un pan muy malo.', 'There were salted sardines, cod, and very bad bread.', 'Il restait des sardines salées, de la morue et un très mauvais pain.'],
  ]),
  escena('bombas', ['Las bombas', 'The shells', 'Les obus'], [p(0, 'bateria', { corte: true, g: 0.4, z: [1.1, 0.85], hora: h(41) }), p(2, 'pieza', { g: 0.4, z: [1.15, 0.95], hora: h(51) })], [
    ['[dramatically] El veintiséis de noviembre, sin avisar, el Gobierno empezó a bombardear.', 'On the twenty-sixth of November, without warning, the government began to shell the city.', 'Le vingt-six novembre, sans prévenir, le gouvernement commença à bombarder la ville.'],
    ['Cestos llenos de tierra protegían a los soldados, muchos de ellos lejos de casa.', 'Baskets full of earth sheltered the soldiers, many of them a long way from home.', 'Des paniers remplis de terre protégeaient les soldats, beaucoup d’entre eux loin de chez eux.'],
    ['Dispararon unas veintisiete mil veces. Muchos cañones quedaron *inservibles*.', 'They fired some twenty-seven thousand times. Many of the guns were worn out by it.', 'Ils tirèrent environ vingt-sept mille fois. Beaucoup de canons en sortirent hors d’usage.'],
  ]),
  escena('muralla', ['La respuesta', 'The answer', 'La riposte'], [p(0, 'muralla', { corte: true, g: 0.3, z: [1.1, 0.9], hora: h(47) })], [
    ['La ciudad contestaba. Entre murallas, castillos y costa sumaba trescientos veintitrés cañones.', 'The city fired back. Walls, castles and coast had three hundred and twenty-three guns between them.', 'La ville répondait. Remparts, châteaux et côte réunissaient trois cent vingt-trois canons.'],
    ['En esos meses, la plaza disparó más de dieciséis mil veces.', 'Over those months, the city itself fired more than sixteen thousand times.', 'Pendant ces mois, la place tira elle-même plus de seize mille fois.'],
  ]),
  escena('calle', ['Lo que quedaba', 'What was left', 'Ce qui restait'], [p(0, 'calle', { corte: true, g: 0.35, z: [1.1, 0.85], hora: h(77) })], [
    ['[sorrowful] Pero las bombas también caían en las *casas*, un día tras otro.', 'But it was homes that were hit, day after day.', 'Mais les obus tombaient aussi, jour après jour, sur les maisons.'],
    ['Había tres médicos para dos hospitales.', 'There were three doctors for two hospitals.', 'Il y avait trois médecins pour deux hôpitaux.'],
    ['Cuántas personas murieron no se sabe. Las cuentas no coinciden.', 'How many people died, nobody knows. The figures do not agree.', 'Combien de personnes moururent ? On l’ignore. Les chiffres ne concordent pas.'],
  ]),
  escena('tregua', ['La tregua', 'The truce', 'La trêve'], [p(0, 'muelle', { corte: true, g: 0.3, z: [1.08, 0.92], hora: h(88) }), p(1, 'tregua', { g: 0.5, z: [1.15, 0.9], hora: h(14) })], [
    ['[softly] La Cruz Roja consiguió treguas para sacar a mujeres y niños.', 'The Red Cross arranged truces, to get women and children out.', 'La Croix-Rouge obtint des trêves pour évacuer des femmes et des enfants.'],
    ['Barcos británicos e italianos los recogieron. Cada viaje dejaba a alguien en el muelle.', 'British and Italian ships took them in. Every trip left somebody behind on the quay.', 'Des navires britanniques et italiens les recueillirent. Chaque voyage laissait quelqu’un sur le quai.'],
  ]),
  escena('parque', ['El Parque', 'The Artillery Park', 'Le Parc d’artillerie'], [p(0, 'parque', { corte: true, g: 0.3, z: [1.08, 0.9], hora: h(24) }), p(1, 'refugio', { corte: true, g: 0.3, z: [1.1, 0.9], hora: h(30) })], [
    ['Muchas familias se refugiaron aquí, en el Parque de Artillería. Parecía un sitio seguro.', 'Many families took shelter here, in the Artillery Park. It seemed a safe place.', 'Beaucoup de familles se réfugièrent ici, au Parc d’artillerie. L’endroit semblait sûr.'],
    ['[quietly] Pero dormían junto a la pólvora.', 'But they were sleeping beside the gunpowder.', 'Mais elles dormaient à côté de la poudre.'],
    ['[sighs] El seis de enero, por la mañana, el edificio *estalló*. Quizá murieron cientos.', 'On the morning of the sixth of January, the building exploded. Hundreds may have died.', 'Le six janvier au matin, le bâtiment explosa. Il y eut peut-être des centaines de morts.'],
  ]),
  escena('final', ['La salida', 'The way out', 'La sortie'], [p(0, 'numancia', { corte: true, g: -0.35, z: [0.95, 1.05], hora: h(66) }), p(2, 'conjunto', { g: -0.3, z: [0.72, 1.0], hora: h(76) })], [
    ['El doce de enero, la Numancia rompió el cerco y huyó hacia Orán, llena de gente.', 'On the twelfth of January, the Numancia broke through the blockade and fled to Oran, full of people.', 'Le douze janvier, la Numancia força le blocus et s’enfuit vers Oran, pleine de monde.'],
    ['Al día siguiente entraron las tropas. El cantón había durado seis meses.', 'The next day the troops marched in. The canton had lasted six months.', 'Le lendemain, les troupes entrèrent. Le canton avait duré six mois.'],
    ['[softly] Quedó una ciudad en ruinas, y unas monedas que decían: Cartagena, *sitiada*.', 'It left a city in ruins, and a handful of coins that said: Cartagena, besieged.', 'Il resta une ville en ruines, et quelques pièces qui disaient : Carthagène, assiégée.'],
  ]),
];
