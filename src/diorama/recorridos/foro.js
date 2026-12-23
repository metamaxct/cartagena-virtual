// Recorrido guiado del Foro y el Augusteum. Datos: los de su ficha (Madrider Mitteilungen 64, Mastia 5 y Puerto de Culturas). Lo inventado se dice.
import { vistas } from '../foro-datos.js';
import { escena, planosDe } from '../tomas.js';
const p = planosDe(vistas);
export const recorrido = [
  escena('llegada', ['El centro de la ciudad', 'The heart of the city', 'Le cœur de la ville'], [p(0, 'conjunto', { g: 0.5, z: [1.3, 0.85] })], [
    ['[softly] Carthago Nova, finales del siglo primero.', '{Carthago Nova, at the end of the first century.|Carthago Nova, at the end of the first century.}', '{Carthago Nova, à la fin du Ier siècle.|Cartago Nova, à la fin du premier siècle.}'],
    ['[dramatically] Si algo importa en la ciudad, pasa *aquí*: en el foro.', 'If anything matters in the city, it happens here: in the forum.', 'Si quelque chose compte dans la ville, cela se passe ici : au forum.'],
    ['[warmly] Política, religión, negocios [short pause] [playfully] y muchos rumores.', 'Politics, religion, business and plenty of gossip.', 'Politique, religion, affaires et beaucoup de rumeurs.'],
  ]),
  escena('plaza', ['La plaza', 'The square', 'La place'], [p(0, 'plaza', { g: 0.35, z: [1.3, 0.85], sobre: 6 })], [
    ['Se construyó en tres terrazas, aprovechando la ladera.', 'It was built on three terraces, making use of the hillside.', 'On l’a construit sur trois terrasses, en profitant de la pente.'],
    ['La plaza ocupa la más baja. Los pórticos dan sombra; [playfully] las estatuas, categoría.', 'The square takes up the lowest. The porticoes give shade; the statues, prestige.', 'La place occupe la plus basse. Les portiques donnent de l’ombre ; les statues, du prestige.'],
    ['[curious] El jinete de bronce lo hemos imaginado. [warmly] Tener una estatua en el foro era un honor público.', 'We have imagined the bronze rider. A statue in the forum was a public honour.', 'Le cavalier de bronze est imaginé. Avoir sa statue au forum était un honneur public.'],
  ]),
  escena('mercado', ['Día de mercado', 'Market day', 'Jour de marché'], [p(0, 'mercado', { g: 0.36, sobre: 13, movil: [0, 0.4, 0, 0] })], [
    ['[excited] ¡Y hoy es día de mercado! Toldos, cestas, regateo.', 'And today is market day! Awnings, baskets, haggling.', 'Et aujourd’hui, c’est jour de marché ! Des auvents, des paniers, du marchandage.'],
    ['[warmly] Los arqueólogos excavaron tiendas al sureste de la plaza, las tabernae.', 'Archaeologists excavated shops to the south-east of the square, the tabernae.', 'Les archéologues ont fouillé des boutiques au sud-est de la place, les tabernae.'],
    ['[playfully] Allí se vendía de todo, a dos pasos de los que mandaban.', 'Everything was sold there, a stone’s throw from those in charge.', 'On y vendait de tout, à deux pas de ceux qui commandaient.'],
    ['[warmly] Los puestos de la plaza y las voces son cosa nuestra.', 'The stalls in the square and the voices are our addition.', 'Les étals de la place et les voix sont de notre invention.'],
  ]),
  escena('templo', ['El templo', 'The temple', 'Le temple'], [p(0, 'templo', { g: -0.4, z: [1.3, 0.9] })], [
    ['[awe] Levanta la vista. Sobre un muro enorme, con seis contrafuertes, está el *templo*.', 'Look up. Above a huge wall with six buttresses stands the temple.', 'Levez les yeux. Au-dessus d’un mur immense, à six contreforts, se dresse le temple.'],
    ['[warmly] Casi seis metros separan su terraza de la de abajo. Había que subir para acercarse a los dioses.', 'Almost six metres separate its terrace from the one below. You had to climb to approach the gods.', 'Près de six mètres séparent sa terrasse de celle du dessous. Il fallait monter pour approcher les dieux.'],
    ['[softly] De su fachada no ha aparecido nada, y no sabemos a quién se dedicó. [warmly] Es una hipótesis.', 'Nothing of its façade has been found, and we do not know its dedication. It is a hypothesis.', 'De sa façade, rien n’a été retrouvé, et l’on ignore à qui il était dédié. C’est une hypothèse.'],
  ]),
  escena('ceremonia', ['La ofrenda', 'The offering', 'L’offrande'], [p(0, 'ceremonia', { g: 0.35 })], [
    ['[whispers] Silencio. Un sacerdote se cubre la cabeza y hace su ofrenda al fuego.', 'Silence. A priest covers his head and makes his offering to the fire.', 'Silence. Un prêtre se couvre la tête et fait son offrande au feu.'],
    ['Un joven le acerca lo necesario. Los demás callan y miran.', 'A young man hands him what he needs. The others keep quiet and watch.', 'Un jeune homme lui tend le nécessaire. Les autres se taisent et regardent.'],
    ['[curious] Bajo sus pies hay un monumento de mármol gris. Pudo ser altar, pedestal o tribuna.', 'Beneath their feet is a monument of grey marble. It may have been an altar, a pedestal or a platform.', 'Sous leurs pieds, un monument de marbre gris. Ce fut peut-être un autel, un piédestal ou une tribune.'],
  ]),
  escena('curia', ['La curia', 'The curia', 'La curie'], [p(0, 'curia', { g: 0.35, sobre: 8 })], [
    ['A un lado de la plaza se reúne el gobierno de la ciudad. Es la curia.', 'To one side of the square, the city’s government meets. This is the curia.', 'Sur un côté de la place se réunit le gouvernement de la ville. C’est la curie.'],
    ['[playfully] Unas pocas familias deciden aquí sobre obras, fiestas y *dinero*.', 'Here a few families decide on building works, festivals and money.', 'Ici, quelques familles décident des travaux, des fêtes et de l’argent.'],
    ['[happy] Fíjate en el suelo: damero blanco y negro en la entrada, y rombos de mármoles de color en la sala.', 'Notice the floor: black and white squares at the entrance, and lozenges of coloured marble in the hall.', 'Observez le sol : damier noir et blanc à l’entrée, et losanges de marbres colorés dans la salle.'],
    ['[warmly] Sobre ese suelo apareció una estatua con toga y la cabeza velada. [slowly] Quizá, *Augusto*.', 'On that floor lay a statue in a toga, its head veiled. Perhaps, Augustus.', 'Sur ce sol gisait une statue en toge, la tête voilée. Peut-être, Auguste.'],
  ]),
  escena('patio', ['El Augusteum', 'The Augusteum', 'L’Augusteum'], [p(0, 'patio', { g: -0.4, z: [1.35, 0.8], sobre: 6 })], [
    ['[curious] Muy cerca, otro edificio, más reservado. Lo llamamos Augusteum.', 'Close by, another building, more private. We call it the Augusteum.', 'Tout près, un autre édifice, plus discret. On l’appelle l’Augusteum.'],
    ['[warmly] Se cree que era la sede de los augustales, los encargados del culto al emperador.', 'It is thought to have been the seat of the augustales, who took charge of the emperor’s cult.', 'On pense que c’était le siège des augustales, chargés du culte de l’empereur.'],
    ['[softly] Un patio con columnas prepara al visitante para lo que viene después.', 'A courtyard with columns prepares the visitor for what comes next.', 'Une cour à colonnes prépare le visiteur à la suite.'],
  ]),
  escena('antefija', ['Caras en el tejado', 'Faces on the roof', 'Des visages sur le toit'], [p(0, 'antefija', { g: 0.3, z: [1.9, 0.98], sobre: 7 })], [
    ['[playfully] ¿Te sientes observado? [curious] Son las *antefijas*, las piezas que rematan el tejado.', 'Do you feel watched? These are the antefixes, the pieces that finish off the roof.', 'Vous vous sentez observé ? Ce sont les antéfixes, les pièces qui terminent le toit.'],
    ['[warmly] Una máscara de teatro, asociada a Apolo. Y una Victoria entre dos capricornios.', 'A theatre mask, associated with Apollo. And a Victory between two capricorns.', 'Un masque de théâtre, associé à Apollon. Et une Victoire entre deux capricornes.'],
    ['[happy] Las originales son de barro cocido, y se han conservado.', 'The originals are of fired clay, and they have survived.', 'Les originales sont en terre cuite, et elles ont été conservées.'],
  ]),
  escena('ninfeo', ['El agua', 'Water', 'L’eau'], [p(0, 'ninfeo', { g: 0.06, corte: true, z: [1.02, 0.88], b: 0.01 })], [
    ['[softly] Dentro, el rumor del agua. Hay dos fuentes, una a cada lado.', 'Inside, the murmur of water. There are two fountains, one on each side.', 'À l’intérieur, le murmure de l’eau. Il y a deux fontaines, une de chaque côté.'],
    ['[warmly] Los romanos las llamaban ninfeos, por las ninfas de los manantiales.', 'The Romans called them nymphaea, after the nymphs of the springs.', 'Les Romains les appelaient nymphées, du nom des nymphes des sources.'],
    ['[playfully] El agua también era una forma de presumir: traerla hasta aquí costaba *mucho*.', 'Water was also a way of showing off: bringing it here was costly.', 'L’eau était aussi une façon de se montrer : l’amener jusqu’ici coûtait cher.'],
  ]),
  escena('augusteum', ['La sala', 'The hall', 'La salle'], [p(0, 'augusteum', { g: -0.08, z: [1.1, 0.95], b: 0.02, corte: true, sobre: 14 })], [
    ['[awe] Y al fondo, la gran sala. Mármol blanco con vetas azules y listones de pórfido rojo.', 'And at the end, the great hall. White marble with blue veins and strips of red porphyry.', 'Et au fond, la grande salle. Marbre blanc veiné de bleu et bandes de porphyre rouge.'],
    ['[dramatically] El pórfido venía de Egipto. Pisarlo era pisar el *poder*.', 'Porphyry came from Egypt. To walk on it was to walk on power.', 'Le porphyre venait d’Égypte. Marcher dessus, c’était marcher sur le pouvoir.'],
    ['[warmly] La estatua de Augusto y el techo los hemos imaginado; el suelo y la tribuna están documentados.', 'We have imagined the statue of Augustus and the ceiling; the floor and the platform are documented.', 'La statue d’Auguste et le plafond sont imaginés ; le sol et la tribune sont attestés.'],
  ]),
  escena('despedida', ['Bajo tus pies', 'Beneath your feet', 'Sous vos pieds'], [p(0, 'conjunto', { g: -0.9, z: [0.7, 1.1], sobre: 12 })], [
    ['Quizá no todos estos edificios se vieron terminados a la vez.', 'Perhaps not all of these buildings were ever seen finished at the same time.', 'Peut-être ces édifices n’ont-ils jamais été tous achevés en même temps.'],
    ['[softly] Con los siglos, la ciudad creció encima. Las plazas de hoy taparon la de ayer.', 'Over the centuries, the city grew on top. Today’s squares covered yesterday’s.', 'Au fil des siècles, la ville a poussé par-dessus. Les places d’aujourd’hui ont recouvert celle d’hier.'],
    ['[happy] Pero el foro sigue ahí, y se puede visitar. [warmly] La próxima vez que camines por el centro, piensa en lo que pisas.', 'But the forum is still there, and you can visit it. Next time you walk through the centre, think of what lies below.', 'Mais le forum est toujours là, et il se visite. La prochaine fois que vous marcherez au centre, pensez-y.'],
  ]),
];
