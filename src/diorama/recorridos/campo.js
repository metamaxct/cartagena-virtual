// Recorrido guiado del Campo de Cartagena. Datos: los de su ficha (Agua y Territorio, 2025).
import { vistas } from '../campo-datos.js';
import { escena, planosDe } from '../tomas.js';
const p = planosDe(vistas);
export const recorrido = [
  escena('llegada', ['Velas en tierra', 'Sails on dry land', 'Des voiles sur la terre'], [p(0, 'conjunto', { g: 0.4, z: [1.05, 0.78] })], [
    ['[softly] Hay velas que nunca han visto el *mar*.', 'There are sails that have never seen the sea.', 'Il y a des voiles qui n’ont jamais vu la mer.'],
    ['[warmly] Estamos en el Campo de Cartagena, hacia {1900|mil novecientos}. Mucho sol, mucho viento y muy poca agua.', 'This is the Campo de Cartagena, around {1900|nineteen hundred}. Plenty of sun, plenty of wind, very little water.', 'Voici le Campo de Cartagena, vers {1900|mille neuf cents}. Beaucoup de soleil et de vent, très peu d’eau.'],
  ]),
  escena('harina', ['El molino de harina', 'The flour mill', 'Le moulin à farine'], [p(0, 'harina', { g: 0.45, z: [1.15, 0.92] })], [
    ['[awe] Este gigante es un molino de *harina*. Por eso está en un alto: allí el viento llega limpio.', 'This giant is a flour mill. That is why it stands on a rise: the wind arrives clean up there.', 'Ce géant est un moulin à farine. Voilà pourquoi il est sur une butte : le vent y arrive net.'],
    ['La torre ronda los diez metros. Es de piedra enlucida, y se estrecha un poco hacia arriba.', 'The tower is about ten metres tall. It is plastered stone and narrows slightly towards the top.', 'La tour fait environ dix mètres. En pierre enduite, elle se resserre un peu vers le haut.'],
  ]),
  escena('velas', ['Ocho velas', 'Eight sails', 'Huit voiles'], [p(0, 'harina', { g: -0.35, z: [0.72, 0.62], b: 0.02, mira: [2.4, 4.4, 1.2] })], [
    ['Las velas son *triangulares*, como las de los barcos de la costa. Y casi siempre van en ocho palos.', 'The sails are triangular, like those of the boats on the coast. And there are almost always eight poles to carry them.', 'Les voiles sont triangulaires, comme celles des bateaux de la côte. Presque toujours sur huit perches.'],
    ['Antes eran cuatro, y rectangulares. Cambiaron a mediados del siglo diecinueve.', 'They used to be four, and rectangular. They changed in the mid nineteenth century.', 'Avant, il y en avait quatre, rectangulaires. Elles changèrent au milieu du dix-neuvième siècle.'],
    ['[curious] ¿Y si cambia el viento? Gira la *caperuza* entera, que es de madera de pino.', 'And if the wind changes? The whole cap turns. It is made of pine.', 'Et si le vent tourne ? On fait tourner toute la calotte, en bois de pin.'],
  ]),
  escena('dentro', ['Tres pisos', 'Three floors', 'Trois étages'], [p(0, 'muelas', { g: 0.35, z: [1.1, 0.9] })], [
    ['[excited] Vamos a abrirlo. Tiene tres plantas, unidas por una escalera pegada al muro.', 'Let us open it. It has three floors, joined by a staircase against the wall.', 'Ouvrons-le. Il a trois niveaux, reliés par un escalier collé au mur.'],
    ['Arriba, el eje de las velas mueve una rueda dentada. La rueda hace girar un árbol vertical.', 'At the top, the sail shaft drives a toothed wheel. The wheel turns an upright post.', 'En haut, l’axe des voiles entraîne une roue dentée. La roue fait tourner un arbre vertical.'],
  ]),
  escena('muelas', ['Piedra contra piedra', 'Stone against stone', 'Pierre contre pierre'], [p(0, 'piedras', { g: 0.45, z: [1.12, 0.86] })], [
    ['Y el árbol mueve la *piedra*. La de abajo está quieta: es la solera. La de arriba gira: la volandera.', 'And the post turns the stone. The lower one stays still. The upper one spins.', 'Et l’arbre fait tourner la pierre. Celle du dessous est immobile. Celle du dessus tourne.'],
    ['El grano cae por la tolva y sale hecho harina. [playfully] El molinero solo tiene que vigilar… y no dormirse.', 'Grain falls through the hopper and comes out as flour. The miller need only watch, and stay awake.', 'Le grain tombe par la trémie et ressort en farine. Le meunier n’a qu’à veiller, et à ne pas dormir.'],
  ]),
  escena('agua', ['El molino de agua', 'The water mill', 'Le moulin à eau'], [p(0, 'agua', { g: 0.45, z: [1.15, 0.92] })], [
    ['[curious] Este otro parece su hermano, pero no muele nada. *Saca agua*.', 'This one looks like its brother, but it grinds nothing. It draws water.', 'Celui-ci ressemble à son frère, mais il ne moud rien. Il tire de l’eau.'],
    ['Tiene un piso menos, y se levanta sobre un andén de piedra.', 'It has one floor fewer and stands on a stone platform.', 'Il a un étage de moins et se dresse sur une plateforme de pierre.'],
  ]),
  escena('engranaje', ['La fuerza baja', 'The power comes down', 'La force descend'], [p(0, 'engranaje', { g: 0.35, z: [1.12, 0.9] }), p(1, 'arcaduces', { g: 0.4, z: [1.15, 0.88] })], [
    ['Dentro, la fuerza del viento baja por el árbol, cambia de dirección abajo y sale por ese eje.', 'Inside, the force of the wind travels down the post, changes direction and leaves through that axle.', 'Dedans, la force du vent descend par l’arbre, change de direction et sort par cet axe.'],
    ['[excited] Y aquí está el truco: los *arcaduces*. Vasijas de barro atadas con sogas.', 'And here is the trick: the arcaduces. Clay pots tied with ropes.', 'Et voici l’astuce : les arcaduces. Des pots de terre attachés par des cordes.'],
    ['Bajan vacías al pozo, suben llenas y se vuelcan arriba. Una y otra vez.', 'They go down the well empty, come up full and tip over at the top. Again and again.', 'Ils descendent vides dans le puits, remontent pleins et se vident en haut. Encore et encore.'],
  ]),
  escena('balsa', ['La balsa', 'The pond', 'Le bassin'], [p(0, 'balsa', { g: 0.4, z: [1.12, 0.88] })], [
    ['El agua corre por el canal hasta la *balsa*. Todos los molinos de agua tenían una.', 'The water runs along the channel to the pond. Every water mill had one.', 'L’eau court dans le canal jusqu’au bassin. Chaque moulin à eau en avait un.'],
    ['Las redondas medían, de media, unos dieciocho metros. Era guardar el viento de hoy para regar *mañana*.', 'The round ones averaged some eighteen metres. It meant storing today’s wind to water tomorrow.', 'Les ronds faisaient en moyenne dix-huit mètres. Garder le vent d’aujourd’hui pour arroser demain.'],
  ]),
  escena('noria', ['Cuando no hay viento', 'When there is no wind', 'Quand il n’y a pas de vent'], [p(0, 'noria', { g: 0.5, z: [1.15, 0.88] })], [
    ['¿Y cuando el viento no sopla? Entonces trabaja la *mula*.', 'And when the wind does not blow? Then the mule goes to work.', 'Et quand le vent ne souffle pas ? Alors, c’est la mule qui travaille.'],
    ['Da vueltas y vueltas, y la noria sube el agua del pozo. Aquí las llamaban *aceñas*.', 'Round and round she goes, and the wheel lifts water from the well. Here they called them aceñas.', 'Elle tourne, elle tourne, et la noria remonte l’eau du puits. Ici, on les appelait aceñas.'],
    ['A principios del siglo veinte había casi *quinientas* en la comarca.', 'In the early twentieth century there were almost five hundred in the area.', 'Au début du vingtième siècle, il y en avait presque cinq cents dans la région.'],
  ]),
  escena('aljibe', ['El agua de la lluvia', 'Rainwater', 'L’eau de pluie'], [p(0, 'aljibe', { g: 0.45, z: [1.15, 0.9] })], [
    ['[softly] Para beber estaba el aljibe. El suelo empedrado recoge la lluvia y la lleva dentro.', 'For drinking there was the cistern. The paved ground gathers the rain and leads it inside.', 'Pour boire, il y avait la citerne. Le sol pavé recueille la pluie et la mène à l’intérieur.'],
    ['Bajo la bóveda se mantiene fresca y a oscuras. Donde llueve poco, cada *gota* cuenta.', 'Under the vault it stays cool and dark. Where it seldom rains, every drop counts.', 'Sous la voûte, elle reste fraîche et dans le noir. Où il pleut peu, chaque goutte compte.'],
  ]),
  escena('era', ['La era', 'The threshing floor', 'L’aire'], [p(0, 'era', { g: 0.5, z: [1.12, 0.84] })], [
    ['[happy] Y en verano, a la *era*. La mula arrastra el trillo, y el trillo separa el grano de la espiga.', 'And in summer, to the threshing floor. The mule drags the sledge, which frees the grain from the ear.', 'Et l’été, à l’aire. La mule tire le traîneau, qui détache le grain de l’épi.'],
    ['Después se lanza al aire con la horca. El viento se lleva la paja, y el trigo cae a los pies.', 'Then they toss it up with a fork. The wind takes the straw, and the wheat falls at their feet.', 'Puis on le lance en l’air à la fourche. Le vent emporte la paille, et le blé tombe aux pieds.'],
    ['[playfully] Aquí, hasta para limpiar hacía falta *viento*.', 'Around here, even the cleaning needed a good wind.', 'Ici, même pour nettoyer, il fallait du vent.'],
  ]),
  escena('casa', ['La casa', 'The house', 'La maison'], [p(0, 'casa', { g: 0.4, z: [1.12, 0.88] })], [
    ['[warmly] La casa es baja y blanca, para defenderse del sol. Fuera, la parra da sombra y el horno da pan.', 'The house is low and white, against the sun. Outside, the vine gives shade and the oven gives bread.', 'La maison est basse et blanche, contre le soleil. Dehors, la treille donne l’ombre, et le four, le pain.'],
  ]),
  escena('despedida', ['Los que quedan', 'Those that remain', 'Ceux qui restent'], [p(0, 'conjunto', { g: -0.45, z: [0.74, 1.08] })], [
    ['Hacia {1900|mil novecientos} había en la comarca más de *doscientos* molinos de viento.', 'Around {1900|nineteen hundred} there were more than two hundred windmills in the area.', 'Vers {1900|mille neuf cents}, la région comptait plus de deux cents moulins à vent.'],
    ['[sorrowful] Muchos han perdido las velas. De los de agua, la mitad ya no existe.', 'Many have lost their sails. Of the water mills, half no longer exist.', 'Beaucoup ont perdu leurs voiles. Des moulins à eau, la moitié n’existe plus.'],
    ['[softly] La próxima vez que veas una torre sola en medio del campo, imagínala *girando*.', 'Next time you see a lonely tower in the fields, picture it turning.', 'La prochaine fois que vous verrez une tour seule dans les champs, imaginez-la qui tourne.'],
  ]),
];
