// Recorrido guiado de la Muralla púnica. Datos: los de su ficha (Marín Baño, Museo Arqueológico, Puerto de Culturas y Tito Livio). Lo inventado se dice.
import { vistas } from '../muralla-datos.js';
import { escena, planosDe } from '../tomas.js';
const p = planosDe(vistas);
export const recorrido = [
  escena('llegada', ['Antes de Roma', 'Before Rome', 'Avant Rome'], [p(0, 'conjunto', { g: 0.45, z: [1.45, 0.95] })], [
    ['Qart Hadasht, [short pause] hacia el año {210 a. C.|doscientos diez antes de Cristo}.', '{Qart Hadasht, around 210 BC.|Kart Hadasht, around the year two hundred and ten B C.}', '{Qart Hadasht, vers 210 av. J.-C.|Kart Hadacht, vers deux cent dix avant Jésus-Christ.}'],
    ['[curious] Así llamaban a esta ciudad los cartagineses: [slowly] «ciudad *nueva*».', 'That is what the Carthaginians called this city: “new city”.', 'C’est ainsi que les Carthaginois appelaient cette ville : « ville nouvelle ».'],
    ['[dramatically] Está en guerra con Roma, y esta muralla es su escudo.', 'It is at war with Rome, and this wall is its shield.', 'Elle est en guerre contre Rome, et cette muraille est son bouclier.'],
  ]),
  escena('puerta', ['La puerta', 'The gate', 'La porte'], [p(0, 'puerta', { g: -0.4 })], [
    ['[curious] Los textos antiguos hablan de una puerta hacia el istmo, la lengua de tierra que unía la ciudad con el campo.', 'Ancient texts mention a gate towards the isthmus, the strip of land joining the city to the countryside.', 'Les textes anciens évoquent une porte vers l’isthme, la langue de terre qui reliait la ville à la campagne.'],
    ['Por ahí se entraba, [dramatically] y por ahí llegaría el enemigo.', 'That was the way in, and that was the way the enemy would come.', 'C’est par là qu’on entrait, et par là que viendrait l’ennemi.'],
    ['[softly] Nadie sabe dónde estaba [short pause] ni cómo era. [playfully] Esta la hemos imaginado.', 'Nobody knows where it stood or what it looked like. This one we have imagined.', 'Personne ne sait où elle était, ni à quoi elle ressemblait. Celle-ci, nous l’avons imaginée.'],
    ['La altura también es una propuesta: unos diez metros.', 'The height is a proposal too: about ten metres.', 'La hauteur aussi est une hypothèse : une dizaine de mètres.'],
  ]),
  escena('corte', ['Dos muros, no uno', 'Two walls, not one', 'Deux murs, pas un'], [p(0, 'corte', { g: 0.3 }), p(2, 'grua', { g: 0.2 })], [
    ['[whispers] Aquí está el secreto: no es un muro. [excited] Son *dos*.', 'Here is the secret: it is not one wall. It is two.', 'Voici le secret : ce n’est pas un mur. Il y en a deux.'],
    ['[warmly] Corren en paralelo, separados unos seis metros, y el hueco entre ellos se aprovecha.', 'They run side by side, some six metres apart, and the space between them is put to use.', 'Ils courent en parallèle, à six mètres environ l’un de l’autre, et l’espace entre eux est utilisé.'],
    ['Cada sillar mide más de un metro de largo. [slowly] La grúa los sube uno a uno.', 'Each block is more than a metre long. The crane lifts them one by one.', 'Chaque bloc mesure plus d’un mètre de long. La grue les hisse un par un.'],
    ['[playfully] La obra es un recurso nuestro, para enseñarte la muralla por dentro.', 'The building site is our own device, to show you the inside of the wall.', 'Le chantier est notre artifice, pour vous montrer l’intérieur de la muraille.'],
  ]),
  escena('adobes', ['Tierra, agua y paja', 'Earth, water and straw', 'Terre, eau et paille'], [p(0, 'adobes', { g: 0.35 })], [
    ['Arriba, por el lado de la ciudad, la piedra dejaba paso al adobe.', 'Higher up, on the city side, stone gave way to mud brick.', 'En haut, côté ville, la pierre laissait place à la brique crue.'],
    ['[playfully] Barro pisado, un molde de madera y *mucho* sol.', 'Trodden mud, a wooden mould and plenty of sun.', 'De la boue foulée, un moule en bois et beaucoup de soleil.'],
    ['[curious] Y encima, enlucido blanco. Han quedado restos.', 'And over it, white plaster. Traces of it survive.', 'Et par-dessus, un enduit blanc. Il en reste des traces.'],
  ]),
  escena('cuartel', ['Vivir en la muralla', 'Living in the wall', 'Vivre dans la muraille'], [p(0, 'cuartel', { g: -0.3, sobre: 5 })], [
    ['[surprised] Entre los dos muros había habitaciones: [slowly] las casamatas.', 'Between the two walls there were rooms: the casemates.', 'Entre les deux murs, il y avait des pièces : les casemates.'],
    ['[warmly] Se excavaron tres. Cada una se dividía en otras tres, y se entraba por la del centro.', 'Three were excavated. Each was split into three more, entered through the middle one.', 'On en a fouillé trois. Chacune était divisée en trois, et l’on entrait par celle du milieu.'],
    ['En el suelo de tierra apareció un hogar. [softly] Alguien se calentó aquí las manos.', 'A hearth was found in the earthen floor. Someone warmed their hands here.', 'Dans le sol de terre, on a trouvé un foyer. Quelqu’un s’est réchauffé les mains ici.'],
  ]),
  escena('armeria', ['Víveres y armas', 'Food and weapons', 'Vivres et armes'], [p(0, 'armeria', { g: 0.3 })], [
    ['Se cree que alojaban tropa y guardaban víveres y armas.', 'They are thought to have housed troops and stored food and weapons.', 'On pense qu’elles logeaient des troupes et abritaient vivres et armes.'],
    ['Qué había en cada cuarto, no lo sabemos. [playfully] Las ánforas y las lanzas las hemos colocado nosotros.', 'What each room held, we do not know. The amphorae and the spears are our choice.', 'Ce que contenait chaque pièce, nous l’ignorons. Les amphores et les lances, c’est nous qui les avons placées.'],
    ['[curious] Lo que *sí* apareció al excavar fueron monedas, conchas y cerámica.', 'What did turn up in the dig were coins, shells and pottery.', 'Ce que la fouille a livré, ce sont des monnaies, des coquillages et de la céramique.'],
  ]),
  escena('dormitorio', ['El piso alto', 'The upper floor', 'L’étage'], [p(0, 'dormitorio', { g: 0.3, sobre: 6 })], [
    ['Encima, un segundo piso, según la reconstrucción más difundida.', 'Above, a second floor, according to the best-known reconstruction.', 'Au-dessus, un second niveau, selon la reconstitution la plus connue.'],
    ['Esteras, mantas, una partida para matar el rato. [sighs] [softly] La guerra también es esperar.', 'Mats, blankets, a game to pass the time. War is also waiting.', 'Des nattes, des couvertures, une partie pour tuer le temps. La guerre, c’est aussi attendre.'],
  ]),
  escena('ronda', ['El paseo de ronda', 'The wall walk', 'Le chemin de ronde'], [p(0, 'ronda', { g: 0.25, z: [1.3, 1] })], [
    ['[awe] Y en lo más alto, el paseo de ronda. [warmly] Desde aquí se vigila el campo.', 'And at the very top, the wall walk. From here they watch the open country.', 'Et tout en haut, le chemin de ronde. D’ici, on surveille la campagne.'],
    ['[curious] Esa máquina de madera es una catapulta.', 'That wooden machine is a catapult.', 'Cette machine de bois est une catapulte.'],
    ['[surprised] Tito Livio cuenta que los romanos encontraron *centenares* en la ciudad.', 'Livy says the Romans found hundreds of them in the city.', 'Tite-Live raconte que les Romains en trouvèrent des centaines dans la ville.'],
  ]),
  escena('honderos', ['Los honderos', 'The slingers', 'Les frondeurs'], [p(0, 'honderos', { g: 0.35 })], [
    ['Fuera, los honderos practican. Una correa, una piedra [short pause] [playfully] y buen ojo.', 'Outside, the slingers practise. A strap, a stone and a good eye.', 'Dehors, les frondeurs s’entraînent. Une lanière, une pierre et un bon œil.'],
    ['Con eso bastaba para mantener lejos a quien se acercara.', 'That was enough to keep anyone at a distance.', 'Cela suffisait pour tenir à distance quiconque approchait.'],
    ['[warmly] Los ejércitos de Cartago reunían gentes de medio Mediterráneo.', 'The armies of Carthage brought together people from half the Mediterranean.', 'Les armées de Carthage réunissaient des gens de la moitié de la Méditerranée.'],
  ]),
  escena('elefante', ['El elefante', 'The elephant', 'L’éléphant'], [p(0, 'elefante', { g: -0.35, z: [1.35, 0.8] })], [
    ['[excited] ¡Y un *elefante*! [warmly] Cartago los llevó a la guerra, y su fama llegó hasta hoy.', 'And an elephant! Carthage took them to war, and their fame has lasted to this day.', 'Et un éléphant ! Carthage les menait à la guerre, et leur renommée dure encore.'],
    ['[playfully] No hay prueba de que uno pasara por aquí. [chuckles] Nos hemos dado el gusto.', 'There is no proof that one ever came this way. We simply could not resist.', 'Rien ne prouve qu’il en soit passé un ici. Nous nous sommes fait plaisir.'],
  ]),
  escena('rancho', ['La hora del rancho', 'Mealtime', 'L’heure du repas'], [p(0, 'rancho', { g: 0.4, sobre: 14, corte: true })], [
    ['[happy] Al otro lado de la muralla, huele a guiso.', 'On the other side of the wall, there is a smell of stew.', 'De l’autre côté de la muraille, ça sent le ragoût.'],
    ['[warmly] La vida de una guarnición es sobre todo esto: turnos, polvo y una olla compartida.', 'Garrison life is mostly this: shifts, dust and a shared pot.', 'La vie d’une garnison, c’est surtout cela : des tours de garde, de la poussière et une marmite partagée.'],
  ]),
  escena('ciudad', ['Desde la ciudad', 'From the city', 'Depuis la ville'], [p(0, 'ciudad', { g: 0.35 })], [
    ['[softly] Vista desde las casas, la muralla tranquiliza. Parece *invencible*.', 'Seen from the houses, the wall is reassuring. It looks unbeatable.', 'Vue des maisons, la muraille rassure. Elle semble invincible.'],
    ['[warmly] Bajaba escalonada por la ladera, adaptándose a la cuesta.', 'It stepped down the hillside, following the slope.', 'Elle descendait par paliers, en épousant la pente.'],
    ['[playfully] Cuando los romanos atacaron, muchas de sus escalas se quedaban cortas.', 'When the Romans attacked, many of their ladders were too short.', 'Quand les Romains attaquèrent, beaucoup de leurs échelles étaient trop courtes.'],
  ]),
  escena('despedida', ['La caída', 'The fall', 'La chute'], [p(0, 'conjunto', { g: -0.9, z: [0.8, 1.25], sobre: 0 })], [
    ['[sorrowful] Y sin embargo, cayó. [slowly] En el año {209 a. C.|doscientos nueve antes de Cristo}, Escipión tomó la ciudad.', 'And yet it fell. In {209 BC|two hundred and nine B C}, Scipio took the city.', 'Et pourtant, elle tomba. En {209 av. J.-C.|deux cent neuf avant Jésus-Christ}, Scipion prit la ville.'],
    ['[dramatically] Mientras unos atacaban la muralla, otros cruzaron la laguna, por donde *nadie* los esperaba.', 'While some attacked the wall, others crossed the lagoon, where nobody expected them.', 'Pendant que les uns attaquaient la muraille, d’autres traversèrent la lagune, là où personne ne les attendait.'],
    ['[slowly] Qart Hadasht pasó a ser Carthago Nova.', '{Qart Hadasht became Carthago Nova.|Kart Hadasht became Carthago Nova.}', '{Qart Hadasht devint Carthago Nova.|Kart Hadacht devint Cartago Nova.}'],
    ['[warmly] De aquel escudo quedan unas hiladas de piedra. [happy] Puedes verlas hoy, muy cerca de la calle San Diego.', 'Of that shield, a few courses of stone remain. You can see them today, very near Calle San Diego.', 'De ce bouclier, il reste quelques assises de pierre. On peut les voir aujourd’hui, tout près de la rue San Diego.'],
  ]),
];
