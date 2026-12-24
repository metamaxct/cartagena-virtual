// Recorrido guiado de la batería de Castillitos. Datos: los de su ficha; donde las fuentes no coinciden, se dice.
import { vistas, CICLO } from '../castillitos-datos.js';
import { escena, planosDe } from '../tomas.js';
const p = planosDe(vistas), h = (s) => [s, CICLO];
export const recorrido = [
  escena('llegada', ['Cabo Tiñoso', 'Cabo Tiñoso', 'Cabo Tiñoso'], [p(0, 'conjunto', { g: 0.4, z: [1.02, 0.72], hora: h(2) })], [
    ['[softly] Cabo Tiñoso, cerca de Cartagena. Es junio de {1977|mil novecientos setenta y siete}.', 'Cabo Tiñoso, near Cartagena. It is June {1977|nineteen seventy-seven}.', 'Cabo Tiñoso, près de Carthagène. Nous sommes en juin {1977|mille neuf cent soixante-dix-sept}.'],
    ['Esta es la batería de Castillitos. Hemos cortado el monte para ver lo que *esconde*.', 'This is the Castillitos battery. We have sliced the hill open to see what it hides.', 'Voici la batterie de Castillitos. Nous avons coupé la colline pour voir ce qu’elle cache.'],
    ['La gente es imaginada, y las distancias están encogidas.', 'The people are imagined, and the distances have been shortened.', 'Les personnages sont imaginés, et les distances ont été réduites.'],
  ]),
  escena('fachada', ['Un castillo que no lo es', 'A castle that isn’t one', 'Un faux château'], [p(0, 'fachada', { g: 0.4, z: [1.1, 0.9], hora: h(4) })], [
    ['[curious] Parece un castillo medieval, con sus torres y sus almenas.', 'It looks like a medieval castle, with its towers and battlements.', 'On dirait un château médiéval, avec ses tours et ses créneaux.'],
    ['[mischievously] Pero es de los años treinta del siglo pasado. Es la fachada de una fortaleza moderna.', 'But it dates from the nineteen thirties. It is the front of a modern fortress.', 'Mais elle date des années trente. C’est la façade d’une forteresse moderne.'],
    ['Solo se ve desde tierra. Detrás empiezan los túneles.', 'It can only be seen from the land side. Behind it, the tunnels begin.', 'On ne la voit que depuis la terre. Derrière commencent les tunnels.'],
  ]),
  escena('canon', ['El cañón', 'The gun', 'Le canon'], [p(0, 'canon', { g: 0.45, z: [1.12, 0.86], hora: h(10) })], [
    ['[awe] Y este es su secreto. El tubo mide más de diecisiete metros y pesa más de ochenta toneladas.', 'And this is its secret. The barrel is over seventeen metres long and weighs more than eighty tonnes.', 'Et voici son secret. Le tube mesure plus de dix-sept mètres et pèse plus de quatre-vingts tonnes.'],
    ['Se fabricó en Sheffield, en Inglaterra. Hay otro igual muy cerca, que asoma al fondo.', 'It was made in Sheffield, England. There is a twin close by, in the background.', 'Il fut fabriqué à Sheffield, en Angleterre. Il a un jumeau tout près, au fond.'],
    ['Para traerlos se hizo una carretera de nueve kilómetros. Los movían sobre raíles que iban quitando y poniendo.', 'A nine-kilometre road was built to bring them. They moved on rails, lifted and laid again as they went.', 'Pour les amener, on fit une route de neuf kilomètres. Ils avançaient sur des rails posés au fur et à mesure.'],
  ]),
  escena('entrada', ['El túnel', 'The tunnel', 'Le tunnel'], [p(0, 'puertas', { g: 0.3, z: [1.1, 0.86], hora: h(3) }), p(1, 'maquinas', { g: 0.45, z: [1.1, 0.86], hora: h(8) })], [
    ['Entramos en el monte. El pasillo da un quiebro antes de llegar a las salas.', 'We go inside the hill. The passage bends before it reaches the rooms.', 'Entrons dans la colline. Le couloir fait un coude avant d’arriver aux salles.'],
    ['Aquí están las máquinas. Un motor diésel mueve las bombas que dan fuerza a la pieza.', 'Here are the engines. A diesel drives the pumps that power the gun.', 'Voici les machines. Un moteur diesel entraîne les pompes qui donnent sa force à la pièce.'],
    ['Otro, más pequeño, da la corriente.', 'A second engine, much smaller than the first, provides the electricity.', 'Un autre, plus petit, fournit le courant.'],
  ]),
  escena('panol', ['Los proyectiles', 'The shells', 'Les obus'], [p(0, 'panol', { g: 0.4, z: [1.12, 0.84], hora: h(3) })], [
    ['En esta sala duermen los proyectiles. Cada uno pesa ochocientos ochenta y cinco kilos.', 'The shells sleep in this room. Each one weighs eight hundred and eighty-five kilos.', 'Dans cette salle dorment les obus. Chacun pèse huit cent quatre-vingt-cinq kilos.'],
    ['[chuckles] Nadie puede con eso a mano. Una grúa lo levanta y lo deja en la vagoneta.', 'Nobody can lift that by hand. A crane picks it up and lowers it onto the trolley.', 'Personne ne soulève ça à la main. Une grue le prend et le pose sur le wagonnet.'],
  ]),
  escena('polvoras', ['La pólvora', 'The powder', 'La poudre'], [p(0, 'polvoras', { g: 0.4, z: [1.1, 0.9], hora: h(10) })], [
    ['Enfrente, *separada*, se guarda la pólvora. Va dentro de saquetes de tela.', 'Across the passage, kept apart, is the powder. It comes in cloth bags.', 'En face, à part, on garde la poudre. Elle est dans des sachets de toile.'],
    ['Un solo disparo gasta casi doscientos kilos.', 'A single shot uses almost two hundred kilos.', 'Un seul tir en consomme près de deux cents kilos.'],
    ['[softly] Por esta sala se anda con mucho cuidado.', 'In this room, everyone treads very carefully.', 'Dans cette salle, on marche avec grande prudence.'],
  ]),
  escena('carga', ['La sala de carga', 'The loading room', 'La salle de chargement'], [p(0, 'carga', { g: 0.35, z: [1.12, 0.9], hora: h(27) }), p(1, 'pozo', { g: 0.3, z: [1.05, 0.9], hora: h(34) })], [
    ['Aquí se juntan los dos. El proyectil va a un ascensor y la pólvora, a otro.', 'Here the two come together. The shell goes to one hoist and the powder to another.', 'Ici, les deux se rejoignent. L’obus va dans un monte-charge et la poudre dans un autre.'],
    ['Suben unos once metros, desde los túneles hasta la superficie.', 'They rise some eleven metres, from the tunnels to the surface.', 'Ils montent d’environ onze mètres, des tunnels jusqu’à la surface.'],
    ['[curious] ¿Y si el cañón apunta a otro lado? No importa: el cargador gira con él.', 'And if the gun is pointing somewhere else? No matter: the loader turns with it.', 'Et si le canon vise ailleurs ? Peu importe : le chargeur tourne avec lui.'],
  ]),
  escena('dentro', ['Bajo la coraza', 'Under the shield', 'Sous la carapace'], [p(0, 'dentro', { g: 0.4, z: [1.1, 0.9], hora: h(45), corte: true })], [
    ['Quitamos la cubierta. Impresiona, pero es una chapa de pocos milímetros.', 'Let us take off the cover. It looks imposing, but the steel is only a few millimetres thick.', 'Retirons le capot. Il impressionne, mais ce n’est qu’une tôle de quelques millimètres.'],
    ['El atacador empuja el proyectil dentro del tubo. Detrás entra la pólvora.', 'The rammer pushes the shell into the barrel. The powder follows.', 'Le refouloir pousse l’obus dans le tube. La poudre suit.'],
    ['[quietly] Se cierra la culata. Todo está listo.', 'The breech closes. Everything is ready.', 'La culasse se ferme. Tout est prêt.'],
  ]),
  escena('observador', ['El puesto de observación', 'The lookout', 'Le poste d’observation'], [p(0, 'pena', { g: 0.4, z: [1.1, 0.86], hora: h(48) })], [
    ['Desde lo alto se vigila el mar. Los datos bajan por teléfono hasta la pieza.', 'The sea is watched from up here. The readings go down to the gun by telephone.', 'D’en haut, on surveille la mer. Les données descendent par téléphone jusqu’à la pièce.'],
    ['El cañón alcanza unos treinta y cinco kilómetros, mucho más allá de lo que se ve en la maqueta.', 'The gun can reach about thirty-five kilometres, far beyond what the model shows.', 'Le canon porte à environ trente-cinq kilomètres, bien au-delà de ce que montre la maquette.'],
  ]),
  escena('disparo', ['El disparo', 'The shot', 'Le tir'], [p(0, 'canon', { g: 0.12, z: [1.3, 1.24], hora: h(64.5) })], [
    ['[whispers] Los artilleros se tapan los oídos. [pause]', 'The gunners cover their ears.', 'Les artilleurs se bouchent les oreilles.'],
    ['[awe] Casi novecientos kilos de acero, camino del horizonte.', 'Almost nine hundred kilos of steel, bound for the horizon.', 'Près de neuf cents kilos d’acier, en route vers l’horizon.'],
    ['Después un chorro de aire limpia el tubo, y vuelta a empezar.', 'Then a blast of air clears the barrel, and it all begins again.', 'Puis un jet d’air nettoie le tube, et tout recommence.'],
  ]),
  escena('guerra', ['Lo que se cuenta', 'What people say', 'Ce qu’on raconte'], [p(0, 'acantilado', { g: 0.4, z: [1.05, 0.86], hora: h(5) })], [
    ['¿Disparó en la Guerra Civil? Las fuentes no se ponen de acuerdo.', 'Did it fire during the Civil War? The sources do not agree on what happened.', 'A-t-il tiré pendant la guerre civile ? Les sources ne sont pas d’accord.'],
    ['Unas hablan de un único tiro a un submarino. Otras, del crucero *Canarias*.', 'Some speak of a single shot at a submarine. Others, of the cruiser Canarias.', 'Les unes parlent d’un seul tir contre un sous-marin. D’autres, du croiseur Canarias.'],
    ['En lo que sí coinciden es en que apenas llegó a disparar en la guerra.', 'What they do agree on is that it barely fired at all during the war.', 'Elles s’accordent pourtant sur un point : il n’a presque pas tiré pendant la guerre.'],
  ]),
  escena('hoy', ['Silencio', 'Silence', 'Silence'], [p(0, 'conjunto', { g: -0.4, z: [0.72, 1.02], hora: h(20) })], [
    ['[softly] El ejercicio de aquel junio es el último que consta con fuego real.', 'That June exercise is the last live firing on record.', 'L’exercice de ce mois de juin est le dernier tir réel dont on ait trace.'],
    ['En los años noventa la batería dejó de prestar servicio.', 'In the nineteen nineties the battery went out of service.', 'Dans les années quatre-vingt-dix, la batterie cessa son service.'],
    ['[warmly] Hoy se puede visitar. Y los dos cañones siguen ahí, *mirando al mar*.', 'Today you can visit it. And the two guns are still there, looking out to sea.', 'Aujourd’hui, on peut la visiter. Et les deux canons sont toujours là, face à la mer.'],
  ]),
];
