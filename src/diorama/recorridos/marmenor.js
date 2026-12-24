// Recorrido guiado del Mar Menor tradicional. Datos: los de su ficha; lo que es deducción se explica allí.
import { vistas, CICLO } from '../marmenor-datos.js';
import { escena, planosDe } from '../tomas.js';
const p = planosDe(vistas), h = (s) => [s, CICLO];
export const recorrido = [
  escena('llegada', ['Un mar pequeño', 'A little sea', 'Une petite mer'], [p(0, 'conjunto', { g: 0.4, z: [1.05, 0.82], hora: h(2) })], [
    ['[warmly] Bienvenidos al Mar Menor. Son los primeros días de septiembre, hacia mil novecientos cincuenta y cinco.', 'Welcome to the Mar Menor, the “lesser sea”. It is early September, around nineteen fifty-five.', 'Bienvenue au bord du Mar Menor, la « petite mer ». Nous sommes début septembre, vers mille neuf cent cinquante-cinq.'],
    ['Esta orilla no existe tal cual. Hemos *juntado* aquí lo que estaba repartido por toda la laguna.', 'This shore does not exist as such. We have gathered here what was scattered all around the lagoon.', 'Ce rivage n’existe pas tel quel. Nous avons réuni ici ce qui était dispersé tout autour de la lagune.'],
  ]),
  escena('balnearios', ['Casas sobre el agua', 'Houses on the water', 'Des maisons sur l’eau'], [p(0, 'balnearios', { g: 0.35, z: [1.12, 0.86], hora: h(12) })], [
    ['La orilla era fangosa y cubría muy poco. Así que el baño se fue mar adentro, sobre pilotes de madera.', 'The shore was muddy and very shallow. So bathing moved out over the water, on wooden piles.', 'Le bord était vaseux et très peu profond. Alors le bain s’avança au large, sur des pilotis de bois.'],
    ['Los llamaban *balnearios*. Su mejor época fue entre mil novecientos cuarenta y cinco y mil novecientos sesenta.', 'They were called balnearios. Their heyday ran from nineteen forty-five to nineteen sixty.', 'On les appelait balnearios. Leur âge d’or dura de mille neuf cent quarante-cinq à mille neuf cent soixante.'],
  ]),
  escena('puerta', ['Prohibido pasar', 'No entry', 'Défense d’entrer'], [p(0, 'puerta', { g: 0.35, z: [1.12, 0.9], hora: h(24) })], [
    ['[curious] Fíjate en la puerta. Es más ancha que la pasarela, para que nadie se colara por los lados.', 'Look at the gate. It is wider than the walkway, so that nobody could slip round the sides.', 'Regardez la porte. Elle est plus large que la passerelle, pour que personne ne se glisse par les côtés.'],
    ['Pero sus listones dejan ver el agua. Cerraba el paso, no la vista.', 'But you can see the water through its slats. It closed the way, not the view.', 'Mais ses lattes laissent voir l’eau. Elle fermait le passage, pas la vue.'],
    ['Cada junio se repintaba todo, y se colgaban esteras y cuerdas nuevas.', 'Every June everything was repainted, and mats and ropes were hung up again.', 'Chaque mois de juin, on repeignait tout et on raccrochait nattes et cordes.'],
  ]),
  escena('casetas', ['Un baño secreto', 'A secret swim', 'Un bain secret'], [p(0, 'casetas', { corte: true, g: 0.25, z: [1.1, 0.9], hora: h(36) })], [
    ['[playfully] Y ahora, el secreto. Quitamos el tejado.', 'And now, the secret. Off comes the roof.', 'Et maintenant, le secret. On enlève le toit.'],
    ['Dentro de cada caseta hay una *trampilla* con su escalerilla. La bañista se cambiaba y bajaba al agua sin que nadie la viera.', 'Inside each cabin there is a hatch with a little ladder. A bather could change and go down into the water unseen.', 'Dans chaque cabine, une trappe et sa petite échelle. La baigneuse se changeait et descendait dans l’eau sans être vue.'],
    ['Las esteras de los bordes la tapaban también por fuera.', 'The mats around the edge hid her from outside as well.', 'Les nattes des bords la cachaient aussi du dehors.'],
  ]),
  escena('pagoda', ['La pagoda', 'The pagoda', 'La pagode'], [p(0, 'pagoda', { g: 0.45, z: [1.15, 0.9], hora: h(47) })], [
    ['Los había de varias formas. Este imita una *pagoda*, con su linterna de celosía arriba.', 'They came in several shapes. This one imitates a pagoda, with a latticed lantern on top.', 'Il y en avait de plusieurs formes. Celui-ci imite une pagode, avec sa lanterne à claire-voie.'],
    ['El techo de cañizo se cambiaba todos los años.', 'The reed awning was replaced every year.', 'L’auvent de roseaux se changeait chaque année.'],
  ]),
  escena('cabina', ['Un barco que no navega', 'A boat that never sails', 'Un bateau qui ne navigue pas'], [p(0, 'cabina', { g: 0.4, z: [1.15, 0.9], hora: h(58) })], [
    ['Y este otro quiere ser un *barco*: ojos de buey, cabos y redes en la barandilla.', 'And this one would like to be a boat: portholes, ropes, and nets along the railing.', 'Et cet autre se rêve en bateau : hublots, cordages et filets sur la rambarde.'],
    ['Decía la tradición que nueve baños daban salud para todo el invierno.', 'Tradition had it that nine baths would keep you healthy all winter.', 'La tradition disait que neuf bains donnaient la santé pour tout l’hiver.'],
    ['[chuckles] Quien andaba con prisa se los daba el mismo día.', 'People in a hurry took several on the same day.', 'Les gens pressés en prenaient plusieurs le même jour.'],
  ]),
  escena('velas', ['Vela latina', 'Lateen sails', 'La voile latine'], [p(0, 'velas', { g: 0.25, z: [1.05, 0.85], hora: h(4) })], [
    ['[excited] ¡Mira esas velas! Son triangulares y cuelgan de un palo inclinado: es la vela *latina*.', 'Look at those sails! They are triangular and hang from a slanting yard: this is the lateen rig.', 'Regardez ces voiles ! Triangulaires, elles pendent d’une vergue inclinée : c’est la voile latine.'],
    ['En mil novecientos sesenta y tres, más de la mitad de las barcas figuraban todavía como de vela y remo.', 'In nineteen sixty-three, more than half of the fishing boats were still listed as sail and oar.', 'En mille neuf cent soixante-trois, plus de la moitié des barques étaient encore inscrites « à voile et à rames ».'],
  ]),
  escena('redes', ['A tirar de la red', 'Hauling the net', 'On remonte le filet'], [p(0, 'redes', { g: 0.4, z: [1.15, 0.9], hora: h(17) })], [
    ['Aquí cobran la red a mano. Salían doradas, lubinas, lenguados, langostinos…', 'Here they haul the net by hand. Up came gilthead bream, sea bass, sole, prawns…', 'Ici, on remonte le filet à la main. On prenait des daurades, des bars, des soles, des crevettes…'],
    ['Y mucho *mújol*, el pez que verás saltar.', 'And plenty of mullet, the fish you will see jumping.', 'Et beaucoup de mulets, le poisson que vous verrez sauter.'],
  ]),
  escena('encanizada', ['El laberinto', 'The maze', 'Le labyrinthe'], [p(0, 'encanizada', { g: 0.4, z: [1.15, 0.88], hora: h(28) })], [
    ['[mischievously] La trampa más lista está al fondo: la *encañizada*, un laberinto de cañas clavado en la salida al Mediterráneo.', 'The cleverest trap lies at the back: the encañizada, a maze of canes planted in the outlet to the Mediterranean.', 'Le piège le plus malin est au fond : l’encañizada, un labyrinthe de roseaux planté dans la passe vers la Méditerranée.'],
    ['En primavera y verano, los peces entran en la laguna. En otoño, cuando quieren salir, quedan atrapados.', 'In spring and summer, the fish come into the lagoon. In autumn, when they want to leave, they are caught.', 'Au printemps et en été, les poissons entrent dans la lagune. En automne, quand ils veulent sortir, ils sont pris.'],
    ['Se usa desde hace al menos seis siglos. Entonces trabajaban cinco; hoy queda una.', 'It has been in use for at least six centuries. Five were working then; today, one is left.', 'On l’utilise depuis au moins six siècles. Il y en avait alors cinq ; il en reste une aujourd’hui.'],
  ]),
  escena('molino', ['Un molino sin harina', 'A mill without flour', 'Un moulin sans farine'], [p(0, 'molino', { corte: true, g: 0.4, z: [1.12, 0.88], hora: h(42) })], [
    ['[curious] ¿Y este molino? No muele nada. Lo que mueve es *agua*.', 'And what about this mill? It grinds nothing. What it moves is water.', 'Et ce moulin ? Il ne moud rien. Ce qu’il déplace, c’est de l’eau.'],
    ['Está hecho como el de Quintín, que sigue en pie en San Pedro del Pinatar.', 'It is modelled on the Quintín mill, which still stands in San Pedro del Pinatar.', 'Il ressemble à celui de Quintín, toujours debout à San Pedro del Pinatar.'],
    ['Ocho velas de lona, y un timón de madera para ponerlo cara al viento.', 'Eight canvas sails, and a wooden tailpole to turn it into the wind.', 'Huit voiles de toile, et une queue en bois pour le tourner face au vent.'],
  ]),
  escena('dentro', ['Dentro del molino', 'Inside the mill', 'Dans le moulin'], [p(0, 'dentro', { corte: true, g: 0.25, z: [1.08, 0.88], hora: h(54) })], [
    ['Lo abrimos. El viento mueve las velas, el eje baja por el centro y las ruedas suben el agua.', 'Let us open it. The wind turns the top, the shaft runs down the middle, and the wheels lift the water.', 'On l’ouvre. Le vent tourne en haut, l’arbre descend au centre et les roues élèvent l’eau.'],
    ['[softly] Cuanto más sopla, más agua sube. Y cuando no sopla, la sal espera.', 'The harder it blows, the more water rises. And when it does not blow, the salt waits.', 'Plus il souffle, plus l’eau monte. Et quand il ne souffle pas, le sel attend.'],
  ]),
  escena('salinas', ['Agua de colores', 'Coloured water', 'L’eau en couleurs'], [p(0, 'salinas', { g: 0.35, z: [1.1, 0.85], hora: h(66) })], [
    ['El agua pasa de charca en charca, y el sol la va espesando durante todo el verano.', 'The water moves from pan to pan, and all summer long the sun thickens it.', 'L’eau passe de bassin en bassin, et tout l’été le soleil l’épaissit.'],
    ['[awe] ¿Por qué se pone *rosa*? Por seres microscópicos que solo prosperan en agua muy salada.', 'Why does it turn pink? Because of microscopic creatures that thrive only in very salty water.', 'Pourquoi devient-elle rose ? À cause d’êtres microscopiques qui ne prospèrent que dans l’eau très salée.'],
  ]),
  escena('cosecha', ['La cosecha blanca', 'The white harvest', 'La récolte blanche'], [p(0, 'cosecha', { g: 0.4, z: [1.15, 0.86], hora: h(76) })], [
    ['Al final queda la *sal*. Se recoge de septiembre a noviembre.', 'In the end, only salt is left. It is gathered from September to November.', 'À la fin, il reste le sel. On le récolte de septembre à novembre.'],
    ['En aquellos años todavía se arrancaba a mano, a pleno sol. Era un trabajo muy duro.', 'In those years it was still broken up by hand, in full sun. It was very hard work.', 'Dans ces années-là, on l’arrachait encore à la main, en plein soleil. Un travail très dur.'],
    ['[softly] Cada montón blanco que ves salió así, paletada a paletada.', 'Every white heap you see was made like that, shovelful by shovelful.', 'Chaque tas blanc que vous voyez s’est fait ainsi, pelletée après pelletée.'],
  ]),
  escena('despedida', ['Lo que se llevó el temporal', 'What the storms took', 'Ce que la tempête emporta'], [p(0, 'conjunto', { g: 0.45, z: [0.8, 1.05], hora: h(8) })], [
    ['[sorrowful] Los temporales de mil novecientos cincuenta y siete y cincuenta y ocho destrozaron la mayoría de los balnearios.', 'Soon afterwards, the storms of nineteen fifty-seven and fifty-eight wrecked most of the balnearios.', 'Peu après, les tempêtes de mille neuf cent cinquante-sept et cinquante-huit détruisirent la plupart des balnearios.'],
    ['Quedan unos pocos. También dos molinos, y quien sigue sacando la vela latina.', 'A few remain. So do two mills, and people who still take their lateen sails out.', 'Il en reste quelques-uns. Et deux moulins, et des gens qui sortent encore leur voile latine.'],
    ['[softly] Quédate un rato. Aquí el agua apenas hace ruido.', 'Stay a while. Here, the water hardly makes a sound.', 'Restez un moment. Ici, l’eau fait à peine de bruit.'],
  ]),
];
