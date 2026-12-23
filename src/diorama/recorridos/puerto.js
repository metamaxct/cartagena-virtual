// Recorrido guiado del Puerto púnico. Datos: los de su ficha (Tito Livio, Museo Arqueológico, naves de Marsala y Mazarrón 2). Lo inventado se dice.
import { vistas } from '../puerto-datos.js';
import { escena, planosDe } from '../tomas.js';
const p = planosDe(vistas);
export const recorrido = [
  escena('llegada', ['La bahía', 'The bay', 'La baie'], [p(0, 'conjunto', { g: 0.5, z: [1.4, 0.92] })], [
    ['[softly] Hacia el año {215 a. C.|doscientos quince antes de Cristo}. [warmly] Amanece el trabajo en la bahía.', 'Around {215 BC|two hundred and fifteen B C}. The day’s work begins in the bay.', 'Vers {215 av. J.-C.|deux cent quinze avant Jésus-Christ}. Le travail commence dans la baie.'],
    ['[awe] Tito Livio la describió con admiración: una isla en la boca frena las olas, [warmly] y el mar abraza la ciudad.', 'Livy described it with admiration: an island at its mouth breaks the waves, and the sea embraces the city.', 'Tite-Live l’a décrite avec admiration : une île à l’entrée brise les vagues, et la mer enlace la ville.'],
    ['Pocos puertos naturales había [short pause] como *este*.', 'There were few natural harbours like this one.', 'Peu de ports naturels valaient celui-ci.'],
  ]),
  escena('bote', ['Desde el agua', 'From the water', 'Depuis l’eau'], [p(0, 'bote', { g: 0.4 })], [
    ['[whispers] Entramos como un marinero: por el agua.', 'We come in like a sailor: by water.', 'Entrons comme un marin : par l’eau.'],
    ['[warmly] Los muelles púnicos de Cartagena no se han encontrado. [playfully] Esta orilla es una propuesta.', 'The Punic quays of Cartagena have not been found. This shore is a proposal.', 'Les quais puniques de Carthagène n’ont pas été retrouvés. Cette rive est une proposition.'],
    ['[curious] Lo que sí sabemos es lo que salía de aquí: plata, plomo, salazones, esparto y cereal.', 'What we do know is what left from here: silver, lead, salted fish, esparto grass and grain.', 'Ce que nous savons, c’est ce qui en partait : argent, plomb, salaisons, sparte et céréales.'],
  ]),
  escena('mercante', ['El mercante', 'The merchant ship', 'Le navire marchand'], [p(0, 'mercante', { g: 0.35, z: [1.2, 0.85] })], [
    ['Este mercante acaba de amarrar. Vientre ancho, vela recogida [short pause] [playfully] y un *ojo* pintado en la proa.', 'This merchant ship has just moored. A broad belly, a furled sail and an eye painted on the bow.', 'Ce navire marchand vient d’accoster. Ventre large, voile carguée et un œil peint sur la proue.'],
    ['[curious] Esos ojos aparecen en imágenes de barcos fenicios. Quizá, para que la nave viera el camino.', 'Such eyes appear in images of Phoenician ships. Perhaps so that the vessel could see its way.', 'Ces yeux figurent sur des images de bateaux phéniciens. Peut-être pour que le navire voie sa route.'],
    ['[warmly] El mástil, los remos de gobierno, la cubierta: todo sigue lo que se sabe de la navegación antigua.', 'The mast, the steering oars, the deck: everything follows what is known of ancient seafaring.', 'Le mât, les rames de gouverne, le pont : tout suit ce que l’on sait de la navigation antique.'],
  ]),
  escena('grua', ['La descarga', 'Unloading', 'Le déchargement'], [p(0, 'grua', { g: -0.3 }), p(1, 'pasarela', { g: 0.3 })], [
    ['[dramatically] La grúa saca las ánforas de la bodega. Chirría la madera, se tensa el cabo.', 'The crane lifts the amphorae from the hold. The wood creaks, the rope tightens.', 'La grue sort les amphores de la cale. Le bois grince, le cordage se tend.'],
    ['[warmly] Las demás bajan a hombros, por la pasarela.', 'The rest come down on shoulders, along the gangplank.', 'Les autres descendent à dos d’homme, par la passerelle.'],
    ['[playfully] Un mal paso, y la carga acaba en el agua.', 'One false step, and the cargo ends up in the water.', 'Un faux pas, et la cargaison finit à l’eau.'],
  ]),
  escena('anforas', ['El almacén de ánforas', 'The amphora store', 'L’entrepôt des amphores'], [p(0, 'anforas', { g: 0.3, sobre: 5 })], [
    ['Las ánforas eran los envases de la Antigüedad: aceite, vino, pescado en salazón.', 'Amphorae were the containers of the ancient world: oil, wine, salted fish.', 'Les amphores étaient les emballages de l’Antiquité : huile, vin, poisson salé.'],
    ['Las púnicas son alargadas y de asas pequeñas. [playfully] Caben más, bien apretadas.', 'Punic ones are long, with small handles. More of them fit, packed tightly.', 'Les puniques sont allongées, à petites anses. Bien serrées, il en tient davantage.'],
  ]),
  escena('metales', ['Plata y plomo', 'Silver and lead', 'Argent et plomb'], [p(0, 'metales', { g: -0.3 })], [
    ['[awe] Aquí está la verdadera riqueza: el *metal* de la sierra.', 'Here is the real wealth: metal from the hills.', 'Voici la vraie richesse : le métal de la montagne.'],
    ['[warmly] Se pesa, se apunta y se apila. Con esta plata, Cartago paga su guerra.', 'It is weighed, recorded and stacked. With this silver, Carthage pays for its war.', 'On le pèse, on le note, on l’empile. Avec cet argent, Carthage paie sa guerre.'],
    ['[slowly] Por eso esta ciudad vale tanto. [dramatically] Y por eso Roma la quiere.', 'That is why this city is worth so much. And that is why Rome wants it.', 'Voilà pourquoi cette ville vaut si cher. Et pourquoi Rome la veut.'],
  ]),
  escena('velas', ['Velas y cabos', 'Sails and ropes', 'Voiles et cordages'], [p(0, 'velas', { g: 0.3 })], [
    ['Al lado, se cosen velas y se trenzan cabos de esparto, la planta de estos montes.', 'Next door, sails are sewn and ropes are braided from esparto, the grass of these hills.', 'À côté, on coud des voiles et l’on tresse des cordages en sparte, la plante de ces collines.'],
    ['[playfully] Los tres almacenes son inventados. Los oficios, no: [warmly] Livio habla de unos dos mil artesanos.', 'The three stores are invented. The trades are not: Livy speaks of some two thousand craftsmen.', 'Les trois entrepôts sont inventés. Les métiers, non : Tite-Live parle d’environ deux mille artisans.'],
  ]),
  escena('grada', ['Un barco sin esqueleto', 'A ship without a skeleton', 'Un bateau sans squelette'], [p(0, 'grada', { g: 0.45, sobre: 5 })], [
    ['[curious] Mira este casco. Nosotros empezaríamos por las costillas. [surprised] Ellos, por la *piel*.', 'Look at this hull. We would start with the ribs. They started with the skin.', 'Regardez cette coque. Nous commencerions par les côtes. Eux, par la peau.'],
    ['[warmly] Primero unían las tablas, canto con canto, con espigas de madera. Las cuadernas venían después.', 'First they joined the planks edge to edge with wooden tenons. The frames came later.', 'Ils assemblaient d’abord les planches bord à bord avec des tenons de bois. Les membrures venaient après.'],
    ['[awe] Lo sabemos por una nave púnica hundida en Marsala, en Sicilia. [warmly] Conserva letras pintadas, como guía de montaje.', 'We know this from a Punic ship sunk at Marsala, in Sicily. It still bears painted letters, a guide for assembly.', 'On le sait par un navire punique coulé à Marsala, en Sicile. Il garde des lettres peintes, un guide de montage.'],
  ]),
  escena('brea', ['Brea caliente', 'Hot pitch', 'La poix chaude'], [p(0, 'brea', { g: 0.35 })], [
    ['Para que no entre el agua, brea bien caliente en cada junta.', 'To keep the water out, hot pitch in every joint.', 'Pour que l’eau n’entre pas, de la poix chaude dans chaque joint.'],
    ['[curious] Y bajo la línea de flotación, láminas de plomo.', 'And below the waterline, sheets of lead.', 'Et sous la ligne de flottaison, des feuilles de plomb.'],
  ]),
  escena('redes', ['Las redes', 'The nets', 'Les filets'], [p(0, 'redes', { g: 0.35 })], [
    ['[softly] Más allá, unos pescadores remiendan sus redes. Sin prisa.', 'Further along, some fishermen are mending their nets. In no hurry.', 'Plus loin, des pêcheurs réparent leurs filets. Sans hâte.'],
    ['[warmly] Hay gestos que apenas han cambiado en más de dos mil *años*.', 'Some gestures have hardly changed in more than two thousand years.', 'Certains gestes n’ont presque pas changé en plus de deux mille ans.'],
  ]),
  escena('guerra', ['La nave de guerra', 'The warship', 'Le navire de guerre'], [p(0, 'guerra', { g: 0.4 }), p(2, 'remos', { g: 0.3 })], [
    ['[slowly] Y en medio de la bahía, la nave de guerra. [dramatically] Larga, baja, hecha para embestir.', 'And in the middle of the bay, the warship. Long, low, built to ram.', 'Et au milieu de la baie, le navire de guerre. Long, bas, fait pour éperonner.'],
    ['[warmly] La flota de Cartago se resguardaba en este puerto.', 'The fleet of Carthage sheltered in this harbour.', 'La flotte de Carthage s’abritait dans ce port.'],
    ['Los remeros ensayan. [excited] Todos a una: si uno falla, fallan *todos*.', 'The rowers are practising. All together: if one fails, they all fail.', 'Les rameurs s’exercent. Tous ensemble : si l’un se trompe, tous se trompent.'],
    ['[playfully] El número de remos es una hipótesis nuestra.', 'The number of oars is our own hypothesis.', 'Le nombre de rames est une hypothèse de notre part.'],
  ]),
  escena('embarcadero', ['Un barco pequeño', 'A small boat', 'Un petit bateau'], [p(0, 'embarcadero', { g: -0.45 })], [
    ['En el embarcadero, un barco pequeño, de poco más de ocho metros.', 'At the jetty, a small boat, just over eight metres long.', 'À l’embarcadère, un petit bateau d’un peu plus de huit mètres.'],
    ['Tiene las medidas del Mazarrón {2|dos}, un barco fenicio hallado cerca de aquí. [awe] Era ya *antiguo*: cuatro siglos más viejo.', 'It has the size of Mazarrón {2|two}, a Phoenician boat found near here. It was already ancient: four centuries older.', 'Il a les mesures du Mazarrón {2|deux}, un bateau phénicien trouvé près d’ici. Il était déjà ancien : quatre siècles de plus.'],
    ['[surprised] Aquel llevaba en la bodega más de dos toneladas de mineral de plomo ya trabajado.', 'That one carried more than two tonnes of processed lead in its hold.', 'Celui-là transportait dans sa cale plus de deux tonnes de plomb déjà travaillé.'],
  ]),
  escena('despedida', ['Lo que encontraron los romanos', 'What the Romans found', 'Ce que trouvèrent les Romains'], [p(0, 'conjunto', { g: -0.9, z: [0.75, 1.2] })], [
    ['[sorrowful] Seis años después, los romanos entraron en la ciudad.', 'Six years later, the Romans entered the city.', 'Six ans plus tard, les Romains entrèrent dans la ville.'],
    ['[warmly] Livio apunta el botín del puerto: [surprised] *sesenta y tres* barcos de carga, con trigo, armas, bronce, velas y esparto.', 'Livy lists the haul in the harbour: sixty-three cargo ships, with wheat, weapons, bronze, sails and esparto.', 'Tite-Live note le butin du port : soixante-trois navires de charge, avec blé, armes, bronze, voiles et sparte.'],
    ['[softly] Los barcos se fueron. [warmly] La bahía sigue aquí. [happy] Y tú ya sabes lo que guardaba.', 'The ships are gone. The bay is still here. And now you know what it held.', 'Les navires sont partis. La baie est toujours là. Et vous savez désormais ce qu’elle abritait.'],
  ]),
];
