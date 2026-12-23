// Recorrido guiado de las Casas con patio. Datos: los de su ficha (X Jornadas de Arqueología Regional, Orihuela, Museo Siyâsa). Lo inventado se dice.
import { vistas } from '../casas-datos.js';
import { escena, planosDe } from '../tomas.js';
const p = planosDe(vistas);
export const recorrido = [
  escena('llegada', ['Un barrio sobre otro mundo', 'A quarter on top of another world', 'Un quartier sur un autre monde'], [p(0, 'conjunto', { g: 0.5, z: [1.45, 0.9] })], [
    ['[softly] Hacia el año {1200|mil doscientos}, en la ladera de la Concepción.', 'Around the year {1200|twelve hundred}, on the slope of the Concepción hill.', 'Vers l’an {1200|mille deux cents}, sur le versant de la Concepción.'],
    ['[warmly] Cuatro casas, una calle y la vida de *cada* día.', 'Four houses, one street and everyday life.', 'Quatre maisons, une rue et la vie de tous les jours.'],
    ['[whispers] Y debajo, un secreto que nadie recuerda ya.', 'And beneath, a secret that nobody remembers any more.', 'Et dessous, un secret dont plus personne ne se souvient.'],
  ]),
  escena('teatro', ['El secreto', 'The secret', 'Le secret'], [p(0, 'teatro', { g: 0.3 })], [
    ['[surprised] Mira el corte del terreno. Esos escalones de piedra son las gradas del *Teatro* Romano.', 'Look at the cut in the ground. Those stone steps are the seating of the Roman Theatre.', 'Regardez la coupe du terrain. Ces marches de pierre sont les gradins du Théâtre romain.'],
    ['[warmly] Donde antes se sentaban miles de personas, [playfully] ahora se barre, se cocina y se duerme.', 'Where thousands of people once sat, people now sweep, cook and sleep.', 'Là où s’asseyaient des milliers de personnes, on balaie, on cuisine et l’on dort.'],
    ['[warmly] Los arqueólogos encontraron este barrio justo encima. La profundidad que ves es aproximada.', 'Archaeologists found this quarter right on top. The depth you see is approximate.', 'Les archéologues ont trouvé ce quartier juste au-dessus. La profondeur montrée est approximative.'],
  ]),
  escena('calle', ['La calle', 'The street', 'La rue'], [p(0, 'calle', { g: 0.1, z: [1.3, 0.85] })], [
    ['[softly] La calle es estrecha y casi muda. Muros altos, pocas ventanas.', 'The street is narrow and almost silent. High walls, few windows.', 'La rue est étroite et presque muette. De hauts murs, peu de fenêtres.'],
    ['[playfully] Los escalones salvan la cuesta; el burro ya se los sabe de *memoria*.', 'The steps deal with the slope; the donkey knows them by heart.', 'Les marches rattrapent la pente ; l’âne les connaît par cœur.'],
    ['[curious] No es descuido. Es intimidad: [softly] lo bonito se guarda dentro.', 'It is not neglect. It is privacy: beauty is kept inside.', 'Ce n’est pas de la négligence. C’est de l’intimité : le beau se garde à l’intérieur.'],
  ]),
  escena('zaguan', ['Entrar sin ver', 'Entering without seeing', 'Entrer sans voir'], [p(0, 'zaguan', { g: 0.3, sobre: 4 }), p(1, 'cuadra', { g: 0.2 })], [
    ['La entrada hace un *quiebro*. Así, con la puerta abierta, nadie ve el patio desde fuera.', 'The entrance takes a turn. So even with the door open, nobody sees the courtyard from outside.', 'L’entrée fait un coude. Ainsi, même porte ouverte, personne ne voit la cour du dehors.'],
    ['Al lado, la cuadra, con su propia puerta para los burros.', 'Next to it, the stable, with its own door for the donkeys.', 'À côté, l’écurie, avec sa propre porte pour les ânes.'],
    ['[playfully] Y muy cerca de la puerta, la letrina. En las casas grandes de la región estaba ahí.', 'And close to the door, the latrine. In the region’s large houses, that was its place.', 'Et tout près de la porte, les latrines. Dans les grandes maisons de la région, elles étaient là.'],
  ]),
  escena('portico', ['El patio', 'The courtyard', 'La cour'], [p(0, 'portico', { g: 0.4, sobre: 3 })], [
    ['[awe] Y de pronto, la *luz*. Un patio con alberca y jardín hundido.', 'And suddenly, light. A courtyard with a pool and a sunken garden.', 'Et soudain, la lumière. Une cour avec un bassin et un jardin en contrebas.'],
    ['[happy] Toda la casa mira hacia aquí. El patio da aire, agua, luz [short pause] y conversación.', 'The whole house looks this way. The courtyard gives air, water, light and conversation.', 'Toute la maison regarde par ici. La cour donne l’air, l’eau, la lumière et la conversation.'],
    ['[warmly] En Siyasa, en Cieza, se excavaron *diecinueve* casas de esta época. De ellas hemos aprendido casi todo.', 'At Siyasa, in Cieza, nineteen houses of this period were excavated. They taught us almost everything.', 'À Siyasa, à Cieza, on a fouillé dix-neuf maisons de cette époque. Elles nous ont presque tout appris.'],
  ]),
  escena('salon', ['El salón', 'The hall', 'Le salon'], [p(0, 'salon', { g: 0.3 })], [
    ['El salón se pone casi siempre al norte, mirando al sol del invierno.', 'The hall is almost always on the north side, facing the winter sun.', 'Le salon est presque toujours au nord, tourné vers le soleil d’hiver.'],
    ['[happy] Puerta doble, arcos de yeso y alfombras. Aquí se recibe a las visitas.', 'A double door, plaster arches and rugs. This is where guests are received.', 'Double porte, arcs de plâtre et tapis. C’est ici qu’on reçoit les visiteurs.'],
    ['[warmly] A los lados, tras un arco, las alcobas: una cama en alto y una cortina.', 'At each end, behind an arch, the sleeping alcoves: a raised bed and a curtain.', 'Aux extrémités, derrière un arc, les alcôves : un lit surélevé et un rideau.'],
  ]),
  escena('cocina', ['La cocina', 'The kitchen', 'La cuisine'], [p(0, 'cocina', { g: 0.35 })], [
    ['En la cocina, una mujer amasa y otra vigila el fuego. No hay chimenea: [playfully] el humo sale como puede.', 'In the kitchen, one woman kneads and another watches the fire. There is no chimney: the smoke finds its own way.', 'À la cuisine, une femme pétrit et une autre surveille le feu. Pas de cheminée : la fumée sort comme elle peut.'],
    ['[softly] Pan, aceite, legumbres. Aquí empieza y acaba el día.', 'Bread, oil, pulses. The day begins and ends here.', 'Du pain, de l’huile, des légumes secs. C’est ici que le jour commence et finit.'],
    ['[warmly] La alacena, el banco, las tinajas del agua: [short pause] todo tiene su sitio.', 'The cupboard, the bench, the water jars: everything has its place.', 'Le placard, le banc, les jarres d’eau : chaque chose a sa place.'],
  ]),
  escena('algorfa', ['El piso de arriba', 'Upstairs', 'À l’étage'], [p(0, 'algorfa', { g: 0.35, sobre: 4 })], [
    ['[playfully] Arriba, una galería de madera para ver sin ser visto.', 'Upstairs, a wooden gallery to see without being seen.', 'En haut, une galerie de bois pour voir sans être vu.'],
    ['[awe] Desde el terrado se ven los demás terrados, uno tras otro, bajando hacia el puerto.', 'From the rooftop you see the other rooftops, one after another, down towards the harbour.', 'Du toit-terrasse, on voit les autres toits, l’un après l’autre, descendre vers le port.'],
    ['[warmly] Es una solución posible: muchas casas de Siyasa tuvieron segundo piso.', 'It is one possible solution: many houses at Siyasa had an upper floor.', 'C’est une solution possible : beaucoup de maisons de Siyasa avaient un étage.'],
  ]),
  escena('taller', ['La casa del telar', 'The loom house', 'La maison au métier à tisser'], [p(0, 'taller', { g: 0.3, sobre: 4 }), p(2, 'naranjo', { g: 0.3 })], [
    ['En la casa de al lado se trabaja. El telar golpea, la lana espera en ovillos de colores.', 'Next door, people are at work. The loom beats, the wool waits in coloured balls.', 'Dans la maison voisine, on travaille. Le métier bat, la laine attend en pelotes de couleur.'],
    ['[playfully] Quién vivía en cada casa, no lo sabemos. Los oficios los hemos repartido nosotros.', 'Who lived in each house, we do not know. We have shared out the trades.', 'Qui vivait dans chaque maison, nous l’ignorons. C’est nous qui avons réparti les métiers.'],
    ['[softly] Pero bajo un naranjo como este, alguien tendió su ropa al sol.', 'But under an orange tree like this, someone hung their clothes in the sun.', 'Mais sous un oranger comme celui-ci, quelqu’un a étendu son linge au soleil.'],
  ]),
  escena('pozo', ['El pozo y el esparto', 'The well and the esparto', 'Le puits et le sparte'], [p(0, 'pozo', { g: 0.35, sobre: 4 }), p(2, 'esparto', { g: 0.3 })], [
    ['[happy] Al otro lado de la calle, dos vecinas charlan junto al pozo, bajo la parra.', 'Across the street, two neighbours chat by the well, under the vine.', 'De l’autre côté de la rue, deux voisines bavardent près du puits, sous la treille.'],
    ['[playfully] El pozo ahorra viajes, y de paso trae *noticias*.', 'The well saves trips, and brings the news as well.', 'Le puits évite des trajets, et apporte aussi les nouvelles.'],
    ['[warmly] Y los hombres trenzan esparto, la planta que daba nombre a la ciudad.', 'And the men are braiding esparto, the plant that gave the city its name.', 'Et les hommes tressent le sparte, la plante qui donnait son nom à la ville.'],
  ]),
  escena('obras', ['Una casa a medias', 'A half-built house', 'Une maison inachevée'], [p(0, 'obras', { g: 0.3, sobre: 3 }), p(1, 'tapial', { g: 0.3 }), p(2, 'techo', { g: 0.3 })], [
    ['[playfully] La cuarta casa está en *obras*, y así te enseña cómo se hacían las demás.', 'The fourth house is under construction, so it shows you how the others were made.', 'La quatrième maison est en chantier, et montre ainsi comment on bâtissait les autres.'],
    ['[warmly] Paredes de tierra apisonada dentro de un cajón de tablas.', 'Walls of earth, rammed inside a box of planks.', 'Des murs de terre, tassée dans un coffrage de planches.'],
    ['Encima, vigas, cañas y una capa de barro. Eso es un terrado.', 'On top, beams, reeds and a layer of mud. That is a flat roof.', 'Au-dessus, des poutres, des roseaux et une couche de terre. Voilà un toit-terrasse.'],
  ]),
  escena('despedida', ['Capas', 'Layers', 'Des couches'], [p(0, 'conjunto', { g: -0.9, z: [0.8, 1.25] })], [
    ['[sorrowful] También este barrio desapareció, y otros se levantaron encima.', 'This quarter disappeared too, and others rose on top of it.', 'Ce quartier disparut à son tour, et d’autres s’élevèrent par-dessus.'],
    ['[happy] Cuando se excavó el Teatro, volvieron a aparecer los *patios*.', 'When the Theatre was excavated, the courtyards came to light again.', 'Quand on fouilla le Théâtre, les cours réapparurent.'],
    ['[slowly] En Cartagena, cada casa tiene *otra* debajo.', 'In Cartagena, every house has another one beneath.', 'À Carthagène, chaque maison en a une autre dessous.'],
  ]),
];
