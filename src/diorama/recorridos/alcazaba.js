// Recorrido guiado de la Alcazaba. Datos: los de su ficha (Puerto de Culturas, Navarro y Jiménez, Marco Cano, Martínez). El interior es inventado y se dice.
import { vistas } from '../alcazaba-datos.js';
import { escena, planosDe } from '../tomas.js';
const p = planosDe(vistas);
export const recorrido = [
  escena('llegada', ['La del esparto', 'The city of esparto', 'La ville du sparte'], [p(0, 'conjunto', { g: 0.5, z: [1.4, 0.9] })], [
    ['[slowly] Qartayannat al-Halfa. [short pause] [warmly] Hacia el año {1200|mil doscientos}.', '{Qartayannat al-Halfa, around the year 1200.|Kartayannat al Halfa, around the year twelve hundred.}', '{Qartayannat al-Halfa, vers l’an 1200.|Cartayannat al Halfa, vers l’an mille deux cents.}'],
    ['[happy] «Cartagena, la del *esparto*». Así la nombran las fuentes árabes, por la planta que cubría su campo.', '“Cartagena, the one of the esparto”. That is what Arabic sources call it, after the grass that covered its fields.', '« Carthagène, celle du sparte ». Ainsi la nomment les sources arabes, pour la plante qui couvrait sa campagne.'],
    ['[dramatically] En lo alto del cerro de la Concepción, una fortaleza vigila el puerto y la ciudad.', 'On top of the Concepción hill, a fortress watches over the harbour and the town.', 'En haut de la colline de la Concepción, une forteresse veille sur le port et la ville.'],
  ]),
  escena('subida', ['La subida', 'The climb', 'La montée'], [p(0, 'subida', { g: 0.35, z: [1.2, 0.85] })], [
    ['Se sube andando, despacio, con las mulas cargadas.', 'You climb on foot, slowly, with the mules laden.', 'On monte à pied, lentement, avec les mules chargées.'],
    ['[playfully] Cada curva da *tiempo* a los de arriba para verte venir.', 'Every bend gives those above time to see you coming.', 'Chaque virage donne à ceux d’en haut le temps de vous voir venir.'],
    ['[warmly] El trazado de siete lados es la hipótesis de un investigador. Las alturas las hemos puesto nosotros.', 'The seven-sided outline is one researcher’s hypothesis. The heights are ours.', 'Le tracé à sept côtés est l’hypothèse d’un chercheur. Les hauteurs sont de nous.'],
    ['[whispers] De aquel castillo quedan algunas torres, escondidas dentro del que ves hoy.', 'Of that castle some towers survive, hidden inside the one you see today.', 'De ce château, il reste quelques tours, cachées dans celui que vous voyez aujourd’hui.'],
  ]),
  escena('tapial', ['Un muro de tierra', 'A wall of earth', 'Un mur de terre'], [p(0, 'tapial', { g: 0.35 })], [
    ['[curious] ¿De qué está hecha una fortaleza así? [surprised] De *tierra*.', 'What is a fortress like this made of? Earth.', 'De quoi est faite une telle forteresse ? De terre.'],
    ['[warmly] Se monta un cajón de tablas, se llena de tierra y cal, y se apisona. [slowly] Golpe [short pause] a golpe.', 'You set up a box of planks, fill it with earth and lime, and ram it down. Blow by blow.', 'On monte un coffrage de planches, on le remplit de terre et de chaux, et l’on tasse. Coup après coup.'],
    ['[warmly] Luego se quita el cajón y se empieza encima. Es el tapial.', 'Then the box is removed and you start again on top. This is rammed earth.', 'Puis on retire le coffrage et l’on recommence au-dessus. C’est le pisé.'],
    ['[curious] Esos agujeros en fila son la huella de los palos que lo sujetaban.', 'Those rows of holes are the marks of the poles that held it.', 'Ces rangées de trous sont la trace des bois qui le tenaient.'],
  ]),
  escena('puerta', ['La puerta en recodo', 'The bent entrance', 'La porte coudée'], [p(0, 'puerta', { g: 0.35, sobre: 6 })], [
    ['[playfully] La puerta tiene *trampa*: no se entra recto.', 'The gate has a trick: you cannot walk straight in.', 'La porte a une ruse : on n’entre pas tout droit.'],
    ['[dramatically] Hay que girar en ángulo, a oscuras y bajo las armas de la guardia.', 'You have to turn a corner, in the dark, under the weapons of the guard.', 'Il faut tourner à angle droit, dans le noir, sous les armes de la garde.'],
    ['[warmly] Así era la del castillo de Alhama, y en ella nos hemos fijado.', 'That is how the gate of Alhama castle was, and we have followed it.', 'Telle était celle du château d’Alhama, qui nous a servi de modèle.'],
  ]),
  escena('explanada', ['La vida dentro', 'Life inside', 'La vie à l’intérieur'], [p(0, 'pabellon', { g: 0.35, sobre: 9 }), p(1, 'fragua', { g: 0.3 }), p(2, 'horno', { g: 0.3, sobre: 5 })], [
    ['[softly] Del interior no se conoce nada. [playfully] Lo que ves a partir de aquí es imaginado.', 'Nothing is known of the interior. What you see from here on is imagined.', 'On ne connaît rien de l’intérieur. Ce que vous voyez à partir d’ici est imaginé.'],
    ['[warmly] Pero una fortaleza necesita un herrero, que repare armas y herraduras.', 'But a fortress needs a blacksmith, to mend weapons and horseshoes.', 'Mais une forteresse a besoin d’un forgeron, pour réparer armes et fers à cheval.'],
    ['Y un horno. [playfully] Sin pan [short pause] no hay defensa que aguante.', 'And an oven. Without bread, no defence can hold.', 'Et un four. Sans pain, aucune défense ne tient.'],
  ]),
  escena('esparto', ['El esparto', 'Esparto grass', 'Le sparte'], [p(0, 'esparto', { g: 0.35, sobre: 5 })], [
    ['[softly] A la sombra, unas manos trenzan la planta que dio nombre a la ciudad.', 'In the shade, hands are braiding the plant that gave the city its name.', 'À l’ombre, des mains tressent la plante qui donna son nom à la ville.'],
    ['[warmly] Con esparto se hacían cuerdas, cestos, esteras y suelas.', 'Esparto was used for ropes, baskets, mats and soles.', 'Avec le sparte, on faisait des cordes, des paniers, des nattes et des semelles.'],
    ['[playfully] Media vida colgaba de una cuerda de *esparto*.', 'Half of life hung from an esparto rope.', 'La moitié de la vie tenait à une corde de sparte.'],
  ]),
  escena('aljibe', ['El tesoro escondido', 'The hidden treasure', 'Le trésor caché'], [p(0, 'aljibe', { g: 0.35, sobre: 3 })], [
    ['[awe] Y bajo el suelo, el mayor tesoro de un castillo: el *agua*.', 'And under the ground, a castle’s greatest treasure: water.', 'Et sous le sol, le plus grand trésor d’un château : l’eau.'],
    ['[warmly] El aljibe guarda la lluvia del invierno. Sus paredes solían enlucirse y pintarse de rojo.', 'The cistern stores the winter rain. Its walls were usually plastered and painted red.', 'La citerne garde la pluie de l’hiver. Ses parois étaient souvent enduites et peintes en rouge.'],
    ['[curious] En este cerro se aprovecharon cisternas mucho más antiguas.', 'On this hill, far older cisterns were put back to use.', 'Sur cette colline, on réutilisa des citernes bien plus anciennes.'],
  ]),
  escena('residencia', ['La residencia', 'The residence', 'La résidence'], [p(0, 'residencia', { g: 0.3, sobre: 5 }), p(1, 'patio', { g: 0.25 })], [
    ['El gobernador vive aquí. Por fuera, un muro liso.', 'The governor lives here. From outside, a plain wall.', 'Le gouverneur vit ici. Dehors, un mur nu.'],
    ['[awe] Por dentro, un patio con alberca, tres arcos y un salón al fresco.', 'Inside, a courtyard with a pool, three arches and a cool hall.', 'Dedans, une cour avec un bassin, trois arcs et un salon au frais.'],
    ['[softly] Suena un laúd. La melodía es nuestra; [happy] el gusto por escucharla, muy antiguo.', 'A lute is playing. The melody is ours; the pleasure of listening is very old.', 'Un luth résonne. La mélodie est de nous ; le plaisir de l’écouter, très ancien.'],
  ]),
  escena('arqueros', ['Los arqueros', 'The archers', 'Les archers'], [p(0, 'arqueros', { g: 0.2, sobre: 5, z: [0.95, 0.8] })], [
    ['[dramatically] En la explanada se entrenan los arqueros. Tensar, respirar [short pause] y soltar.', 'On the esplanade the archers are training. Draw, breathe and release.', 'Sur l’esplanade, les archers s’entraînent. Tendre, respirer et lâcher.'],
    ['[slowly] Otra flecha. [short pause] Y otra. [warmly] La guerra se prepara en los días tranquilos.', 'Another arrow. And another. War is prepared on quiet days.', 'Une autre flèche. Et une autre. La guerre se prépare les jours tranquilles.'],
    ['Las siete torres que los rodean siguen el modelo de otro castillo cercano, el de Pliego.', 'The seven towers around them follow the model of another nearby castle, at Pliego.', 'Les sept tours qui les entourent suivent le modèle d’un autre château proche, celui de Pliego.'],
  ]),
  escena('ronda', ['La guardia', 'The watch', 'La garde'], [p(0, 'ronda', { g: 0.3, sobre: 5 })], [
    ['[softly] El centinela hace su ronda. Mira al mar, mira al campo, y vuelve a empezar.', 'The sentry walks his round. He looks to sea, he looks to land, and he starts again.', 'La sentinelle fait sa ronde. Elle regarde la mer, la campagne, puis recommence.'],
    ['[warmly] Desde aquí arriba, nada llega por sorpresa. [dramatically] Ni las velas [short pause] ni la lluvia.', 'From up here, nothing comes as a surprise. Neither the sails nor the rain.', 'D’ici, rien n’arrive par surprise. Ni les voiles, ni la pluie.'],
  ]),
  escena('linterna', ['La linterna', 'The lantern', 'La lanterne'], [p(0, 'linterna', { g: 0.5, sobre: 6 })], [
    ['[awe] Y al caer la noche, arde la *linterna*: un faro para guiar a los barcos.', 'And as night falls, the lantern burns: a beacon to guide the ships.', 'Et à la tombée de la nuit brûle la lanterne : un phare pour guider les bateaux.'],
    ['[warmly] Un punto de luz sobre el cerro, y el marino sabe que está en casa.', 'A point of light on the hill, and the sailor knows he is home.', 'Un point de lumière sur la colline, et le marin sait qu’il est chez lui.'],
    ['[playfully] La tradición la hace andalusí. Su forma, aquí, es inventada.', 'Tradition says it is Andalusi. Its shape here is invented.', 'La tradition la dit andalouse. Sa forme, ici, est inventée.'],
  ]),
  escena('despedida', ['Lo que queda', 'What remains', 'Ce qui reste'], [p(0, 'conjunto', { g: -0.9, z: [0.75, 1.15] })], [
    ['[dramatically] A finales del siglo trece, Alfonso décimo levantó en este cerro una gran torre cristiana.', 'In the late thirteenth century, Alfonso the Tenth raised a great Christian tower on this hill.', 'À la fin du treizième siècle, Alphonse dix éleva sur cette colline une grande tour chrétienne.'],
    ['[warmly] El castillo cambió de manos, de forma y de nombre.', 'The castle changed hands, shape and name.', 'Le château changea de mains, de forme et de nom.'],
    ['[curious] Pero si subes al castillo de la Concepción y buscas muros de tierra con agujeros en fila, los encontrarás. [short pause] [happy] Son *estos*.', 'But climb up to Concepción castle and look for earthen walls with rows of holes. These are the ones.', 'Mais montez au château de la Concepción et cherchez des murs de terre aux trous alignés. Ce sont eux.'],
  ]),
];
