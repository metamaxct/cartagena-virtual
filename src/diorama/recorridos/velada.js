// Recorrido guiado de la Velada Marítima de 1972. Datos: los de su ficha.
// El reloj salta de un plano a otro: siempre con corte, para que las carrozas no se muevan de golpe a la vista.
import { vistas, CICLO } from '../velada-datos.js';
import { escena, planosDe } from '../tomas.js';
const q = planosDe(vistas), p = (en, k, o) => q(en, k, { ...(vistas[k].d > 20 && k !== 'conjunto' && { tope: 1.35 }), corte: true, ...o }), h = (s) => [s, CICLO];
export const recorrido = [
  escena('noche', ['Una noche de julio', 'A night in July', 'Une nuit de juillet'], [p(0, 'publico', { corte: false, g: 0.35, z: [1.12, 0.9], hora: h(8) }), p(1, 'conjunto', { g: 0.35, z: [0.96, 0.76], hora: h(20) })], [
    ['[warmly] Hace calor, es tarde y nadie tiene *sueño*. Media Cartagena está sentada en el muelle.', 'It is warm, it is late and nobody is sleepy. Half of Cartagena is sitting on the quay.', 'Il fait chaud, il est tard et personne n’a sommeil. La moitié de Carthagène est assise sur le quai.'],
    ['Veinticinco de julio de mil novecientos *setenta y dos*. Hoy se cierran las fiestas con la Velada Marítima.', 'The twenty-fifth of July, {1972|nineteen seventy-two}. Tonight the festival closes with the Velada Marítima, the parade on the water.', 'Vingt-cinq juillet {1972|mille neuf cent soixante-douze}. Ce soir, la fête se termine avec la Velada Marítima, le défilé sur l’eau.'],
  ]),
  escena('desfile', ['Carrozas que flotan', 'Floats that really float', 'Des chars qui flottent'], [p(0, 'desfile', { g: 0.4, z: [1.0, 0.82], hora: h(30) })], [
    ['Imagina una cabalgata. Ahora quítale la calle y ponla sobre el *agua*.', 'Imagine a carnival parade. Now take away the street and put it on the water.', 'Imaginez un défilé de chars. Maintenant, enlevez la rue et posez-le sur l’eau.'],
    ['Barcazas llenas de *bombillas* dan vueltas a la dársena. Se hace, con sus parones, desde mil ochocientos noventa y tres.', 'Barges covered in light bulbs circle the harbour. It has been done, on and off, since {1893|eighteen ninety-three}.', 'Des barges couvertes d’ampoules font le tour de la darse. Cela se fait, avec des interruptions, depuis {1893|mille huit cent quatre-vingt-treize}.'],
    ['La gente trae la cena, las sillas y a los *abuelos*. Se viene a mirar, y a que te vean.', 'People bring their supper, their chairs and their grandparents. You come to watch, and to be seen.', 'On apporte le dîner, les chaises et les grands-parents. On vient regarder, et se montrer.'],
  ]),
  escena('venecia', ['Premio de honor', 'The prize of honour', 'Le prix d’honneur'], [p(0, 'venecia', { g: 0.45, z: [1.1, 0.88], hora: h(40) })], [
    ['Esta noche hay *premios*. El de honor se lo lleva «Carnaval en Venecia».', 'There are prizes tonight. The prize of honour goes to “Carnival in Venice”.', 'Ce soir, il y a des prix. Le prix d’honneur va à « Carnaval à Venise ».'],
    ['[playfully] Puente, góndola y máscara. Venecia, pero con mejor *temperatura*.', 'A bridge, a gondola and a mask. Venice, only warmer.', 'Un pont, une gondole et un masque. Venise, mais en plus chaud.'],
    ['Delante, casi a oscuras, una lancha tira del *decorado*.', 'Ahead of it, almost in the dark, a launch does the pulling.', 'Devant, presque dans le noir, une vedette tire tout le décor.'],
  ]),
  escena('aquarium', ['El primer premio', 'First prize', 'Le premier prix'], [p(0, 'aquarium', { g: 0.45, z: [1.1, 0.88], hora: h(48) })], [
    ['El primer premio es para «*Aquarium*». Una pecera gigante, navegando.', 'First prize goes to “Aquarium”. A giant fish tank, out for a sail.', 'Le premier prix est pour « Aquarium ». Un aquarium géant, qui navigue.'],
    ['Peces por dentro y mar por *fuera*. Alguien se divirtió mucho pensándolo.', 'Fish on the inside and sea on the outside. Somebody had great fun thinking that up.', 'Des poissons dedans et la mer dehors. Quelqu’un s’est bien amusé en l’imaginant.'],
  ]),
  escena('otras', ['Un molino en el mar', 'A windmill at sea', 'Un moulin en mer'], [p(0, 'molino', { g: 0.4, z: [1.1, 0.88], hora: h(58) }), p(1, 'pagoda', { g: 0.4, z: [1.1, 0.88], hora: h(64) })], [
    ['Otros años se vieron *molinos*, cisnes…', 'In other years there were windmills, swans…', 'D’autres années, on a vu des moulins, des cygnes…'],
    ['…y hasta una pagoda con su serpiente. Todo hecho para durar *una noche*.', '…and even a pagoda with its serpent. All of it built to last one night.', '… et même une pagode avec son serpent. Tout cela fait pour durer une nuit.'],
  ]),
  escena('rio', ['«Río Tajo»', '“Río Tajo”', '« Río Tajo »'], [p(0, 'rio', { g: 0.5, z: [1.12, 0.86], hora: h(70) }), p(1, 'rueda', { g: 0.35, z: [1.1, 0.9], hora: h(94) })], [
    ['Y esta es la grande. La «*Río Tajo*», la del Ayuntamiento. No compite: solo quiere lucirse.', 'And this is the big one: the “Río Tajo”, the town hall’s own. It is not competing. It just wants to show off.', 'Et voici la grande : la « Río Tajo », celle de la mairie. Elle ne concourt pas : elle veut juste se montrer.'],
    ['Es un vapor del *Misisipi*, con sus chimeneas, su cúpula de luz y su rueda de mentira.', 'It is a Mississippi steamboat, with its funnels, its dome of light and its make-believe wheel.', 'C’est un vapeur du Mississippi, avec ses cheminées, sa coupole de lumière et sa roue pour rire.'],
    ['Tres pisos de galerías blancas. De lejos parece hecha de *azúcar*.', 'Three floors of white galleries. From a distance it looks like it is made of sugar.', 'Trois étages de galeries blanches. De loin, on la dirait en sucre.'],
  ]),
  escena('galerias', ['Cien personas a bordo', 'A hundred people on board', 'Cent personnes à bord'], [p(0, 'galerias', { g: 0.3, z: [1.1, 0.92], hora: h(82) })], [
    ['A bordo van unas *cien* personas. Saludan, y desde tierra les contestan.', 'There are about a hundred people on board. They wave, and people on land wave back.', 'Il y a une centaine de personnes à bord. Elles saluent, et depuis la terre on leur répond.'],
    ['[softly] Son más de las que *caben*.', 'That is more than it should carry.', 'C’est plus qu’elle ne devrait en porter.'],
  ]),
  escena('tribuna', ['Por el micrófono', 'Over the loudspeakers', 'Au micro'], [p(0, 'tribuna', { g: 0.35, z: [1.08, 0.88], hora: h(14) }), p(1, 'microfono', { g: 0.25, z: [1.12, 0.94], hora: h(24) })], [
    ['En la tribuna, las autoridades. Acaban de leer los *premios*.', 'The officials are in the stand. The prizes have just been read out.', 'À la tribune, les autorités. On vient de lire les prix.'],
    ['Aplausos, el *micrófono* que pita, lo de siempre. Se acerca la medianoche.', 'Applause, a whistling microphone, the usual. It is nearly midnight.', 'Des applaudissements, un micro qui siffle, comme toujours. Il est bientôt minuit.'],
  ]),
  escena('paso', ['La segunda vuelta', 'The second time round', 'Le deuxième tour'], [p(0, 'ninos', { g: 0.3, z: [1.1, 0.92], hora: h(100) }), p(2, 'paso', { g: 0.3, z: [1.06, 0.9], hora: h(108) })], [
    ['En primera fila, los que mejor *ven*.', 'In the front row, the ones with the best view.', 'Au premier rang, ceux qui voient le mieux.'],
    ['Llevan horas esperando. Y todavía *señalan* cada barco como si fuera el primero.', 'They have been waiting for hours. And they still point at every boat as if it were the first.', 'Ils attendent depuis des heures. Et ils montrent encore chaque bateau comme si c’était le premier.'],
    ['Y vuelve la «Río Tajo». Pasa ante la tribuna por *segunda* vez.', 'And back comes the “Río Tajo”. It is passing the stand for the second time.', 'Et la « Río Tajo » revient. Elle passe devant la tribune pour la deuxième fois.'],
  ]),
  escena('escora', ['Hacia el muelle', 'Towards the quay', 'Vers le quai'], [p(0, 'escora', { g: 0.2, z: [1.05, 0.9], hora: h(125) })], [
    ['[softly] Empieza *despacio*. Se inclina un poco hacia el muelle. Un poco más.', 'It begins slowly. It leans a little towards the quay. Then a little more.', 'Cela commence lentement. Elle penche un peu vers le quai. Encore un peu.'],
    ['[softly] Se oye un *crujido*.', 'There is a creaking sound.', 'On entend un craquement.'],
  ]),
  escena('rescate', ['Al agua todos los barcos', 'Every boat goes out', 'Tous les bateaux à l’eau'], [p(0, 'rescate', { g: 0.35, z: [1.06, 0.88], hora: h(154) }), p(1, 'lanchas', { g: 0.3, z: [1.12, 0.92], hora: h(162) })], [
    ['[softly] La barcaza ha volcado. Y todo lo que *flota* en el puerto acude a la vez.', 'The barge has capsized. And everything that floats in the harbour comes at once.', 'La barge a chaviré. Et tout ce qui flotte dans le port accourt en même temps.'],
    ['Lanchas, botes, remolcadores. La Marina, los *buzos* y vecinos que no lo pensaron.', 'Launches, rowing boats, tugs. The Navy, divers and neighbours who did not stop to think.', 'Des vedettes, des barques, des remorqueurs. La Marine, des plongeurs et des voisins qui n’ont pas réfléchi.'],
  ]),
  escena('mantas', ['Una mano y una manta', 'A hand and a blanket', 'Une main et une couverture'], [p(0, 'mantas', { g: 0.35, z: [1.1, 0.9], hora: h(170) }), p(2, 'ambulancias', { g: 0.3, z: [1.08, 0.9], hora: h(178) })], [
    ['En la orilla, una mano para subir y una *manta*.', 'On the quayside, a hand to climb out and a blanket.', 'Au bord, une main pour remonter et une couverture.'],
    ['Nadie pregunta de quién es la *chaqueta* que lleva puesta.', 'Nobody asks whose jacket they are wearing.', 'Personne ne demande à qui est la veste qu’il porte.'],
    ['El muelle, que era una fiesta, se llena de ambulancias y coches de *bomberos*.', 'The quay, which had been a party, fills with ambulances and fire engines.', 'Le quai, qui était une fête, se remplit d’ambulances et de camions de pompiers.'],
  ]),
  escena('silencio', ['Diez personas', 'Ten people', 'Dix personnes'], [p(0, 'sillas', { g: 0.25, z: [1.1, 0.92], hora: h(202) }), p(1, 'luna', { g: 0.2, z: [1.05, 0.95], hora: h(212) })], [
    ['[softly] Murieron *diez* personas. Dos días después, la ciudad las despidió en Santa María.', 'Ten people died. Two days later the city said goodbye to them at the church of Santa María.', 'Dix personnes sont mortes. Deux jours plus tard, la ville leur a dit adieu à l’église Santa María.'],
    ['¿Por qué volcó? Se habló de demasiada gente, de unas tablas. No conocemos ningún *informe* oficial.', 'Why did it capsize? People spoke of overcrowding, of broken boards. We know of no official report.', 'Pourquoi a-t-elle chaviré ? On a parlé de trop de monde, de planches cassées. Nous ne connaissons aucun rapport officiel.'],
  ]),
  escena('final', ['No volvió', 'It never came back', 'Elle n’est jamais revenue'], [p(0, 'silencio', { g: 0.35, z: [1.04, 0.86], hora: h(216) })], [
    ['La Velada Marítima no se ha vuelto a *celebrar*.', 'The Velada Marítima has never been held again.', 'La Velada Marítima n’a plus jamais eu lieu.'],
    ['Quedaron las fotos, y la memoria de quien estuvo *allí*.', 'What is left is the photographs, and the memory of those who were there.', 'Il reste les photos, et la mémoire de ceux qui étaient là.'],
    ['[softly] Si paseas de noche por este muelle, *acuérdate* de ellos. Y de todos los que se echaron al agua.', 'If you walk along this quay at night, remember them. And everyone who went out on the water to help.', 'Si vous vous promenez la nuit sur ce quai, pensez à eux. Et à tous ceux qui sont allés sur l’eau pour aider.'],
  ]),
];
