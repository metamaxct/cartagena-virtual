// Recorrido guiado de la Torre Ciega y su necrópolis. Datos: los de su ficha.
import { vistas, CICLO } from '../ciega-datos.js';
import { escena, planosDe } from '../tomas.js';
const p = planosDe(vistas), h = (s) => [s, CICLO];
export const recorrido = [
  escena('llegada', ['La ciudad de los muertos', 'The city of the dead', 'La cité des morts'], [p(0, 'conjunto', { g: 0.4, z: [1.0, 0.72], hora: h(4) })], [
    ['[softly] Afueras de Carthago Nova, hacia el año veinte.', 'The outskirts of Carthago Nova, around the year {20|twenty}.', 'Aux portes de Carthago Nova, vers l’an {20|vingt}.'],
    ['Los romanos enterraban a los suyos *fuera* de la ciudad, junto a los caminos.', 'The Romans buried their dead outside the city, beside the roads.', 'Les Romains enterraient leurs morts hors de la ville, au bord des routes.'],
    ['Así, cualquiera que pasaba tenía que acordarse de ellos.', 'That way, anyone passing by had to remember them.', 'Ainsi, tous ceux qui passaient devaient se souvenir d’eux.'],
  ]),
  escena('camino', ['El camino de Tarraco', 'The road to Tarraco', 'La route de Tarraco'], [p(0, 'camino', { g: 0.25, z: [1.1, 0.85], hora: h(16) })], [
    ['Por aquí se iba hacia Tarraco, la actual Tarragona.', 'This was the way to Tarraco, today’s Tarragona.', 'Par ici, on allait vers Tarraco, l’actuelle Tarragone.'],
    ['Quien tenía dinero levantaba su tumba lo más cerca posible de la calzada.', 'Those with money built their tombs as close to the road as they could.', 'Les plus riches élevaient leur tombe tout près de la chaussée.'],
    ['Hoy pasa por aquí un barrio entero, con sus coches y sus semáforos.', 'Today a whole neighbourhood stands on this very spot, with all its cars and its traffic lights.', 'Aujourd’hui, il y a ici tout un quartier, avec ses voitures et ses feux.'],
  ]),
  escena('torre', ['La Torre Ciega', 'The Blind Tower', 'La Tour aveugle'], [p(0, 'torre', { g: -0.5, z: [1.12, 0.9], hora: h(26) })], [
    ['Y ninguna se veía tanto como esta.', 'And none stood out like this one.', 'Et aucune ne se voyait autant que celle-ci.'],
    ['Más de once metros, con un cuerpo cuadrado, otro redondo y un remate en media esfera.', 'More than eleven metres tall: a square body, a round one, and half a sphere on top.', 'Plus de onze mètres : un corps carré, un autre rond et une demi-sphère au sommet.'],
    ['[curious] Fíjate bien: ¿por dónde se *entra*?', 'Look closely. Where is the way in?', 'Regarde bien : par où entre-t-on ?'],
  ]),
  escena('nombre', ['Ni puerta ni ventana', 'No door, no window', 'Ni porte ni fenêtre'], [p(0, 'remate', { g: 0.9, z: [1.35, 1.05], hora: h(38) })], [
    ['Por ninguna parte. No tiene puerta, ni ventana, ni un respiradero.', 'Nowhere. There is no door, no window, not even an air vent.', 'Nulle part. Ni porte, ni fenêtre, pas même une bouche d’air.'],
    ['Un documento de mil quinientos noventa y siete ya lo cuenta, y sospecha que dentro hay un *tesoro*.', 'A document from {1597|fifteen ninety-seven} already says so, and suspects there is treasure inside.', 'Un document de {1597|mille cinq cent quatre-vingt-dix-sept} le raconte déjà, et soupçonne qu’elle cache un trésor.'],
    ['[mischievously] En el siglo dieciocho no aguantaron más, y la agujerearon.', 'In the eighteenth century they could wait no longer, and broke a hole in it.', 'Au XVIIIe siècle, n’y tenant plus, on la perça.'],
  ]),
  escena('piedra', ['Piedras del volcán', 'Stones from a volcano', 'Des pierres de volcan'], [p(0, 'reticulado', { g: 0.35, z: [1.1, 0.8], hora: h(48) })], [
    ['La pared parece una red. Los romanos la llamaban obra reticulada.', 'The wall looks like a net. Romans called it reticulate work.', 'Le mur ressemble à un filet. C’est l’appareil réticulé des Romains.'],
    ['Son piedrecitas en rombo, talladas una a una en roca *volcánica* de un cerro cercano.', 'Small stones set in diamonds, each cut from volcanic rock from a nearby hill.', 'De petites pierres en losange, taillées une à une dans la roche volcanique d’une colline voisine.'],
    ['Las esquinas, en cambio, son de caliza clara.', 'The corners, though, are pale limestone.', 'Les angles, eux, sont en calcaire clair.'],
  ]),
  escena('lapida', ['Un nombre en piedra', 'A name in stone', 'Un nom dans la pierre'], [p(0, 'lapida', { g: 0.3, z: [1.1, 0.8], hora: h(58) })], [
    ['La inscripción mira al camino, para que la lean los que pasan.', 'The inscription faces the road, so that passers-by can read it.', 'L’inscription regarde la route, pour que les passants la lisent.'],
    ['Tito Didio, hijo de Publio, de la tribu Cornelia.', 'Titus Didius, son of Publius, of the Cornelia tribe.', 'Titus Didius, fils de Publius, de la tribu Cornelia.'],
    ['Quién fue *exactamente*, no lo sabemos. Y hoy la piedra está tan gastada que ya no se lee.', 'Exactly who he was, we do not know. And today the stone is too worn to read.', 'Qui était-il exactement ? On l’ignore. Et la pierre est si usée qu’elle ne se lit plus.'],
  ]),
  escena('taller', ['El que graba las letras', 'The letter-cutter', 'Le graveur de lettres'], [p(0, 'taller', { g: 0.4, z: [1.1, 0.85], hora: h(68) })], [
    ['Este hombre vive de eso, de escribir nombres para siempre.', 'This man makes his living writing names that will last for ever.', 'Cet homme vit de cela : écrire des noms pour toujours.'],
    ['Cada letra cuesta tiempo y dinero. Por eso muchas palabras se abrevian.', 'Every letter costs time and money. That is why so many words are shortened.', 'Chaque lettre coûte du temps et de l’argent. D’où tant de mots abrégés.'],
  ]),
  escena('calena', ['La hija de Calena', 'Calena’s daughter', 'La fille de Calena'], [p(0, 'calena', { g: 0.5, z: [1.15, 0.85], hora: h(78) })], [
    ['[quietly] No todos eran ricos. Vinuleya Calena había sido esclava.', 'Not everyone was rich. Vinuleia Calena had once been a slave.', 'Tous n’étaient pas riches. Vinuleia Calena avait été esclave.'],
    ['Cuando enterró a su hija, mandó grabar una frase muy corta.', 'When she buried her daughter, she had one short line carved.', 'Quand elle enterra sa fille, elle fit graver une phrase très courte.'],
    ['[sorrowful] Lo hizo como *pudo*, no como hubiera querido.', 'She did it as she could, not as she would have wished.', 'Elle l’a fait comme elle a pu, non comme elle l’aurait voulu.'],
  ]),
  escena('lalo', ['Lalo, setenta y tres', 'Lalus, seventy-three', 'Lalus, soixante-treize ans'], [p(0, 'lalo', { g: 0.4, z: [1.12, 0.88], hora: h(88) })], [
    ['[warmly] Otra lápida recuerda a Lalo. Llegó a los setenta y tres años.', 'Another stone remembers Lalus, who lived to be seventy-three.', 'Une autre pierre rappelle Lalus, qui vécut jusqu’à soixante-treize ans.'],
    ['En aquella época, *muy* pocos podían presumir de tanto.', 'In those days, very few could boast of that.', 'À l’époque, bien peu pouvaient en dire autant.'],
  ]),
  escena('pira', ['La pira', 'The pyre', 'Le bûcher'], [p(0, 'pira', { corte: true, g: -0.4, z: [1.1, 0.9], hora: h(98) })], [
    ['Lo normal entonces era la cremación.', 'At that time, cremation was the custom.', 'À cette époque, la crémation était la coutume.'],
    ['Cuando el fuego se apagaba, la familia recogía las cenizas y las guardaba en una urna.', 'When the fire died down, the family gathered the ashes and placed them in an urn.', 'Une fois le feu éteint, la famille recueillait les cendres dans une urne.'],
  ]),
  escena('fosa', ['Bajo el suelo', 'Under the ground', 'Sous la terre'], [p(0, 'fosa', { corte: true, g: 0.35, z: [1.1, 0.85], hora: h(107) })], [
    ['[awe] Levantamos la tierra. Aquí están.', 'Let us lift the soil. Here they are.', 'Soulevons la terre. Les voici.'],
    ['Unos descansaban bajo una caja de ladrillo. Otros, bajo unas simples *tejas*.', 'Some lay under a brick box. Others, under a few roof tiles.', 'Certains reposaient sous un coffre de brique. D’autres, sous de simples tuiles.'],
    ['Y a veces un tubo llegaba hasta la superficie, para ofrecerles vino.', 'And sometimes a pipe reached the surface, so they could be offered wine.', 'Et parfois un tube montait jusqu’à la surface, pour leur offrir du vin.'],
  ]),
  escena('urnas', ['Vidrio, plomo y barro', 'Glass, lead and clay', 'Verre, plomb et argile'], [p(0, 'urnas', { corte: true, g: 0.5, z: [1.05, 0.8], hora: h(118) })], [
    ['En esta necrópolis han aparecido urnas de vidrio, de plomo y de barro.', 'Glass, lead and clay urns have all been found in this cemetery.', 'On a trouvé dans cette nécropole des urnes de verre, de plomb et d’argile.'],
    ['Y a su lado, platos rojos, frascos de perfume y alguna moneda, por si hacían *falta*.', 'And beside them red dishes, perfume bottles and a few coins, just in case.', 'Et à côté, des plats rouges, des flacons de parfum et quelques pièces, au cas où.'],
  ]),
  escena('banquete', ['Comer con los muertos', 'Dining with the dead', 'Manger avec les morts'], [p(0, 'banquete', { g: 0.45, z: [1.1, 0.85], hora: h(8) })], [
    ['[warmly] ¿Y este banquete? Es otra forma de despedirse.', 'And this feast? It is another way of saying goodbye.', 'Et ce banquet ? C’est une autre façon de dire adieu.'],
    ['La familia volvía a la tumba y comía allí, como si el ausente siguiera a la mesa.', 'The family came back to the tomb and ate there, as if the absent one still had a place at the table.', 'La famille revenait à la tombe et y mangeait, comme si l’absent était encore à table.'],
    ['El duelo se cerraba al noveno día.', 'Mourning ended on the ninth day.', 'Le deuil prenait fin le neuvième jour.'],
  ]),
  escena('final', ['La última en pie', 'The last one standing', 'La dernière debout'], [p(0, 'torre', { g: 0.8, z: [0.9, 1.7], hora: h(22) })], [
    ['Un cronista contó aquí otros diez monumentos. Han desaparecido *todos*.', 'A chronicler counted ten more monuments here. All of them are gone.', 'Un chroniqueur compta ici dix autres monuments. Tous ont disparu.'],
    ['La Torre Ciega sigue en su sitio, entre las calles de hoy.', 'The Blind Tower is still in its place, among the streets of today.', 'La Tour aveugle est toujours à sa place, parmi les rues d’aujourd’hui.'],
    ['[softly] Si pasas por delante, haz lo que ellos pedían: *acuérdate*.', 'If you walk past it, do what they asked: remember.', 'Si tu passes devant, fais ce qu’ils demandaient : souviens-toi.'],
  ]),
];
