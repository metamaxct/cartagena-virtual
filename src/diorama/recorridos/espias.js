// Recorrido guiado de Cartagena en la Gran Guerra. Datos: los de su ficha.
import { vistas, CICLO } from '../espias-datos.js';
import { escena, planosDe } from '../tomas.js';
const p = planosDe(vistas), h = (s) => [s, CICLO];
export const recorrido = [
  escena('llegada', ['Una visita inesperada', 'An unexpected visitor', 'Une visite inattendue'], [p(0, 'conjunto', { g: 0.4, z: [1.0, 0.74], hora: h(2) })], [
    ['[softly] Imagina que bajas al puerto una mañana y te encuentras un *submarino de guerra* alemán.', 'Imagine walking down to the harbour one morning and finding a German war submarine.', 'Imaginez : un matin, vous descendez au port et vous trouvez un sous-marin de guerre allemand.'],
    ['Pasó aquí, el veintiuno de junio de mil novecientos *dieciséis*. Media Europa está en guerra. España, no.', 'It happened here, on the twenty-first of June, {1916|nineteen sixteen}. Half of Europe is at war. Spain is not.', 'C’est arrivé ici, le vingt et un juin {1916|mille neuf cent seize}. La moitié de l’Europe est en guerre. Pas l’Espagne.'],
  ]),
  escena('submarino', ['El U-35', 'The U-35', 'Le U-35'], [p(0, 'submarino', { g: 0.45, z: [1.08, 0.86], hora: h(10) }), p(1, 'torre', { g: 0.4, z: [1.12, 0.9], hora: h(17) })], [
    ['Es el *U treinta y cinco*. Sesenta y cinco metros de largo y treinta y cinco hombres dentro.', 'It is the U thirty-five. Sixty-five metres long, with thirty-five men inside.', 'C’est le U trente-cinq. Soixante-cinq mètres de long et trente-cinq hommes à bord.'],
    ['Ha entrado de madrugada y se ha pegado al *Roma*, un mercante alemán refugiado aquí desde que empezó la guerra.', 'It slipped in before dawn and tied up to the Roma, a German freighter sheltering here since the war began.', 'Il est entré avant l’aube et s’est amarré au Roma, un cargo allemand réfugié ici depuis le début de la guerre.'],
  ]),
  escena('cajas', ['Agua sube, cajas bajan', 'Water in, boxes out', 'De l’eau contre des caisses'], [p(0, 'cajas', { g: 0.4, z: [1.12, 0.88], hora: h(26) })], [
    ['Carga agua dulce. Y descarga unas *treinta* cajas.', 'It takes on fresh water. And it unloads some thirty boxes.', 'Il embarque de l’eau douce. Et il débarque une trentaine de caisses.'],
    ['[curious] ¿Qué llevan? Medicinas, se dijo: *quinina*. Un estudio reciente cree que eran explosivos.', 'What is inside? Medicine, people said: quinine. A recent study believes it was explosives.', 'Que contiennent-elles ? Des médicaments, dit-on : de la quinine. Une étude récente penche pour des explosifs.'],
  ]),
  escena('carta', ['Correo urgente', 'Urgent mail', 'Courrier urgent'], [p(0, 'carta', { g: 0.35, z: [1.14, 0.9], hora: h(37) })], [
    ['Lo que sí consta es esto: una *carta*. La envía el káiser de Alemania al rey de España.', 'What we do know about is this: a letter. From the Kaiser of Germany to the King of Spain.', 'Ce qui est certain, c’est ceci : une lettre. Du Kaiser d’Allemagne au roi d’Espagne.'],
    ['[playfully] Hay carteros más *discretos*, desde luego.', 'There are more discreet postmen, to be sure.', 'Il existe des facteurs plus discrets, c’est sûr.'],
  ]),
  escena('curiosos', ['Nadie se lo quiere perder', 'Nobody wants to miss it', 'Personne ne veut manquer ça'], [p(0, 'fotografos', { g: 0.35, z: [1.1, 0.9], hora: h(46) }), p(1, 'muelle', { g: 0.4, z: [1.12, 0.9], hora: h(53) })], [
    ['La noticia *vuela*. Los fotógrafos alquilan botes y el muelle se llena.', 'Word gets around fast. Photographers hire boats and the quay fills up.', 'La nouvelle court vite. Les photographes louent des barques et le quai se remplit.'],
    ['El vicecónsul británico, en cambio, no hace fotos. *Protesta*.', 'The British vice-consul, however, takes no pictures. He protests.', 'Le vice-consul britannique, lui, ne prend pas de photos. Il proteste.'],
  ]),
  escena('crucero', ['Vigilado de cerca', 'Under close watch', 'Sous bonne garde'], [p(0, 'crucero', { g: 0.45, z: [1.0, 0.78], hora: h(68) })], [
    ['Hacia las diez lo mueven al costado del *Cataluña*, un crucero español. Construido, por cierto, en Cartagena.', 'Around ten it is moved alongside the Cataluña, a Spanish cruiser. Built, as it happens, in Cartagena.', 'Vers dix heures, on le place contre le Cataluña, un croiseur espagnol. Construit, d’ailleurs, à Carthagène.'],
    ['Así queda claro quién manda en este *puerto*.', 'That makes it clear who is in charge of this harbour.', 'On voit ainsi clairement qui commande dans ce port.'],
  ]),
  escena('visitas', ['Souvenir de guerra', 'A wartime souvenir', 'Un souvenir de guerre'], [p(0, 'visitas', { g: 0.4, z: [1.1, 0.88], hora: h(80) }), p(1, 'postales', { g: 0.35, z: [1.12, 0.9], hora: h(88) })], [
    ['[awe] Y ahora, lo increíble: dejan *subir* a verlo. Los marinos regalan tarjetas firmadas.', 'And now the unbelievable part: people are allowed on board. The sailors hand out signed cards.', 'Et maintenant, l’incroyable : on laisse monter les curieux. Les marins offrent des cartes signées.'],
    ['Esa misma tarde ya se vendían *postales* del submarino. En mil novecientos dieciséis. Sin móvil.', 'That very afternoon, postcards of the submarine were on sale. In {1916|nineteen sixteen}. Without a phone.', 'L’après-midi même, on vendait des cartes postales du sous-marin. En {1916|mille neuf cent seize}. Sans portable.'],
    ['Antes de veinticuatro horas, de madrugada, *se fue*.', 'Within twenty-four hours, in the small hours, it was gone.', 'Avant vingt-quatre heures, en pleine nuit, il était reparti.'],
  ]),
  escena('casa', ['Una casa con dos trabajos', 'A house with two jobs', 'Une maison, deux métiers'], [p(0, 'calle', { g: 0.4, z: [1.0, 0.82], hora: h(121) }), p(1, 'casa', { corte: true, g: 0.35, z: [1.0, 0.8], hora: h(127) })], [
    ['¿Y quién lo organizaba desde tierra? El consulado hacía papeles por la mañana y otras cosas *después*.', 'And who ran things from the shore? The consulate did paperwork in the morning and other things later.', 'Et qui organisait tout depuis la terre ? Le consulat faisait des papiers le matin et autre chose ensuite.'],
    ['La *Casa del Cónsul* de la Muralla del Mar recuerda a uno posterior. La de entonces no la hallamos: montamos *una*, sin fachada.', 'The Consul’s House on the sea wall recalls a later one. We have not found the wartime one, so here is our own, front off.', 'La Maison du Consul, sur la muraille, rappelle un consul venu après. Celle d’alors, introuvable : voici la nôtre, ouverte.'],
  ]),
  escena('despacho', ['El cónsul que era capitán', 'The consul who was a captain', 'Le consul qui était capitaine'], [p(0, 'despacho', { corte: true, g: 0.35, z: [1.12, 0.9], hora: h(140) })], [
    ['Hacía de cónsul Nikolaus *Meyer*. ¿Su otro oficio? Capitán del Roma, el barco del puerto.', 'The acting consul was Nikolaus Meyer. His other job? Captain of the Roma, the ship in the harbour.', 'Le consul par intérim s’appelait Nikolaus Meyer. Son autre métier ? Capitaine du Roma, le bateau du port.'],
    ['Desde ventanas como estas se apunta qué barco *entra*, cuál sale y con qué carga.', 'From windows like these, someone notes which ship comes in, which one leaves, and with what cargo.', 'Depuis des fenêtres comme celles-ci, on note quel navire entre, lequel sort, et avec quelle cargaison.'],
  ]),
  escena('cifra', ['Mensajes en clave', 'Coded messages', 'Messages codés'], [p(0, 'cifra', { corte: true, g: 0.3, z: [1.14, 0.92], hora: h(152) }), p(1, 'desvan', { corte: true, g: 0.3, z: [1.12, 0.9], hora: h(160) })], [
    ['Después se pone en *clave* y se manda. En esta guerra, un dato puede hundir un barco.', 'Then it is put into code and sent. In this war, one piece of information can sink a ship.', 'Ensuite, on le chiffre et on l’envoie. Dans cette guerre, un renseignement peut couler un navire.'],
    ['Por aquí pasó un joven espía, Wilhelm *Canaris*. Se escondió dos semanas en el Roma y huyó en submarino.', 'A young spy came through here, Wilhelm Canaris. He hid for two weeks on the Roma and escaped by submarine.', 'Un jeune espion est passé par ici, Wilhelm Canaris. Caché deux semaines sur le Roma, il s’enfuit en sous-marin.'],
    ['Años más tarde dirigiría el espionaje militar de *Hitler*.', 'Years later he would run Hitler’s military intelligence.', 'Des années plus tard, il dirigerait le renseignement militaire d’Hitler.'],
  ]),
  escena('cala', ['Cala Salitrona', 'Cala Salitrona', 'Cala Salitrona'], [p(0, 'cala', { g: 0.45, z: [1.0, 0.78], hora: h(182) }), p(1, 'pastores', { g: 0.35, z: [1.12, 0.9], hora: h(190) })], [
    ['[whispers] Febrero de mil novecientos diecisiete. El submarino *vuelve*, esta vez sin público.', 'February {1917|nineteen seventeen}. The submarine comes back, this time with no audience.', 'Février {1917|mille neuf cent dix-sept}. Le sous-marin revient, cette fois sans public.'],
    ['Deja a dos hombres en esta cala y unas cajas en el fondo, marcadas con *boyas*. Plan perfecto.', 'It leaves two men in this cove and some boxes on the seabed, marked with buoys. A perfect plan.', 'Il laisse deux hommes dans cette crique et des caisses au fond, marquées par des bouées. Un plan parfait.'],
    ['[mischievously] Perfecto hasta que amanece y pasan unos *pastores*. Los pastores se fijan en todo.', 'Perfect until dawn breaks and some shepherds walk by. Shepherds notice everything.', 'Parfait, jusqu’à ce que le jour se lève et que des bergers passent. Les bergers remarquent tout.'],
  ]),
  escena('buzos', ['Lo que había abajo', 'What lay below', 'Ce qu’il y avait en bas'], [p(0, 'buzos', { g: 0.35, z: [1.1, 0.9], hora: h(204) }), p(1, 'fondo', { corte: true, g: 0.25, z: [1.08, 0.94], hora: h(210) }), p(2, 'arsenal', { corte: true, g: 0.35, z: [1.14, 0.9], hora: h(216) })], [
    ['Avisan a la Guardia Civil, y los *buzos* de la Armada bajan a mirar.', 'They tell the Guardia Civil, and the navy divers go down to look.', 'Ils préviennent la Guardia Civil, et les scaphandriers de la Marine descendent voir.'],
    ['Y ahí siguen, donde las *dejaron*: una caja, otra y otra más.', 'And there they still are, right where they were left: one box, then another, then one more.', 'Et elles sont toujours là, où on les a laissées : une caisse, une autre, et encore une.'],
    ['Suben las cajas y las abren: *mil setecientos* tubos de explosivo, detonadores y bombas de latón.', 'Up come the boxes, and open they go: seventeen hundred tubes of explosive, detonators and brass bombs.', 'On remonte les caisses, on les ouvre : mille sept cents tubes d’explosif, des détonateurs et des bombes en laiton.'],
  ]),
  escena('final', ['Neutrales, más o menos', 'Neutral, more or less', 'Neutres, plus ou moins'], [p(0, 'pareja', { g: 0.35, z: [1.12, 0.9], hora: h(222) }), p(1, 'cala', { g: 0.4, z: [0.84, 1.05], hora: h(228) })], [
    ['Hubo varios detenidos, entre ellos el cónsul *capitán*. Nunca llegaron a juzgarlos.', 'Several men were arrested, the consul-captain among them. They were never put on trial.', 'Il y eut plusieurs arrestations, dont celle du consul capitaine. Aucun ne fut jamais jugé.'],
    ['España no entró en la guerra. Pero la guerra sí entró en *Cartagena*.', 'Spain never entered the war. But the war did enter Cartagena.', 'L’Espagne n’est pas entrée dans la guerre. Mais la guerre, elle, est entrée à Carthagène.'],
    ['[softly] Y la descubrieron los de siempre: los que *madrugan*.', 'And the ones who found it out were the usual ones: those who get up early.', 'Et ceux qui l’ont découverte sont toujours les mêmes : ceux qui se lèvent tôt.'],
  ]),
];
