// Recorrido guiado del anfiteatro romano. Datos: los de su ficha; lo que es propuesta o invención, se dice.
import { vistas, CICLO } from '../anfiteatro-datos.js';
import { escena, planosDe } from '../tomas.js';
const p = planosDe(vistas), h = (s) => [s, CICLO];
export const recorrido = [
  escena('llegada', ['Día de juegos', 'A day at the games', 'Jour de jeux'], [p(0, 'conjunto', { g: 0.4, z: [1.02, 0.74], hora: h(2) })], [
    ['[softly] Carthago Nova, hacia el año {125|ciento veinticinco}. Hoy hay juegos.', 'Carthago Nova, around the year {125|one hundred and twenty-five}. Today there are games.', 'Carthago Nova, vers l’an {125|cent vingt-cinq}. Aujourd’hui, il y a des jeux.'],
    ['Este es el anfiteatro. Aquí cabían entre diez mil y once mil personas.', 'This is the amphitheatre. It held between ten and eleven thousand people.', 'Voici l’amphithéâtre. Il accueillait entre dix et onze mille personnes.'],
    ['La gente que ves es imaginada. Lo que falta del edificio, también.', 'The people you see are imagined. So are the missing parts of the building.', 'Les gens que tu vois sont imaginés. Les parties disparues du bâtiment aussi.'],
  ]),
  escena('cerro', ['Apoyado en el cerro', 'Resting on the hill', 'Appuyé sur la colline'], [p(0, 'cerro', { g: -0.5, z: [1.08, 0.86], hora: h(12) })], [
    ['[curious] ¿Cómo se levanta algo así? Con ayuda. Un tercio descansa sobre la roca del cerro.', 'How do you raise something like this? With help. A third of it rests on the rock of the hill.', 'Comment bâtir une telle chose ? Avec de l’aide. Un tiers repose sur la roche de la colline.'],
    ['Por ahí el graderío casi se recuesta en la ladera.', 'On that side, the seating almost lies back against the slope.', 'De ce côté, les gradins s’adossent presque à la pente.'],
    ['El resto se sostiene con bóvedas, muros y toneladas de relleno.', 'The rest is held up by vaults, walls and tonnes of packed earth.', 'Le reste tient grâce à des voûtes, des murs et des tonnes de remblai.'],
  ]),
  escena('pasillo', ['La entrada', 'The way in', 'L’entrée'], [p(0, 'corredor', { g: 0.35, z: [1.08, 0.84], hora: h(4) })], [
    ['Abrimos el edificio. Por este pasillo se entraba a la arena desde el suroeste.', 'Let us open the building. This passage led into the arena from the south-west.', 'Ouvrons le bâtiment. Ce couloir menait à l’arène depuis le sud-ouest.'],
    ['Mide unos veinte metros y baja en cuesta. Tenía una puerta de madera en cada extremo.', 'It is about twenty metres long and slopes downwards. It had a wooden door at each end.', 'Il mesure une vingtaine de mètres et descend en pente. Il avait une porte en bois à chaque bout.'],
    ['[quietly] Quizá por aquí se llevaban también a los *muertos*.', 'Perhaps the dead were carried out this way too.', 'C’est peut-être aussi par ici que l’on emportait les morts.'],
  ]),
  escena('carceres', ['Las celdas', 'The cells', 'Les cellules'], [p(0, 'carceres', { g: 0.3, z: [1.1, 0.84], hora: h(3) })], [
    ['[whispers] A los lados de la entrada hay cuatro celdas con bóveda.', 'On either side of the entrance there are four vaulted cells.', 'De part et d’autre de l’entrée, il y a quatre cellules voûtées.'],
    ['Se abren directamente a la arena. En ellas esperaban las fieras, o los hombres.', 'They open straight onto the arena. Beasts waited in them, or men.', 'Elles s’ouvrent directement sur l’arène. Des fauves y attendaient, ou des hommes.'],
    ['[surprised] ¡Sube la reja! Sale un jabalí.', 'The grille goes up! Out comes a wild boar.', 'La grille se lève ! Un sanglier en sort.'],
  ]),
  escena('podio', ['El muro pintado', 'The painted wall', 'Le mur peint'], [p(0, 'podio', { g: 0.4, z: [1.08, 0.88], hora: h(14) })], [
    ['Este muro separa a la gente del peligro. Pasa de los dos metros de alto.', 'This wall keeps the crowd away from danger. It is over two metres high.', 'Ce mur sépare le public du danger. Il dépasse les deux mètres de haut.'],
    ['Estaba enlucido y pintado. La banda roja de abajo se ha encontrado.', 'It was plastered and painted. The red band at the bottom has been found.', 'Il était enduit et peint. La bande rouge du bas a été retrouvée.'],
    ['Lo de arriba imita mármol, pero eso es solo una posibilidad.', 'The upper part imitates marble here, but that is only a possibility.', 'Le haut imite ici le marbre, mais ce n’est qu’une possibilité.'],
  ]),
  escena('sillas', ['Los primeros', 'The front row', 'Les premiers rangs'], [p(0, 'sillas', { g: 0.35, z: [1.1, 0.86], hora: h(20) })], [
    ['Delante quedaba un pasillo ancho para las sillas de los magistrados.', 'A wide strip was left at the front for the magistrates’ chairs.', 'Devant, un large passage restait libre pour les sièges des magistrats.'],
    ['Eran sillas plegables, que se traían para la ocasión.', 'They were folding chairs, brought along for the occasion.', 'C’étaient des sièges pliants, apportés pour l’occasion.'],
    ['[mischievously] Cuanto más importante eras, más cerca te sentabas.', 'The more important you were, the closer you sat.', 'Plus on était important, plus on était assis près de l’arène.'],
  ]),
  escena('publico', ['El público', 'The crowd', 'Le public'], [p(0, 'vomitorio', { g: 0.3, z: [1.1, 0.9], hora: h(24) }), p(2, 'gradas', { g: 0.35, z: [1.1, 0.88], hora: h(33) })], [
    ['[playfully] Esta puerta se llama vomitorio. No es lo que piensas.', 'This doorway is called a vomitorium. It is not what you think.', 'Cette porte s’appelle un vomitoire. Ce n’est pas ce que tu crois.'],
    ['Es la boca por la que la gente entraba y salía de las gradas.', 'It is simply the mouth through which people came in and out of the seating.', 'C’est la bouche par où la foule entrait dans les gradins et en sortait.'],
    ['Arriba del todo hemos sentado a las mujeres, como mandaba una norma de Augusto.', 'At the very top we have seated the women, as a rule of Augustus required.', 'Tout en haut, nous avons placé les femmes, comme le voulait une règle d’Auguste.'],
  ]),
  escena('foso', ['Debajo de la arena', 'Beneath the arena', 'Sous l’arène'], [p(0, 'fosa', { g: 0.4, z: [1.15, 0.86], hora: h(12) })], [
    ['[curious] En diciembre de {2023|dos mil veintitrés} apareció un foso en el centro.', 'In December {2023|twenty twenty-three} a pit was found in the centre.', 'En décembre {2023|deux mille vingt-trois}, une fosse est apparue au centre.'],
    ['Se vieron unas escaleras y las huellas de las tablas que lo cubrían.', 'There were steps, and the marks of the planks that covered it.', 'On y a vu un escalier et les traces des planches qui la couvraient.'],
    ['Su tamaño y lo que hay dentro nos los hemos inventado: un torno y un ciervo que espera.', 'Its size and what is inside are our invention: a winch, and a stag, waiting.', 'Sa taille et ce qu’elle contient, nous les avons inventés : un treuil et un cerf qui attend.'],
  ]),
  escena('caceria', ['La cacería', 'The hunt', 'La chasse'], [p(0, 'venatio', { g: 0.25, z: [1.12, 0.94], hora: h(27.2) }), p(2, 'arena', { g: 0.3, z: [0.95, 0.8], hora: h(36) })], [
    ['[quietly] Un hombre con una lanza, frente a un jabalí. [short pause]', 'One man with a spear, facing a wild boar.', 'Un homme avec une lance, face à un sanglier.'],
    ['[awe] ¡Lo esquiva por muy poco! La grada ruge.', 'He dodges it by a hair! The crowd roars.', 'Il l’esquive de justesse ! Les gradins rugissent.'],
    ['En las termas del puerto apareció la pintura de un cazador. De ahí sale este.', 'A painting of a hunter was found in the harbour baths. That is where this one comes from.', 'Dans les thermes du port, on a trouvé la peinture d’un chasseur. Celui-ci vient de là.'],
    ['[sorrowful] Aquí nadie sale herido. En la realidad morían animales, y también *personas*.', 'Here nobody is hurt. In reality, animals died, and people too.', 'Ici, personne n’est blessé. En réalité, des animaux mouraient, et des personnes aussi.'],
  ]),
  escena('salas', ['Los que esperan', 'Those who wait', 'Ceux qui attendent'], [p(0, 'salas', { g: 0.35, z: [1.08, 0.84], hora: h(8) }), p(2, 'cloacas', { g: 0.3, z: [1.06, 0.9], hora: h(20) })], [
    ['En el otro eje había tres salas con bóveda. Solo la central daba a la arena.', 'On the other axis there were three vaulted rooms. Only the middle one opened onto the arena.', 'Sur l’autre axe, il y avait trois salles voûtées. Seule celle du centre donnait sur l’arène.'],
    ['Hemos puesto a unos gladiadores. Los dos tipos salen en una lamparilla de un museo de Cartagena.', 'We have placed some gladiators here. Both types appear on a small lamp in a Cartagena museum.', 'Nous y avons mis des gladiateurs. Les deux types figurent sur une petite lampe d’un musée de Carthagène.'],
    ['Y bajo sus pies, dos *cloacas*, una encima de otra, que llevaban el agua hacia el mar.', 'And under their feet, two drains, one above the other, carried the water towards the sea.', 'Et sous leurs pieds, deux égouts superposés menaient l’eau vers la mer.'],
  ]),
  escena('debajo', ['Lo que hay debajo', 'What lies beneath', 'Ce qu’il y a dessous'], [p(0, 'planta', { g: 0.45, z: [1.06, 0.8], hora: h(48) })], [
    ['Entre los cimientos hay un muro de adobe. Es de otro anfiteatro, más antiguo.', 'Among the foundations is a mud-brick wall. It belongs to another, older amphitheatre.', 'Parmi les fondations, il y a un mur de brique crue. Il appartient à un autre amphithéâtre, plus ancien.'],
    ['En {2026|dos mil veintiséis} se anunció algo que aquí no enseñamos: unos trescientos noventa cráneos.', 'In {2026|twenty twenty-six} came news of something we do not show here: some three hundred and ninety skulls.', 'En {2026|deux mille vingt-six}, on a annoncé ce que nous ne montrons pas ici : quelque trois cent quatre-vingt-dix crânes.'],
    ['[softly] Son más viejos que el edificio. Quizá tengan que ver con la guerra de Escipión. Aún se investiga.', 'They are older than the building. They may be linked to Scipio’s war. Research goes on.', 'Ils sont plus anciens que l’édifice. Ils sont peut-être liés à la guerre de Scipion. On étudie encore.'],
  ]),
  escena('despues', ['Después', 'Afterwards', 'Ensuite'], [p(0, 'inscripcion', { g: 0.3, z: [1.08, 0.9], hora: h(52) }), p(1, 'conjunto', { g: -0.4, z: [0.76, 1.02], hora: h(60) })], [
    ['Esta inscripción recuerda a Lucio Emilio Recto. Quizá estuvo aquí, sobre una entrada.', 'This inscription remembers Lucius Aemilius Rectus. It may have stood here, over an entrance.', 'Cette inscription rappelle Lucius Aemilius Rectus. Elle était peut-être ici, au-dessus d’une entrée.'],
    ['Los juegos se acabaron y el edificio se fue enterrando.', 'The games came to an end, and little by little the building was buried.', 'Les jeux prirent fin et l’édifice s’enterra peu à peu.'],
    ['A mediados del siglo diecinueve le construyeron una plaza de toros *encima*.', 'In the middle of the nineteenth century, a bullring was built on top of it.', 'Au milieu du dix-neuvième siècle, on construisit une arène de corrida par-dessus.'],
    ['[warmly] Hoy los arqueólogos lo sacan a la luz, poco a poco. Y cada año cuenta *algo nuevo*.', 'Today archaeologists are bringing it back to light, little by little. And it still has more to tell.', 'Aujourd’hui, les archéologues le ramènent peu à peu à la lumière. Et il a encore beaucoup à raconter.'],
  ]),
];
