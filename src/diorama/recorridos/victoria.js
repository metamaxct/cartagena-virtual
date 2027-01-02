// Recorrido guiado de la Cueva Victoria: el cubil, la mina de 1891 y la excavación de hoy. Datos: los de su ficha.
import { vistas, CICLO } from '../victoria-datos.js';
import { escena, planosDe } from '../tomas.js';
const p = planosDe(vistas), h = (s) => [s, CICLO];
export const recorrido = [
  escena('llegada', ['Debajo del monte', 'Under the hill', 'Sous la colline'], [p(0, 'conjunto', { g: 0.35, z: [1.0, 0.78], hora: h(2) })], [
    ['[softly] Cartagena, hace unos novecientos mil años.', 'Cartagena, about {900,000|nine hundred thousand} years ago.', 'Carthagène, il y a environ {900 000|neuf cent mille} ans.'],
    ['Si cortamos este monte por la mitad, debajo hay una cueva. Y dentro, vive *alguien*.', 'If we cut this hill in half, there is a cave underneath. And something lives inside.', 'Si l’on coupe cette colline en deux, il y a une grotte dessous. Et quelqu’un vit dedans.'],
  ]),
  escena('hienas', ['Las dueñas de la casa', 'The owners of the house', 'Les maîtresses de maison'], [p(0, 'cubil', { g: 0.3, z: [1.1, 0.72], hora: h(6) })], [
    ['*Hienas*. Pero no como las de ahora. Estas son gigantes.', 'Hyenas. But not like the ones we know. These are giants.', 'Des hyènes. Mais pas comme celles d’aujourd’hui. Celles-ci sont géantes.'],
    ['Encuentran comida fuera, y se la traen a casa a *trozos*.', 'They find food outside, and they bring it home in pieces.', 'Elles trouvent à manger dehors, et le rapportent chez elles par morceaux.'],
    ['[whispers] Mejor no hacer ruido.', 'We had better not make a noise.', 'Mieux vaut ne pas faire de bruit.'],
  ]),
  escena('huesos', ['Lo que queda de la cena', 'What is left of dinner', 'Les restes du dîner'], [p(0, 'restos', { g: 0.3, z: [1.05, 0.8], hora: h(14) })], [
    ['Por eso el suelo está cubierto de *huesos*. Muchos conservan la marca de sus dientes.', 'That is why the floor is covered with bones. Many still bear the marks of their teeth.', 'Voilà pourquoi le sol est couvert d’os. Beaucoup portent encore la marque de leurs dents.'],
    ['[curious] Hasta hay huesos de *foca*. Y una foca no sube sola hasta aquí.', 'There are even seal bones. And a seal does not climb up here on its own.', 'Il y a même des os de phoque. Et un phoque ne monte pas ici tout seul.'],
  ]),
  escena('mamut', ['El gigante', 'The giant', 'Le géant'], [p(0, 'monte', { g: 0.35, z: [1.12, 0.88], hora: h(18) })], [
    ['Arriba hay un bosque abierto, con charcas. Hace un poco más de fresco que hoy, y llueve *bastante* más.', 'Above there is open woodland, with ponds. It is a little cooler than today, and it rains a good deal more.', 'En haut, un bois clairsemé, avec des mares. Il fait un peu plus frais qu’aujourd’hui, et il pleut bien plus.'],
    ['[awe] Y por él pasa el *mamut*. Un adulto podía medir más de cuatro metros de alto.', 'And through it walks the mammoth. An adult could stand more than four metres tall.', 'Et le mammouth y passe. Un adulte pouvait mesurer plus de quatre mètres de haut.'],
    ['De uno de ellos queda una costilla entera. Mide dos metros y *veinte* centímetros.', 'One of them left us a complete rib. It is two metres and twenty centimetres long.', 'De l’un d’eux, il reste une côte entière. Elle mesure deux mètres vingt.'],
  ]),
  escena('monos', ['Los africanos', 'The Africans', 'Les Africains'], [p(0, 'monos', { g: 0.35, z: [1.12, 0.9], hora: h(24) })], [
    ['¿Y esos de ahí? Son monos. Monos grandes, de los que viven en el *suelo*.', 'And those over there? They are monkeys. Big monkeys that spend the day on the ground.', 'Et ceux-là ? Ce sont des singes. De grands singes qui passent la journée au sol.'],
    ['Su especie es africana. En toda Europa, solo ha aparecido *aquí*.', 'Their species is African. In all of Europe, it has been found only here.', 'Leur espèce est africaine. Dans toute l’Europe, on ne l’a trouvée qu’ici.'],
  ]),
  escena('ciervo', ['Un ciervo nuevo', 'A new deer', 'Un nouveau cerf'], [p(0, 'charca', { g: 0.35, z: [1.14, 0.9], hora: h(28) })], [
    ['Este ciervo enorme tampoco lo conocía nadie. Se describió por primera vez con los huesos de *esta* cueva.', 'Nobody knew this huge deer either. It was first described from the bones in this very cave.', 'Ce cerf énorme, personne ne le connaissait non plus. On l’a décrit grâce aux os de cette grotte.'],
    ['Por eso su nombre científico lleva dentro el de *Cartagena*.', 'That is why its scientific name carries the name of Cartagena.', 'C’est pourquoi son nom scientifique porte celui de Carthagène.'],
  ]),
  escena('llena', ['La cueva desaparece', 'The cave disappears', 'La grotte disparaît'], [p(0, 'llena', { g: 0.3, z: [1.0, 0.86], hora: h(56) })], [
    ['Pasa el tiempo. Barro abajo, huesos en medio, y encima, una costra de *piedra*.', 'Time goes by. Mud at the bottom, bones in the middle, and on top, a crust of stone.', 'Le temps passe. De la boue en bas, des os au milieu, et par-dessus, une croûte de pierre.'],
    ['La cueva se llena casi hasta arriba. La entrada se *cierra*.', 'The cave fills almost to the top. The entrance closes.', 'La grotte se remplit presque jusqu’en haut. L’entrée se ferme.'],
    ['[quietly] Y desde fuera, ya no se *ve* nada.', 'And from outside, there is nothing left to see.', 'Et de l’extérieur, on ne voit plus rien.'],
  ]),
  escena('mina', ['1891', '1891', '1891'], [p(0, 'mina', { g: 0.3, z: [1.0, 0.8], hora: h(91) })], [
    ['Mil ochocientos noventa y uno. En este monte hay hierro y *manganeso*.', 'The year is {1891|eighteen ninety-one}. There is iron and manganese in this hill.', 'Nous sommes en {1891|mille huit cent quatre-vingt-onze}. Cette colline contient du fer et du manganèse.'],
    ['Los mineros no buscan una cueva. Buscan *tierra* que se pueda vender.', 'The miners are not looking for a cave. They are looking for earth they can sell.', 'Les mineurs ne cherchent pas une grotte. Ils cherchent de la terre à vendre.'],
    ['Y sin saberlo, seguramente, bajando detrás del mineral, dieron con *ella*.', 'And most likely, following the ore downwards, they came upon it without knowing.', 'Et sans doute, en suivant le minerai vers le bas, ils sont tombés dessus sans le savoir.'],
  ]),
  escena('frente', ['Huesos muy blancos', 'Very white bones', 'Des os très blancs'], [p(0, 'frente', { g: 0.35, z: [1.14, 0.9], hora: h(102) })], [
    ['En la mina trabajan veintiséis hombres y dieciocho *muchachos*.', 'Twenty-six men and eighteen boys work in this mine.', 'Vingt-six hommes et dix-huit garçons travaillent dans cette mine.'],
    ['Pican, cargan y vuelven a picar. Y entre la tierra roja asoman huesos muy *blancos*.', 'They dig, they carry, and they dig again. And very white bones show through the red earth.', 'Ils piochent, ils chargent, et ils recommencent. Et dans la terre rouge apparaissent des os très blancs.'],
  ]),
  escena('malacate', ['Todo para arriba', 'Everything goes up', 'Tout remonte'], [p(0, 'pozo', { g: 0.25, z: [1.1, 0.9], hora: h(110) }), p(1, 'malacate', { g: 0.35, z: [1.1, 0.9], hora: h(118) })], [
    ['El mineral sube por pozos, con tornos de mano.', 'The ore comes up through shafts, with hand winches.', 'Le minerai remonte par des puits, avec des treuils à bras.'],
    ['Y este de aquí es un *malacate*. Un torno grande, al que da vueltas un animal.', 'And this one is a horse whim. A big winch, turned by an animal.', 'Et voici un manège de mine. Un grand treuil qu’un animal fait tourner.'],
    ['Solo ese año salieron más de tres mil quinientas *toneladas*.', 'In that year alone, more than three thousand five hundred tonnes came out.', 'Rien que cette année-là, plus de trois mille cinq cents tonnes sont sorties.'],
  ]),
  escena('vacia', ['La cueva vuelve', 'The cave comes back', 'La grotte revient'], [p(0, 'vacia', { g: 0.25, z: [1.0, 0.86], hora: h(143) })], [
    ['Y así, capazo a capazo, le fueron devolviendo su *forma*.', 'And so, basket by basket, they gave the cave back its shape.', 'Et ainsi, panier après panier, ils lui ont rendu sa forme.'],
    ['[sighs] Pero con el mineral se fue casi todo. De cada diez partes de tierra con fósiles, se perdieron *ocho*.', 'But nearly everything went with the ore. Of every ten parts of fossil earth, eight were lost.', 'Mais presque tout est parti avec le minerai. Sur dix parts de terre à fossiles, huit ont été perdues.'],
  ]),
  escena('repisa', ['Mira hacia arriba', 'Look up', 'Regarde en haut'], [p(0, 'repisa', { g: 0.3, z: [1.1, 0.9], hora: h(158) })], [
    ['¿Ves esa repisa, a la izquierda? Por ahí iba el suelo *antiguo*. Está a más de ocho metros de altura.', 'See that ledge, on the left? That is where the old floor was. It is more than eight metres up.', 'Tu vois cette corniche, à gauche ? Le sol ancien passait par là. Elle est à plus de huit mètres de haut.'],
    ['Lo demás, todo este *hueco*, lo vació la mina.', 'The rest, all this empty space, was dug out by the mine.', 'Le reste, tout ce vide, c’est la mine qui l’a creusé.'],
  ]),
  escena('andamio', ['Excavar en alto', 'Digging up high', 'Fouiller en hauteur'], [p(0, 'andamio', { g: 0.35, z: [1.14, 0.9], hora: h(164) })], [
    ['Hoy la mejor capa de huesos está pegada a la pared, muy *alta*. Por eso se excava en un andamio.', 'Today the best layer of bones clings to the wall, high up. That is why they dig from a scaffold.', 'Aujourd’hui, la meilleure couche d’os est collée au mur, très haut. On fouille donc sur un échafaudage.'],
    ['Aquí la tierra se ha vuelto piedra. Y aun así, han salido cerca de *cien* especies de animales.', 'Here the earth has turned to stone. Even so, nearly a hundred animal species have come out of it.', 'Ici, la terre est devenue pierre. Et pourtant, près de cent espèces d’animaux en sont sorties.'],
  ]),
  escena('final', ['Lo que hay debajo', 'What lies below', 'Ce qu’il y a dessous'], [p(0, 'entrada', { g: 0.2, z: [1.05, 0.95], hora: h(174) }), p(1, 'hoy', { g: -0.3, z: [0.8, 1.02], hora: h(178) })], [
    ['Una escalera estrecha baja hasta ese mundo *perdido*.', 'A narrow staircase leads down to that lost world.', 'Un escalier étroit descend jusqu’à ce monde perdu.'],
    ['¿Y la costilla del mamut? La encontró un *minero*. Y su familia la guardó.', 'And the mammoth’s rib? A miner found it. And his family kept it.', 'Et la côte du mammouth ? C’est un mineur qui l’a trouvée. Et sa famille l’a gardée.'],
    ['[softly] Alguien, allí abajo, sí se paró a *mirar*.', 'Somebody down there did stop to look.', 'Quelqu’un, là-dessous, s’est bel et bien arrêté pour regarder.'],
  ]),
];
