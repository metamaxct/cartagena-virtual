// Recorrido guiado de la dársena del Arsenal: 1754, 1782 y hoy. Datos: los de su ficha.
import { vistas, CICLO } from '../darsena-datos.js';
import { escena, planosDe } from '../tomas.js';
const p = planosDe(vistas), h = (s) => [s, CICLO];
export const recorrido = [
  escena('llegada', ['Un agujero junto al mar', 'A hole beside the sea', 'Un trou au bord de la mer'], [p(0, 'conjunto', { g: 0.4, z: [1.02, 0.7], hora: h(2) })], [
    ['[softly] Mira esto. A un lado, el mar. Al otro, un *agujero*. Y en medio, una valla de palos y barro.', 'Look at this. On one side, the sea. On the other, a hole. And in between, a fence of logs and mud.', 'Regardez. D’un côté, la mer. De l’autre, un trou. Et entre les deux, une barrière de pieux et de boue.'],
    ['Estamos hacia mil setecientos cincuenta y cuatro. Cartagena está construyendo un puerto *dentro* de su puerto.', 'It is about {1754|seventeen fifty-four}. Cartagena is building a harbour inside its harbour.', 'Nous sommes vers {1754|mille sept cent cinquante-quatre}. Carthagène construit un port dans son port.'],
  ]),
  escena('ingeniero', ['El plano', 'The plan', 'Le plan'], [p(0, 'ingeniero', { corte: true, g: 0.45, z: [1.12, 0.84], hora: h(8) })], [
    ['El rey quiere barcos de guerra, y los barcos necesitan una casa: el *Arsenal*. Lo dirige el ingeniero Sebastián Feringán.', 'The king wants warships, and warships need a home: the Arsenal. The engineer in charge is Sebastián Feringán.', 'Le roi veut des navires de guerre, et il leur faut une maison : l’Arsenal. L’ingénieur s’appelle Sebastián Feringán.'],
    ['[chuckles] Sobre el papel es facilísimo. Un *rectángulo*.', 'On paper it could not be easier. It is a rectangle.', 'Sur le papier, rien de plus facile. C’est un rectangle.'],
  ]),
  escena('hondo', ['Diez metros abajo', 'Ten metres down', 'Dix mètres plus bas'], [p(0, 'pozo', { corte: true, g: 0.35, z: [1.12, 0.86], hora: h(14) })], [
    ['El problema está *aquí abajo*. El muelle tiene que pisar suelo firme, y el suelo firme está casi diez metros bajo el agua.', 'The trouble is down here. The quay must stand on firm ground, and firm ground lies almost ten metres below the water.', 'Le problème est ici, en bas. Le quai doit reposer sur un sol ferme, et ce sol est à près de dix mètres sous l’eau.'],
    ['Feringán escribió que no había obra *igual* en Europa. Y no lo decía por presumir. Lo decía preocupado.', 'Feringán wrote that Europe had no other work like it. He was not boasting. He was worried.', 'Feringán écrivit qu’il n’y avait pas d’ouvrage pareil en Europe. Ce n’était pas de l’orgueil. C’était de l’inquiétude.'],
  ]),
  escena('ataguia', ['La barrera', 'The barrier', 'Le barrage'], [p(0, 'ataguia', { corte: true, g: 0.4, z: [1.1, 0.86], hora: h(24) })], [
    ['[curious] ¿Cómo se trabaja debajo del mar? Primero se le *cierra el paso*. Dos filas de troncos, y arcilla bien apretada en medio.', 'How do you work below the sea? First, you shut it out. Two rows of logs, with clay packed tight between them.', 'Comment travailler sous la mer ? D’abord, on lui barre la route. Deux rangées de pieux, et de l’argile tassée entre elles.'],
    ['Eso se llama *ataguía*. Esos puntales de dentro aguantan el empujón del agua.', 'It is called a cofferdam. Those props on the inside hold back the push of the water.', 'Cela s’appelle un batardeau. Ces étais, à l’intérieur, résistent à la poussée de l’eau.'],
  ]),
  escena('bombas', ['Cinco bombas', 'Five pumps', 'Cinq pompes'], [p(0, 'bombas', { corte: true, g: 0.4, z: [1.12, 0.86], hora: h(32) }), p(1, 'manivela', { corte: true, g: 0.4, z: [1.12, 0.88], hora: h(40) })], [
    ['Pero el agua es terca. Brota del suelo, por *todas partes*. Hay que sacarla sin parar.', 'But water is stubborn. It springs from the ground, everywhere. It has to be lifted out without a break.', 'Mais l’eau est têtue. Elle jaillit du sol, de partout. Il faut la retirer sans arrêt.'],
    ['Son bombas de *cadena*. Giras la manivela y la cadena sube el agua por un tubo, como un rosario.', 'These are chain pumps. You turn the crank, and the chain draws the water up a pipe, like beads on a string.', 'Ce sont des pompes à chaîne. On tourne la manivelle, et la chaîne monte l’eau dans un tuyau, comme un chapelet.'],
    ['[sorrowful] Las mueven presos y esclavos. En los diques de al lado, los de condena más larga vivían junto a la bomba. *No salían nunca*.', 'Convicts and slaves turn them. At the dry docks nearby, those with the longest sentences lived by the pump. They never left.', 'Des forçats et des esclaves les tournent. Aux cales voisines, les plus longues peines vivaient à la pompe. Sans sortir.'],
  ]),
  escena('rampa', ['Espuerta a espuerta', 'Basket by basket', 'Panier par panier'], [p(0, 'picos', { corte: true, g: 0.4, z: [1.12, 0.88], hora: h(30) }), p(1, 'rampa', { corte: true, g: 0.4, z: [1.1, 0.86], hora: h(38) })], [
    ['Con el fondo ya seco, a *pico*. Y la tierra, en espuertas, cuesta arriba.', 'Once the bottom is dry, out come the picks. And the earth goes uphill, in baskets.', 'Une fois le fond à sec, au pic. Et la terre remonte la pente dans des paniers.'],
    ['Suben cargados y bajan vacíos. Una vez, y otra, y *otra*.', 'Up with a load, down with nothing. Once, and again, and again.', 'On monte chargé, on descend à vide. Une fois, et encore, et encore.'],
  ]),
  escena('muro', ['El muro', 'The wall', 'Le mur'], [p(0, 'canteros', { corte: true, g: 0.4, z: [1.12, 0.86], hora: h(20) }), p(1, 'muro', { corte: true, g: 0.4, z: [1.1, 0.86], hora: h(30) })], [
    ['Arriba, los canteros dejan cada piedra a su medida. *Miles* de piedras.', 'Up top, the stonecutters shape every block to size. Thousands of blocks.', 'En haut, les tailleurs donnent à chaque pierre sa mesure. Des milliers de pierres.'],
    ['Abajo, el muro crece por escalones. Fíjate bien en él, porque dentro de un rato no se verá *casi nada*.', 'Down here, the wall rises in steps. Take a good look, because soon you will hardly see any of it.', 'En bas, le mur monte par gradins. Regardez-le bien, car bientôt on n’en verra presque plus rien.'],
  ]),
  escena('ponton', ['Cavar bajo el agua', 'Digging under water', 'Creuser sous l’eau'], [p(0, 'ponton', { corte: true, g: 0.45, z: [1.12, 0.86], hora: h(36) })], [
    ['[playfully] ¿Y se secó toda la dársena? ¡Qué va! La mayor parte se cavó *con el agua puesta*.', 'So did they dry out the whole basin? Not at all! Most of it was dug with the water still in.', 'A-t-on asséché tout le bassin ? Pas du tout ! On a creusé presque tout avec l’eau dedans.'],
    ['Desde un pontón, una cuchara enorme rasca el fondo y sube el *fango*. Y vuelta a bajar.', 'From a pontoon, a huge scoop scrapes the bottom and brings up mud. Then down it goes again.', 'Depuis un ponton, une énorme cuillère racle le fond et remonte la vase. Puis elle redescend.'],
  ]),
  escena('agua', ['Que entre el mar', 'Let the sea in', 'Que la mer entre'], [p(0, 'terminada', { corte: true, g: 0.45, z: [0.72, 0.9], hora: h(68.2) })], [
    ['[awe] Enero de mil setecientos *ochenta y dos*. Se cierran las cuentas. Han pasado más de treinta años.', 'January {1782|seventeen eighty-two}. The accounts are closed. More than thirty years have gone by.', 'Janvier {1782|mille sept cent quatre-vingt-deux}. On ferme les comptes. Plus de trente ans ont passé.'],
    ['El agua cubre el muro, piedra a piedra. Todo aquel trabajo *desaparece*.', 'The water covers the wall, stone by stone. All that work disappears.', 'L’eau recouvre le mur, pierre par pierre. Tout ce travail disparaît.'],
    ['Feringán no llegó a verlo. Murió *veinte años* antes, con la obra a medias.', 'Feringán never saw it. He died twenty years earlier, with the work half done.', 'Feringán ne l’a jamais vu. Il était mort vingt ans plus tôt, au milieu des travaux.'],
  ]),
  escena('navio', ['Un navío al muelle', 'A ship at the quay', 'Un vaisseau à quai'], [p(0, 'navio', { corte: true, g: 0.4, z: [1.1, 0.88], hora: h(86) }), p(1, 'muelle', { corte: true, g: 0.4, z: [1.1, 0.9], hora: h(94) })], [
    ['Y para esto era. Un navío de guerra, con sus *setenta y cuatro* cañones, pegado al muelle como si nada.', 'And this is what it was for. A warship with seventy-four guns, lying snug against the quay.', 'Et voilà à quoi cela servait. Un vaisseau de soixante-quatorze canons, collé au quai comme si de rien n’était.'],
    ['Maderas, cuerdas, anclas, barriles. Aquí se arma, se repara y se *vuelve* al mar.', 'Timber, ropes, anchors, barrels. Here a ship is fitted out, mended, and sent back to sea.', 'Du bois, des cordes, des ancres, des barils. Ici on arme, on répare et on repart en mer.'],
  ]),
  escena('hoy', ['El mismo muelle, hoy', 'The same quay, today', 'Le même quai, aujourd’hui'], [p(0, 'hoy', { corte: true, g: 0.4, z: [0.74, 0.95], hora: h(123) }), p(1, 'submarino', { corte: true, g: 0.4, z: [1.1, 0.88], hora: h(132) })], [
    ['[surprised] Y ahora, un salto de más de *doscientos años*. El muelle sigue ahí. Lo que cambia es el barco.', 'And now, a leap of more than two hundred years. The quay is still there. It is the ship that has changed.', 'Et maintenant, un bond de plus de deux cents ans. Le quai est toujours là. C’est le navire qui a changé.'],
    ['Donde amarraban los navíos, hoy amarran *submarinos*. El Arsenal todavía es de la Armada.', 'Where ships of the line once moored, submarines moor today. The Arsenal still belongs to the Navy.', 'Là où s’amarraient les vaisseaux s’amarrent les sous-marins. L’Arsenal appartient toujours à la Marine.'],
  ]),
  escena('fondo', ['Lo que tapa el agua', 'What the water hides', 'Ce que cache l’eau'], [p(0, 'bajo', { corte: true, g: 0.45, z: [1.1, 0.86], hora: h(136) })], [
    ['[mischievously] ¿Quitamos el agua un momento? Ahí lo tienes. El muro de aquellos hombres, *entero*, aguantando.', 'Shall we take the water away for a moment? There it is. The wall those men built, whole, still holding.', 'On retire l’eau un instant ? Le voilà. Le mur de ces hommes, entier, qui tient toujours.'],
    ['Sacar el agua, hacer el muelle, echar los cimientos: eso fue lo caro. Y es lo que *nadie ve*.', 'Pumping, building quays, laying foundations: that is where the money went. And it is the part nobody sees.', 'Pomper, bâtir les quais, poser les fondations : voilà ce qui a coûté cher. Et c’est ce que personne ne voit.'],
  ]),
  escena('reloj', ['Un reloj con mala suerte', 'An unlucky clock', 'Une horloge malchanceuse'], [p(0, 'reloj', { corte: true, g: 0.35, z: [1.14, 0.92], hora: h(142) }), p(1, 'visita', { corte: true, g: 0.35, z: [1.12, 0.92], hora: h(148) }), p(2, 'hoy', { corte: true, g: 0.4, z: [0.74, 1.0], hora: h(155) })], [
    ['La puerta tiene una torre, y la torre un reloj de Londres. Llegó en mil ochocientos sesenta y dos… *roto*.', 'The gate has a tower, and the tower has a clock from London. It arrived in {1862|eighteen sixty-two}… broken.', 'La porte a une tour, et la tour une horloge de Londres. Elle arriva en {1862|mille huit cent soixante-deux}… cassée.'],
    ['[chuckles] Tardaron *cuatro años* en ponerlo en marcha.', 'It took four years to get it up and running.', 'Il fallut quatre ans pour la mettre en marche.'],
    ['[softly] Hoy puedes entrar con visita guiada. Cuando te asomes al muelle, acuérdate: lo mejor está *debajo*.', 'Today you can go in on a guided tour. When you look over the quay, remember: the best part is underneath.', 'Aujourd’hui, on peut entrer en visite guidée. En vous penchant sur le quai, souvenez-vous : le plus beau est dessous.'],
  ]),
];
