// Recorrido guiado de la plaza de San Francisco. Datos: los de su ficha (memoria municipal de 2012, Murcia Turística, Focus Piedra).
import { vistas, CICLO, HORA } from '../sanfrancisco-datos.js';
import { escena, planosDe } from '../tomas.js';
const p = planosDe(vistas), hoy = [2, CICLO], h = (k, s = 0) => [HORA[k] + s, CICLO];
export const recorrido = [
  escena('llegada', ['La Glorieta', 'La Glorieta', 'La Glorieta'], [p(0, 'conjunto', { g: 0.4, z: [1.1, 0.8], hora: hoy })], [
    ['[softly] Muchos cartageneros la llaman la *Glorieta*. Es la plaza de San Francisco.', 'Many people here call it La Glorieta. It is the Plaza de San Francisco.', 'Beaucoup d’habitants l’appellent la Glorieta. C’est la place San Francisco.'],
    ['[curious] Parece una plaza tranquila. Pero ha tenido otras *tres* vidas.', 'It looks like a quiet square. But it has had three other lives.', 'Elle a l’air tranquille. Mais elle a eu trois autres vies.'],
  ]),
  escena('ficus', ['Bajo los ficus', 'Under the fig trees', 'Sous les ficus'], [p(0, 'ficus', { corte: true, g: 0.35, z: [1.15, 0.9], hora: hoy })], [
    ['[awe] Lo primero son ellos: cuatro *ficus* enormes.', 'First, the trees: four enormous Moreton Bay figs.', 'D’abord, les arbres : quatre énormes ficus.'],
    ['Mira las raíces: salen del tronco como paredes, y otras cuelgan de las ramas buscando el suelo.', 'Look at the roots: some rise like walls, others hang from the branches, reaching for the ground.', 'Regardez les racines : les unes montent comme des murs, d’autres pendent des branches vers le sol.'],
    ['Una guía dice que se plantaron en {1930|mil novecientos treinta}. Desde entonces, la plaza vive a su sombra.', 'One guide says they were planted in {1930|nineteen thirty}. The square has lived in their shade since.', 'Un guide les date de {1930|mille neuf cent trente}. Depuis, la place vit à leur ombre.'],
  ]),
  escena('maestre', ['La Casa Maestre', 'Casa Maestre', 'La Casa Maestre'], [p(0, 'maestre', { g: 0.4, z: [1.12, 0.9], hora: hoy })], [
    ['[excited] Y ahora, la fachada que todos fotografían: la *Casa Maestre*, de {1906|mil novecientos seis}.', 'And now, the façade everyone photographs: Casa Maestre, from {1906|nineteen oh six}.', 'Et voici la façade que tout le monde photographie : la Casa Maestre, de {1906|mille neuf cent six}.'],
    ['La encargó José Maestre. La proyectó Marceliano Coquillat y dirigió la obra Víctor Beltrí.', 'José Maestre commissioned it. Marceliano Coquillat designed it and Víctor Beltrí directed the work.', 'José Maestre la commanda. Marceliano Coquillat la dessina et Víctor Beltrí dirigea les travaux.'],
    ['[playfully] ¿Te suena a Barcelona? Se inspira en la Casa Calvet, de Gaudí.', 'Does it remind you of Barcelona? It is inspired by Gaudí’s Casa Calvet.', 'Elle vous rappelle Barcelone ? Elle s’inspire de la Casa Calvet, de Gaudí.'],
  ]),
  escena('copete', ['Piedra que se ondula', 'Stone in waves', 'La pierre ondule'], [p(0, 'copete', { g: 0.4, z: [1.12, 0.88], hora: hoy })], [
    ['Arriba, la fachada termina en curvas. Y en el centro, el mirador reúne toda la filigrana.', 'At the top, the façade ends in curves. In the centre, the bay window gathers all the finest work.', 'En haut, la façade finit en courbes. Au centre, le bow-window réunit toute la dentelle.'],
    ['Después de la guerra la compró un *banco*. Por dentro se vació, pero esta piel se salvó.', 'After the war a bank bought it. The inside was emptied, but this skin was saved.', 'Après la guerre, une banque l’acheta. L’intérieur fut vidé, mais cette peau fut sauvée.'],
  ]),
  escena('vecinas', ['Las vecinas', 'The neighbours', 'Les voisines'], [p(0, 'gorguera', { g: 0.35, z: [1.12, 0.9], hora: hoy }), p(1, 'latorre', { g: 0.35, z: [1.12, 0.9] })], [
    ['[warmly] A su izquierda, la Casa Gorguera: balcones de hierro y miradores blancos.', 'To its left, Casa Gorguera: iron balconies and white bay windows.', 'À sa gauche, la Casa Gorguera : balcons de fer et bow-windows blancs.'],
    ['Y cerrando la plaza por el oeste, los antiguos Almacenes *Latorre*, con sus grandes huecos de tienda.', 'Closing the square to the west, the old Latorre department store, with its great shop windows.', 'À l’ouest, les anciens magasins Latorre ferment la place, avec leurs grandes vitrines.'],
  ]),
  escena('maiquez', ['Isidoro Máiquez', 'Isidoro Máiquez', 'Isidoro Máiquez'], [p(0, 'maiquez', { corte: true, g: 0.3, z: [0.96, 0.8], hora: hoy })], [
    ['[warmly] Este señor de bronce es Isidoro *Máiquez*, actor y cartagenero.', 'This man in bronze is Isidoro Máiquez, an actor born in Cartagena.', 'Cet homme de bronze est Isidoro Máiquez, acteur né à Carthagène.'],
    ['Lo hizo el escultor José Ortells, discípulo de Benlliure. Bronce sobre mármol.', 'The sculptor was José Ortells, a pupil of Benlliure. Bronze on marble.', 'Le sculpteur est José Ortells, élève de Benlliure. Du bronze sur du marbre.'],
    ['[playfully] Pero no siempre estuvo aquí, bajo el ficus. Enseguida lo verás.', 'But he was not always here, under the fig tree. You will soon see.', 'Mais il n’a pas toujours été ici, sous le ficus. Vous allez voir.'],
  ]),
  escena('augusto', ['Un romano sin cabeza', 'A headless Roman', 'Un Romain sans tête'], [p(0, 'augusto', { corte: true, g: 0.5, z: [1.15, 0.86], hora: hoy })], [
    ['[curious] Al otro lado hay un romano. ¿Y la cabeza?', 'At the other end stands a Roman. And his head?', 'À l’autre bout, un Romain. Et sa tête ?'],
    ['Es una copia fiel: el original apareció *así*, muy cerca de aquí, en la curia del foro.', 'It is a faithful copy: the original was found like this, close by, in the curia of the forum.', 'C’est une copie fidèle : l’original fut trouvé ainsi, tout près, dans la curie du forum.'],
    ['La talló Jorge Aznar en mármol de Macael. Representa a *Augusto*, con toga y el manto sobre la cabeza.', 'Jorge Aznar carved it in Macael marble. It is Augustus, in a toga, his head once veiled.', 'Jorge Aznar l’a taillée en marbre de Macael. C’est Auguste, en toge, la tête jadis voilée.'],
  ]),
  escena('foro', ['La plaza de Roma', 'The Roman square', 'La place de Rome'], [p(0, 'foro', { corte: true, g: 0.45, z: [1.02, 0.72], hora: h('foro') })], [
    ['[awe] Vamos a bajar tres metros. Y casi *dos mil años*. Este era el foro de la ciudad.', 'Let us go down three metres. And almost two thousand years. This was the city’s forum.', 'Descendons de trois mètres. Et de presque deux mille ans. Voici le forum de la ville.'],
    ['Al norte, en alto, el templo. Alrededor, pórticos, tiendas y la curia.', 'To the north, raised up, the temple. Around it, porticoes, shops and the curia.', 'Au nord, en hauteur, le temple. Autour, des portiques, des boutiques et la curie.'],
    ['Aquí se rezaba, se votaba y se compraba. Una plaza, *igual* que hoy.', 'People came here to pray, to vote and to buy. A square, just like today.', 'On y priait, on y votait, on y achetait. Une place, comme aujourd’hui.'],
  ]),
  escena('convento', ['Los franciscanos', 'The Franciscans', 'Les franciscains'], [p(0, 'convento', { corte: true, g: 0.45, z: [1.0, 0.78], hora: h('conv') })], [
    ['En {1552|mil quinientos cincuenta y dos} se levantó aquí un *convento*. De él le viene el nombre.', 'In {1552|fifteen fifty-two} a friary was built here. The square takes its name from it.', 'En {1552|mille cinq cent cinquante-deux}, on bâtit ici un couvent. La place lui doit son nom.'],
    ['Duró casi tres siglos. En {1835|mil ochocientos treinta y cinco} se cerró, como tantos otros.', 'It lasted almost three centuries. In {1835|eighteen thirty-five} it was closed, like so many others.', 'Il dura presque trois siècles. En {1835|mille huit cent trente-cinq}, il ferma, comme tant d’autres.'],
    ['Quedó abandonado, hasta que el solar se allanó. Y la ciudad ganó una *plaza*.', 'It stood abandoned until the plot was levelled. And the city gained a square.', 'Il resta à l’abandon, puis le terrain fut aplani. Et la ville gagna une place.'],
  ]),
  escena('jardin', ['El jardín de 1900', 'The garden of 1900', 'Le jardin de 1900'], [p(0, 'jardin', { corte: true, g: 0.45, z: [1.02, 0.7], hora: h('jardin') })], [
    ['[happy] A finales del siglo diecinueve ya era un jardín, con paseos en cruz y una *verja* alrededor.', 'By the late nineteenth century it was a garden, with crossing walks and a fence all around.', 'À la fin du dix-neuvième siècle, c’était un jardin, avec des allées en croix et une grille autour.'],
    ['Sus primeras farolas fueron de aceite, sobre columnas de mármol de otro convento.', 'Its first lamps burned oil, on marble columns taken from another convent.', 'Ses premiers réverbères brûlaient de l’huile, sur des colonnes de marbre venues d’un autre couvent.'],
    ['[playfully] Aquí nadie tiraba nada.', 'Nothing went to waste here.', 'Ici, on ne jetait rien.'],
  ]),
  escena('estreno', ['Mayo de 1927', 'May 1927', 'Mai 1927'], [p(0, 'estreno', { corte: true, g: 0.5, z: [1.12, 0.84], hora: h('maiquez') })], [
    ['[excited] Mayo de {1927|mil novecientos veintisiete}. ¡Ahí está Máiquez! Recién puesto, en pleno *centro*.', 'May {1927|nineteen twenty-seven}. There is Máiquez! Brand new, right in the centre.', 'Mai {1927|mille neuf cent vingt-sept}. Voilà Máiquez ! Tout neuf, en plein centre.'],
    ['Al año siguiente quitaron la verja. En la guerra, bajo la plaza se excavaron *refugios* contra las bombas.', 'A year later the fence came down. In the war, bomb shelters were dug beneath the square.', 'L’année suivante, on ôta la grille. Pendant la guerre, on creusa des abris sous la place.'],
  ]),
  escena('norte', ['El suelo que cuenta', 'A floor that tells a story', 'Un sol qui raconte'], [p(0, 'terraza', { corte: true, g: 0.4, z: [1.12, 0.88], hora: hoy })], [
    ['[warmly] Volvemos a hoy. Una reforma, entre {2012|dos mil doce} y {2014|dos mil catorce}, sacó de aquí los coches.', 'Back to today. Works between {2012|twenty twelve} and {2014|twenty fourteen} cleared the cars from here.', 'Retour au présent. Entre {2012|deux mille douze} et {2014|deux mille quatorze}, on fit partir les voitures.'],
    ['Junto a los ficus pusieron un quiosco de cristal. Y en el suelo, unas líneas de otro color.', 'They put a glass kiosk by the fig trees. And on the ground, lines in another colour.', 'On posa un kiosque de verre près des ficus. Et au sol, des lignes d’une autre couleur.'],
    ['[curious] No son un adorno: marcan por dónde pasaba el *foro*.', 'They are not decoration: they show where the forum ran.', 'Ce n’est pas un décor : elles montrent où passait le forum.'],
  ]),
  escena('despedida', ['Cuatro vidas', 'Four lives', 'Quatre vies'], [p(0, 'conjunto', { g: -0.4, z: [0.72, 1.05], hora: hoy })], [
    ['[softly] Un foro, un convento, un jardín, una plaza. Siempre el mismo *sitio*.', 'A forum, a friary, a garden, a square. Always the same place.', 'Un forum, un couvent, un jardin, une place. Toujours le même endroit.'],
    ['[warmly] La próxima vez que te sientes a la sombra, acuérdate de lo que hay debajo.', 'Next time you sit in the shade, remember what lies beneath.', 'La prochaine fois que vous vous assiérez à l’ombre, pensez à ce qu’il y a dessous.'],
  ]),
];
