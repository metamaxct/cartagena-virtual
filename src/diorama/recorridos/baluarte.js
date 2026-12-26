// Recorrido guiado de la muralla de Carlos III: hacia 1775, hacia 1790 y hoy. Datos: los de su ficha.
import { vistas, CICLO } from '../baluarte-datos.js';
import { escena, planosDe } from '../tomas.js';
const p = planosDe(vistas), h = (s) => [s, CICLO];
export const recorrido = [
  escena('llegada', ['Una ciudad en obras', 'A city under construction', 'Une ville en chantier'], [p(0, 'conjunto', { g: 0.4, z: [1.02, 0.72], hora: h(2) })], [
    ['[softly] ¿Oyes los martillos? Aquí se está levantando una *muralla*. Y no una cualquiera.', 'Can you hear the hammers? A wall is going up here. And not just any wall.', 'Vous entendez les marteaux ? Ici, on élève un rempart. Et pas n’importe lequel.'],
    ['Va a rodear Cartagena entera: casi *cinco kilómetros* de piedra.', 'It will run right round Cartagena: almost five kilometres of stone.', 'Il va entourer toute Carthagène : près de cinq kilomètres de pierre.'],
  ]),
  escena('plano', ['El plano', 'The plan', 'Le plan'], [p(0, 'ingeniero', { corte: true, g: 0.45, z: [1.12, 0.84], hora: h(8) })], [
    ['Es mil setecientos setenta y cinco. Reina Carlos Tercero, y en Cartagena está su gran *Arsenal*. Hay que protegerlo.', 'It is {1775|seventeen seventy-five}. Charles the Third is king, and Cartagena holds his great Arsenal. It has to be protected.', 'Nous sommes en {1775|mille sept cent soixante-quinze}. Charles Trois règne, et Carthagène abrite son grand Arsenal. Il faut le protéger.'],
    ['El plan lo empuja el conde de Aranda. Y casi toda la obra la dirige un ingeniero, Mateo *Vodopich*.', 'The Count of Aranda drives the plan. And most of the work is directed by an engineer, Mateo Vodopich.', 'Le comte d’Aranda pousse le projet. Et un ingénieur, Mateo Vodopich, dirige presque tout le chantier.'],
  ]),
  escena('zanja', ['Primero, hacia abajo', 'First, downwards', 'D’abord, vers le bas'], [p(0, 'zanja', { corte: true, g: 0.4, z: [1.1, 0.86], hora: h(16) })], [
    ['[curious] ¿Por dónde se empieza una muralla? Por un *agujero*.', 'Where do you begin a wall? With a hole.', 'Par où commence-t-on un rempart ? Par un trou.'],
    ['Dos cuerdas marcan la línea. Entre ellas se cava la zanja, y en el fondo van las primeras piedras. Las que *nadie* verá.', 'Two ropes mark the line. The trench is dug between them, and the first stones go at the bottom. The ones nobody will see.', 'Deux cordes marquent la ligne. On creuse entre elles, et au fond vont les premières pierres. Celles que personne ne verra.'],
  ]),
  escena('canteros', ['Piedra a medida', 'Stone made to measure', 'La pierre sur mesure'], [p(0, 'canteros', { corte: true, g: 0.42, z: [1.12, 0.86], hora: h(24) })], [
    ['Los canteros preparan los *sillares*. Mazo, cincel y paciencia, hasta que cada bloque encaja con el de al lado.', 'The stonecutters shape the blocks. Mallet, chisel and patience, until each one sits snugly beside the next.', 'Les tailleurs préparent les blocs. Maillet, ciseau et patience, jusqu’à ce que chacun s’ajuste à son voisin.'],
    ['[playfully] Uno se hace en un rato. Ahora piensa en *cinco kilómetros*.', 'One takes a little while. Now think of five kilometres.', 'Un bloc, c’est vite fait. Pensez maintenant à cinq kilomètres.'],
  ]),
  escena('cal', ['Piedra que se quema', 'Stone that burns', 'La pierre qui brûle'], [p(0, 'cal', { corte: true, g: 0.4, z: [1.1, 0.88], hora: h(32) }), p(1, 'mortero', { corte: true, g: 0.42, z: [1.14, 0.88], hora: h(38) })], [
    ['Este horno no hace pan. Cuece *piedra*. Y la piedra caliza, bien cocida, se convierte en cal.', 'This oven does not bake bread. It bakes stone. And limestone, baked long enough, turns into lime.', 'Ce four ne fait pas de pain. Il cuit de la pierre. Et le calcaire, bien cuit, devient de la chaux.'],
    ['Al echarle agua, hierve *sola*. Luego se mezcla con arena, se bate, y ya tienes mortero: el pegamento de la muralla.', 'Add water and it boils all by itself. Then you mix in sand, beat it, and there is your mortar: the glue of the wall.', 'On ajoute de l’eau, et elle bout toute seule. Puis du sable, on remue, et voilà le mortier : la colle du rempart.'],
  ]),
  escena('andamio', ['Hilada a hilada', 'Course by course', 'Rang par rang'], [p(0, 'andamio', { corte: true, g: 0.4, z: [1.12, 0.88], hora: h(44) })], [
    ['La cabria sube los bloques y los albañiles los asientan, *hilada a hilada*.', 'The sheer legs lift the blocks and the masons bed them, course by course.', 'La chèvre lève les blocs et les maçons les posent, rang par rang.'],
    ['Fíjate en la pared: no sube recta. Se *echa hacia atrás*. Así aguanta mejor la tierra que lleva detrás, y los cañonazos.', 'See how the wall leans back? That helps it hold the earth behind it, and stand up to cannon fire.', 'Voyez : le mur penche en arrière. Il retient mieux la terre, et il résiste mieux aux boulets.'],
  ]),
  escena('tapial', ['El secreto está dentro', 'The secret is inside', 'Le secret est dedans'], [p(0, 'tapial', { corte: true, g: 0.4, z: [1.12, 0.88], hora: h(52) }), p(1, 'tierra', { corte: true, g: 0.35, z: [1.1, 0.88], hora: h(58) })], [
    ['[whispers] Y ahora, el truco. Por dentro, la muralla es de *tierra*.', 'And now, the trick. Inside, the wall is made of earth.', 'Et maintenant, l’astuce. À l’intérieur, le rempart est en terre.'],
    ['Se echa entre dos tablas y se golpea hasta que queda dura. Se llama *tapial*. Y la tierra baja del monte, a espuertas.', 'It is poured between two boards and pounded hard. That is rammed earth. And it comes down the slope basket by basket.', 'On la verse entre deux planches et on la bat jusqu’à la durcir. C’est le pisé. Et elle descend de la pente, à pleins paniers.'],
  ]),
  escena('hecha', ['Casi veinte años', 'Almost twenty years', 'Près de vingt ans'], [p(0, 'terminada', { corte: true, g: 0.45, z: [1.0, 0.74], hora: h(72) }), p(2, 'esquina', { corte: true, g: 0.35, z: [1.1, 0.88], hora: h(80) })], [
    ['[awe] Casi *veinte años* después, aquí está. Un baluarte: esa punta que se adelanta para vigilar los dos lados a la vez.', 'Almost twenty years later, here it is. A bastion: a point that juts out to watch both sides at once.', 'Près de vingt ans plus tard, le voici. Un bastion : cette pointe qui avance pour surveiller les deux côtés à la fois.'],
    ['Para entrar en la ciudad quedan *tres puertas*: la de Madrid, la de San José y la del Muelle.', 'There are three gates into the city: Madrid, San José and the Quay.', 'Pour entrer en ville, il reste trois portes : celle de Madrid, celle de San José et celle du Quai.'],
    ['¿Ves esos caños que asoman arriba? Son *desagües*. La tierra mojada pesa muchísimo, y hay que dejar que salga el agua.', 'See those spouts near the top? They are drains. Wet earth is terribly heavy, and the water has to be let out.', 'Vous voyez ces bouches, en haut ? Ce sont des drains. La terre mouillée pèse très lourd, il faut laisser sortir l’eau.'],
    ['Y mientras tanto, en los cerros de alrededor suben los castillos: Galeras, los Moros y la *Atalaya*.', 'And meanwhile, forts are rising on the hills around: Galeras, Los Moros and La Atalaya.', 'Et pendant ce temps, des forts s’élèvent sur les collines autour : Galeras, Los Moros et La Atalaya.'],
  ]),
  escena('garita', ['El puesto del centinela', 'The sentry’s post', 'Le poste de la sentinelle'], [p(0, 'garita', { corte: true, g: 0.4, z: [1.12, 0.88], hora: h(88) }), p(1, 'canones', { corte: true, g: 0.35, z: [1.12, 0.88], hora: h(94) })], [
    ['En la esquina, la *garita*. Tres rendijas para mirar y un techo para la lluvia.', 'On the corner stands the sentry box. Three slits to look through and a roof against the rain.', 'À l’angle, l’échauguette. Trois fentes pour regarder et un toit contre la pluie.'],
    ['Y a los lados, los cañones, asomados al mar. Preparados para un enemigo que podía llegar *cualquier* noche.', 'And on either side, the guns, looking out to sea. Ready for an enemy who might come any night.', 'Et de chaque côté, les canons, tournés vers la mer. Prêts pour un ennemi qui pouvait venir n’importe quelle nuit.'],
  ]),
  escena('corte', ['La muralla, abierta', 'The wall, opened up', 'Le rempart ouvert'], [p(0, 'corte', { corte: true, g: 0.3, z: [1.12, 0.86], hora: h(100) })], [
    ['[mischievously] ¿La cortamos como una *tarta*? Venga.', 'Shall we slice it like a cake? Come on.', 'On le coupe comme un gâteau ? Allez.'],
    ['Fuera, los sillares. Detrás, piedra y mortero. Luego el tapial, por capas. Y al fondo, tierra y más *tierra*.', 'Outside, the cut stone. Behind it, rubble and mortar. Then rammed earth, in layers. And at the back, more earth.', 'Dehors, la pierre taillée. Derrière, moellons et mortier. Puis le pisé, par couches. Et au fond, encore de la terre.'],
    ['La piedra es la *cáscara*. El que para el golpe es el relleno.', 'The stone is the shell. It is the filling that takes the blow.', 'La pierre est la coquille. C’est la garniture qui encaisse le coup.'],
  ]),
  escena('hoy', ['Doscientos años después', 'Two hundred years later', 'Deux cents ans plus tard'], [p(0, 'hoy', { corte: true, g: 0.4, z: [1.0, 0.76], hora: h(124) }), p(1, 'paseo', { corte: true, g: 0.35, z: [1.12, 0.92], hora: h(132) })], [
    ['[surprised] Y mira hoy. Donde llegaban las olas hay *césped*, palmeras y una carretera.', 'And look at it today. Where the waves came in there is grass, palm trees and a road.', 'Et regardez aujourd’hui. Là où arrivaient les vagues, il y a du gazon, des palmiers et une route.'],
    ['Cuando la ciudad necesitó crecer, parte de la muralla se derribó. Pero quedan en pie unas *siete* de cada diez partes.', 'When the city needed room to grow, part of the wall came down. But about seven tenths of it still stands.', 'Quand la ville eut besoin de grandir, on en abattit une partie. Mais environ sept dixièmes sont encore debout.'],
  ]),
  escena('despedida', ['Tócala', 'Touch it', 'Touchez-le'], [p(0, 'mirador', { corte: true, g: 0.4, z: [1.12, 0.9], hora: h(144) }), p(1, 'pie', { corte: true, g: 0.35, z: [1.12, 0.92], hora: h(152) })], [
    ['Se hizo para que nadie *entrara*. Y hoy subimos aquí a pasear y a mirar los barcos.', 'It was built to keep people out. And today we come up here to stroll and watch the ships.', 'Il fut bâti pour que personne n’entre. Et aujourd’hui, on y monte pour se promener et regarder les bateaux.'],
    ['[softly] La próxima vez que pases al lado, pon la mano en la piedra. Alguien la talló, golpe a golpe, para que *encajara*.', 'Next time you walk past, put your hand on the stone. Somebody carved it, blow by blow, to make it fit.', 'En passant à côté, posez la main sur la pierre. Quelqu’un l’a taillée, coup après coup, pour qu’elle s’ajuste.'],
  ]),
];
