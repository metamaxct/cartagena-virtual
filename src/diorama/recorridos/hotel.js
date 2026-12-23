// Recorrido guiado del Gran Hotel. Datos: los de su ficha (Región de Murcia Digital, Turismo de Cartagena, planta de OpenStreetMap). El interior es inventado y se dice.
import { vistas } from '../hotel-datos.js';
import { escena, planosDe } from '../tomas.js';
const p = planosDe(vistas);
export const recorrido = [
  escena('llegada', ['El más elegante', 'The most elegant', 'Le plus élégant'], [p(0, 'conjunto', { g: 0.5, z: [1.35, 0.92] })], [
    ['Cartagena, {1916|mil novecientos dieciséis}. [excited] Abre sus puertas el Gran Hotel.', 'Cartagena, {1916|nineteen sixteen}. The Gran Hotel opens its doors.', 'Carthagène, {1916|mille neuf cent seize}. Le Gran Hotel ouvre ses portes.'],
    ['[warmly] Lo encargó un empresario, Celestino Martínez, que quería lo *mejor* para su ciudad.', 'It was commissioned by a businessman, Celestino Martínez, who wanted to make his mark.', 'Il fut commandé par un homme d’affaires, Celestino Martínez, qui voyait grand.'],
    ['[playfully] Las obras habían empezado nueve años antes.', 'Work had begun nine years earlier.', 'Les travaux avaient commencé neuf ans plus tôt.'],
  ]),
  escena('esquina', ['La esquina', 'The corner', 'L’angle'], [p(0, 'esquina', { g: 0.6 })], [
    ['Dos calles se encuentran, y el edificio aprovecha para hacer una entrada *triunfal*.', 'Two streets meet, and the building seizes the chance to make a grand entrance.', 'Deux rues se rencontrent, et le bâtiment en profite pour faire une entrée triomphale.'],
    ['Piedra artificial clara, ladrillo rojo y seis plantas de balcones.', 'Pale artificial stone, red brick and six floors of balconies.', 'Pierre artificielle claire, brique rouge et six étages de balcons.'],
    ['Lo empezó Tomás Rico, el arquitecto del Ayuntamiento. [sorrowful] Murió sin verlo acabado.', 'It was begun by Tomás Rico, the architect of the City Hall. He died before it was finished.', 'Il fut commencé par Tomás Rico, l’architecte de l’hôtel de ville. Il mourut sans le voir achevé.'],
    ['[softly] Lo terminó Víctor Beltrí.', 'It was completed by Víctor Beltrí.', 'C’est Víctor Beltrí qui le termina.'],
  ]),
  escena('puerta', ['Bajo la marquesina', 'Under the canopy', 'Sous la marquise'], [p(0, 'puerta', { g: 0.4, sobre: 3 })], [
    ['[excited] Un automóvil se detiene ante la puerta. ¡Qué *ruido*, y qué novedad!', 'A motor car pulls up at the door. What a noise, and what a novelty!', 'Une automobile s’arrête devant la porte. Quel bruit, et quelle nouveauté !'],
    ['[warmly] El portero, de uniforme, se adelanta. La marquesina protege del sol [playfully] y de las miradas.', 'The uniformed porter steps forward. The canopy shields guests from the sun and from prying eyes.', 'Le portier en uniforme s’avance. La marquise protège du soleil et des regards.'],
  ]),
  escena('balcones', ['Los balcones', 'The balconies', 'Les balcons'], [p(0, 'balcones', { g: 0.35 })], [
    ['[curious] Fíjate en los balcones: *cambian* en cada piso.', 'Notice the balconies: they change on every floor.', 'Observez les balcons : ils changent à chaque étage.'],
    ['[warmly] Piedra en el segundo, hierro en el tercero. Cuanto más arriba, más ligero.', 'Stone on the second, iron on the third. The higher you go, the lighter they get.', 'Pierre au deuxième, fer au troisième. Plus on monte, plus c’est léger.'],
    ['Entre ellos, molduras y relieves. Las nuestras están simplificadas; [playfully] las de verdad merecen unos prismáticos.', 'Between them, mouldings and carved reliefs. Ours are simplified; the real ones deserve binoculars.', 'Entre eux, moulures et reliefs. Les nôtres sont simplifiés ; les vrais méritent des jumelles.'],
  ]),
  escena('cupula', ['La cúpula', 'The dome', 'La coupole'], [p(0, 'cupula', { g: 0.7, sobre: 2 })], [
    ['[awe] Y en lo más alto, la cúpula. [warmly] Escamas de zinc, ventanas redondas y una linterna.', 'And at the very top, the dome. Zinc scales, round windows and a lantern.', 'Et tout en haut, la coupole. Écailles de zinc, fenêtres rondes et lanternon.'],
    ['Se ve desde *media* ciudad. [softly] Es la firma del edificio.', 'It can be seen from half the city. It is the building’s signature.', 'On la voit de la moitié de la ville. C’est la signature du bâtiment.'],
    ['Une las dos fachadas como un broche.', 'It joins the two façades like a clasp.', 'Elle réunit les deux façades comme une agrafe.'],
  ]),
  escena('azotea', ['La azotea', 'The rooftop', 'Le toit-terrasse'], [p(0, 'azotea', { g: 0.4, sobre: 10 })], [
    ['[playfully] Detrás de tanta elegancia, chimeneas, un depósito de agua y sábanas al sol.', 'Behind all that elegance: chimneys, a water tank and sheets drying in the sun.', 'Derrière tant d’élégance, des cheminées, un réservoir d’eau et des draps au soleil.'],
    ['[chuckles] Alguien tiene que lavarlas.', 'Somebody has to wash them.', 'Il faut bien que quelqu’un les lave.'],
    ['[warmly] Un hotel de lujo es también esto: mucha gente trabajando donde los huéspedes no miran.', 'A luxury hotel is also this: many people working where the guests do not look.', 'Un hôtel de luxe, c’est aussi cela : beaucoup de gens au travail là où les clients ne regardent pas.'],
  ]),
  escena('corte', ['El hotel por dentro', 'Inside the hotel', 'L’hôtel de l’intérieur'], [p(0, 'corte', { g: 0.3, sobre: 0 })], [
    ['[curious] ¿Entramos? [playfully] Hemos cortado el edificio como una casa de muñecas.', 'Shall we go in? We have cut the building open like a doll’s house.', 'On entre ? Nous avons ouvert le bâtiment comme une maison de poupée.'],
    ['[softly] No se ha encontrado un plano de aquel año. Todo el interior es imaginado.', 'No floor plan from that year has been found. The whole interior is imagined.', 'Aucun plan de cette année-là n’a été retrouvé. Tout l’intérieur est imaginé.'],
    ['[warmly] Lo que asoma en los suelos *sí* es real: vigas de hierro, muy modernas para la época.', 'What shows in the floors is real: iron beams, very modern for the time.', 'Ce qui dépasse des planchers est réel : des poutres de fer, très modernes pour l’époque.'],
  ]),
  escena('vestibulo', ['La recepción', 'The reception', 'La réception'], [p(0, 'vestibulo', { g: 0.25 })], [
    ['Una pareja firma en el registro. Las maletas esperan, [playfully] el ascensor también.', 'A couple signs the register. The suitcases are waiting, and so is the lift.', 'Un couple signe le registre. Les valises attendent, l’ascenseur aussi.'],
    ['[warmly] Madera, latón y una alfombra roja. La *primera* impresión cuenta.', 'Wood, brass and a red carpet. First impressions count.', 'Du bois, du laiton et un tapis rouge. La première impression compte.'],
    ['[whispers] ¿De dónde vienen? [playfully] Eso queda a tu imaginación.', 'Where have they come from? That is up to your imagination.', 'D’où viennent-ils ? À vous de l’imaginer.'],
  ]),
  escena('comedor', ['El comedor', 'The dining room', 'La salle à manger'], [p(0, 'comedor', { g: 0.25 }), p(1, 'cocina', { g: 0.25 })], [
    ['[softly] En el comedor, manteles blancos, suelo de baldosas y conversaciones en voz baja.', 'In the dining room, white tablecloths, a tiled floor and hushed conversations.', 'Dans la salle à manger, nappes blanches, sol carrelé et conversations à voix basse.'],
    ['[excited] Al otro lado de la pared, todo lo *contrario*: fuego, cazuelas y prisa.', 'On the other side of the wall, quite the opposite: fire, pots and hurry.', 'De l’autre côté du mur, tout le contraire : du feu, des casseroles et de la hâte.'],
    ['[warmly] Los separan un tabique [short pause] y todo un mundo.', 'A thin wall separates them, and a whole world.', 'Une cloison les sépare, et tout un monde.'],
  ]),
  escena('musica', ['El salón de música', 'The music room', 'Le salon de musique'], [p(0, 'musica', { g: 0.25 })], [
    ['[happy] En el primer piso toca un trío. [warmly] La pieza la hemos compuesto para la maqueta.', 'On the first floor, a trio is playing. We composed the piece for this model.', 'Au premier étage joue un trio. Le morceau a été composé pour la maquette.'],
    ['[sorrowful] Hay guerra en Europa. [softly] Aquí, por un rato, solo hay música.', 'There is war in Europe. Here, for a while, there is only music.', 'L’Europe est en guerre. Ici, pour un moment, il n’y a que la musique.'],
  ]),
  escena('habitaciones', ['Las habitaciones', 'The bedrooms', 'Les chambres'], [p(0, 'habitaciones', { g: 0.25 })], [
    ['Y arriba, cada habitación es una historia. [curious] Alguien escribe, alguien se peina, alguien deshace la maleta.', 'And upstairs, every room is a story. Someone writes, someone does her hair, someone unpacks.', 'Et en haut, chaque chambre est une histoire. On écrit, on se coiffe, on défait sa valise.'],
    ['[softly] Camas de hierro, armarios de luna, una luz junto a la cama.', 'Iron beds, mirrored wardrobes, a light by the bedside.', 'Des lits de fer, des armoires à glace, une lumière au chevet.'],
    ['[whispers] Ninguno conoce al de al lado.', 'None of them knows who is next door.', 'Aucun ne connaît son voisin.'],
    ['[softly] Mañana se irán, y vendrán otros.', 'Tomorrow they will leave, and others will come.', 'Demain ils partiront, et d’autres viendront.'],
  ]),
  escena('despedida', ['Todavía en su esquina', 'Still on its corner', 'Toujours à son angle'], [p(0, 'conjunto', { g: -0.8, z: [0.85, 1.25], sobre: 4 })], [
    ['El Gran Hotel dejó de ser hotel, pero *no* dejó la esquina.', 'The Gran Hotel stopped being a hotel, but it never left its corner.', 'Le Gran Hotel a cessé d’être un hôtel, mais il n’a pas quitté son angle.'],
    ['Hoy está protegido como Bien de Interés Cultural.', 'Since {2012|two thousand and twelve} it has been protected as a listed heritage building.', 'Depuis {2012|deux mille douze}, il est protégé au titre du patrimoine.'],
    ['[happy] Búscalo entre las calles del Aire y Jara. [softly] Primero verás la cúpula.', 'Look for it between Calle del Aire and Calle Jara. You will see the dome first.', 'Cherchez-le entre la rue del Aire et la rue Jara. Vous verrez d’abord la coupole.'],
  ]),
];
