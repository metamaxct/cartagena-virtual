// Recorrido guiado de la Cartagena de Alfonso X. Datos: los de su ficha.
import { vistas, CICLO } from '../alfonsi-datos.js';
import { escena, planosDe } from '../tomas.js';
const p = planosDe(vistas), h = (s) => [s, CICLO];
export const recorrido = [
  escena('llegada', ['Una villa del rey', 'A royal town', 'Une ville du roi'], [p(0, 'conjunto', { g: 0.4, z: [1.0, 0.78], hora: h(2) })], [
    ['[softly] Cartagena, hacia mil doscientos setenta y cinco.', 'Cartagena, around {1275|twelve seventy-five}.', 'Carthagène, vers {1275|mille deux cent soixante-quinze}.'],
    ['Hace treinta años que la villa es de *Castilla*. La tomó un infante, por tierra y por mar.', 'For thirty years the town has belonged to Castile. A young prince took it, by land and by sea.', 'Depuis trente ans, la ville est à la Castille. Un infant l’a prise, par terre et par mer.'],
    ['Ahora ese infante es el rey: Alfonso, el *Sabio*. Y tiene planes para este puerto.', 'Now that prince is king: Alfonso the Wise. And he has plans for this harbour.', 'Cet infant est devenu roi : Alphonse le Sage. Et il a des projets pour ce port.'],
  ]),
  escena('castillo', ['Un castillo en obras', 'A castle under construction', 'Un château en chantier'], [p(0, 'castillo', { g: 0.4, z: [1.12, 0.86], hora: h(12) })], [
    ['Arriba, dentro del viejo alcázar andalusí, los canteros levantan una torre nueva.', 'Up on the hill, inside the old Andalusi fortress, stonecutters are raising a new keep.', 'Là-haut, dans l’ancienne forteresse andalouse, les tailleurs de pierre élèvent un nouveau donjon.'],
    ['Sus muros tienen cuatro metros de grueso. *Cuatro*. Como un salón de tu casa, pero de piedra.', 'Its walls are four metres thick. Four. As deep as your living room, but solid stone.', 'Ses murs ont quatre mètres d’épaisseur. Quatre. La largeur de ton salon, mais en pierre.'],
  ]),
  escena('grua', ['La rueda', 'The wheel', 'La roue'], [p(0, 'grua', { g: 0.4, z: [1.12, 0.88], hora: h(22) })], [
    ['¿Y cómo se sube un sillar hasta ahí? Caminando. Un hombre anda dentro de la *rueda*, y la cuerda se enrolla.', 'How do you lift a block all the way up here? By walking. A man walks inside the wheel, and the rope winds up.', 'Et comment monte-t-on un bloc jusque-là ? En marchant. Un homme marche dans la roue, et la corde s’enroule.'],
    ['[chuckles] Todo el día andando, y no llega a ninguna parte.', 'He walks all day long, from morning until dusk, and he never gets anywhere at all.', 'Il marche toute la journée, et n’arrive jamais nulle part.'],
  ]),
  escena('canteros', ['Los canteros', 'The stonecutters', 'Les tailleurs de pierre'], [p(0, 'canteros', { corte: true, g: 0.25, z: [1.1, 0.88], hora: h(32) })], [
    ['Trabajan caliza gris y piedra rosada. En algunos bloques dejan una *marca*, su firma.', 'They work grey limestone and pinkish stone. On some blocks they leave a mark, their signature.', 'Ils taillent du calcaire gris et une pierre rosée. Sur certains blocs, ils laissent une marque, leur signature.'],
    ['Y si aparece una piedra romana, también vale. La puerta de la torre lleva de dintel una *lápida* con mil años largos.', 'If a Roman stone turns up, that will do too. The lintel over the keep’s door is a slab well over a thousand years old.', 'Une pierre romaine ? Elle sert aussi. Le linteau du donjon est une inscription vieille de plus de mille ans.'],
  ]),
  escena('torre', ['Dentro de la torre', 'Inside the keep', 'Dans le donjon'], [p(0, 'torre', { corte: true, g: 0.3, z: [0.98, 0.84], hora: h(42) })], [
    ['Abrimos el muro. En el centro, un solo *pilar* sostiene las cuatro bóvedas.', 'Let us open the wall. In the centre, a single pillar carries the four vaults.', 'Ouvrons le mur. Au centre, un seul pilier porte les quatre voûtes.'],
    ['Al fondo está el aljibe. Con agua y pan, desde aquí se puede aguantar un asedio.', 'At the back is the cistern. As long as there is water and bread, you could hold out in here through a long siege.', 'Au fond se trouve la citerne. Avec de l’eau et du pain, on peut tenir ici pendant un siège.'],
  ]),
  escena('iglesia', ['Lo que nadie sabe', 'What nobody knows', 'Ce que personne ne sait'], [p(0, 'iglesia', { corte: true, g: 0.4, z: [1.12, 0.88], hora: h(54) })], [
    ['Esta es la iglesia de Santa María. Pequeña, para tener *obispo*.', 'This is the church of Santa María. Rather small, for a church with a bishop.', 'Voici l’église Santa María. Bien petite, pour une église qui a un évêque.'],
    ['[whispers] Y guarda un secreto. Debajo hay un teatro romano entero, y nadie lo sabe. Tardarán *siete* siglos en encontrarlo.', 'And it keeps a secret. Beneath it lies a whole Roman theatre, and nobody knows. It will take seven centuries to find it.', 'Et elle garde un secret. Dessous dort un théâtre romain, et personne ne le sait. Il faudra sept siècles pour le trouver.'],
  ]),
  escena('fuero', ['La ley de la villa', 'The law of the town', 'La loi de la ville'], [p(0, 'fuero', { corte: true, g: 0.4, z: [1.12, 0.88], hora: h(66) })], [
    ['En la plaza se lee el *fuero*, la ley que el rey Fernando dio a la villa en mil doscientos cuarenta y seis.', 'In the square they are reading the charter, the law King Ferdinand gave the town in {1246|twelve forty-six}.', 'Sur la place, on lit la charte, la loi que le roi Ferdinand a donnée à la ville en {1246|mille deux cent quarante-six}.'],
    ['Es la de Córdoba, con añadidos muy de puerto: la sal, y cómo se reparte el *botín* del mar.', 'It is the law of Córdoba, with some additions fit for a harbour: salt, and how to share out plunder from the sea.', 'C’est celle de Cordoue, avec des ajouts bien de port : le sel, et le partage du butin pris en mer.'],
  ]),
  escena('orden', ['Una orden para el mar', 'An order for the sea', 'Un ordre pour la mer'], [p(0, 'orden', { corte: true, g: 0.4, z: [1.12, 0.88], hora: h(78) })], [
    ['Y aquí está el gran plan del rey: una orden de monjes guerreros… para el *mar*.', 'And here is the king’s great plan: an order of warrior monks… for the sea.', 'Et voici le grand projet du roi : un ordre de moines guerriers… pour la mer.'],
    ['La Orden de Santa María de España. Su casa principal está en Cartagena.', 'It is called the Order of Santa María de España, and its main house is right here in Cartagena.', 'L’Ordre de Santa María de España. Sa maison principale est à Carthagène.'],
  ]),
  escena('freires', ['La estrella', 'The star', 'L’étoile'], [p(0, 'freires', { corte: true, g: 0.35, z: [1.1, 0.88], hora: h(88) })], [
    ['Su emblema es una estrella de ocho puntas, con la Virgen dentro.', 'Look closely at their emblem. It is an eight-pointed star, with the Virgin and Child inside.', 'Leur emblème est une étoile à huit branches, avec la Vierge au centre.'],
    ['Rezan como monjes. Y cuando toca, *embarcan*.', 'They pray like monks. And when the time comes, they go aboard.', 'Ils prient comme des moines. Et quand il le faut, ils embarquent.'],
  ]),
  escena('nave', ['Rumbo a Ultramar', 'Bound for the Holy Land', 'Vers l’Outre-mer'], [p(0, 'nave', { corte: true, g: 0.4, z: [1.12, 0.86], hora: h(98) })], [
    ['En mil doscientos setenta y uno, el rey ordena que el viaje a *Ultramar* salga solo de dos puertos: Alicante y Cartagena.', 'In {1271|twelve seventy-one} the king orders that voyages to the Holy Land may leave from two ports only: Alicante and Cartagena.', 'En {1271|mille deux cent soixante et onze}, le roi ordonne que le voyage vers l’Outre-mer parte de deux ports seulement : Alicante et Carthagène.'],
    ['Ultramar es Tierra Santa. Semanas de mar, en un barco como este.', 'That means weeks and weeks at sea, with whatever wind there is, in a ship like this one.', 'L’Outre-mer, c’est la Terre sainte. Des semaines de mer, sur un navire comme celui-ci.'],
  ]),
  escena('galera', ['Hacia Algeciras', 'To Algeciras', 'Vers Algésiras'], [p(0, 'galera', { corte: true, g: 0.35, z: [1.12, 0.88], hora: h(108) }), p(1, 'bancos', { corte: true, g: 0.3, z: [1.1, 0.9], hora: h(114) })], [
    ['En mil doscientos setenta y ocho, la flota del rey cierra el mar frente a *Algeciras*. Ochenta velas y veinticuatro galeras.', 'In {1278|twelve seventy-eight} the king’s fleet closes off the sea at Algeciras. Eighty sailing ships and twenty-four galleys.', 'En {1278|mille deux cent soixante-dix-huit}, la flotte du roi ferme la mer devant Algésiras. Quatre-vingts voiles et vingt-quatre galères.'],
    ['[sighs] Un año después, la flota está perdida.', 'A year later, the fleet is lost.', 'Un an plus tard, la flotte est perdue.'],
  ]),
  escena('naos', ['Tres barcos', 'Three ships', 'Trois navires'], [p(0, 'naos', { corte: true, g: 0.3, z: [1.1, 0.88], hora: h(122) })], [
    ['[quietly] Una mañana aparecen tres barcos en la bahía. *Tres*.', 'One morning, three ships appear in the bay. Three.', 'Un matin, trois navires apparaissent dans la baie. Trois.'],
    ['Han escapado de Algeciras. Llegan sin sus capitanes.', 'They have escaped from Algeciras. They arrive without their captains.', 'Ils se sont échappés d’Algésiras. Ils arrivent sans leurs capitaines.'],
  ]),
  escena('final', ['La estrella se apaga', 'The star goes out', 'L’étoile s’éteint'], [p(0, 'cubierta', { corte: true, g: 0.35, z: [0.95, 1.2], hora: h(134) })], [
    ['La Orden de la estrella dura muy poco más. Tras otra derrota, se une a la de *Santiago*.', 'The Order of the star does not last much longer. After another defeat, it is merged into the Order of Santiago.', 'L’Ordre de l’étoile ne dure guère plus. Après une autre défaite, il rejoint celui de Saint-Jacques.'],
    ['[softly] Pero sube al castillo. La torre sigue ahí, con su pilar, y con su lápida romana sobre la puerta.', 'But climb up to the castle. The keep is still there, with its pillar, and the Roman slab above the door.', 'Mais monte au château. Le donjon est toujours là, avec son pilier et sa pierre romaine au-dessus de la porte.'],
  ]),
];
