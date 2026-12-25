// Recorrido guiado de El Encuentro. Datos: los de su ficha (Cofradía Marraja, sus agrupaciones, Ayuntamiento, retransmisión de 2026). Lo inventado se dice.
import { vistas, SAETA, CICLO } from '../encuentro-datos.js';
import { escena, planosDe } from '../tomas.js';
const p = planosDe(vistas);
export const recorrido = [
  escena('llegada', ['Madrugada en el Lago', 'Before dawn at El Lago', 'Avant l’aube au Lago'], [p(0, 'conjunto', { g: 0.4, z: [1.35, 0.85], hora: [1] })], [
    ['[whispers] Es Viernes Santo de {2026|dos mil veintiséis}. Todavía no ha amanecido.', 'It is Good Friday, {2026|two thousand and twenty-six}. Dawn has not yet broken.', 'C’est le Vendredi saint de {2026|deux mille vingt-six}. Le jour n’est pas encore levé.'],
    ['[warmly] La plaza de la Merced, que aquí todos llaman el Lago, está *llena*.', 'The Plaza de la Merced, which everyone here calls El Lago, is full.', 'La place de la Merced, que tous ici appellent El Lago, est pleine.'],
    ['[slowly] Cartagena espera un encuentro.', 'Cartagena is waiting for an encounter.', 'Carthagène attend une rencontre.'],
  ]),
  escena('nazareno', ['El Nazareno', 'The Nazarene', 'Le Nazaréen'], [p(0, 'nazareno', { g: 0.35 }), p(2, 'rostro', { g: 0.3 })], [
    ['Por la calle San Diego llega Jesús Nazareno, con la cruz a cuestas.', 'Along Calle San Diego comes Jesus the Nazarene, carrying the cross.', 'Par la rue San Diego arrive Jésus Nazaréen, portant la croix.'],
    ['Es el titular de la cofradía marraja, la que organiza esta procesión.', 'He is the patron of the Marrajo brotherhood, which organises this procession.', 'Il est le titulaire de la confrérie des Marrajos, qui organise cette procession.'],
    ['[awe] Flores rojas, faroles encendidos y, arriba del todo, [softly] un rostro sereno.', 'Red flowers, glowing lanterns and, high above, a calm face.', 'Des fleurs rouges, des lanternes allumées et, tout en haut, un visage serein.'],
    ['[warmly] La talla es de José Capuz, de {1945|mil novecientos cuarenta y cinco}. La nuestra es una interpretación, no una copia.', 'The carving is by José Capuz, from {1945|nineteen forty-five}. Ours is an interpretation, not a copy.', 'La sculpture est de José Capuz, de {1945|mille neuf cent quarante-cinq}. La nôtre est une interprétation, pas une copie.'],
  ]),
  escena('portapasos', ['Quienes lo llevan', 'Those who carry it', 'Ceux qui le portent'], [p(0, 'portapasos', { g: 0.3, corte: true, hora: [5] })], [
    ['[curious] El trono no lleva ruedas. [warmly] Lo llevan *personas*, hombro con hombro.', 'The float has no wheels. It is carried by people, shoulder to shoulder.', 'Le trône n’a pas de roues. Ce sont des personnes qui le portent, épaule contre épaule.'],
    ['Aquí ves cincuenta. [surprised] En la calle, un trono puede necesitar más de *cien*.', 'Here you see fifty. In the street, a float may need more than a hundred.', 'Vous en voyez cinquante. Dans la rue, un trône peut en demander plus de cent.'],
    ['[warmly] El capataz va delante, de cara al trono, y los guía con la voz.', 'The foreman walks ahead, facing the float, and guides them with his voice.', 'Le contremaître marche devant, face au trône, et les guide de la voix.'],
    ['[slowly] Un paso. [pause] Y otro. [softly] Todos a la vez.', 'One step. And another. All at the same time.', 'Un pas. Et un autre. Tous en même temps.'],
  ]),
  escena('tercio', ['El tercio', 'The tercio', 'Le tercio'], [p(0, 'tercio', { g: 0.3 }), p(2, 'estandarte', { g: 0.3 }), p(3, 'escudo', { g: 0.12, corte: true })], [
    ['Delante van los penitentes, en dos filas exactas. Es el tercio.', 'Ahead go the penitents, in two precise lines. This is the tercio.', 'Devant marchent les pénitents, en deux files exactes. C’est le tercio.'],
    ['[softly] El orden es la seña de esta Semana Santa: luz, silencio [short pause] y paso igual.', 'Order is the hallmark of this Holy Week: light, silence and a single step.', 'L’ordre est la marque de cette Semaine sainte : lumière, silence et un même pas.'],
    ['[dramatically] Los tambores marcan el paso, y *nadie* se adelanta.', 'The drums mark the step, and nobody gets ahead.', 'Les tambours marquent le pas, et personne ne prend d’avance.'],
    ['[warmly] Morado sobre morado. Los bordados y los escudos son dibujos nuestros.', 'Purple on purple. The embroidery and the emblems are our own designs.', 'Violet sur violet. Les broderies et les emblèmes sont nos propres dessins.'],
  ]),
  escena('dolorosa', ['La Pequeñica', 'La Pequeñica', 'La Pequeñica'], [p(0, 'dolorosa', { g: -0.2, corte: true, z: [1.05, 0.9], hora: [10] }), p(2, 'virgen', { g: -0.3, z: [1.15, 1] })], [
    ['[softly] Por el otro lado de la plaza, entre flores y tulipas, viene la Virgen Dolorosa.', 'From the other side of the square, among flowers and glass lamps, comes the Virgin of Sorrows.', 'De l’autre côté de la place, entre fleurs et tulipes de verre, vient la Vierge des Douleurs.'],
    ['[warmly] Los cartageneros la llaman [happy] «la *Pequeñica*».', 'The people of Cartagena call her “la Pequeñica”, the little one.', 'À Carthagène, on l’appelle « la Pequeñica », la petite.'],
    ['[awe] Bajo la luz de las tulipas, el manto azul parece moverse.', 'In the light of the glass lamps, her blue mantle seems to move.', 'À la lueur des tulipes, son manteau bleu semble bouger.'],
    ['[warmly] Se atribuye a Francisco Salzillo, el gran escultor murciano del siglo dieciocho.', 'She is attributed to Francisco Salzillo, the great Murcian sculptor of the eighteenth century.', 'On l’attribue à Francisco Salzillo, le grand sculpteur murcien du dix-huitième siècle.'],
  ]),
  escena('sanjuan', ['San Juan', 'Saint John', 'Saint Jean'], [p(0, 'sanJuan', { g: 0.3, corte: true, tope: 1.1 }), p(1, 'apostol', { g: 0.3 })], [
    ['La acompaña San Juan, el discípulo joven, con su palma en la mano.', 'With her is Saint John, the young disciple, a palm in his hand.', 'Saint Jean l’accompagne, le jeune disciple, une palme à la main.'],
    ['También es de Capuz. [curious] Parece que señala el camino.', 'He too is by Capuz. He seems to be pointing the way.', 'Il est aussi de Capuz. Il semble montrer le chemin.'],
  ]),
  escena('encuentro', ['El Encuentro', 'The Encounter', 'La Rencontre'], [p(0, 'encuentro', { g: 0.3, sobre: 7 })], [
    ['[dramatically] Y entonces, frente a frente. [softly] La *madre* y el hijo.', 'And then, face to face. The mother and her son.', 'Et alors, face à face. La mère et son fils.'],
    ['[whispers] La plaza entera contiene la respiración.', 'The whole square holds its breath.', 'La place entière retient son souffle.'],
  ], { aire: 1.8 }),
  escena('saeta', ['La saeta', 'The saeta', 'La saeta'], [p(0, 'saeta', { g: 0.25, hora: [CICLO - SAETA + 0.5, CICLO] })], [
    ['[softly] En el mirador de la esquina, una mujer canta una saeta: [slowly] una oración, a voz sola.', 'From the corner window, a woman sings a saeta: a prayer, for a single voice.', 'Au balcon de l’angle, une femme chante une saeta : une prière, à voix seule.'],
    ['[warmly] La que suena aquí la hemos compuesto para la maqueta.', 'The one you hear in the model was composed for it.', 'Celle de la maquette a été composée pour elle.'],
    ['[excited] Esa noche se canta también la Salve, y la canta la plaza *entera*.', 'That night the Salve is sung as well, and the whole square sings it.', 'Cette nuit-là, on chante aussi le Salve, et c’est toute la place qui chante.'],
  ]),
  escena('publico', ['La gente', 'The people', 'Les gens'], [p(0, 'publico', { g: 0.25 })], [
    ['Abuelos, niños dormidos en brazos, vecinos en los balcones.', 'Grandparents, sleepy children, neighbours on the balconies.', 'Des grands-parents, des enfants ensommeillés, des voisins aux balcons.'],
    ['Hay quien viene desde siempre. [happy] Y quien ha venido por *primera* vez.', 'Some have been coming all their lives. Others are here for the first time.', 'Certains viennent depuis toujours. D’autres, pour la première fois.'],
    ['[warmly] Han pasado frío, han guardado el sitio, [softly] y ahora todos miran al mismo lado.', 'They have braved the cold and kept their place, and now they all look the same way.', 'Ils ont eu froid, ils ont gardé leur place, et tous regardent maintenant du même côté.'],
  ]),
  escena('palacio', ['El palacio de Aguirre', 'The Aguirre Palace', 'Le palais Aguirre'], [p(0, 'palacio', { g: 0.35, sobre: 4 }), p(1, 'cupula', { g: 0.4 }), p(2, 'azulejos', { g: 0.25 })], [
    ['Detrás, el palacio de Aguirre hace de decorado. Lo construyó Víctor Beltrí en {1901|mil novecientos uno}.', 'Behind, the Aguirre Palace provides the backdrop. Víctor Beltrí built it in {1901|nineteen oh one}.', 'Derrière, le palais Aguirre sert de décor. Víctor Beltrí le construisit en {1901|mille neuf cent un}.'],
    ['[awe] Su cúpula azul es una de las siluetas de la ciudad.', 'Its blue dome is one of the city’s silhouettes.', 'Sa coupole bleue est l’une des silhouettes de la ville.'],
    ['[warmly] Y bajo el tejado corre una banda de azulejos. Hoy forma parte del museo de arte moderno.', 'And beneath the roof runs a band of tiles. Today it is part of the modern art museum.', 'Et sous le toit court une frise de carreaux. Il fait aujourd’hui partie du musée d’art moderne.'],
  ]),
  escena('despedida', ['Hasta el año que viene', 'Until next year', 'À l’année prochaine'], [p(0, 'lago', { g: 0.35, sobre: 6 }), p(2, 'conjunto', { g: -0.5, z: [0.8, 1.25] })], [
    ['[softly] Después, cada trono seguirá su camino, y el cielo empezará a clarear.', 'Afterwards, each float will go on its way, and the sky will begin to lighten.', 'Ensuite, chaque trône reprendra son chemin, et le ciel commencera à pâlir.'],
    ['[warmly] Quedarán cera en el suelo y flores en las solapas.', 'There will be wax on the ground and flowers in lapels.', 'Il restera de la cire au sol et des fleurs aux boutonnières.'],
    ['En la calle todo es más lento y más largo que en esta maqueta.', 'In the street, everything is slower and longer than in this model.', 'Dans la rue, tout est plus lent et plus long que dans cette maquette.'],
    ['[softly] Hay cosas que no se pueden hacer en pequeño. [pause] [warmly] Esta hay que *vivirla*.', 'Some things cannot be made in miniature. This one has to be lived.', 'Certaines choses ne se font pas en miniature. Celle-ci, il faut la vivre.'],
  ]),
];
