// Recorrido guiado del Campamento de Carthagineses y Romanos. Datos: los de su ficha (programa de 2026, Festivales de España, planos del campamento). Lo inventado se dice.
import { vistas, CICLO, APAGA, FUEGOS } from '../campamento-datos.js';
import { escena, planosDe } from '../tomas.js';
const p = planosDe(vistas);
export const recorrido = [
  escena('llegada', ['Una ciudad de diez días', 'A ten-day city', 'Une ville de dix jours'], [p(0, 'conjunto', { g: 0.5, z: [1.35, 0.85] })], [
    ['Domingo, veintisiete de septiembre de {2026|dos mil veintiséis}. [happy] Última noche de fiestas.', 'Sunday the twenty-seventh of September, {2026|two thousand and twenty-six}. The last night of the festival.', 'Dimanche vingt-sept septembre {2026|deux mille vingt-six}. Dernière nuit de fête.'],
    ['[awe] Junto al estadio ha crecido una ciudad que solo existe *diez* días al año.', 'Next to the stadium, a city has sprung up that exists for only ten days a year.', 'Près du stade a poussé une ville qui n’existe que dix jours par an.'],
    ['[warmly] Dentro se juega a algo muy serio: [softly] volver a contar la historia.', 'Inside, they play at something very serious: telling history all over again.', 'À l’intérieur, on joue à une chose très sérieuse : raconter l’histoire à nouveau.'],
  ]),
  escena('anibal', ['La Vía Aníbal', 'The Via Hannibal', 'La Via Hannibal'], [p(0, 'anibal', { g: 0.25 }), p(3, 'tropa', { g: 0.2 })], [
    ['El campamento tiene dos calles, y cada una tiene su bando.', 'The camp has two streets, and each one has its side.', 'Le campement a deux rues, et chacune a son camp.'],
    ['[dramatically] Esta es la Vía Aníbal. Aquí mandan los *carthagineses*.', 'This is Via Hannibal. Here the Carthaginians rule.', 'Voici la Via Hannibal. Ici commandent les Carthaginois.'],
    ['[warmly] Son los herederos de quienes fundaron Qart Hadasht, la ciudad nueva.', 'They are the heirs of those who founded Qart Hadasht, the new city.', 'Ce sont les héritiers de ceux qui fondèrent Qart Hadasht, la ville nouvelle.'],
    ['[excited] ¡Ya viene una tropa! Tambores, pieles, escudos [short pause] [playfully] y muchas horas de costura.', 'Here comes a troop! Drums, furs, shields and many hours of sewing.', 'Voilà une troupe ! Tambours, fourrures, boucliers et bien des heures de couture.'],
  ], { aire: 2.3 }),
  escena('bomilcar', ['Las casetas', 'The festival tents', 'Les pavillons'], [p(0, 'bomilcar', { g: 0.1, sobre: 9, z: [0.98, 0.9], b: 0.02, tope: 1.05, corte: true }), p(2, 'isis', { g: 0.1, z: [0.98, 0.9], b: 0.02, tope: 1.05 })], [
    ['Cada grupo levanta su caseta, con una fachada de película.', 'Each group builds its own pavilion, with a façade fit for a film.', 'Chaque groupe monte son pavillon, avec une façade de cinéma.'],
    ['[happy] Esta es la de los Navegantes de Bomílcar: olas, columnas azules y dos caballitos de mar.', 'This one belongs to the Navigators of Bomilcar: waves, blue columns and two seahorses.', 'Celui-ci est celui des Navigateurs de Bomilcar : vagues, colonnes bleues et deux hippocampes.'],
    ['[warmly] Más allá, los Caballeros e Isis de Carthago, detrás de sus columnas.', 'Further on, the Knights and Isis of Carthage, behind their columns.', 'Plus loin, les Chevaliers et Isis de Carthage, derrière leurs colonnes.'],
    ['[happy] Banderines, bombillas y olor a cena.', 'Bunting, light bulbs and the smell of supper.', 'Des fanions, des ampoules et une odeur de dîner.'],
    ['[warmly] En total son unas cincuenta tropas y legiones. Aquí ves la mitad del campamento.', 'In all there are some fifty troops and legions. Here you see half of the camp.', 'En tout, il y a une cinquantaine de troupes et de légions. Vous voyez ici la moitié du campement.'],
  ]),
  escena('scipion', ['La Vía Scipión', 'The Via Scipio', 'La Via Scipion'], [p(0, 'scipion', { g: -0.25, sobre: 10, corte: true }), p(1, 'legion', { g: -0.2 })], [
    ['[dramatically] Al otro lado, la Vía Scipión. Territorio *romano*.', 'On the other side, Via Scipio. Roman territory.', 'De l’autre côté, la Via Scipion. Territoire romain.'],
    ['La legión avanza en bloque: escudos, crestas y un solo paso.', 'The legion advances as one: shields, crests and a single step.', 'La légion avance en bloc : boucliers, crêtes et un seul pas.'],
    ['[softly] Detrás de cada coraza hay alguien que lleva meses esperando este día.', 'Behind every breastplate is someone who has waited months for this day.', 'Derrière chaque cuirasse, il y a quelqu’un qui attend ce jour depuis des mois.'],
    ['[playfully] El lunes, muchos volverán a la oficina. [dramatically] Hoy son la legión.', 'On Monday, many will be back at the office. Tonight they are the legion.', 'Lundi, beaucoup retourneront au bureau. Ce soir, ils sont la légion.'],
  ], { aire: 2.3 }),
  escena('ara', ['Piedra de mentira', 'Make-believe stone', 'Fausse pierre'], [p(0, 'ara', { g: 0.1, sobre: 3, z: [0.98, 0.9], b: 0.02, tope: 1.05, corte: true }), p(1, 'rehenes', { g: 0.1, sobre: 9, z: [0.92, 0.86], b: 0.02, tope: 1, corte: true })], [
    ['El Ara Pacis imita un altar de Roma. Parece mármol; [playfully] es *ilusión*.', 'The Ara Pacis imitates an altar in Rome. It looks like marble; it is make-believe.', 'L’Ara Pacis imite un autel de Rome. On dirait du marbre ; c’est de l’illusion.'],
    ['[curious] Y esos dos elefantes guardan la puerta de los {Rehenes|Reenes} de Carthago.', 'And those two elephants guard the door of the Hostages of Carthage.', 'Et ces deux éléphants gardent la porte des Otages de Carthage.'],
    ['[warmly] Las portadas que hemos podido comprobar siguen fotografías. Las demás, el estilo del campamento.', 'The façades we could check follow photographs. The rest follow the style of the camp.', 'Les façades vérifiées suivent des photographies. Les autres, le style du campement.'],
  ]),
  escena('mesas', ['Dentro, la gente', 'Inside, the people', 'À l’intérieur, les gens'], [p(0, 'mesas', { g: 0.14, sobre: 0, corte: true, z: [0.9, 0.78], tope: 1.05 })], [
    ['[softly] Pero el corazón del campamento está *dentro*: una mesa, una silla y alguien que te invita a pasar.', 'But the heart of the camp is inside: a table, a chair and someone inviting you in.', 'Mais le cœur du campement est à l’intérieur : une table, une chaise et quelqu’un qui vous invite.'],
    ['[happy] Se cena, se canta, se discute [short pause] y se empieza a preparar el año que viene.', 'They eat, they sing, they argue, and they start planning next year.', 'On dîne, on chante, on discute, et l’on prépare déjà l’année prochaine.'],
    ['[warmly] Las fiestas nacieron en {1990|mil novecientos noventa}. Ya hay familias enteras que las han heredado.', 'The festival began in {1990|nineteen ninety}. By now, whole families have inherited it.', 'Les fêtes sont nées en {1990|mille neuf cent quatre-vingt-dix}. Des familles entières en ont hérité.'],
  ]),
  escena('escenario', ['Todos juntos', 'All together', 'Tous ensemble'], [p(0, 'publico', { g: 0.3, sobre: 4, corte: true, tope: 1.05, z: [1, 0.9] }), p(1, 'escenario', { g: 0.3, sobre: 8 })], [
    ['[excited] Esta noche, los dos bandos se *mezclan* frente al escenario.', 'Tonight, the two sides mingle in front of the stage.', 'Ce soir, les deux camps se mêlent devant la scène.'],
    ['[warmly] Durante estos días han revivido bodas, batallas y desembarcos: la guerra entre Cartago y Roma por esta ciudad.', 'These days they have relived weddings, battles and landings: the war between Carthage and Rome for this city.', 'Ces jours-ci, ils ont revécu noces, batailles et débarquements : la guerre entre Carthage et Rome pour cette ville.'],
    ['[softly] Hoy no hay vencedores. [warmly] Hoy hay despedida.', 'Tonight there are no winners. Tonight there is a farewell.', 'Ce soir, pas de vainqueurs. Ce soir, on se dit au revoir.'],
  ], { aire: 2.3 }),
  escena('llama', ['El Fuego Sagrado', 'The Sacred Fire', 'Le Feu sacré'], [p(0, 'llama', { g: 0.35, hora: [APAGA - 11, CICLO] })], [
    ['[dramatically] Queda lo más difícil: apagar el Fuego Sagrado, que ha ardido todas las fiestas.', 'The hardest part remains: putting out the Sacred Fire, which has burned all through the festival.', 'Reste le plus difficile : éteindre le Feu sacré, qui a brûlé pendant toute la fête.'],
    ['[softly] Alrededor, los personajes de la historia guardan silencio.', 'Around it, the characters of the story fall silent.', 'Autour, les personnages de l’histoire font silence.'],
    ['[whispers] La llama baja. [short pause] Baja un poco más.', 'The flame sinks. And sinks a little more.', 'La flamme baisse. Elle baisse encore un peu.'],
  ], { aire: 3 }),
  escena('fuegos', ['El cielo', 'The sky', 'Le ciel'], [p(0, 'fuegos', { g: 0.3, tope: 1, hora: [FUEGOS[0] + 4, CICLO] })], [
    ['[excited] ¡Y el cielo *responde*!', 'And the sky answers!', 'Et le ciel répond !'],
    ['[playfully] En el programa, los fuegos empiezan media hora después. Aquí no hemos querido hacerte esperar.', 'On the programme, the fireworks start half an hour later. We did not want to keep you waiting.', 'Au programme, le feu d’artifice commence une demi-heure plus tard. Nous n’avons pas voulu vous faire attendre.'],
  ], { aire: 3 }),
  escena('despedida', ['Hasta el próximo año', 'Until next year', 'À l’année prochaine'], [p(0, 'conjunto', { g: -0.8, z: [0.75, 1.15] })], [
    ['[sorrowful] En unos días se desmontarán las columnas y los templos. [warmly] La explanada volverá a ser explanada.', 'In a few days the columns and temples will be taken down. The esplanade will be an esplanade again.', 'Dans quelques jours, on démontera les colonnes et les temples. L’esplanade redeviendra une esplanade.'],
    ['Cada columna se guardará hasta el próximo septiembre.', 'Every column will be stored away until next September.', 'Chaque colonne sera rangée jusqu’au prochain mois de septembre.'],
    ['Hace más de dos mil años, aquella guerra [dramatically] la ganó *Roma*.', 'More than two thousand years ago, Rome won that war.', 'Il y a plus de deux mille ans, c’est Rome qui gagna cette guerre.'],
    ['[happy] Esta, cada septiembre [short pause] la ganan los *dos*.', 'This one, every September, is won by both.', 'Celle-ci, chaque septembre, ce sont les deux qui la gagnent.'],
  ]),
];
