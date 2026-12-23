// Recorrido guiado de las Termas del Puerto. Datos: los de su ficha (cuaderno del Barrio del Foro, Pavía, Noguera y Velasco, Séneca). Lo inventado se dice.
import { vistas } from '../termas-datos.js';
import { escena, planosDe } from '../tomas.js';
const p = planosDe(vistas);
export const recorrido = [
  escena('llegada', ['Una tarde de baños', 'An afternoon at the baths', 'Un après-midi aux thermes'], [p(0, 'conjunto', { g: 0.5, z: [1.4, 0.88] })], [
    ['[softly] Hacia el año {90|noventa}, al pie del Molinete.', 'Around the year {90|ninety}, at the foot of the Molinete hill.', 'Vers l’an {90|quatre-vingt-dix}, au pied du Molinete.'],
    ['[happy] Ha terminado la jornada y media ciudad tiene el mismo plan: ir a las *termas*.', 'The working day is over and half the city has the same plan: a visit to the baths.', 'La journée est finie et la moitié de la ville a le même projet : aller aux thermes.'],
    ['[warmly] Aquí uno se lava, sí. [playfully] Pero sobre todo se *encuentra* con los demás.', 'People come to wash, yes. But above all, to meet one another.', 'On s’y lave, certes. Mais surtout, on y retrouve les autres.'],
  ]),
  escena('calle', ['La entrada', 'The entrance', 'L’entrée'], [p(0, 'calle', { g: -0.4 })], [
    ['La puerta da a la calle, entre tiendas y vendedores.', 'The door opens onto the street, among shops and vendors.', 'La porte donne sur la rue, entre boutiques et vendeurs.'],
    ['[curious] Encima se lee «balineum»: baño. [playfully] El rótulo es nuestro; la palabra, muy romana.', 'Above it you can read “balineum”: bath. The sign is ours; the word is very Roman.', 'Au-dessus, on lit « balineum » : bain. L’enseigne est de nous ; le mot, bien romain.'],
    ['[warmly] Dentro se deja la calle, [softly] y a veces también las preocupaciones.', 'Inside, you leave the street behind, and sometimes your worries too.', 'À l’intérieur, on laisse la rue derrière soi, et parfois aussi ses soucis.'],
  ]),
  escena('patio', ['El patio', 'The courtyard', 'La cour'], [p(0, 'patio', { g: 0.4, sobre: 6 })], [
    ['[awe] Al entrar, un gran *patio* con columnas. Es el peristilo.', 'Once inside, a large courtyard with columns. This is the peristyle.', 'En entrant, une grande cour à colonnes. C’est le péristyle.'],
    ['[warmly] El suelo es de ladrillo, puesto en espina de pez. Las columnas, de ladrillo estucado, con capiteles pintados.', 'The floor is brick, laid in a herringbone pattern. The columns are stuccoed brick, with painted capitals.', 'Le sol est en briques posées en arête de poisson. Les colonnes, en brique stuquée, à chapiteaux peints.'],
    ['[happy] Hoy puedes ver ese mismo suelo, en el Barrio del Foro Romano.', 'Today you can still see that very floor, in the Roman Forum district.', 'Aujourd’hui, vous pouvez encore voir ce même sol, dans le quartier du Forum romain.'],
  ]),
  escena('pelota', ['El juego de pelota', 'The ball game', 'Le jeu de balle'], [p(0, 'pelota', { g: 0.35, sobre: 7 })], [
    ['[excited] Antes del agua, ejercicio. Tres amigos juegan a la pelota.', 'Before the water, some exercise. Three friends are playing ball.', 'Avant l’eau, un peu d’exercice. Trois amis jouent à la balle.'],
    ['[playfully] Séneca vivió encima de unos baños, en otra ciudad, y se quejaba del *ruido*.', 'Seneca lived above some baths, in another city, and complained about the noise.', 'Sénèque logea au-dessus de bains, dans une autre ville, et se plaignait du bruit.'],
    ['Golpes, resoplidos, vendedores a gritos [short pause] y el que canta mientras se baña.', 'Thuds, grunts, shouting vendors and the man who sings in the bath.', 'Des coups, des ahans, des vendeurs qui crient, et celui qui chante dans son bain.'],
  ]),
  escena('diosa', ['La diosa', 'The goddess', 'La déesse'], [p(0, 'diosa', { g: 0.35 })], [
    ['[awe] Al fondo, entre dos columnas de travertino rojo, preside una *diosa*.', 'At the far end, between two columns of red travertine, a goddess presides.', 'Au fond, entre deux colonnes de travertin rouge, trône une déesse.'],
    ['[warmly] Lleva el cuerno de la abundancia. Es casi lo único que se conoce de la estatua.', 'She carries the horn of plenty. It is almost all we know of the statue.', 'Elle porte la corne d’abondance. C’est presque tout ce que l’on connaît de la statue.'],
    ['[softly] A quién representaba, sigue siendo un misterio.', 'Whom she represented is still a mystery.', 'Qui elle représentait reste un mystère.'],
  ]),
  escena('frigidarium', ['La sala fría', 'The cold room', 'La salle froide'], [p(0, 'frigidarium', { g: 0.2, z: [1.08, 0.9], sobre: 10, corte: true })], [
    ['La sala *fría*. Aquí se empieza, y aquí se acaba.', 'The cold room. This is where you begin, and where you end.', 'La salle froide. C’est ici que l’on commence, et que l’on finit.'],
    ['Tres escalones bajan a la piscina. [excited] El primero que entra, *grita*.', 'Three steps lead down to the pool. The first one in lets out a shout.', 'Trois marches descendent au bassin. Le premier qui entre pousse un cri.'],
    ['[warmly] El agua fría cierra los poros y despierta a cualquiera. [happy] Luego toca entrar en calor.', 'Cold water closes the pores and wakes anyone up. Then it is time to get warm.', 'L’eau froide resserre les pores et réveille n’importe qui. Ensuite, il faut se réchauffer.'],
  ]),
  escena('masaje', ['Aceite y masaje', 'Oil and massage', 'Huile et massage'], [p(0, 'masaje', { g: 0.3, sobre: 5, corte: true })], [
    ['[softly] En la sala templada, el cuerpo se acostumbra. Aceite, manos expertas y ningún reloj.', 'In the warm room, the body adjusts. Oil, expert hands and no hurry at all.', 'Dans la salle tiède, le corps s’habitue. De l’huile, des mains expertes et aucune hâte.'],
    ['[warmly] Las puertas entre las salas no están enfrentadas. Así no se escapa el calor.', 'The doors between rooms do not face each other. That way the heat does not escape.', 'Les portes entre les salles ne se font pas face. Ainsi, la chaleur ne s’échappe pas.'],
    ['[playfully] Un detalle pequeño, de arquitecto que sabe lo que cuesta la leña.', 'A small detail, from an architect who knows the price of firewood.', 'Un petit détail, d’un architecte qui sait ce que coûte le bois.'],
  ]),
  escena('hipocausto', ['El secreto del suelo', 'The secret of the floor', 'Le secret du sol'], [p(0, 'hipocausto', { g: 0.4, sobre: 5 })], [
    ['[curious] ¿Y el calor? [warmly] Hemos quitado un trozo de suelo para que lo veas.', 'And the heat? We have removed part of the floor so that you can see.', 'Et la chaleur ? Nous avons retiré un morceau du sol pour vous la montrer.'],
    ['El pavimento descansa sobre pilares de ladrillo. Por debajo corre el aire caliente.', 'The floor rests on brick pillars. Beneath it runs hot air.', 'Le sol repose sur des piles de brique. Dessous circule l’air chaud.'],
    ['Y sube por dentro de las paredes, que están *huecas*. [awe] Calefacción central, hace casi dos mil años.', 'And it rises inside the walls, which are hollow. Central heating, almost two thousand years ago.', 'Et il monte dans les murs, qui sont creux. Le chauffage central, il y a près de deux mille ans.'],
  ]),
  escena('caldarium', ['La sala caliente', 'The hot room', 'La salle chaude'], [p(0, 'caldarium', { g: 0.2, z: [1.08, 0.88], sobre: 5, corte: true })], [
    ['[softly] La sala caliente. Vapor, luz que entra por la ventana y nadie con ganas de salir.', 'The hot room. Steam, light through the window and nobody wanting to leave.', 'La salle chaude. De la vapeur, la lumière par la fenêtre et personne n’a envie de sortir.'],
    ['[warmly] Los arqueólogos conocen solo una parte: casi toda sigue bajo la calle Honda.', 'Archaeologists know only part of it: most still lies beneath Calle Honda.', 'Les archéologues n’en connaissent qu’une partie : presque tout est encore sous la rue Honda.'],
    ['[whispers] Cada día la gente pasa por encima [short pause] sin saberlo.', 'Every day people walk over it without knowing.', 'Chaque jour, des gens marchent dessus sans le savoir.'],
  ]),
  escena('sudatio', ['La sauna', 'The sauna', 'Le sauna'], [p(0, 'sudatio', { g: 0.2, z: [1.1, 0.95], sobre: 5, corte: true })], [
    ['[playfully] Y para los más valientes, la *sauna*. Aire seco, piedras calientes y conversación corta.', 'And for the bravest, the sauna. Dry air, hot stones and brief conversation.', 'Et pour les plus courageux, le sauna. Air sec, pierres chaudes et conversation brève.'],
    ['[warmly] Se aguanta un rato, se suda [short pause] [playfully] y se vuelve corriendo a la sala fría.', 'You bear it for a while, you sweat, and you run back to the cold room.', 'On tient un moment, on transpire, et l’on retourne en courant à la salle froide.'],
  ]),
  escena('horno', ['Los que no se bañan', 'Those who do not bathe', 'Ceux qui ne se baignent pas'], [p(0, 'horno', { g: 0.35, sobre: 5 })], [
    ['[sorrowful] Todo ese bienestar tiene otra cara. Está detrás, junto a la calle.', 'All that comfort has another side. It is round the back, by the street.', 'Tout ce bien-être a un revers. Il se trouve derrière, côté rue.'],
    ['[warmly] Aquí alguien alimenta el horno, palada a palada, para que el agua no se enfríe.', 'Here someone feeds the furnace, shovel by shovel, so that the water never cools.', 'Ici, quelqu’un nourrit le four, pelletée après pelletée, pour que l’eau ne refroidisse pas.'],
    ['[softly] Las termas funcionaban gracias a gente que casi nadie *veía*.', 'The baths worked thanks to people whom hardly anyone saw.', 'Les thermes fonctionnaient grâce à des gens que presque personne ne voyait.'],
  ]),
  escena('despedida', ['Cuando se apagó el fuego', 'When the fire went out', 'Quand le feu s’éteignit'], [p(0, 'conjunto', { g: -0.9, z: [0.75, 1.15] })], [
    ['Con el tiempo hubo cambios: se abrió una taberna, y alguien pintó en ella un cazador.', 'Changes came with time: a tavern opened, and someone painted a hunter inside.', 'Avec le temps, il y eut des changements : une taverne ouvrit, et l’on y peignit un chasseur.'],
    ['[slowly] Hasta que un día el horno se apagó [short pause] y la ciudad siguió creciendo por encima.', 'Until one day the furnace went cold, and the city went on growing above it.', 'Jusqu’au jour où le four s’éteignit, et la ville continua de pousser par-dessus.'],
    ['[happy] Hoy se puede volver a pasear por su patio. [playfully] Solo falta el agua.', 'Today you can walk through its courtyard once again. Only the water is missing.', 'Aujourd’hui, on peut de nouveau se promener dans sa cour. Il ne manque que l’eau.'],
  ]),
];
