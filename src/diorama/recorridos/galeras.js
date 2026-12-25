// Recorrido guiado de las galeras de 1601. Datos: los de su ficha.
import { vistas, CICLO, PASA } from '../galeras-datos.js';
import { escena, planosDe } from '../tomas.js';
const p = planosDe(vistas), h = (s) => [s, CICLO];
export const recorrido = [
  escena('llegada', ['Diez galeras', 'Ten galleys', 'Dix galères'], [p(0, 'conjunto', { g: 0.4, z: [1.0, 0.78], hora: h(2) })], [
    ['[softly] Cartagena, diciembre de mil seiscientos uno.', 'Cartagena, December {1601|sixteen oh one}.', 'Carthagène, décembre {1601|mille six cent un}.'],
    ['En el puerto hay diez *galeras* del rey. Y muy cerca, en la costa, hay corsarios.', 'Ten of the king’s galleys lie in the harbour. And very close, along the coast, there are corsairs.', 'Dix galères du roi sont au port. Et tout près, sur la côte, il y a des corsaires.'],
    ['Si vives de la pesca, esta noche no duermes tranquilo.', 'If you fish for a living, you will not sleep well tonight.', 'Si tu vis de la pêche, cette nuit tu dormiras mal.'],
  ]),
  escena('popas', ['De popa al muelle', 'Stern to the quay', 'La poupe au quai'], [p(0, 'popas', { g: 0.35, z: [1.12, 0.86], hora: h(12) })], [
    ['Una galera es larga y muy estrecha: casi cincuenta metros por cinco.', 'A galley is long and very narrow: almost fifty metres by five.', 'Une galère est longue et très étroite : près de cinquante mètres sur cinq.'],
    ['La popa es para los que mandan. Tiene arcos, toldo y dorados. Lo demás… es otra cosa.', 'The stern is for those in command, with arches, an awning and gilding. The rest… is another matter.', 'La poupe est pour ceux qui commandent : arceaux, toile et dorures. Le reste… c’est autre chose.'],
  ]),
  escena('bancos', ['Los bancos', 'The benches', 'Les bancs'], [p(0, 'bancos', { g: 0.4, z: [1.15, 0.86], hora: h(20) })], [
    ['[quietly] Aquí viven los que reman. Cuatro hombres por remo, encadenados a su banco.', 'This is where the rowers live. Four men to an oar, chained to their bench.', 'Ici vivent ceux qui rament. Quatre hommes par rame, enchaînés à leur banc.'],
    ['En una galera como esta van casi doscientos.', 'A galley like this carries almost two hundred.', 'Sur une galère comme celle-ci, ils sont presque deux cents.'],
    ['Muchos son condenados por un juez: de dos a diez años. Otros son *esclavos*. Unos pocos reman por un sueldo.', 'Many were sentenced by a judge, to between two and ten years. Others are slaves. A few row for pay.', 'Beaucoup sont condamnés par un juge : de deux à dix ans. D’autres sont esclaves. Quelques-uns rament pour un salaire.'],
  ]),
  escena('crujia', ['La crujía', 'The gangway', 'La coursie'], [p(0, 'crujia', { g: 0.25, z: [1.12, 0.84], hora: h(30) })], [
    ['Por el pasillo del centro camina el *cómitre*. Manda la boga con un silbato.', 'Along the central gangway walks the boatswain. He commands the stroke with a whistle.', 'Sur la coursie centrale marche le comite. Il commande la nage au sifflet.'],
    ['Comen, duermen y enferman en el mismo sitio donde reman.', 'They eat, sleep and fall ill in the very place where they row.', 'Ils mangent, dorment et tombent malades là même où ils rament.'],
    ['Un pitido, y entran todos los remos. Otro, y se *paran*.', 'One whistle, and every oar goes in. Another, and they stop.', 'Un coup de sifflet, et toutes les rames plongent. Un autre, et elles s’arrêtent.'],
  ]),
  escena('tienda', ['El invierno', 'Winter', 'L’hiver'], [p(0, 'tienda', { corte: true, g: 0.35, z: [1.12, 0.86], hora: h(38) })], [
    ['En invierno casi no se navega. Se echa una lona por encima, y a esperar.', 'In winter they hardly sail. A canvas is stretched over the top, and then they simply wait.', 'L’hiver, on ne navigue presque pas. On tend une toile par-dessus, et on attend.'],
    ['Levantamos la lona. Debajo no hay camas. Solo *bancos*.', 'Let us lift the canvas. There are no beds beneath it. Only benches.', 'Soulevons la toile. Dessous, pas de lits. Seulement des bancs.'],
  ]),
  escena('boga', ['Boga', 'Row', 'Nage'], [p(0, 'boga', { g: 0.3, z: [1.1, 0.9], hora: h(PASA - 5) })], [
    ['[excited] ¡Mira, esa sale! Se levantan todos a la vez, y se dejan *caer* sobre el banco.', 'Look, that one is under way! They all rise together, and drop back onto the bench.', 'Regarde, celle-ci part ! Ils se lèvent tous ensemble, puis se laissent retomber sur le banc.'],
    ['Con el mar en calma y sin viento, nada corre como una galera.', 'On a calm sea with no wind, nothing in the world runs quite like a galley.', 'Par mer calme et sans vent, rien ne file comme une galère.'],
  ]),
  escena('espolon', ['Proa de guerra', 'A bow for war', 'Une proue de guerre'], [p(0, 'espolon', { g: 0.4, z: [1.12, 0.86], hora: h(48) })], [
    ['Los cañones van delante, porque los lados son para los remos. Y el *espolón* sirve de puente para saltar al otro barco.', 'The guns sit at the front, because the sides are for the oars. And the spur is a bridge for leaping onto the other ship.', 'Les canons sont à l’avant, car les côtés sont pour les rames. Et l’éperon sert de pont pour sauter sur l’autre navire.'],
    ['Se dispara de cerca, muy de cerca. Y después, se salta.', 'They fire at close range, very close. And then they jump.', 'On tire de près, de très près. Et ensuite, on saute.'],
  ]),
  escena('oferta', ['El ofrecimiento', 'The offer', 'La proposition'], [p(0, 'oferta', { g: 0.35, z: [1.14, 0.86], hora: h(58) })], [
    ['En el muelle, la ciudad hace una oferta: *cuatrocientos* soldados para salir contra cinco galeotas corsarias.', 'On the quay, the city makes an offer: four hundred soldiers to go after five corsair galiots.', 'Sur le quai, la ville fait une offre : quatre cents soldats pour sortir contre cinq galiotes corsaires.'],
    ['[sighs] El conde de Buendía, que manda las galeras, dice que no.', 'The Count of Buendía, who commands the galleys, says no.', 'Le comte de Buendía, qui commande les galères, dit non.'],
    ['Nunca sabremos qué habría pasado si llega a decir que *sí*.', 'We will never know what would have happened if he had said yes.', 'On ne saura jamais ce qui se serait passé s’il avait dit oui.'],
  ]),
  escena('plaza', ['La carta', 'The letter', 'La lettre'], [p(0, 'plaza', { g: 0.4, z: [1.1, 0.86], hora: h(66) })], [
    ['Detrás de esa muralla vive poca gente, y con miedo. El once de diciembre, el Concejo acuerda escribir al *rey*.', 'Few people live behind that wall, and in fear. On the eleventh of December, the council decides to write to the king.', 'Derrière cette muraille vivent peu de gens, et dans la peur. Le onze décembre, le Conseil décide d’écrire au roi.'],
    ['Le pide barcos que limpien la costa.', 'It asks him for ships to clear the coast.', 'Il lui demande des navires pour nettoyer la côte.'],
  ]),
  escena('playa', ['En la playa', 'On the beach', 'Sur la plage'], [p(0, 'playa', { g: 0.4, z: [1.12, 0.88], hora: h(76) })], [
    ['En la playa reparan un barco. Estopa entre las tablas, brea caliente, y otra vez al agua.', 'On the beach they are mending a boat. Oakum between the planks, hot pitch, and back to the water.', 'Sur la plage, on répare un bateau. De l’étoupe entre les planches, du brai chaud, et retour à l’eau.'],
    ['Hay que hacerlo a menudo. En el mar vive un molusco que se *come* la madera.', 'It has to be done often. In the sea lives a mollusc that eats wood.', 'Il faut le faire souvent. Dans la mer vit un mollusque qui mange le bois.'],
  ]),
  escena('torre', ['Fuego en la torre', 'Fire on the tower', 'Le feu sur la tour'], [p(0, 'torre', { g: 0.4, z: [1.12, 0.86], hora: h(84) })], [
    ['En los cabos vigilan las torres. Si ven velas enemigas, encienden *fuego*, y la torre siguiente responde.', 'Towers keep watch on the headlands. If they see enemy sails, they light a fire, and the next tower answers.', 'Sur les caps, des tours surveillent. Si elles voient des voiles ennemies, elles allument un feu, et la tour suivante répond.'],
    ['De cabo en cabo, el aviso corre más que cualquier caballo.', 'So, from one cape to the next, the warning travels along the coast faster than any horse.', 'De cap en cap, l’alerte court plus vite que n’importe quel cheval.'],
  ]),
  escena('galeota', ['Morato Arráez', 'Morato Arráez', 'Morato Arráez'], [p(0, 'galeota', { g: 0.4, z: [1.12, 0.86], hora: h(92) })], [
    ['La galeota corsaria es más pequeña y más ligera. Llega, roba, captura gente y se va.', 'The corsair galiot is smaller and lighter. It comes, robs, takes captives and leaves.', 'La galiote corsaire est plus petite et plus légère. Elle arrive, pille, capture des gens et repart.'],
    ['El verano siguiente, Morato Arráez trajo *nueve*. Tomó la torre de Cope y fondeó en Escombreras para cobrar rescates.', 'The next summer, Morato Arráez brought nine. He took the tower of Cope and anchored at Escombreras to collect ransoms.', 'L’été suivant, Morato Arráez en amena neuf. Il prit la tour de Cope et mouilla à Escombreras pour toucher des rançons.'],
    ['Solo cinco cautivos quedaron libres.', 'Only five captives were freed.', 'Seuls cinq captifs furent libérés.'],
  ]),
  escena('final', ['Un puerto cerrado', 'A sheltered harbour', 'Un port abrité'], [p(0, 'conjunto', { g: 0.7, z: [0.76, 1.05], hora: h(104) })], [
    ['En mil seiscientos sesenta y ocho, las galeras tuvieron aquí su base fija.', 'In {1668|sixteen sixty-eight} the galleys were given their permanent base here.', 'En {1668|mille six cent soixante-huit}, les galères eurent ici leur base permanente.'],
    ['Cervantes conoció este puerto, y lo llamó «cerrado a todos vientos y encubierto».', 'Cervantes knew this harbour, and wrote that it was closed to every wind, and hidden.', 'Cervantès a connu ce port, et l’a décrit fermé à tous les vents, et caché.'],
    ['[softly] Para muchos hombres, lo que estaba cerrado era *el banco*.', 'For many men, what was closed was the bench.', 'Pour beaucoup d’hommes, ce qui était fermé, c’était le banc.'],
  ]),
];
