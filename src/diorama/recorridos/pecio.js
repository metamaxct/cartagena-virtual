// Recorrido guiado del barco Mazarrón II. Datos: los de su ficha.
import { vistas, CICLO } from '../pecio-datos.js';
import { escena, planosDe } from '../tomas.js';
const p = planosDe(vistas), h = (s) => [s, CICLO];
export const recorrido = [
  escena('llegada', ['El mar y el laboratorio', 'The sea and the laboratory', 'La mer et le laboratoire'], [p(0, 'conjunto', { g: 0.4, z: [1.0, 0.8], hora: h(66) })], [
    ['[softly] Esta historia empieza en una playa y termina en una sala blanca.', 'This story begins on a beach and ends in a white room.', 'Cette histoire commence sur une plage et finit dans une salle blanche.'],
    ['Entre las dos han pasado unos *dos mil seiscientos años*.', 'Some {2,600|two thousand six hundred} years lie between the two.', 'Entre les deux, environ {2 600|deux mille six cents} ans ont passé.'],
  ]),
  escena('viaje', ['Rumbo a la costa', 'Along the coast', 'Le long de la côte'], [p(0, 'navega', { g: 0.45, z: [1.15, 0.86], hora: h(3) })], [
    ['Estamos en *Mazarrón*, al oeste de Cartagena, unos seis siglos antes de Cristo.', 'We are in Mazarrón, west of Cartagena, some six centuries before Christ.', 'Nous sommes à Mazarrón, à l’ouest de Carthagène, environ six siècles avant Jésus-Christ.'],
    ['Pasa un barco pequeño, sin cubierta. Mide ocho metros, poco más que una furgoneta larga.', 'A small open boat goes by. It is eight metres long, little more than a long van.', 'Passe un petit bateau sans pont. Il mesure huit mètres, à peine plus qu’une longue camionnette.'],
    ['Lo empuja una vela cuadrada. Dos palas, atrás, hacen de *timón*.', 'A square sail drives it. Two oars at the back steer it.', 'Une voile carrée le pousse. Deux rames, à l’arrière, servent de gouvernail.'],
  ]),
  escena('carga', ['Casi tres toneladas', 'Almost three tonnes', 'Presque trois tonnes'], [p(0, 'carga', { g: 0.35, z: [1.12, 0.86], hora: h(16) })], [
    ['Pero mira lo que lleva dentro. *Litargirio*, un óxido de plomo. Unos dos mil ochocientos kilos.', 'But look what it carries. Litharge, a lead oxide. About {2,800|two thousand eight hundred} kilos of it.', 'Mais regarde ce qu’il transporte. De la litharge, un oxyde de plomb. Environ {2 800|deux mille huit cents} kilos.'],
    ['Es lo que queda al separar la *plata* del plomo.', 'It is what is left when silver is separated from lead.', 'C’est ce qui reste quand on sépare l’argent du plomb.'],
    ['Debajo pusieron una cama de ramas, para que el peso no dañara la madera.', 'Underneath they laid a bed of branches, so the weight would not hurt the wood.', 'Dessous, on a posé un lit de branches, pour que le poids n’abîme pas le bois.'],
  ]),
  escena('naufragio', ['Muy cerca de tierra', 'So close to land', 'Tout près de la terre'], [p(0, 'hunde', { g: 0.3, z: [1.08, 0.86], hora: h(36) })], [
    ['[sorrowful] Y a cincuenta metros de la playa, se hunde. No sabemos por qué.', 'And fifty metres from the beach, it sinks. We do not know why.', 'Et à cinquante mètres de la plage, il coule. On ne sait pas pourquoi.'],
    ['Queda en el fondo, con solo dos metros y medio de agua encima.', 'It settles on the bottom, under just two and a half metres of water.', 'Il se pose au fond, sous deux mètres et demi d’eau seulement.'],
  ]),
  escena('arena', ['La arena lo guarda', 'The sand keeps it', 'Le sable le garde'], [p(0, 'arena', { g: 0.35, z: [1.1, 0.88], hora: h(48) })], [
    ['Entonces llega la suerte: la arena lo cubre.', 'Then comes the stroke of luck: sand covers it.', 'Puis vient la chance : le sable le recouvre.'],
    ['Sin aire no viven los bichos que se comen la madera. El barco se queda *dormido*.', 'Without air, the creatures that eat wood cannot live. The boat falls asleep.', 'Sans air, les bêtes qui mangent le bois ne vivent pas. Le bateau s’endort.'],
    ['Por encima pasan romanos, pescadores, veraneantes. Nadie sabe que está *ahí*.', 'Romans pass overhead, then fishermen, then holidaymakers. And nobody knows it is down there.', 'Au-dessus passent des Romains, des pêcheurs, des vacanciers. Personne ne sait qu’il est là.'],
  ]),
  escena('pecio', ['Otra vez la luz', 'Light again', 'De nouveau la lumière'], [p(0, 'pecio', { g: 0.35, z: [1.12, 0.86], hora: h(66) })], [
    ['[excited] Y aquí está, a la luz otra vez. Lo llamamos *Mazarrón dos*.', 'And here it is, back in the light. We call it Mazarrón II.', 'Et le voici, de nouveau à la lumière. On l’appelle Mazarrón II.'],
    ['En el año dos mil lo taparon con una caja de metal. Durante más de veinte años, eso lo protegió.', 'In {2000|two thousand} it was covered with a metal box, which protected it for more than twenty years.', 'En {2000|deux mille}, on l’a couvert d’une caisse de métal, qui l’a protégé plus de vingt ans.'],
  ]),
  escena('costura', ['Tablas cosidas', 'Sewn planks', 'Des planches cousues'], [p(0, 'costura', { g: 0.3, z: [1.1, 0.88], hora: h(74) })], [
    ['Acércate a las tablas. ¿Ves las puntadas? Este barco está *cosido*.', 'Come close to the planks. See the stitches? This boat is sewn.', 'Approche-toi des planches. Tu vois les points ? Ce bateau est cousu.'],
    ['Las maderas encajan unas en otras y, además, van atadas con fibra vegetal. Como un zapato.', 'The timbers slot into each other and are also bound with plant fibre. Like a shoe.', 'Les bois s’emboîtent et sont en plus liés par une fibre végétale. Comme une chaussure.'],
  ]),
  escena('buzos', ['Una temporada bajo el agua', 'A season underwater', 'Une saison sous l’eau'], [p(0, 'buzos', { g: 0.35, z: [1.1, 0.88], hora: h(82) })], [
    ['En otoño de dos mil veinticuatro, un equipo de catorce personas baja a buscarlo.', 'In autumn {2024|twenty twenty-four}, a team of fourteen goes down to fetch it.', 'À l’automne {2024|deux mille vingt-quatre}, une équipe de quatorze personnes descend le chercher.'],
    ['La madera está tan blanda que no aguantaría sacarla de una vez.', 'The wood is so soft that it would not survive being lifted in one go.', 'Le bois est si tendre qu’il ne supporterait pas d’être sorti d’un seul coup.'],
    ['Abajo no se puede hablar. Todo se dice con las *manos*.', 'You cannot talk down there. Everything is said with your hands.', 'En bas, on ne peut pas parler. Tout se dit avec les mains.'],
  ]),
  escena('cuna', ['Pieza a pieza', 'Piece by piece', 'Pièce par pièce'], [p(0, 'cuna', { g: 0.35, z: [1.12, 0.88], hora: h(80) })], [
    ['Así que lo sacan en *veintidós piezas*, siguiendo las grietas que ya tenía.', 'So they raise it in twenty-two pieces, along the cracks it already had.', 'On le sort donc en vingt-deux pièces, en suivant les fissures qu’il avait déjà.'],
    ['Cada una sube tumbada en su cuna, hecha a su medida.', 'Each one rises lying in a cradle made to measure.', 'Chacune remonte couchée dans un berceau fait sur mesure.'],
    ['Aparte viajan el ancla y las cuadernas, que son las *costillas* del barco.', 'The anchor travels separately, and so do the frames, the ribs of the ship.', 'L’ancre voyage à part, comme les membrures, qui sont les côtes du bateau.'],
  ]),
  escena('laboratorio', ['A Cartagena', 'To Cartagena', 'À Carthagène'], [p(0, 'laboratorio', { corte: true, g: 0.4, z: [1.1, 0.82], hora: h(66) })], [
    ['Y ahora sí, llegamos a *Cartagena*. Al laboratorio de arqueología subacuática.', 'And now we do reach Cartagena, and its underwater archaeology laboratory.', 'Et cette fois, nous arrivons à Carthagène, au laboratoire d’archéologie subaquatique.'],
    ['Aquí nadie corre. El trabajo durará, por lo menos, cuatro años.', 'Nobody hurries here. The work will take at least four years.', 'Ici, personne ne court. Le travail durera au moins quatre ans.'],
  ]),
  escena('piscinas', ['Quitar la sal', 'Taking out the salt', 'Enlever le sel'], [p(0, 'piscinas', { corte: true, g: 0.35, z: [1.12, 0.88], hora: h(80) })], [
    ['Primero, un baño de meses para sacarle la sal del mar.', 'First, a bath of several months to draw out the sea salt.', 'D’abord, un bain de plusieurs mois pour retirer le sel de la mer.'],
    ['Después, el agua de la madera se cambia poco a poco por una especie de *cera*, que le da fuerza.', 'Then the water in the wood is slowly replaced by a kind of wax that gives it strength.', 'Ensuite, l’eau du bois est remplacée peu à peu par une sorte de cire, qui lui donne de la force.'],
    ['Si se secara de golpe, la madera se encogería y se partiría.', 'If it dried all at once, the wood would shrink and split.', 'S’il séchait d’un coup, le bois rétrécirait et se fendrait.'],
  ]),
  escena('frio', ['Secar con frío', 'Drying with cold', 'Sécher par le froid'], [p(0, 'liofiliza', { corte: true, g: 0.35, z: [1.12, 0.88], hora: h(92) })], [
    ['Y por último, a esta máquina. Congela la pieza y le quita el hielo sin que llegue a ser agua.', 'And last, into this machine. It freezes the piece and removes the ice without it ever turning to water.', 'Et enfin, dans cette machine. Elle congèle la pièce et retire la glace sans qu’elle redevienne de l’eau.'],
    ['Es lo mismo que se hace con el café *soluble*.', 'The same thing is done to make instant coffee.', 'C’est ce qu’on fait aussi pour le café soluble.'],
  ]),
  escena('objetos', ['La vida a bordo', 'Life on board', 'La vie à bord'], [p(0, 'mesa', { corte: true, g: 0.4, z: [1.12, 0.86], hora: h(66) }), p(0, 'ancla', { corte: true, g: 0.4, z: [1.12, 0.88] })], [
    ['En esta mesa está el día a día: el ánfora del agua, el molino de mano, una espuerta de fibra.', 'On this table lies daily life: the water amphora, the hand mill, a fibre basket.', 'Sur cette table, le quotidien : l’amphore à eau, le moulin à main, un panier de fibre.'],
    ['Y en esta otra, el *ancla*: madera, con plomo fundido dentro para que pesara.', 'And on this one, the anchor: wood, with molten lead poured in to give it weight.', 'Et sur celle-ci, l’ancre : du bois, avec du plomb fondu à l’intérieur pour l’alourdir.'],
  ]),
  escena('final', ['Coser otra vez', 'Sewing it again', 'Recoudre'], [p(0, 'conjunto', { g: -0.4, z: [0.72, 1.0], hora: h(2) })], [
    ['[softly] Alguien cosió este barco, tabla a tabla, con sus manos.', 'Someone sewed this boat, plank by plank, by hand.', 'Quelqu’un a cousu ce bateau, planche après planche, de ses mains.'],
    ['Hoy, otras manos trabajan para que un día podamos verlo *entero*.', 'Today, other hands are working so that one day we can see it whole.', 'Aujourd’hui, d’autres mains travaillent pour qu’un jour on puisse le voir entier.'],
  ]),
];
