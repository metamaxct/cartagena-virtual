// Recorrido guiado de Santa Lucía. Datos: los de su ficha.
import { vistas, CICLO } from '../lucia-datos.js';
import { escena, planosDe } from '../tomas.js';
const p = planosDe(vistas), h = (s) => [s, CICLO];
export const recorrido = [
  escena('llegada', ['El barrio del fuego y del mar', 'The district of fire and sea', 'Le quartier du feu et de la mer'], [p(0, 'conjunto', { g: 0.4, z: [1.0, 0.78], hora: h(4) })], [
    ['[softly] Cartagena, una mañana hacia {1900|mil novecientos}. Al este del puerto está *Santa Lucía*.', 'Cartagena, one morning around {1900|nineteen hundred}. East of the port lies Santa Lucía.', 'Carthagène, un matin vers {1900|mille neuf cents}. À l’est du port se trouve Santa Lucía.'],
    ['Un barrio con dos olores: a pescado, y a humo.', 'A district with two smells: fish, and smoke.', 'Un quartier à deux odeurs : le poisson et la fumée.'],
  ]),
  escena('muelle', ['La ciudad carbón', 'Coal city', 'La ville charbon'], [p(0, 'muelle', { g: 0.4, z: [1.15, 0.86], hora: h(14) })], [
    ['El humo viene de aquí. La fábrica de vidrio de los *Valarino* tiene hasta muelle y vía de tren propios.', 'The smoke comes from here. The Valarino glassworks even has its own quay and railway track.', 'La fumée vient d’ici. La verrerie des Valarino a même son quai et sa voie ferrée.'],
    ['Entra carbón, y salen copas.', 'Coal goes in, and wine glasses come out.', 'Il entre du charbon, il sort des verres.'],
    ['Alrededor hay fundiciones de plomo. El polvo negro lo mancha *todo*, y los vecinos llevan años quejándose.', 'There are lead foundries all around. Black dust stains everything, and people have complained for years.', 'Tout autour, des fonderies de plomb. La poussière noire salit tout, et les voisins se plaignent depuis des années.'],
  ]),
  escena('naves', ['Dos naves', 'Two halls', 'Deux halles'], [p(0, 'hornos', { corte: true, g: 0.35, z: [1.1, 0.84], hora: h(24) })], [
    ['[awe] Quitamos los tejados. Dentro trabajan más de *trescientas sesenta* personas.', 'Let us lift the roofs. More than {360|three hundred and sixty} people work inside.', 'Soulevons les toits. Plus de {360|trois cent soixante} personnes travaillent ici.'],
    ['Lleva abierta desde {1834|mil ochocientos treinta y cuatro}. Es una de las grandes fábricas de vidrio de España.', 'It has been open since {1834|eighteen thirty-four}, and is one of Spain’s great glassworks.', 'Elle est ouverte depuis {1834|mille huit cent trente-quatre}. C’est l’une des grandes verreries d’Espagne.'],
  ]),
  escena('horno', ['El corazón naranja', 'The orange heart', 'Le cœur orange'], [p(0, 'horno', { corte: true, g: 0.45, z: [1.12, 0.84], hora: h(34) })], [
    ['Este es el corazón: el *horno*. Funciona con gas y no se deja enfriar.', 'This is the heart: the furnace. It runs on gas and is not allowed to cool.', 'Voici le cœur : le four. Il marche au gaz et on ne le laisse pas refroidir.'],
    ['Dentro, la arena se ha vuelto una miel que quema.', 'Inside, sand has turned into burning honey.', 'À l’intérieur, le sable est devenu un miel brûlant.'],
  ]),
  escena('soplador', ['Un pulmón y una caña', 'A lung and a pipe', 'Un souffle et une canne'], [p(0, 'soplador', { corte: true, g: 0.4, z: [1.12, 0.86], hora: h(44) })], [
    ['El soplador recoge un poco con la caña y *sopla*. Ni muy fuerte, ni muy flojo.', 'The blower gathers a little on his pipe and blows. Not too hard, not too soft.', 'Le souffleur en prend un peu au bout de sa canne et souffle. Ni trop fort, ni trop doucement.'],
    ['Tiene unos segundos. Después, el vidrio ya no obedece.', 'He has a few seconds. After that, the glass no longer obeys.', 'Il a quelques secondes. Après, le verre n’obéit plus.'],
  ]),
  escena('plaza', ['La plaza', 'The team', 'L’équipe'], [p(0, 'maestro', { corte: true, g: 0.4, z: [1.12, 0.88], hora: h(52) })], [
    ['Nadie trabaja solo. Cada equipo se llama *plaza*, y son de cinco a siete.', 'Nobody works alone. Each team is called a “plaza”, and has five to seven people.', 'Personne ne travaille seul. Chaque équipe s’appelle une « plaza » et compte cinq à sept personnes.'],
    ['Unos soplan, otros ayudan, y los aprendices aprenden *corriendo*.', 'Some blow, some help, and the apprentices learn on the run.', 'Les uns soufflent, les autres aident, et les apprentis apprennent en courant.'],
    ['Al principio casi todos los maestros vinieron de Francia. El oficio se quedó aquí, de padres a hijos.', 'At first most of the masters were French. The craft stayed, from father to son.', 'Au début, presque tous les maîtres venaient de France. Le métier est resté ici, de père en fils.'],
  ]),
  escena('talla', ['Dibujar en el cristal', 'Drawing on crystal', 'Dessiner sur le cristal'], [p(0, 'talla', { corte: true, g: 0.35, z: [1.12, 0.88], hora: h(60) })], [
    ['En la otra nave, el ruido cambia. Aquí se *talla*: la rueda gira, y la copa se dibuja a mano.', 'In the other hall the sound changes. Here they cut glass: the wheel turns and the pattern is made by hand.', 'Dans l’autre halle, le bruit change. Ici on taille : la roue tourne et le dessin se fait à la main.'],
    ['Un mal pulso, y hay que volver a empezar.', 'One slip, and you start again.', 'Un faux geste, et il faut recommencer.'],
  ]),
  escena('empaque', ['Entre paja', 'Packed in straw', 'Dans la paille'], [p(0, 'empaque', { corte: true, g: -0.35, z: [1.12, 0.86], hora: h(68) })], [
    ['Copas, vasos, botellas, globos para la luz. Se envuelven en paja y a viajar.', 'Wine glasses, tumblers, bottles, lamp globes. They are wrapped in straw, one by one, and off they go.', 'Verres à pied, gobelets, bouteilles, globes pour la lumière. On les emballe dans la paille, et en route.'],
    ['Un bache en el camino, y adiós al pedido.', 'One bad bump in the road, and it is goodbye to the whole order.', 'Un cahot sur la route, et adieu la commande.'],
    ['En Barcelona, en {1888|mil ochocientos ochenta y ocho}, ganaron un *premio*.', 'In Barcelona, in {1888|eighteen eighty-eight}, they won a prize.', 'À Barcelone, en {1888|mille huit cent quatre-vingt-huit}, ils ont gagné un prix.'],
  ]),
  escena('fuente', ['La plaza de la Fuente', 'Fountain Square', 'La place de la Fontaine'], [p(0, 'fuente', { g: 0.45, z: [1.12, 0.86], hora: h(74) })], [
    ['Salimos a la calle. En la plaza de la *Fuente*, las mujeres vienen a por agua.', 'Out into the street. In Fountain Square, the women come for water.', 'Sortons dans la rue. Sur la place de la Fontaine, les femmes viennent chercher l’eau.'],
    ['Un cántaro lleno pesa lo suyo. Y las noticias del barrio, aquí, vuelan.', 'A full pitcher is heavy. And here, the neighbourhood news flies.', 'Une cruche pleine est lourde. Et ici, les nouvelles du quartier volent.'],
  ]),
  escena('calle', ['Casas de una planta', 'Single-storey houses', 'Des maisons basses'], [p(0, 'calle', { corte: true, tope: 1, g: 0.2, z: [1.15, 0.8], hora: h(80) })], [
    ['Las casas son bajas, de una sola planta, con la silla en la puerta.', 'The houses are low, single-storey, with a chair by the door.', 'Les maisons sont basses, sans étage, une chaise devant la porte.'],
    ['Este barrio llegó a ser *municipio*, con su propio alcalde. Duró poco más de un año.', 'This district was once a town in its own right, with its own mayor. It lasted little more than a year.', 'Ce quartier fut même une commune, avec son propre maire. Cela dura à peine plus d’un an.'],
  ]),
  escena('pescado', ['¿Quién da más?', 'Any more bids?', 'Qui dit mieux ?'], [p(0, 'subasta', { corte: true, g: 0.4, z: [1.12, 0.86], hora: h(86) })], [
    ['[excited] En el muelle acaba de llegar el pescado. ¡Hay que venderlo *ya*!', 'On the quay the fish has just come in. It has to be sold now!', 'Sur le quai, le poisson vient d’arriver. Il faut le vendre tout de suite !'],
    ['Sin hielo, por la tarde no vale nada.', 'Without ice, by afternoon it is worth nothing.', 'Sans glace, l’après-midi il ne vaut plus rien.'],
    ['Se mira, se huele, se regatea. Y a la cesta.', 'You look at it, you smell it, you haggle a little. And into the basket it goes.', 'On regarde, on sent, on marchande. Et hop, dans le panier.'],
  ]),
  escena('redes', ['Coser la red', 'Mending the net', 'Recoudre le filet'], [p(0, 'redes', { g: 0.4, z: [1.12, 0.84], hora: h(90) })], [
    ['Y en la playa se secan las redes. Los viejos y las mujeres buscan los rotos y los cosen, *nudo a nudo*.', 'On the beach the nets are drying. The old men and the women look for tears and mend them, knot by knot.', 'Sur la plage, les filets sèchent. Les anciens et les femmes cherchent les trous et les recousent, nœud après nœud.'],
    ['El trabajo del mar también se hace en *tierra*.', 'A good part of the work of the sea is done here, on dry land.', 'Le travail de la mer se fait aussi à terre.'],
  ]),
  escena('iglesia', ['La iglesia de Santiago', 'The church of Santiago', 'L’église de Santiago'], [p(0, 'iglesia', { g: 0.35, z: [1.1, 0.88], hora: h(52) })], [
    ['La iglesia es la de *Santiago*. Una vieja tradición cuenta que el apóstol desembarcó en este barrio.', 'The church is dedicated to Santiago, Saint James. An old tradition says the apostle came ashore in this district.', 'L’église est celle de Santiago, saint Jacques. Une vieille tradition raconte que l’apôtre a débarqué dans ce quartier.'],
    ['Mide más de cuarenta metros de largo. Para un barrio así, es *enorme*.', 'It is more than forty metres long. For a district like this, that is huge.', 'Elle mesure plus de quarante mètres de long. Pour un tel quartier, c’est immense.'],
  ]),
  escena('final', ['Mira tu vaso', 'Look at your glass', 'Regarde ton verre'], [p(0, 'conjunto', { g: -0.4, z: [0.72, 1.0], hora: h(8) })], [
    ['[softly] La fábrica cerró en {1955|mil novecientos cincuenta y cinco}. Hoy, un museo del barrio guarda sus piezas.', 'The glassworks closed in {1955|nineteen fifty-five}. Today a museum in the district keeps its pieces.', 'La verrerie a fermé en {1955|mille neuf cent cinquante-cinq}. Aujourd’hui, un musée du quartier conserve ses pièces.'],
    ['Quizá en alguna alacena de Cartagena quede un vaso *nacido aquí*.', 'Perhaps in some Cartagena cupboard there is still a glass born here.', 'Peut-être reste-t-il, dans un placard de Carthagène, un verre né ici.'],
  ]),
];
