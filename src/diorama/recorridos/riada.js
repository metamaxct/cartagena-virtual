// Recorrido guiado de la riada de 1919. Datos: los de su ficha.
import { vistas, CICLO } from '../riada-datos.js';
import { escena, planosDe } from '../tomas.js';
const p = planosDe(vistas), h = (s) => [s, CICLO];
export const recorrido = [
  escena('noche', ['Veintinueve de septiembre', 'The twenty-ninth of September', 'Le vingt-neuf septembre'], [p(0, 'conjunto', { g: 0.3, z: [1.0, 0.8], hora: h(2) })], [
    ['[softly] Cartagena, veintinueve de septiembre de mil novecientos diecinueve. Es de *noche*, y llueve.', 'Cartagena, the twenty-ninth of September, {1919|nineteen nineteen}. It is night, and it is raining.', 'Carthagène, le vingt-neuf septembre {1919|mille neuf cent dix-neuf}. Il fait nuit, et il pleut.'],
    ['Esto que parece un río es la calle del *Carmen*.', 'This thing that looks like a river is a street: Calle del Carmen.', 'Ce qui ressemble à une rivière est une rue : la calle del Carmen.'],
  ]),
  escena('lluvia', ['Desde las siete', 'Since seven o’clock', 'Depuis sept heures'], [p(0, 'calle', { corte: true, g: 0.35, z: [1.1, 0.88], hora: h(8) })], [
    ['Empezó hacia las siete de la tarde. Venían de un verano *seco*.', 'It started at about seven in the evening. It had been a dry summer.', 'Cela a commencé vers sept heures du soir. L’été avait été sec.'],
    ['Las ramblas se desbordaron. Y el agua hizo lo que hace siempre: buscar la parte más *baja*.', 'The dry riverbeds overflowed. And the water did what water always does: it looked for the lowest ground.', 'Les ravins ont débordé. Et l’eau a fait ce qu’elle fait toujours : chercher le point le plus bas.'],
    ['La parte más baja era la *ciudad*.', 'The lowest ground was the city.', 'Le point le plus bas, c’était la ville.'],
  ]),
  escena('tranvia', ['Un tranvía en el suelo', 'A tram on its side', 'Un tramway couché'], [p(0, 'tranvia', { corte: true, g: 0.35, z: [1.1, 0.85], hora: h(18) })], [
    ['Aquí, a la entrada de la calle, el agua ha *volcado* un tranvía.', 'Here, at the top of the street, the water has knocked over a tram.', 'Ici, à l’entrée de la rue, l’eau a renversé un tramway.'],
    ['Era de la línea del Barrio Peral. Un coche eléctrico, amarillo, para cuarenta viajeros.', 'It ran on the Barrio Peral line. An electric car, painted yellow, for forty passengers.', 'Il faisait la ligne du Barrio Peral. Une voiture électrique, jaune, pour quarante voyageurs.'],
    ['Y se ha quedado así. Tumbado, como un *juguete*.', 'And there it lies, on its side, like a toy.', 'Et il est resté là, couché, comme un jouet.'],
  ]),
  escena('oscuras', ['A oscuras', 'In the dark', 'Dans le noir'], [p(0, 'miradores', { corte: true, g: 0.3, z: [1.1, 0.9], hora: h(28) })], [
    ['Entonces se averió la fábrica de la *luz*.', 'Then the electricity works broke down.', 'Puis l’usine électrique est tombée en panne.'],
    ['[quietly] Toda la ciudad a oscuras. Solo se oye el *agua*.', 'The whole city in darkness. All you can hear is the water.', 'Toute la ville dans le noir. On n’entend que l’eau.'],
  ]),
  escena('balcones', ['Hacia arriba', 'Upstairs', 'Vers le haut'], [p(0, 'balcon', { corte: true, g: 0.35, z: [1.1, 0.86], hora: h(36) })], [
    ['Abajo ya no se puede estar. La vida se ha mudado a los *balcones*.', 'Nobody can stay downstairs. Life has moved up to the balconies.', 'En bas, on ne peut plus rester. La vie est montée aux balcons.'],
    ['Desde ahí se grita, se pregunta quién falta, se echa una *cuerda*.', 'From there people shout, ask who is missing, throw down a rope.', 'De là, on crie, on demande qui manque, on lance une corde.'],
  ]),
  escena('iglesia', ['Más de doscientos', 'More than two hundred', 'Plus de deux cents'], [p(0, 'iglesia', { corte: true, g: 0.35, z: [1.1, 0.88], hora: h(46) })], [
    ['Y esta es la iglesia del Carmen. Dentro hay más de doscientas *personas*.', 'And this is the church of El Carmen. Inside there are more than two hundred people.', 'Et voici l’église du Carmen. À l’intérieur, il y a plus de deux cents personnes.'],
    ['El agua las pilló allí, y ya no pueden *salir*.', 'The water caught them there, and now they cannot get out.', 'L’eau les a surprises là, et elles ne peuvent plus sortir.'],
  ]),
  escena('campana', ['Sin parar', 'Without stopping', 'Sans s’arrêter'], [p(0, 'campana', { corte: true, g: 0.3, z: [1.1, 0.9], hora: h(54) })], [
    ['¿Cómo pides ayuda en una ciudad *apagada*?', 'How do you call for help in a city with no lights?', 'Comment appeler à l’aide dans une ville éteinte ?'],
    ['Tocan la campana. Una vez, y otra, y otra. Sin *parar*.', 'They ring the bell. Again, and again, and again. Without stopping.', 'On sonne la cloche. Encore, et encore, et encore. Sans s’arrêter.'],
  ]),
  escena('barcas', ['Barcas por la calle', 'Boats in the street', 'Des barques dans la rue'], [p(0, 'barca', { corte: true, g: 0.4, z: [1.1, 0.88], hora: h(60) })], [
    ['La ayuda llega remando. En la calle Mayor, las *barcas* fueron imprescindibles.', 'Help comes rowing. In Calle Mayor, boats were essential.', 'Les secours arrivent à la rame. Dans la calle Mayor, les barques ont été indispensables.'],
    ['Salieron el Ejército, la Marina, la policía, la Guardia Civil y la Cruz *Roja*.', 'Out went the Army, the Navy, the police, the Civil Guard and the Red Cross.', 'L’armée, la marine, la police, la garde civile et la Croix-Rouge sont sorties.'],
  ]),
  escena('corriente', ['Hacia el mar', 'Towards the sea', 'Vers la mer'], [p(0, 'calle', { corte: true, g: -0.35, z: [0.95, 1.1], hora: h(70) })], [
    ['En la calle Mayor, la corriente arrastraba a la gente hacia el *mar*.', 'In Calle Mayor, the current was sweeping people towards the sea.', 'Dans la calle Mayor, le courant emportait les gens vers la mer.'],
    ['Desde el Gobierno Militar les echaron cuerdas. Y desde el hotel de la esquina, también. Así se salvó *gente*.', 'Ropes were thrown from the military headquarters, and from the hotel on the corner too. That saved lives.', 'On leur a lancé des cordes du gouvernement militaire, et de l’hôtel du coin aussi. Des gens ont été sauvés ainsi.'],
  ]),
  escena('cuerdas', ['Lo que se contó', 'The stories they told', 'Ce qu’on a raconté'], [p(0, 'tejados', { corte: true, g: 0.35, z: [1.05, 0.88], hora: h(66) })], [
    ['Un hombre pasó doce *horas* agarrado a una ventana del Ayuntamiento.', 'One man spent twelve hours clinging to a window of the City Hall.', 'Un homme a passé douze heures accroché à une fenêtre de l’hôtel de ville.'],
    ['Y en el penal, los vigilantes fueron *nadando* a abrir las celdas.', 'And in the prison, the warders swam to the cells to open them.', 'Et à la prison, les gardiens sont allés à la nage ouvrir les cellules.'],
  ]),
  escena('altura', ['Hasta aquí', 'Up to here', 'Jusqu’ici'], [p(0, 'corte', { corte: true, g: 0.3, z: [1.1, 0.88], hora: h(72) })], [
    ['Días después se publicó hasta dónde había subido. Lo midió un *agrimensor*.', 'Days later, the height it had reached was published. A surveyor had measured it.', 'Quelques jours plus tard, on a publié la hauteur atteinte. Un géomètre l’avait mesurée.'],
    ['En esta calle, un metro ochenta y cinco. En la esquina de la calle Real, tres metros *veinte*.', 'In this street, {1.85|one metre eighty-five}. On the corner of Calle Real, {3.20|three metres twenty}.', 'Dans cette rue, un mètre quatre-vingt-cinq. Au coin de la calle Real, trois mètres vingt.'],
    ['Más alto que una *puerta*.', 'Higher than a door.', 'Plus haut qu’une porte.'],
  ]),
  escena('porque', ['Por qué tanta agua', 'Why so much water', 'Pourquoi tant d’eau'], [p(0, 'conjunto', { corte: true, g: 0.4, z: [0.7, 0.9], hora: h(76) })], [
    ['¿Por qué tanta agua? Dos ramblas, la de Benipila y la del Hondón, se salieron a la *vez*.', 'Why so much water? Two riverbeds, Benipila and El Hondón, overflowed at once.', 'Pourquoi tant d’eau ? Deux ravins, Benipila et El Hondón, ont débordé en même temps.'],
    ['Y la ciudad tenía pocos desagües, y las alcantarillas mal *cuidadas*.', 'And the city had few drains, and its sewers were badly kept.', 'Et la ville avait peu d’égouts, et ils étaient mal entretenus.'],
  ]),
  escena('barro', ['El barro', 'The mud', 'La boue'], [p(0, 'barro', { corte: true, g: 0.35, z: [1.1, 0.88], hora: h(78) })], [
    ['[softly] Cuando el agua baja, deja esto. Muebles rotos, y *barro*.', 'When the water goes down, this is what it leaves. Broken furniture, and mud.', 'Quand l’eau baisse, voilà ce qu’elle laisse. Des meubles cassés, et de la boue.'],
    ['Hubo *muertos*. Las cifras de entonces no coinciden, y por eso no doy ninguna.', 'People died. The figures given at the time do not agree, so I will not give you one.', 'Il y a eu des morts. Les chiffres de l’époque ne concordent pas, alors je n’en donne aucun.'],
  ]),
  escena('cocinas', ['Al día siguiente', 'The day after', 'Le lendemain'], [p(0, 'iglesia', { corte: true, g: -0.35, z: [0.95, 1.1], hora: h(82) })], [
    ['En la calle Real se montaron cocinas de campaña. Las damas de la Cruz *Roja* pidieron dinero por las calles.', 'Field kitchens were set up in Calle Real. The ladies of the Red Cross collected money in the streets.', 'Des cuisines de campagne ont été installées calle Real. Les dames de la Croix-Rouge ont fait la quête dans les rues.'],
    ['Y el veinticinco de octubre, un teatro de *Madrid* hizo una función para ayudar a Cartagena.', 'And on the twenty-fifth of October, a theatre in Madrid put on a show to help Cartagena.', 'Et le vingt-cinq octobre, un théâtre de Madrid a donné une représentation pour aider Carthagène.'],
  ]),
  escena('defensa', ['Cinco años después', 'Five years later', 'Cinq ans après'], [p(0, 'miradores', { corte: true, g: -0.35, z: [0.9, 1.08], hora: h(84) })], [
    ['En mil novecientos veinticuatro, el Gobierno mandó hacer un proyecto para *defender* Cartagena del agua.', 'In {1924|nineteen twenty-four}, the government ordered a plan to defend Cartagena from the water.', 'En {1924|mille neuf cent vingt-quatre}, le gouvernement a commandé un projet pour défendre Carthagène de l’eau.'],
    ['Habían hecho falta cinco años, y una noche *así*.', 'It had taken five years, and a night like this one.', 'Il avait fallu cinq ans, et une nuit comme celle-ci.'],
  ]),
  escena('final', ['La campana', 'The bell', 'La cloche'], [p(0, 'conjunto', { corte: true, g: -0.3, z: [0.82, 1.0], hora: h(87) })], [
    ['Hoy se pasea por aquí sin pensar en el *agua*.', 'Today people stroll along this street without a thought for the water.', 'Aujourd’hui, on se promène ici sans penser à l’eau.'],
    ['[softly] Pero si oyes una campana del Carmen, acuérdate. Una noche, fue la única voz de doscientas *personas*.', 'But if you hear a bell from El Carmen, remember. One night, it was the only voice two hundred people had.', 'Mais si tu entends une cloche du Carmen, souviens-toi. Une nuit, elle a été la seule voix de deux cents personnes.'],
  ]),
];
