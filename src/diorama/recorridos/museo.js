// Recorrido guiado del Teatro Romano y su museo. Datos: los de su ficha (Museo del Teatro Romano, Arquitectura Viva, Puerto de Culturas). Lo inventado se dice.
import { vistas } from '../museo-datos.js';
import { escena, planosDe } from '../tomas.js';
const p = planosDe(vistas);
export const recorrido = [
  escena('llegada', ['Un tesoro escondido', 'A hidden treasure', 'Un trésor caché'], [p(0, 'conjunto', { g: 0.4, z: [1.3, 0.85] })], [
    ['[softly] Una mañana de {2026|dos mil veintiséis}, en el centro de Cartagena.', 'A morning in {2026|two thousand and twenty-six}, in the centre of Cartagena.', 'Un matin de {2026|deux mille vingt-six}, au centre de Carthagène.'],
    ['[warmly] En esta maqueta hay un Teatro Romano. [curious] Pero desde la plaza *no* se ve.', 'There is a Roman Theatre in this model. But from the square, you cannot see it.', 'Il y a un Théâtre romain dans cette maquette. Mais depuis la place, on ne le voit pas.'],
    ['[dramatically] Para llegar hasta él hay que hacer un viaje: por *debajo* de la ciudad.', 'To reach it, you have to take a journey: beneath the city.', 'Pour l’atteindre, il faut faire un voyage : sous la ville.'],
  ]),
  escena('palacio', ['La puerta del viaje', 'The start of the journey', 'La porte du voyage'], [p(0, 'palacio', { g: 0.35, sobre: 10 })], [
    ['Todo empieza en un palacio de color rosa, frente al Ayuntamiento: el Pascual de Riquelme.', 'It all begins in a pink palace, opposite the City Hall: the Pascual de Riquelme.', 'Tout commence dans un palais rose, face à l’hôtel de ville : le Pascual de Riquelme.'],
    ['El arquitecto Rafael Moneo lo convirtió en la entrada del museo, abierto en {2008|dos mil ocho}.', 'The architect Rafael Moneo turned it into the entrance to the museum, opened in {2008|two thousand and eight}.', 'L’architecte Rafael Moneo en fit l’entrée du musée, ouvert en {2008|deux mille huit}.'],
  ], { aire: 2.1 }),
  escena('seccion', ['La ciudad en corte', 'The city in cross-section', 'La ville en coupe'], [p(0, 'seccion', { g: 0.2 })], [
    ['[playfully] Hemos cortado la ciudad para enseñarte el truco.', 'We have sliced the city open to show you the trick.', 'Nous avons coupé la ville pour vous montrer l’astuce.'],
    ['[warmly] Dos edificios, un paso bajo la calle y otro bajo una iglesia. [excited] Y todo el tiempo, subiendo.', 'Two buildings, one passage under the street, another under a church. And climbing all the way.', 'Deux bâtiments, un passage sous la rue, un autre sous une église. Et l’on monte toujours.'],
    ['[playfully] El camino real hace quiebros. Aquí lo hemos puesto recto, para que se vea de una vez.', 'The real route twists and turns. We have straightened it, so you can see it all at once.', 'Le vrai parcours fait des détours. Nous l’avons redressé, pour le voir d’un seul coup.'],
  ]),
  escena('vestibulo', ['El vestíbulo', 'The lobby', 'Le hall'], [p(0, 'vestibulo', { g: 0.25 }), p(1, 'paso', { g: 0.2 })], [
    ['[awe] Tras la fachada antigua, un interior de cristal y luz.', 'Behind the old façade, an interior of glass and light.', 'Derrière la façade ancienne, un intérieur de verre et de lumière.'],
    ['[warmly] Desde aquí un pasillo cruza por debajo de la calle. [softly] Arriba pasan los vecinos; abajo, los siglos.', 'From here a corridor runs beneath the street. Above, the neighbours pass by; below, the centuries.', 'De là, un couloir passe sous la rue. En haut passent les voisins ; en bas, les siècles.'],
  ], { aire: 2.1 }),
  escena('sala1', ['Las piezas', 'The pieces', 'Les pièces'], [p(0, 'sala1', { g: 0.2 })], [
    ['En las salas esperan las piezas halladas en la excavación, y otras de la ciudad.', 'In the galleries, the finds from the excavation await you, along with others from the city.', 'Dans les salles attendent les pièces de la fouille, et d’autres venues de la ville.'],
    ['[happy] Capiteles de mármol, y los tres altares: el águila, el pavo real y la lechuza.', 'Marble capitals, and the three altars: the eagle, the peacock and the owl.', 'Des chapiteaux de marbre, et les trois autels : l’aigle, le paon et la chouette.'],
    ['[warmly] Las nuestras son esculturas nuevas, no copias. [happy] Las auténticas están en el museo.', 'Ours are new sculptures, not copies. The real ones are in the museum.', 'Les nôtres sont des sculptures nouvelles, pas des copies. Les vraies sont au musée.'],
  ]),
  escena('sala2', ['Dos nombres', 'Two names', 'Deux noms'], [p(0, 'sala2', { g: 0.2 })], [
    ['Las escaleras suben un piso más. En la pared, dos grandes piedras con letras.', 'The escalators climb another floor. On the wall, two great stones bearing letters.', 'Les escaliers montent encore d’un étage. Au mur, deux grandes pierres gravées.'],
    ['[curious] Son los dinteles del Teatro, con los nombres de Cayo y Lucio César, los nietos de Augusto.', 'They are the Theatre’s lintels, with the names of Gaius and Lucius Caesar, grandsons of Augustus.', 'Ce sont les linteaux du Théâtre, aux noms de Caius et Lucius César, petits-fils d’Auguste.'],
    ['[warmly] Gracias a ellos sabemos *cuándo* se construyó: justo antes de nuestra era.', 'Thanks to them we know when it was built: just before our era began.', 'Grâce à eux, on sait quand il fut construit : juste avant notre ère.'],
  ], { aire: 2.1 }),
  escena('corredor', ['Bajo la iglesia', 'Beneath the church', 'Sous l’église'], [p(0, 'corredor', { g: 0.2 })], [
    ['[whispers] Ahora, baja la voz. Estamos debajo de una iglesia.', 'Now, lower your voice. We are underneath a church.', 'Maintenant, baissez la voix. Nous sommes sous une église.'],
    ['[warmly] En el corredor aparecen los restos de una casa romana, con su mosaico, y muros medievales.', 'In the corridor are the remains of a Roman house, with its mosaic, and medieval walls.', 'Dans le corridor apparaissent les restes d’une maison romaine, avec sa mosaïque, et des murs médiévaux.'],
    ['[awe] Todo lo que ha sido esta ciudad, en unos pocos pasos.', 'Everything this city has been, in just a few steps.', 'Tout ce que cette ville a été, en quelques pas.'],
  ]),
  escena('iglesia', ['Santa María la Vieja', 'Santa María la Vieja', 'Santa María la Vieja'], [p(0, 'iglesia', { g: 0.35, sobre: 5 })], [
    ['Encima está Santa María la Vieja, en ruinas y con el cielo por techo.', 'Above stands Santa María la Vieja, in ruins, with the sky for a roof.', 'Au-dessus se dresse Santa María la Vieja, en ruine, avec le ciel pour toit.'],
    ['[curious] Se levantó sobre las gradas del Teatro, cuando ya nadie sabía que estaban *ahí*.', 'It was built over the Theatre’s seating, when nobody knew any longer that it was there.', 'On la bâtit sur les gradins du Théâtre, quand plus personne ne savait qu’ils étaient là.'],
  ], { aire: 2.1 }),
  escena('teatro', ['La luz', 'The light', 'La lumière'], [p(0, 'teatro', { g: 0.5, z: [1.25, 0.85], sobre: 8 })], [
    ['[awe] Y al final del túnel [short pause] esto.', 'And at the end of the tunnel: this.', 'Et au bout du tunnel : ceci.'],
    ['[happy] El Teatro Romano de Cartagena. Apareció en {1988|mil novecientos ochenta y ocho}, bajo un barrio entero.', 'The Roman Theatre of Cartagena. It came to light in {1988|nineteen eighty-eight}, beneath a whole neighbourhood.', 'Le Théâtre romain de Carthagène. Il est apparu en {1988|mille neuf cent quatre-vingt-huit}, sous tout un quartier.'],
    ['[warmly] Después de tanta sombra, el sol deslumbra. Todo el recorrido lleva a este momento.', 'After so much shadow, the sunlight is dazzling. The route leads you to this moment.', 'Après tant d’ombre, le soleil éblouit. Tout le parcours mène à cet instant.'],
  ]),
  escena('gradas', ['Las gradas', 'The seating', 'Les gradins'], [p(0, 'gradas', { g: 0.3, sobre: 5 }), p(2, 'visitantes', { g: 0.3 })], [
    ['Las gradas se han completado con piedra y mortero de cal. Se puede deshacer sin dañar lo antiguo.', 'The seating has been completed with stone and lime mortar. It can be undone without harming the ancient parts.', 'Les gradins ont été complétés avec pierre et mortier de chaux. On peut tout défaire sans abîmer l’ancien.'],
    ['Donde el tiempo gastó más la roca, se ha dejado a la vista.', 'Where time wore the rock away most, it has been left visible.', 'Là où le temps a le plus usé la roche, on l’a laissée visible.'],
    ['[softly] Siéntate un momento. Hace dos mil años, alguien hizo lo *mismo*.', 'Sit down for a moment. Two thousand years ago, someone did the same.', 'Asseyez-vous un instant. Il y a deux mille ans, quelqu’un a fait de même.'],
  ]),
  escena('escena', ['La escena', 'The stage', 'La scène'], [p(0, 'escena', { g: 0.35, sobre: 4 }), p(1, 'orchestra', { g: 0.35 })], [
    ['De aquel palacio de columnas se ha vuelto a levantar una parte. [happy] Basta para imaginar el resto.', 'Part of that palace of columns has been raised again. It is enough to imagine the rest.', 'De ce palais de colonnes, on a redressé une partie. Assez pour imaginer le reste.'],
    ['[warmly] Y en la {orchestra|orquestra}, donde danzaba el coro, hoy una guía reúne a su grupo.', 'And in the orchestra, where the chorus once danced, a guide now gathers her group.', 'Et dans l’{orchestra|orkestra}, où dansait le chœur, une guide réunit aujourd’hui son groupe.'],
  ]),
  escena('despedida', ['Dos maquetas, un teatro', 'Two models, one theatre', 'Deux maquettes, un théâtre'], [p(0, 'cerro', { g: -0.4 }), p(1, 'conjunto', { g: -0.4, z: [0.85, 1.2], sobre: 0 })], [
    ['[happy] En la época romana de esta colección puedes ver el Teatro *entero*, el día de una función.', 'In the Roman section of this collection you can see the Theatre whole, on the day of a performance.', 'Dans la partie romaine de cette collection, vous pouvez voir le Théâtre entier, un jour de spectacle.'],
    ['[softly] Aquí, lo que el tiempo ha dejado.', 'Here, what time has left us.', 'Ici, ce que le temps a laissé.'],
    ['[warmly] Entre una maqueta y la otra hay dos mil años. [short pause] [playfully] Y un paseo de unos pocos minutos.', 'Between one model and the other lie two thousand years. And a walk of just a few minutes.', 'Entre une maquette et l’autre, il y a deux mille ans. Et une promenade de quelques minutes.'],
  ]),
];
