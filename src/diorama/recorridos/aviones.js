// Recorrido guiado de la Cueva de los Aviones, hace unos 115.000 años. Datos: los de su ficha.
import { vistas, CICLO } from '../aviones-datos.js';
import { escena, planosDe } from '../tomas.js';
const p = planosDe(vistas), h = (s) => [s, CICLO];
export const recorrido = [
  escena('llegada', ['Antes de todo', 'Before everything', 'Avant tout'], [p(0, 'conjunto', { g: 0.4, z: [1.0, 0.76], hora: h(2) })], [
    ['[softly] Cartagena, hace unos ciento quince mil años.', 'Cartagena, about {115,000|a hundred and fifteen thousand} years ago.', 'Carthagène, il y a environ {115 000|cent quinze mille} ans.'],
    ['No hay ciudad. No hay puerto. Ni siquiera hay gente como *nosotros*.', 'There is no city. There is no harbour. There are not even people like us.', 'Pas de ville. Pas de port. Il n’y a même pas de gens comme nous.'],
    ['[curious] Pero mira: en esa cueva, alguien ha encendido un *fuego*.', 'But look: in that cave, someone has lit a fire.', 'Mais regarde : dans cette grotte, quelqu’un a allumé un feu.'],
  ]),
  escena('cueva', ['Los de la cueva', 'The cave people', 'Ceux de la grotte'], [p(0, 'cueva', { g: 0.3, z: [1.1, 0.84], hora: h(14) })], [
    ['Son *neandertales*. Frente baja, nariz ancha, cuerpo fuerte.', 'They are Neanderthals. Low forehead, broad nose, strong body.', 'Ce sont des Néandertaliens. Front bas, nez large, corps solide.'],
    ['Vivieron por toda Europa mucho antes de que llegáramos *nosotros*.', 'They lived all over Europe long before we arrived.', 'Ils ont vécu dans toute l’Europe bien avant notre arrivée.'],
    ['Hoy llamamos a este sitio Cueva de los Aviones. Está junto a la entrada del puerto.', 'Today we call this place Cueva de los Aviones, the Cave of the Planes. It lies by the harbour mouth.', 'Aujourd’hui, on l’appelle Cueva de los Aviones, la grotte des Avions. Elle est à l’entrée du port.'],
  ]),
  escena('playa', ['Una playa de piedra', 'A beach of stone', 'Une plage de pierre'], [p(0, 'playa', { g: 0.35, z: [1.1, 0.86], hora: h(26) })], [
    ['Fíjate en el suelo de la entrada: cantos y conchas pegados, duros como la roca.', 'Look at the ground by the entrance: pebbles and shells stuck together, as hard as rock.', 'Regarde le sol à l’entrée : des galets et des coquillages collés, durs comme la roche.'],
    ['Era una playa. El mar llegaba hasta aquí dentro, y acaba de *retirarse*.', 'It used to be a beach. The sea reached right in here, and it has only just drawn back.', 'C’était une plage. La mer arrivait jusqu’ici, et elle vient à peine de se retirer.'],
    ['[mischievously] Bueno, hace unos miles de años.', 'Well, I say only just. A few thousand years ago.', 'Enfin, il y a quelques milliers d’années.'],
  ]),
  escena('marisqueo', ['Meses de frío', 'The cold months', 'Les mois froids'], [p(0, 'marisqueo', { g: 0.35, z: [1.12, 0.86], hora: h(38) })], [
    ['Es temporada de marisco. ¿Cómo lo sabemos? Por las propias *conchas*.', 'It is shellfish season. How do we know? From the shells themselves.', 'C’est la saison des fruits de mer. Comment le sait-on ? Grâce aux coquillages eux-mêmes.'],
    ['Al crecer, guardan la temperatura del agua. Son un termómetro de hace cien mil años.', 'As they grow, they record how warm the water was. They are thermometers a hundred thousand years old.', 'En grandissant, ils gardent la température de l’eau. Ce sont des thermomètres vieux de cent mille ans.'],
    ['Y dicen que casi todo se cogía entre noviembre y *abril*.', 'And they tell us that nearly everything was gathered between November and April.', 'Et ils disent que presque tout était ramassé entre novembre et avril.'],
  ]),
  escena('lapas', ['Las grandes', 'The big ones', 'Les grosses'], [p(0, 'lapas', { g: 0.3, z: [1.08, 0.88], hora: h(52), ancho: 1 })], [
    ['Buscan lapas y caracolillos, y escogen los *grandes*. Los pequeños se quedan en la roca.', 'They look for limpets and sea snails, and they pick the big ones. The small ones stay on the rock.', 'Ils cherchent des patelles et des bigorneaux, et choisissent les gros. Les petits restent sur le rocher.'],
    ['[chuckles] Igual que haría cualquiera.', 'Just as anyone would, with an empty stomach.', 'Comme n’importe qui.'],
  ]),
  escena('lumbre', ['La comida', 'The meal', 'Le repas'], [p(0, 'lumbre', { g: 0.35, z: [1.08, 0.88], hora: h(64), ancho: 1 }), p(1, 'comida', { g: 0.3, z: [1.05, 0.92], hora: h(70), ancho: 1 })], [
    ['[warmly] Alrededor del fuego se come, se habla y se entra en calor.', 'Around the fire they eat, they talk and they get warm.', 'Autour du feu, on mange, on parle et on se réchauffe.'],
    ['Y el suelo se va llenando de conchas. Gracias a esa *basura* sabemos qué comían.', 'And the floor slowly fills with shells. Thanks to that rubbish, we know what they ate.', 'Et le sol se couvre peu à peu de coquillages. Grâce à ces déchets, nous savons ce qu’ils mangeaient.'],
    ['No todo viene del mar. Aquí quedaron también restos de caballo, de cabra y de *conejo*.', 'Not everything comes from the sea. Remains of horse, goat and rabbit were left here too.', 'Tout ne vient pas de la mer. On a retrouvé ici des restes de cheval, de chèvre et de lapin.'],
  ]),
  escena('orilla', ['Conchas vacías', 'Empty shells', 'Des coquillages vides'], [p(0, 'orilla', { g: 0.35, z: [1.1, 0.86], hora: h(80) })], [
    ['[curious] Pero estos no buscan comida. Recogen conchas *vacías*.', 'But these are not after food. They are picking up empty shells.', 'Mais ceux-ci ne cherchent pas à manger. Ils ramassent des coquillages vides.'],
    ['¿Para qué quieres una concha que no se come?', 'What would you want with a shell you cannot eat?', 'À quoi bon un coquillage qui ne se mange pas ?'],
  ]),
  escena('agujero', ['Un agujero', 'A hole', 'Un trou'], [p(0, 'agujero', { g: 0.3, z: [1.08, 0.9], hora: h(90), ancho: 1 })], [
    ['Esta tiene un agujero. Lo ha hecho la *naturaleza*, no una mano.', 'This one has a hole. Nature made it, not a hand.', 'Celui-ci a un trou. C’est la nature qui l’a fait, pas une main.'],
    ['Pero alguien la vio, le gustó… y se la llevó a casa.', 'But someone saw it, liked it… and took it home.', 'Mais quelqu’un l’a vu, l’a aimé… et l’a emporté chez lui.'],
    ['[playfully] ¿No has hecho *tú* lo mismo alguna vez?', 'Have you never done the very same thing, on some beach or other?', 'N’as-tu jamais fait la même chose, un jour, sur une plage ?'],
  ]),
  escena('colgantes', ['Para lucir', 'To be seen', 'Pour être vu'], [p(0, 'colgantes', { g: 0.3, z: [1.08, 0.9], hora: h(100), ancho: 1 })], [
    ['En la cueva aparecieron tres conchas así. Quienes las estudiaron creen que eran *colgantes*.', 'Three shells like this were found in the cave. Those who studied them believe they were pendants.', 'Dans la grotte, on a trouvé trois coquillages percés. Ceux qui les ont étudiés pensent à des pendentifs.'],
    ['Eran de moluscos que viven más hondo. No se cogían para *comer*.', 'They came from molluscs that live in deeper water. They were not gathered to eat.', 'Ils venaient de mollusques qui vivent plus au fond. On ne les ramassait pas pour les manger.'],
    ['Y una guardaba todavía un resto de color *rojo*.', 'And one of them still held a trace of red.', 'Et l’un d’eux gardait encore une trace de rouge.'],
  ]),
  escena('mezcla', ['Rojo que brilla', 'Red that glitters', 'Un rouge qui brille'], [p(0, 'mezcla', { g: 0.3, z: [1.06, 0.9], hora: h(112), ancho: 1 })], [
    ['Otra concha sirvió de cuenco. Dentro había polvo rojo, mezclado con trocitos de *pirita* molida.', 'Another shell served as a bowl. Inside was red powder, mixed with tiny pieces of ground pyrite.', 'Un autre coquillage servait de bol. Dedans, de la poudre rouge, mêlée à de petits grains de pyrite.'],
    ['Recién molida, la pirita brilla. [awe] Rojo con *purpurina*, hace más de cien mil años.', 'Freshly ground, pyrite sparkles. Red with glitter, more than a hundred thousand years ago.', 'Fraîchement moulue, la pyrite brille. Du rouge à paillettes, il y a plus de cent mille ans.'],
  ]),
  escena('bolsa', ['Un puñado de amarillo', 'A handful of yellow', 'Une poignée de jaune'], [p(0, 'bolsa', { corte: true, g: 0.3, z: [1.06, 0.9], hora: h(124), ancho: 1 })], [
    ['También apareció un montón de terrones *amarillos*, todos juntos.', 'A heap of yellow lumps was found as well, all together.', 'On a aussi trouvé un tas de petites mottes jaunes, toutes ensemble.'],
    ['Como si hubieran estado en una bolsa. La bolsa se pudrió; el color sigue ahí.', 'As if they had been in a bag. The bag rotted away; the colour is still there.', 'Comme si elles avaient été dans un sac. Le sac a pourri ; la couleur est toujours là.'],
  ]),
  escena('pintura', ['Sobre la piel', 'On the skin', 'Sur la peau'], [p(0, 'pintura', { g: 0.35, z: [1.08, 0.88], hora: h(134), ancho: 1 })], [
    ['¿Y para qué tanto color? Quizá, para la *piel*.', 'And why so much colour? Perhaps, for the skin.', 'Et pourquoi tant de couleur ? Peut-être pour la peau.'],
    ['Un hueso de caballo, acabado en punta, tenía pigmento justo en el extremo.', 'A horse bone that ended in a point had pigment right on its tip.', 'Un os de cheval, terminé en pointe, avait du pigment juste au bout.'],
    ['[whispers] Quieta… que ya casi está.', 'Keep still… it is nearly done.', 'Ne bouge pas… c’est presque fini.'],
  ]),
  escena('final', ['Alguien como tú', 'Someone like you', 'Quelqu’un comme toi'], [p(0, 'conjunto', { g: -0.35, z: [0.76, 1.0], hora: h(144) })], [
    ['Con el tiempo, una costra de piedra lo tapó todo. Al medir su edad llegó la *sorpresa*.', 'In time, a crust of stone covered it all. When its age was measured, there came a great surprise.', 'Avec le temps, une croûte de pierre a tout recouvert. En mesurant son âge, ce fut la grande surprise.'],
    ['Estas conchas eran al menos veinte mil años más *antiguas* que otras parecidas, encontradas en África.', 'These shells were at least {20,000|twenty thousand} years older than similar ones found in Africa.', 'Ces coquillages avaient au moins {20 000|vingt mille} ans de plus que d’autres, semblables, trouvés en Afrique.'],
    ['[softly] La próxima vez que guardes una concha de la playa, acuérdate de *ellos*.', 'Next time you keep a shell from the beach, remember them.', 'La prochaine fois que tu garderas un coquillage de la plage, pense à eux.'],
  ]),
];
