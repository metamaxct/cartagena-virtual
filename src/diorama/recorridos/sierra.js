// Recorrido guiado de la sierra minera hacia 1880. Datos: los de su ficha.
import { vistas, CICLO } from '../sierra-datos.js';
import { escena, planosDe } from '../tomas.js';
const p = planosDe(vistas), h = (s) => [s, CICLO];
export const recorrido = [
  escena('llegada', ['Una montaña hueca', 'A hollow mountain', 'Une montagne creuse'], [p(0, 'conjunto', { g: 0.45, z: [1.02, 0.7], hora: h(2) })], [
    ['[softly] Entre Cartagena y La Unión hay una sierra que está *hueca* por dentro.', 'Between Cartagena and La Unión there is a range of hills that is hollow inside.', 'Entre Carthagène et La Unión, il y a une montagne qui est creuse à l’intérieur.'],
    ['Estamos hacia mil ochocientos ochenta. Vamos a cortarla, como una tarta, para ver quién trabaja ahí abajo.', 'It is about {1880|eighteen eighty}. Let’s slice it like a cake, to see who is working down there.', 'Nous sommes vers {1880|mille huit cent quatre-vingt}. Coupons-la comme un gâteau, pour voir qui travaille là-dessous.'],
  ]),
  escena('malacate', ['El malacate', 'The horse whim', 'Le manège'], [p(0, 'malacate', { corte: true, g: 0.4, z: [1.12, 0.88], hora: h(8) })], [
    ['[curious] ¿Ves la mula? Da vueltas todo el día. Con ella gira ese gran tambor de madera: el *malacate*.', 'See the mule? It walks in circles all day. And with it turns that great wooden drum: the whim.', 'Vous voyez la mule ? Elle tourne en rond toute la journée. Et avec elle tourne ce grand tambour de bois : le manège.'],
    ['Tiene dos cables. Mientras una cuba sube, la otra baja. Después la mula da media vuelta, y al revés.', 'It has two ropes. While one bucket goes up, the other goes down. Then the mule turns round, and it all runs backwards.', 'Il a deux câbles. Quand un cuffat monte, l’autre descend. Puis la mule fait demi-tour, et tout repart à l’envers.'],
    ['Llegó a haber casi *seiscientos* en la sierra. Hoy queda uno.', 'There were once nearly six hundred of them in these hills. Today, one is left.', 'Il y en a eu près de six cents dans ces montagnes. Il en reste un.'],
  ]),
  escena('bajada', ['Bajar en cubo', 'Down in a bucket', 'Descendre en seau'], [p(0, 'cuba', { corte: true, g: 0.3, z: [1.1, 0.9], hora: h(42) }), p(1, 'piso', { corte: true, g: 0.3, z: [1.12, 0.92], hora: h(52) })], [
    ['En esa cuba sube el mineral. Y al principio también bajaban en ella los *hombres*.', 'The ore comes up in that bucket. And in the early days, the men went down in it too.', 'Le minerai remonte dans ce cuffat. Et au début, les hommes y descendaient aussi.'],
    ['[quietly] Abajo no hay más luz que la que uno lleva. Una llama, y a su alrededor, todo negro.', 'Down here, the only light is the one you bring with you. One flame, and all around it, darkness.', 'En bas, il n’y a pas d’autre lumière que celle qu’on apporte. Une flamme et, tout autour, le noir.'],
    ['Muchos trabajan descalzos, o con alpargatas de esparto.', 'Many of them work barefoot, or in esparto-grass sandals.', 'Beaucoup travaillent pieds nus, ou en espadrilles de sparte.'],
  ]),
  escena('manto', ['El manto', 'The ore bed', 'La couche'], [p(0, 'manto', { corte: true, g: 0.3, z: [1.1, 0.86], hora: h(20) }), p(1, 'pico', { corte: true, g: 0.4, z: [1.1, 0.86], hora: h(28) })], [
    ['El mineral de plomo se extiende como una manta entre las capas de roca. Por eso la cueva es ancha y *baja*.', 'The lead ore spreads like a blanket between the layers of rock. That is why the cave is wide and low.', 'Le minerai de plomb s’étend comme une couverture entre les couches de roche. Voilà pourquoi la grotte est large et basse.'],
    ['Se arranca con pico, con maza y a fuerza de espalda. Y se dejan pilares, para que el techo aguante.', 'They break it out with picks, with hammers and with their backs. And they leave pillars, so that the roof will hold.', 'On l’arrache au pic, à la masse et à la force du dos. Et on laisse des piliers, pour que le toit tienne.'],
  ]),
  escena('gavia', ['La gavia', 'The line of boys', 'La file d’enfants'], [p(0, 'gavia', { corte: true, g: 0.35, z: [1.12, 0.86], hora: h(33) })], [
    ['[slowly] Ahora mira esta fila. Son *niños*.', 'Now look at this line. They are children.', 'Maintenant, regardez cette file. Ce sont des enfants.'],
    ['Se llama la gavia. Se pasan los capazos de mano en mano, desde el tajo hasta el pozo, hora tras hora.', 'It is called the gavia. They pass the baskets from hand to hand, from the face to the shaft, hour after hour.', 'On l’appelle la gavia. Ils se passent les paniers de main en main, du front de taille jusqu’au puits, heure après heure.'],
  ]),
  escena('ninos', ['Once kilos y medio', 'Eleven and a half kilos', 'Onze kilos et demi'], [p(0, 'ninos', { corte: true, g: 0.4, z: [1.12, 0.88], hora: h(48) })], [
    ['[sorrowful] Cada capazo pesa más de once kilos. La ley prohíbe emplear a menores de diez años. Aquí se empieza con *ocho*.', 'Each basket weighs over eleven kilos. The law forbids employing children under ten. Here they start at eight.', 'Chaque panier pèse plus de onze kilos. La loi interdit d’employer des enfants de moins de dix ans. Ici, on commence à huit.'],
    ['En las minas de plomo de Murcia, casi cuatro de cada diez trabajadores no han cumplido los dieciocho.', 'In the lead mines of Murcia, almost four in every ten workers are under eighteen.', 'Dans les mines de plomb de Murcie, près de quatre travailleurs sur dix n’ont pas dix-huit ans.'],
  ]),
  escena('vapor', ['Llega el vapor', 'Steam arrives', 'La vapeur arrive'], [p(0, 'vapor', { corte: true, g: 0.35, z: [1.1, 0.9], hora: h(60) }), p(1, 'maquina', { corte: true, g: 0.4, z: [1.14, 0.9], hora: h(66) })], [
    ['Algunas minas ya no necesitan mula. Tienen una máquina de *vapor*, traída de Inglaterra.', 'Some mines no longer need a mule. They have a steam engine, brought from England.', 'Certaines mines n’ont plus besoin de mule. Elles ont une machine à vapeur, venue d’Angleterre.'],
    ['La caldera empuja, el volante gira y el tambor recoge el cable. Pero son pocas: catorce en toda la sierra.', 'The boiler pushes, the flywheel spins and the drum winds in the cable. But they are few: fourteen in all these hills.', 'La chaudière pousse, le volant tourne et le tambour enroule le câble. Mais il y en a peu : quatorze dans toute la montagne.'],
  ]),
  escena('lavado', ['Separar el plomo', 'Sorting the lead', 'Trier le plomb'], [p(0, 'lavado', { corte: true, g: 0.4, z: [1.1, 0.86], hora: h(74) })], [
    ['Arriba hay que separar lo que vale de lo que no. Estas son las cribas *cartageneras*.', 'Up on top, what is worth something must be sorted from what is not. These are the Cartagena jigs.', 'En haut, il faut séparer ce qui vaut quelque chose du reste. Voici les cribles de Carthagène.'],
    ['[playfully] El truco es sencillo. Se sacude el mineral en el agua: el plomo pesa más y se va al fondo.', 'The trick is simple. You shake the ore in water: lead is heavier, so it sinks to the bottom.', 'L’astuce est simple. On secoue le minerai dans l’eau : le plomb est plus lourd, il va au fond.'],
  ]),
  escena('horno', ['El horno', 'The furnace', 'Le four'], [p(0, 'horno', { corte: true, g: 0.3, z: [1.1, 0.86], hora: h(80) }), p(1, 'galapagos', { corte: true, g: 0.4, z: [1.1, 0.88], hora: h(86) })], [
    ['Y lo que queda va al fuego. El plomo sale líquido y se enfría en moldes.', 'What is left goes into the fire. The lead runs out liquid and cools in moulds.', 'Ce qui reste va au feu. Le plomb sort liquide et refroidit dans des moules.'],
    ['A esos lingotes los llaman *galápagos*, como las tortugas. Se embarcan rumbo al extranjero.', 'They call those ingots galápagos, turtles. They are shipped off to other countries.', 'Ces lingots, on les appelle galápagos, des tortues. Ils partent par bateau vers l’étranger.'],
  ]),
  escena('humos', ['El humo', 'The smoke', 'La fumée'], [p(0, 'humos', { corte: true, g: 0.4, z: [1.08, 0.86], hora: h(92) })], [
    ['¿Y ese gusano de piedra que sube por el monte? Es una *chimenea* tumbada.', 'And that stone worm crawling up the hill? It is a chimney lying on its side.', 'Et ce ver de pierre qui grimpe sur la colline ? C’est une cheminée couchée.'],
    ['Lleva los humos de los hornos hasta arriba, lejos de las casas y de la gente.', 'It carries the furnace smoke right up to the top, away from the houses and the people.', 'Elle emporte les fumées des fours tout en haut, loin des maisons et des gens.'],
  ]),
  escena('tienda', ['Cobrar en vales', 'Paid in vouchers', 'Payés en bons'], [p(0, 'tienda', { corte: true, g: 0.4, z: [1.12, 0.86], hora: h(12) })], [
    ['[quietly] El minero cobra cuando se vende el mineral. Pueden pasar *meses*.', 'A miner is paid when the ore is sold. That can take months.', 'Le mineur est payé quand le minerai est vendu. Cela peut prendre des mois.'],
    ['Mientras tanto le dan vales, que solo sirven en ciertas tiendas. Si los quiere cambiar por dinero, pierde una parte.', 'In the meantime he gets vouchers, good only in certain shops. If he wants cash for them, he loses a share.', 'En attendant, on lui donne des bons, valables dans certaines boutiques seulement. S’il veut de l’argent, il perd au change.'],
  ]),
  escena('tranvia', ['El tren y los burros', 'The train and the donkeys', 'Le train et les ânes'], [p(0, 'tranvia', { corte: true, g: 0.35, z: [1.1, 0.88], hora: h(24) }), p(1, 'recua', { corte: true, g: 0.4, z: [1.1, 0.88], hora: h(30) })], [
    ['[warmly] Desde mil ochocientos setenta y cuatro hay un tranvía de vapor hasta *Cartagena*.', 'Since {1874|eighteen seventy-four} there has been a steam tramway to Cartagena.', 'Depuis {1874|mille huit cent soixante-quatorze}, un tramway à vapeur va jusqu’à Carthagène.'],
    ['Pero los burros siguen ahí, con los serones llenos. El futuro llega, y lo de siempre no se va.', 'But the donkeys are still here, with their panniers full. The future arrives, and the old ways stay.', 'Mais les ânes sont toujours là, avec leurs paniers pleins. L’avenir arrive, et le passé ne s’en va pas.'],
  ]),
  escena('final', ['Quién la vació', 'Who emptied it', 'Qui l’a vidée'], [p(0, 'ninos', { corte: true, g: 0.3, z: [0.9, 1.08], hora: h(56) }), p(1, 'conjunto', { corte: true, g: 0.5, z: [0.72, 1], hora: h(66) })], [
    ['El plomo de esta sierra cruzó el *mar*. Las manos que lo sacaron casi nunca salieron de aquí.', 'The lead from these hills crossed the sea. The hands that dug it out hardly ever left this place.', 'Le plomb de cette montagne a traversé la mer. Les mains qui l’ont sorti n’ont presque jamais quitté ces lieux.'],
    ['[softly] Algunas eran muy pequeñas. Si pasas por la sierra, y ves un castillete, acuérdate de ellas.', 'Some of them were very small. If you ever pass through these hills and see a headframe, remember them.', 'Certaines étaient toutes petites. Si vous passez par ces collines et que vous voyez un chevalement, pensez à elles.'],
  ]),
];
