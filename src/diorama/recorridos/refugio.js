// Recorrido guiado del refugio de la calle Gisbert. Datos: los de su ficha; lo que es deducción o invención, se dice.
import { vistas, CICLO } from '../refugio-datos.js';
import { escena, planosDe } from '../tomas.js';
const p = planosDe(vistas), h = (s) => [s, CICLO];
export const recorrido = [
  escena('llegada', ['La calle Gisbert', 'Calle Gisbert', 'La rue Gisbert'], [p(0, 'conjunto', { g: 0.4, z: [1.05, 0.8], hora: h(2) })], [
    ['[softly] Cartagena, hacia mil novecientos treinta y ocho. Hay guerra.', 'Cartagena, around nineteen thirty-eight. The country is at war.', 'Carthagène, vers mille neuf cent trente-huit. C’est la guerre.'],
    ['En la calle Gisbert, al pie de este cerro, la gente va a sus cosas.', 'In Calle Gisbert, at the foot of this hill, people go about their day.', 'Rue Gisbert, au pied de cette colline, chacun vaque à ses affaires.'],
    ['Pero fíjate en el muro. Tiene *bocas*.', 'But look at the wall. There are openings in it.', 'Mais regardez le mur. Il a des bouches.'],
  ]),
  escena('sirena', ['La sirena', 'The siren', 'La sirène'], [p(0, 'sirena', { corte: true, g: 0.35, z: [1.12, 0.9], hora: h(13) })], [
    ['[quietly] ¿La oyes? Es la sirena, en lo alto del castillo.', 'Can you hear it? That is the siren, up on the castle.', 'Vous l’entendez ? C’est la sirène, en haut du château.'],
    ['Avisa de que vienen aviones. Su forma la hemos *imaginado*.', 'It warns everyone that planes are on their way. We had to imagine what it looked like.', 'Elle annonce des avions. Sa forme, nous l’avons imaginée.'],
  ]),
  escena('normas', ['Qué había que hacer', 'What to do', 'Que faire ?'], [p(0, 'calle', { corte: true, g: 0.3, z: [1.1, 0.88], hora: h(12.5) })], [
    ['Las instrucciones eran claras. Deja lo que estés haciendo. Baja del tranvía.', 'The instructions were clear. Stop what you are doing. Get off the tram.', 'Les consignes étaient claires. Laissez ce que vous faites. Descendez du tramway.'],
    ['No intentes llegar a casa. No corras. No grites.', 'Do not try to get home. Do not run. Do not shout.', 'N’essayez pas de rentrer chez vous. Ne courez pas. Ne criez pas.'],
    ['[slowly] Y no te quedes mirando al cielo. Entra en el *primer* refugio que encuentres.', 'And do not stand there watching the sky. Go into the first shelter you find.', 'Et ne restez pas à regarder le ciel. Entrez dans le premier abri venu.'],
  ]),
  escena('boca', ['Una boca', 'A way in', 'Une bouche'], [p(0, 'boca', { corte: true, g: -0.3, z: [1.1, 0.92], hora: h(17) })], [
    ['Este refugio tenía veinte bocas a lo largo de la acera. Aquí hemos hecho cuatro.', 'This shelter had twenty entrances along the pavement. We have made four.', 'Cet abri avait vingt bouches le long du trottoir. Ici, nous en avons fait quatre.'],
    ['Entrar con calma era importante. El pánico también *mataba*.', 'Going in calmly mattered. Panic at the door could kill too.', 'Il fallait entrer dans le calme. La panique aussi pouvait tuer.'],
    ['[sorrowful] Una carta de la época cuenta ocho muertos en una avalancha. La mayoría, niños.', 'A letter of the time tells of eight people trampled to death. Most were children.', 'Une lettre de l’époque parle de huit morts dans une bousculade. Des enfants, pour la plupart.'],
  ]),
  escena('red', ['Bajo el cerro', 'Under the hill', 'Sous la colline'], [p(0, 'red', { corte: true, g: 0.35, z: [1.12, 0.82], hora: h(27) })], [
    ['[awe] Quitamos la cima del cerro… y *esto* había debajo.', 'We lift off the top of the hill, and this is what lay beneath.', 'On enlève le haut de la colline, et voici ce qu’il y avait dessous.'],
    ['Se excavó desde mil novecientos treinta y siete, en plena guerra.', 'It was dug from nineteen thirty-seven, while the war went on.', 'On l’a creusé à partir de mille neuf cent trente-sept, en pleine guerre.'],
    ['La ciudad no podía pagarlo, así que puso el dinero el Gobierno.', 'The city could not afford it, so the Government paid.', 'La ville ne pouvait pas payer, alors le Gouvernement avança l’argent.'],
    ['Cabían unas cinco mil quinientas personas. Era uno de los más grandes de Cartagena.', 'It held about five and a half thousand people. It was one of the largest in Cartagena.', 'Il pouvait abriter environ cinq mille cinq cents personnes. C’était l’un des plus grands.'],
    ['Este no es su plano. El trazado es nuestro, para explicar cómo funcionaba.', 'This is not its real plan. The layout is ours, to show how it worked.', 'Ce n’est pas son plan. Le tracé est de nous, pour montrer comment il fonctionnait.'],
  ]),
  escena('bancos', ['Los bancos', 'The benches', 'Les bancs'], [p(0, 'galeria', { corte: true, g: 0.18, z: [1.08, 0.92], hora: h(34) }), p(2, 'bancos', { corte: true, g: 0.3, z: [1.1, 0.92], hora: h(41) })], [
    ['Los refugios de la ciudad se pensaban con bancos corridos, pegados a la pared.', 'The city’s shelters were planned with long benches against the walls.', 'Les abris de la ville étaient prévus avec de longs bancs contre les murs.'],
    ['Pero no había asiento para todos.', 'But there were not enough seats for everyone.', 'Mais il n’y avait pas de place assise pour tous.'],
    ['Unos juegan a las cartas. Otra hace punto. Cualquier cosa, con tal de no pensar.', 'Some play cards. One woman knits. Anything at all, to keep their minds off what is happening.', 'Certains jouent aux cartes. Une femme tricote. N’importe quoi, pour ne pas penser.'],
  ]),
  escena('espera', ['La espera', 'The wait', 'L’attente'], [p(0, 'esperar', { corte: true, g: -0.3, z: [1.1, 0.88], hora: h(47) })], [
    ['[whispers] Escucha. Esos golpes sordos son las bombas, ahí fuera.', 'Listen. Those dull thuds are the bombs, out there.', 'Écoutez. Ces coups sourds, ce sont les bombes, dehors.'],
    ['A veces había que esperar así muchas horas.', 'Sometimes people had to wait like this for many hours.', 'Parfois, il fallait attendre ainsi de longues heures.'],
    ['[sighs] Cartagena sufrió decenas de bombardeos. Murieron más de doscientas personas.', 'Cartagena was bombed dozens of times. More than two hundred people died.', 'Carthagène subit des dizaines de bombardements. Plus de deux cents personnes moururent.'],
    ['Al caer la tarde, mucha gente se marchaba, y Cartagena parecía una ciudad abandonada.', 'As evening fell, many people left, and Cartagena looked like an abandoned city.', 'Le soir venu, beaucoup de gens partaient, et Carthagène semblait une ville abandonnée.'],
  ]),
  escena('cuidados', ['Agua, mantas y curas', 'Water, blankets, first aid', 'Eau, couvertures et soins'], [p(0, 'agua', { corte: true, g: 0.3, z: [1.1, 0.92], hora: h(38) }), p(1, 'botiquin', { corte: true, g: 0.3, z: [1.1, 0.9], hora: h(44) })], [
    ['Para aguantar hacía falta agua, luz propia y mantas.', 'To hold out down here, people needed water, their own light and plenty of blankets.', 'Pour tenir, il fallait de l’eau, sa propre lumière et des couvertures.'],
    ['Y un sitio donde curar. Este refugio tenía su *botiquín*.', 'And somewhere to treat people. This shelter had its own first-aid room.', 'Et un endroit pour soigner. Cet abri avait son infirmerie.'],
  ]),
  escena('tajo', ['Seguir cavando', 'Still digging', 'Creuser encore'], [p(0, 'tajo', { corte: true, g: 0.3, z: [1.1, 0.9], hora: h(23) }), p(2, 'escombro', { corte: true, g: 0.25, z: [1.08, 0.9], hora: h(28) })], [
    ['[curious] Al fondo suenan picos. ¿Sabes por qué?', 'At the back, you can hear picks. Do you know why?', 'Au fond, on entend des pioches. Savez-vous pourquoi ?'],
    ['Picos y palas servían para salir, si un derrumbe cerraba el paso.', 'Picks and shovels were there to get out, if a collapse blocked the way.', 'Pioches et pelles servaient à sortir, si un éboulement barrait le passage.'],
    ['Y para algo más. Mientras esperaban, la gente seguía *abriendo* galerías.', 'And for something else. While they waited, people went on digging new galleries.', 'Et à autre chose. Pendant l’attente, on continuait à creuser des galeries.'],
    ['Aquí la tierra sale en espuertas y en carretilla, hasta aquel montón.', 'Here the earth goes out in baskets and by barrow, to that heap over there.', 'Ici, la terre sort dans des paniers et en brouette, jusqu’à ce tas là-bas.'],
  ]),
  escena('parada', ['Sin terminar', 'Unfinished', 'Inachevé'], [p(0, 'parada', { corte: true, g: 0.3, z: [1.1, 0.9], hora: h(33) })], [
    ['Esta se quedó a medias. El refugio de Gisbert *nunca* llegó a terminarse.', 'This one was left half done. The Gisbert shelter was never finished.', 'Celle-ci est restée à moitié faite. L’abri de Gisbert ne fut jamais terminé.'],
    ['Donde la roca era firme, podía dejarse desnuda. Los maderos los hemos puesto nosotros.', 'Where the rock was firm, it could be left bare. The timbers are our addition.', 'Là où la roche était solide, on pouvait la laisser nue. Les étais sont un ajout de notre part.'],
  ]),
  escena('salida', ['Ha pasado', 'All clear', 'Fin de l’alerte'], [p(0, 'calle', { corte: true, g: -0.3, z: [0.9, 1.05], hora: h(79) })], [
    ['[warmly] Y ahora, el toque que todos esperaban. Se puede *salir*.', 'And now, the signal everyone was waiting for. It is safe to come out into the street again.', 'Et maintenant, le signal que tous attendaient. On peut sortir.'],
    ['Cada uno vuelve a lo que dejó. Hasta la próxima sirena.', 'Everyone goes back to what they left. Until the next siren.', 'Chacun reprend ce qu’il avait laissé. Jusqu’à la prochaine sirène.'],
  ]),
  escena('final', ['Más de sesenta años', 'More than sixty years', 'Plus de soixante ans'], [p(0, 'cerro', { corte: true, g: -0.3, z: [0.92, 1.05], hora: h(3) }), p(2, 'conjunto', { corte: true, g: -0.4, z: [0.82, 1.05], hora: h(85) })], [
    ['Al acabar la guerra, el refugio quedó cerrado más de sesenta años.', 'When the war ended, the shelter stayed closed for more than sixty years.', 'À la fin de la guerre, l’abri resta fermé plus de soixante ans.'],
    ['Hoy, una parte de estas galerías es un *museo*.', 'Today, part of these galleries is a museum.', 'Aujourd’hui, une partie de ces galeries est un musée.'],
    ['[softly] Si entras, párate un momento en silencio. Y piensa en quienes esperaron ahí.', 'If you go in, stand still for a moment. And think of those who waited there.', 'Si vous y entrez, arrêtez-vous un instant en silence. Et pensez à ceux qui ont attendu là.'],
  ]),
];
