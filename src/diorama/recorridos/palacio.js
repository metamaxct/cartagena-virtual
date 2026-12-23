// Recorrido guiado del Palacio Consistorial. Datos: los de su ficha (Ayuntamiento, Región de Murcia Digital, fotografías). Lo inventado se dice.
import { vistas } from '../palacio-datos.js';
import { escena, planosDe } from '../tomas.js';
const p = planosDe(vistas);
export const recorrido = [
  escena('llegada', ['Anochece en el puerto', 'Nightfall by the harbour', 'La nuit tombe sur le port'], [p(0, 'conjunto', { g: 0.5, z: [1.4, 0.92] })], [
    ['[softly] Hacia {1908|mil novecientos ocho}. Anochece, y se encienden las farolas.', 'Around {1908|nineteen oh eight}. Night falls, and the street lamps are lit.', 'Vers {1908|mille neuf cent huit}. La nuit tombe, et les réverbères s’allument.'],
    ['[happy] Cartagena estrena casa: su nuevo *Ayuntamiento*, el Palacio Consistorial.', 'Cartagena has a new home: its brand-new City Hall, the Palacio Consistorial.', 'Carthagène inaugure sa maison : son nouvel hôtel de ville, le Palacio Consistorial.'],
    ['[warmly] Ha costado siete años levantarlo.', 'It has taken seven years to build.', 'Il a fallu sept ans pour le bâtir.'],
  ]),
  escena('plaza', ['La fachada', 'The façade', 'La façade'], [p(0, 'plaza', { g: 0.4 })], [
    ['Lo proyectó el arquitecto Tomás Rico. Mármol blanco sobre un zócalo de granito gris.', 'It was designed by the architect Tomás Rico. White marble on a base of grey granite.', 'Il est l’œuvre de l’architecte Tomás Rico. Marbre blanc sur un socle de granit gris.'],
    ['El estilo mezcla de todo un poco. Es lo que se llama ecléctico, con detalles modernistas.', 'The style blends a little of everything. It is called eclectic, with modernista details.', 'Le style mêle un peu de tout. On dit éclectique, avec des détails modernistes.'],
    ['La ciudad quería presumir. [short pause] [chuckles] Y presumió.', 'The city wanted to show off. And it did.', 'La ville voulait briller. Et elle a brillé.'],
  ], { aire: 2.1 }),
  escena('cupulas', ['Un triángulo con cuatro cúpulas', 'A triangle with four domes', 'Un triangle à quatre coupoles'], [p(0, 'cupulas', { g: 0.6 })], [
    ['[curious] Desde arriba se descubre su secreto: el edificio es un *triángulo*.', 'From above, its secret is revealed: the building is a triangle.', 'D’en haut, on découvre son secret : le bâtiment est un triangle.'],
    ['[warmly] Tres fachadas distintas, una para la plaza, otra para el puerto y otra para el paseo.', 'Three different façades: one for the square, one for the harbour, one for the promenade.', 'Trois façades différentes : une pour la place, une pour le port, une pour la promenade.'],
    ['[awe] Y cuatro cúpulas de zinc, que brillan como escamas cuando cae la luz.', 'And four zinc domes that shine like scales as the light fades.', 'Et quatre coupoles de zinc, qui brillent comme des écailles quand la lumière baisse.'],
  ]),
  escena('reloj', ['El reloj', 'The clock', 'L’horloge'], [p(0, 'reloj', { g: 0.45 })], [
    ['En la esquina del puerto, la torre del reloj. Llegó en octubre de {1907|mil novecientos siete}, seis meses después de la inauguración.', 'At the harbour corner, the clock tower. The clock arrived in October {1907|nineteen oh seven}, six months after the opening.', 'À l’angle du port, la tour de l’horloge. Elle arriva en octobre {1907|mille neuf cent sept}, six mois après l’inauguration.'],
    ['[surprised] La campana de las horas es mucho más *vieja*: de {1605|mil seiscientos cinco}.', 'The bell that strikes the hours is far older: from {1605|sixteen oh five}.', 'La cloche des heures est bien plus vieille : de {1605|mille six cent cinq}.'],
    ['[warmly] Pesa casi una tonelada. [softly] Cuando suena, la oye todo el puerto.', 'It weighs almost a tonne. When it rings, the whole harbour hears it.', 'Elle pèse presque une tonne. Quand elle sonne, tout le port l’entend.'],
  ], { aire: 2.1 }),
  escena('paseo', ['El paseo', 'The promenade', 'La promenade'], [p(0, 'paseo', { g: 0.4 })], [
    ['[happy] Abajo, la gente pasea. Sombreros, sombrillas cerradas y saludos con la cabeza.', 'Below, people are strolling. Hats, closed parasols and polite nods.', 'En bas, les gens se promènent. Chapeaux, ombrelles fermées et saluts de la tête.'],
    ['[softly] El farolero va de farol en farol, y la plaza se enciende poco a poco.', 'The lamplighter goes from lamp to lamp, and the square lights up little by little.', 'L’allumeur va de réverbère en réverbère, et la place s’éclaire peu à peu.'],
    ['[warmly] Las personas son inventadas. [playfully] Las ganas de ver el edificio nuevo, seguro que no.', 'The people are invented. Their wish to see the new building surely was not.', 'Les personnes sont inventées. L’envie de voir le nouveau bâtiment, sûrement pas.'],
  ]),
  escena('portico', ['La entrada', 'The entrance', 'L’entrée'], [p(0, 'portico', { g: 0.35 })], [
    ['Un coche de caballos espera ante la escalinata. [happy] Sube con nosotros.', 'A horse-drawn carriage waits by the steps. Come up with us.', 'Une calèche attend devant le perron. Montez avec nous.'],
    ['[softly] Unas columnas, una puerta, una luz encendida.', 'A few columns, a door, a light left on.', 'Quelques colonnes, une porte, une lumière allumée.'],
    ['[warmly] Piensa en quien entraba aquí por primera vez, [playfully] a pagar un impuesto o a casarse.', 'Think of those who came in for the first time, to pay a tax or to get married.', 'Pensez à ceux qui entraient ici pour la première fois, pour payer un impôt ou se marier.'],
  ], { aire: 2.1 }),
  escena('escalera', ['La escalera imperial', 'The imperial staircase', 'L’escalier impérial'], [p(0, 'escalera', { g: 0.12, z: [1.12, 0.92], b: 0.01, sobre: 0, corte: true })], [
    ['[awe] Y aquí está: la gran escalera de *mármol*.', 'And here it is: the great marble staircase.', 'Et le voici : le grand escalier de marbre.'],
    ['[warmly] Sube por el centro y luego se abre en dos brazos. A eso se le llama escalera imperial.', 'It rises in the centre, then divides into two arms. This is known as an imperial staircase.', 'Il monte au centre, puis s’ouvre en deux bras. C’est ce qu’on appelle un escalier impérial.'],
    ['[happy] Las dos lámparas del arranque y las columnillas de hierro fundido siguen ahí hoy.', 'The two lamps at its foot and the slender cast-iron columns are still there today.', 'Les deux lampes du départ et les colonnettes de fonte sont toujours là aujourd’hui.'],
  ]),
  escena('galeria', ['La galería', 'The gallery', 'La galerie'], [p(0, 'galeria', { g: 0.14, z: [1.1, 0.95], b: 0.02, corte: true })], [
    ['Arriba, la galería. [playfully] Los cuadros de barcos los hemos puesto nosotros.', 'Upstairs, the gallery. The paintings of ships are our addition.', 'En haut, la galerie. Les tableaux de bateaux, c’est nous qui les avons mis.'],
    ['[warmly] Desde la barandilla se domina la escalera entera, [playfully] y quién sube con *quién*.', 'From the railing you can see the whole staircase, and who is coming up with whom.', 'De la balustrade, on voit tout l’escalier, et qui monte avec qui.'],
    ['[softly] En una ciudad como esta, el mar se cuela en todas las paredes.', 'In a city like this, the sea finds its way onto every wall.', 'Dans une ville comme celle-ci, la mer s’invite sur tous les murs.'],
  ], { aire: 2.1 }),
  escena('despacho', ['El despacho', 'The office', 'Le bureau'], [p(0, 'despacho', { g: 0.2, z: [1.08, 0.94], b: 0.02, movil: [0.3, -0.1, 1.1, 0], corte: true })], [
    ['[whispers] Con permiso. El alcalde está escribiendo.', 'Excuse us. The mayor is writing.', 'Pardon. Le maire est en train d’écrire.'],
    ['[warmly] No sabemos cómo era su despacho en aquel año. Este es una propuesta, tras los ventanales de la torre.', 'We do not know what his office looked like that year. This is a proposal, behind the tower windows.', 'Nous ignorons à quoi ressemblait son bureau cette année-là. Celui-ci est une proposition, derrière les baies de la tour.'],
    ['[softly] Una pluma, unos papeles [short pause] y la ciudad entera al otro lado del cristal.', 'A pen, some papers and the whole city on the other side of the glass.', 'Une plume, des papiers, et toute la ville de l’autre côté de la vitre.'],
  ]),
  escena('muelle', ['Desde el agua', 'From the water', 'Depuis l’eau'], [p(0, 'muelle', { g: 0.4, sobre: 14, corte: true })], [
    ['Así lo veían los que llegaban en barco: una hilera de ventanas encendidas.', 'This is how those arriving by ship saw it: a row of lit windows.', 'Voici ce que voyaient ceux qui arrivaient en bateau : une rangée de fenêtres éclairées.'],
    ['[dramatically] Antes de pisar tierra, ya sabían que esta ciudad iba en *serio*.', 'Before setting foot on land, they knew this city meant business.', 'Avant même de toucher terre, ils savaient que cette ville ne plaisantait pas.'],
    ['[playfully] El muelle lo hemos acercado, para que quepa en la maqueta.', 'We have brought the quay closer, so that it fits in the model.', 'Nous avons rapproché le quai, pour qu’il tienne dans la maquette.'],
  ]),
  escena('despedida', ['Un siglo después', 'A century later', 'Un siècle plus tard'], [p(0, 'conjunto', { g: -0.9, z: [0.85, 1.25] })], [
    ['[sorrowful] El mármol sufrió con los años y con la sal. [warmly] A finales del siglo veinte hubo que restaurarlo entero.', 'The marble suffered from the years and the salt. In the late twentieth century it had to be fully restored.', 'Le marbre a souffert des années et du sel. À la fin du vingtième siècle, il a fallu tout restaurer.'],
    ['[surprised] Las obras duraron más que las de construirlo: de {1995|mil novecientos noventa y cinco} a {2006|dos mil seis}.', 'It took longer than building it had: from {1995|nineteen ninety-five} to {2006|two thousand and six}.', 'Les travaux durèrent plus que sa construction : de {1995|mille neuf cent quatre-vingt-quinze} à {2006|deux mille six}.'],
    ['[warmly] Hoy sigue recibiendo a quien llega por el mar. [happy] Y se puede entrar a verlo.', 'Today it still welcomes those who come by sea. And you can go inside to see it.', 'Aujourd’hui, il accueille toujours ceux qui arrivent par la mer. Et l’on peut y entrer.'],
  ]),
];
