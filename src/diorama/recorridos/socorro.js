// Recorrido guiado de La primera de España. Datos: los de su ficha (Ayuntamiento, retransmisión de 2026, prensa local). Lo inventado se dice.
import { vistas } from '../socorro-datos.js';
import { escena, planosDe } from '../tomas.js';
const p = planosDe(vistas);
export const recorrido = [
  escena('madrugada', ['Antes de amanecer', 'Before dawn', 'Avant l’aube'], [p(0, 'conjunto', { g: 0.35, z: [1.12, 0.85], hora: [1], corte: true })], [
    ['[whispers] Viernes de Dolores de {2026|dos mil veintiséis}. Son poco más de las seis y aún es de noche.', 'The Friday before Palm Sunday, {2026|two thousand and twenty-six}. It is just past six, and still dark.', 'Le vendredi avant les Rameaux, {2026|deux mille vingt-six}. Il est un peu plus de six heures, et il fait encore nuit.'],
    ['[softly] En la calle de la Caridad no suena ninguna banda. Solo un *tambor*.', 'In Calle de la Caridad there is no band playing. Only a drum.', 'Dans la rue de la Caridad, aucune fanfare. Rien qu’un tambour.'],
    ['[warmly] En Cartagena la llaman «la primera de España»: la procesión que abre la Semana Santa.', 'In Cartagena they call it “the first in Spain”: the procession that opens Holy Week.', 'À Carthagène, on l’appelle « la première d’Espagne » : la procession qui ouvre la Semaine sainte.'],
  ]),
  escena('llegada', ['Los dos tronos', 'The two floats', 'Les deux trônes'], [p(0, 'llegada', { g: 0.3, z: [1.1, 0.92], corte: true })], [
    ['Salió a las tres y media, como vía crucis, con catorce paradas para rezar.', 'It set out at half past three, as a Way of the Cross, with fourteen stops for prayer.', 'Elle est partie à trois heures et demie, en chemin de croix, avec quatorze arrêts pour prier.'],
    ['[curious] Fíjate en el orden. La Madre va delante, y el Hijo, detrás.', 'Notice the order. The Mother goes ahead, and the Son behind.', 'Remarquez l’ordre. La Mère va devant, et le Fils derrière.'],
    ['Los dos llegan ahora ante la basílica, para la primera misa del día.', 'Both are now reaching the basilica, for the first Mass of the day.', 'Tous deux arrivent devant la basilique, pour la première messe du jour.'],
  ]),
  escena('tambor', ['Un solo tambor', 'A single drum', 'Un seul tambour'], [p(0, 'tambor', { g: 0.35, corte: true })], [
    ['[softly] Este es el que marca el paso. Un golpe hondo, [pause] y dos más leves.', 'This is the one that sets the pace. One deep beat, and two lighter ones.', 'C’est lui qui marque le pas. Un coup profond, puis deux plus légers.'],
    ['Se toca destemplado, con la voz apagada, en señal de luto.', 'It is played slack, its voice muffled, as a sign of mourning.', 'On le joue détendu, la voix voilée, en signe de deuil.'],
  ]),
  escena('luces', ['Filas de luces', 'Rows of lights', 'Des files de lumières'], [p(0, 'luces', { g: -0.3, z: [1.1, 0.9], corte: true })], [
    ['[slowly] Los penitentes llevan faroles de cuatro vidrios en astas negras.', 'The penitents carry four-paned lanterns on black poles.', 'Les pénitents portent des lanternes à quatre vitres sur des hampes noires.'],
    ['[curious] El capuz no lleva cono: cae blando sobre los hombros. Y la túnica se ciñe con una soga.', 'The hood has no cone: it falls softly over the shoulders. And the tunic is tied with a rope.', 'La cagoule n’a pas de cône : elle retombe souplement sur les épaules. Et la tunique se serre avec une corde.'],
    ['Aquí ves menos de los que salen. [warmly] No hemos encontrado la cifra exacta.', 'Here you see fewer than actually walk. We have not found the exact number.', 'Vous en voyez moins qu’en réalité. Nous n’avons pas trouvé le nombre exact.'],
  ]),
  escena('soledad', ['La Soledad', 'Our Lady of Solitude', 'La Vierge de la Solitude'], [p(0, 'soledad', { g: 0.3, corte: true }), p(2, 'virgen', { g: 0.25, z: [1.15, 0.95] })], [
    ['[softly] La Virgen de la Soledad del Consuelo no va de pie. Está sentada sobre una peña.', 'The Virgin of Solitude and Consolation is not standing. She sits upon a rock.', 'La Vierge de la Solitude et de la Consolation n’est pas debout. Elle est assise sur un rocher.'],
    ['La original es de José Hernández Navarro, y salió por primera vez en {2003|dos mil tres}.', 'The original is by José Hernández Navarro, first carried in {2003|two thousand and three}.', 'L’originale est de José Hernández Navarro, sortie pour la première fois en {2003|deux mille trois}.'],
    ['[sorrowful] En el regazo guarda un paño y una corona de espinas. [pause] La mano derecha está vacía.', 'In her lap she keeps a cloth and a crown of thorns. Her right hand is empty.', 'Sur ses genoux, un linge et une couronne d’épines. Sa main droite est vide.'],
  ]),
  escena('guardabrisas', ['Cristal y flor', 'Glass and flowers', 'Verre et fleurs'], [p(0, 'guardabrisas', { g: 0.35, z: [1.05, 0.85] })], [
    ['[warmly] Su trono es de madera clara, con cartelas, conchas y volutas.', 'Her float is of pale wood, with cartouches, shells and scrolls.', 'Son trône est de bois clair, avec des cartouches, des coquilles et des volutes.'],
    ['Las copas de cristal se llaman guardabrisas. [softly] Protegen la llama del aire de la madrugada.', 'The glass chimneys are called guardabrisas. They shield the flame from the early breeze.', 'Les verres s’appellent des guardabrisas. Ils protègent la flamme de l’air du petit matin.'],
  ]),
  escena('tosca', ['La cruz tosca', 'The rough cross', 'La croix brute'], [p(0, 'tosca', { g: -0.3, corte: true })], [
    ['Entre los dos tronos, alguien lleva una cruz de troncos, sin adornos.', 'Between the two floats, someone carries a cross of bare logs, unadorned.', 'Entre les deux trônes, quelqu’un porte une croix de rondins, sans ornement.'],
    ['[softly] De ella cuelgan los escapularios de los hermanos que han muerto este año.', 'From it hang the scapulars of the members who have died this year.', 'On y suspend les scapulaires des confrères morts dans l’année.'],
    ['[whispers] También ellos hacen el camino.', 'They, too, walk the way.', 'Eux aussi font le chemin.'],
  ]),
  escena('cristo', ['El Cristo del Socorro', 'The Christ of Succour', 'Le Christ du Secours'], [p(0, 'cristo', { g: 0.3, corte: true }), p(2, 'talla', { g: 0.35 })], [
    ['[awe] Y detrás, el Cristo del Socorro. La cruz no va derecha: va *reclinada*.', 'And behind comes the Christ of Succour. The cross is not upright: it leans back.', 'Et derrière, le Christ du Secours. La croix n’est pas droite : elle est inclinée.'],
    ['Así mira hacia arriba, [pause] y quien está en un balcón le ve la cara.', 'So he looks upwards, and those on a balcony can see his face.', 'Ainsi il regarde vers le haut, et ceux qui sont au balcon voient son visage.'],
    ['La talla original, de {1965|mil novecientos sesenta y cinco}, es de Manuel Ardil Pagán.', 'The original carving, from {1965|nineteen sixty-five}, is by Manuel Ardil Pagán.', 'La sculpture originale, de {1965|mille neuf cent soixante-cinq}, est de Manuel Ardil Pagán.'],
    ['[sorrowful] La anterior, el Cristo Moreno, se destruyó en {1936|mil novecientos treinta y seis}.', 'The earlier one, the Dark Christ, was destroyed in {1936|nineteen thirty-six}.', 'La précédente, le Christ brun, fut détruite en {1936|mille neuf cent trente-six}.'],
  ]),
  escena('rostro', ['Una talla propia', 'Our own carving', 'Une sculpture à nous'], [p(0, 'rostro', { g: 0.4, z: [1.1, 0.95] })], [
    ['[softly] Costillas, tendones, venas, espinas. La luz baja descubre cada volumen.', 'Ribs, tendons, veins, thorns. The low light reveals every form.', 'Côtes, tendons, veines, épines. La lumière basse révèle chaque volume.'],
    ['[warmly] Esta escultura la hemos hecho para la maqueta. No copia la imagen ni su rostro.', 'We made this sculpture for the model. It copies neither the image nor its face.', 'Cette sculpture, nous l’avons faite pour la maquette. Elle ne copie ni l’image ni son visage.'],
  ]),
  escena('sogas', ['Las sogas y los faroles', 'Ropes and lanterns', 'Cordes et lanternes'], [p(0, 'soga', { g: 0.3 }), p(1, 'faroles', { g: 0.3 })], [
    ['De los brazos de la cruz bajan dos sogas gruesas hasta las varas. [curious] Mira cómo se mecen con el paso.', 'From the arms of the cross two thick ropes run down to the bars. Watch them sway with each step.', 'Des bras de la croix, deux grosses cordes descendent jusqu’aux barres. Regardez-les se balancer à chaque pas.'],
    ['En las esquinas, faroles de hierro forjado. En el centro, un monte de claveles rojos.', 'At the corners, lanterns of wrought iron. In the middle, a mound of red carnations.', 'Aux angles, des lanternes de fer forgé. Au centre, un tertre d’œillets rouges.'],
  ]),
  escena('portapasos', ['Quienes lo llevan', 'Those who carry it', 'Ceux qui le portent'], [p(0, 'portapasos', { g: 0.25, corte: true })], [
    ['[warmly] No hay ruedas ni motor. Hay hombros, y horas de camino.', 'There are no wheels and no engine. There are shoulders, and hours of walking.', 'Ni roues ni moteur. Des épaules, et des heures de marche.'],
    ['Los bomberos escoltan al Cristo, con el casco en el brazo.', 'Firefighters escort the Christ, helmet under one arm.', 'Les pompiers escortent le Christ, le casque sous le bras.'],
  ]),
  escena('origen', ['Una promesa', 'A vow', 'Un vœu'], [p(0, 'publico', { g: -0.3, z: [1.05, 0.95], corte: true })], [
    ['[curious] La historia empieza en {1689|mil seiscientos ochenta y nueve}, con un niño enfermo: el hijo del duque de Veragua.', 'The story begins in {1689|sixteen eighty-nine}, with a sick child: the son of the Duke of Veragua.', 'L’histoire commence en {1689|mille six cent quatre-vingt-neuf}, avec un enfant malade : le fils du duc de Veragua.'],
    ['Su curación se atribuyó al Cristo, y dos años después nació la cofradía.', 'His recovery was attributed to the Christ, and two years later the brotherhood was born.', 'Sa guérison fut attribuée au Christ, et deux ans plus tard naquit la confrérie.'],
    ['Se refundó en {1961|mil novecientos sesenta y uno}. Desde entonces, la ciudad madruga para verla.', 'It was refounded in {1961|nineteen sixty-one}. Since then, the city rises early to see it.', 'Elle fut refondée en {1961|mille neuf cent soixante et un}. Depuis, la ville se lève tôt pour la voir.'],
  ]),
  escena('caridad', ['La Caridad', 'La Caridad', 'La Caridad'], [p(0, 'fachada', { g: 0.25, z: [1.05, 0.9], corte: true }), p(1, 'patrona', { g: 0.06, z: [1.1, 0.95], corte: true })], [
    ['La basílica de la Caridad los recibe con la puerta abierta y la fachada encendida.', 'The basilica of La Caridad welcomes them with its door open and its façade alight.', 'La basilique de la Caridad les reçoit, porte ouverte et façade éclairée.'],
    ['[softly] Al fondo está la Patrona de la ciudad, con el Hijo muerto en los brazos.', 'At the far end is the city’s patron, with her dead Son in her arms.', 'Tout au fond, la patronne de la ville, son Fils mort dans les bras.'],
    ['Del interior solo hemos hecho lo que se alcanza a ver desde la calle, muy simplificado.', 'Of the interior we made only what can be seen from the street, much simplified.', 'De l’intérieur, nous n’avons fait que ce qu’on aperçoit de la rue, très simplifié.'],
  ]),
  escena('alba', ['Viene el día', 'Day is coming', 'Le jour vient'], [p(0, 'cupula', { g: 0.3, corte: true }), p(1, 'conjunto', { g: 0.4, z: [0.85, 1.12], corte: true })], [
    ['[slowly] Sobre la cúpula, el cielo empieza a azulear. La luna ya se ha puesto.', 'Above the dome, the sky is turning blue. The moon has already set.', 'Au-dessus de la coupole, le ciel commence à bleuir. La lune s’est déjà couchée.'],
    ['La campana que oyes es cosa nuestra: no sabemos si suena a esta hora.', 'The bell you hear is our own idea: we do not know whether it rings at this hour.', 'La cloche que vous entendez est notre idée : nous ne savons pas si elle sonne à cette heure.'],
    ['[softly] Después de la misa seguirán hasta que amanezca. [whispers] Y la Semana Santa habrá empezado.', 'After Mass they will go on until daybreak. And Holy Week will have begun.', 'Après la messe, ils continueront jusqu’au lever du jour. Et la Semaine sainte aura commencé.'],
  ]),
];
