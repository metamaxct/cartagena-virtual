// Recorrido guiado de la muralla de Felipe II, 1576. Datos: los de su ficha.
import { vistas, CICLO } from '../felipe-datos.js';
import { escena, planosDe } from '../tomas.js';
const p = planosDe(vistas), h = (s) => [s, CICLO];
export const recorrido = [
  escena('llegada', ['Una ciudad por cercar', 'A city with no wall', 'Une ville sans rempart'], [p(0, 'conjunto', { g: 0.4, z: [1.02, 0.7], hora: h(2) })], [
    ['[softly] Mil quinientos setenta y seis. El rey se llama Felipe Segundo, y Cartagena tiene un problema: está *sin cerrar*.', '{1576|fifteen seventy-six}. The king is Philip the Second, and Cartagena has a problem: it is not closed.', '{1576|quinze cent soixante-seize}. Le roi s’appelle Philippe II, et Carthagène a un problème : elle n’est pas fermée.'],
    ['Es un puerto valioso, y por el mar llegan corsarios. Hace falta una muralla, y hace falta *ya*.', 'It is a valuable port, and corsairs come by sea. It needs a wall, and it needs it now.', 'C’est un port précieux, et les corsaires arrivent par la mer. Il faut une muraille, et il la faut tout de suite.'],
  ]),
  escena('vieja', ['La muralla que ya había', 'The wall they already had', 'La muraille d’avant'], [p(0, 'dean', { corte: true, g: 0.35, z: [1.12, 0.88], hora: h(10) })], [
    ['Muralla había. Esta es la del *Deán*, de piedra, con su torre redonda en medio. Pero se quedó a medias.', 'They did have one. This is the Dean’s Wall, in stone, with a round tower in the middle. But it was left half done.', 'Il y en avait bien une. Voici celle du Doyen, en pierre, avec sa tour ronde au milieu. Mais elle est restée inachevée.'],
  ]),
  escena('ventanas', ['Una muralla con puertas', 'A wall full of doors', 'Une muraille pleine de portes'], [p(0, 'ventanas', { corte: true, g: 0.4, z: [1.12, 0.86], hora: h(16) })], [
    ['[playfully] Y mira lo que han hecho los vecinos. Han pegado sus casas al muro y le han abierto *puertas y ventanas*.', 'And look what the neighbours have done. They built their houses against it, then cut doors and windows through it.', 'Et regardez ce qu’ont fait les voisins. Ils ont collé leurs maisons au mur et y ont percé des portes et des fenêtres.'],
    ['Muy cómodo para tender la ropa. No tanto si vienen a atacarte. Y en mil quinientos sesenta y uno, *vinieron*.', 'Very handy for hanging out the washing. Less so if someone attacks. And in {1561|fifteen sixty-one}, someone did.', 'Très pratique pour étendre le linge. Moins si l’on vous attaque. Et en {1561|quinze cent soixante et un}, on attaqua.'],
  ]),
  escena('plano', ['El ingeniero del rey', 'The king’s engineer', 'L’ingénieur du roi'], [p(0, 'plano', { corte: true, g: 0.45, z: [1.12, 0.84], hora: h(22) })], [
    ['El rey mandó a un ingeniero: Juan Bautista *Antonelli*. Eso fue hace siete años.', 'The king sent an engineer: Juan Bautista Antonelli. That was seven years ago.', 'Le roi envoya un ingénieur : Juan Bautista Antonelli. C’était il y a sept ans.'],
    ['[chuckles] Siete años de planos, visitas y discusiones. Hubo quien propuso mudar la ciudad *entera* a otro cerro.', 'Seven years of plans, visits and arguments. Someone even proposed moving the whole city to another hill.', 'Sept ans de plans, de visites et de disputes. On proposa même de déplacer la ville entière sur une autre colline.'],
  ]),
  escena('derribo', ['La casa que estorba', 'The house in the way', 'La maison de trop'], [p(0, 'derribo', { corte: true, g: 0.4, z: [1.12, 0.86], hora: h(28) })], [
    ['[slowly] Al fin se empieza. Y lo primero es *derribar*. Si tu casa está donde va el muro, tu casa sobra.', 'At last they begin. And the first job is to knock things down. If your house is where the wall goes, your house must go.', 'Enfin, on commence. Et d’abord, on démolit. Si votre maison est sur le tracé du mur, elle est de trop.'],
    ['Esta familia ya ha cargado el carro: el arcón, el colchón, una silla.', 'This family has already loaded the cart: the chest, the mattress, a chair.', 'Cette famille a déjà chargé la charrette : le coffre, le matelas, une chaise.'],
  ]),
  escena('zanja', ['Lo que había debajo', 'What lay beneath', 'Ce qu’il y avait dessous'], [p(0, 'hallazgo', { corte: true, g: 0.4, z: [1.12, 0.84], hora: h(36) })], [
    ['[curious] Después se cava la zanja. Y aquí, en cuanto cavas, aparece *otra ciudad*.', 'Next comes the trench. And here, as soon as you dig, you find another city.', 'Ensuite, on creuse la tranchée. Et ici, dès qu’on creuse, une autre ville apparaît.'],
    ['Columnas, vasijas, piedras labradas. ¿Se guardaron en un museo? No. Se *saquearon*.', 'Columns, jars, carved stones. Were they kept in a museum? No. They were looted.', 'Des colonnes, des vases, des pierres sculptées. Les a-t-on gardés dans un musée ? Non. On les a pillés.'],
  ]),
  escena('tapial', ['Un muro de tierra', 'A wall of earth', 'Un mur de terre'], [p(0, 'tapial', { corte: true, g: 0.35, z: [1.1, 0.88], hora: h(44) }), p(1, 'pisones', { corte: true, g: 0.4, z: [1.1, 0.86], hora: h(50) })], [
    ['La muralla nueva no es de piedra. Es de *tierra*. Se monta un cajón de tablas, se llena y se aprieta a golpes.', 'The new wall is not made of stone. It is earth. You set up a box of planks, fill it, and pound it hard.', 'La nouvelle muraille n’est pas en pierre. Elle est en terre. On monte un coffre de planches, on le remplit et on tasse.'],
    ['Cuando está dura, se quitan las tablas, se suben un poco y vuelta a empezar.', 'Once it is firm, the planks come off, move up a little, and you start again.', 'Quand c’est dur, on retire les planches, on les monte un peu et on recommence.'],
  ]),
  escena('vecinos', ['Dos días a la semana', 'Two days a week', 'Deux jours par semaine'], [p(0, 'rampa', { corte: true, g: 0.4, z: [1.12, 0.88], hora: h(58) })], [
    ['¿Y quién sube la tierra? Los *vecinos*. Están obligados a trabajar aquí dos días a la semana.', 'And who carries the earth up? The townspeople. They are forced to work here two days a week.', 'Et qui monte la terre ? Les habitants. Ils sont obligés de travailler ici deux jours par semaine.'],
    ['[sighs] Los otros días, cada cual a su oficio. Ya te imaginas con qué ganas vienen.', 'The other days, they go back to their own trades. You can imagine how keen they are.', 'Les autres jours, chacun retourne à son métier. Vous imaginez leur enthousiasme.'],
  ]),
  escena('lluvia', ['Después de la lluvia', 'After the rain', 'Après la pluie'], [p(0, 'derrumbe', { corte: true, g: 0.35, z: [1.12, 0.88], hora: h(66) }), p(1, 'corte', { corte: true, g: 0.35, z: [1.1, 0.88], hora: h(72) })], [
    ['La tierra tiene dos defectos. Uno: el muro mide unos *tres metros*. Con una buena escalera, se salta.', 'Earth has two flaws. One: the wall is about three metres high. With a good ladder, you are over it.', 'La terre a deux défauts. Un : le mur fait environ trois mètres. Avec une bonne échelle, on passe par-dessus.'],
    ['Y dos: aquí llueve poco, pero cuando llueve, llueve de *verdad*. Y la muralla se deshace.', 'And two: it seldom rains here, but when it does, it pours. And the wall melts away.', 'Et deux : il pleut peu ici, mais quand il pleut, c’est un déluge. Et la muraille fond.'],
  ]),
  escena('serreta', ['El baluarte', 'The bastion', 'Le bastion'], [p(0, 'serreta', { corte: true, g: 0.35, z: [1.1, 0.86], hora: h(80) }), p(1, 'casamata', { corte: true, g: 0.35, z: [1.12, 0.88], hora: h(86) })], [
    ['Donde hacen falta cañones, sí hay piedra. Este es el baluarte de la *Serreta*.', 'Where guns are needed, they do use stone. This is the Serreta bastion.', 'Là où il faut des canons, on emploie la pierre. Voici le bastion de la Serreta.'],
    ['Esa esquina redonda se llama *orejón*. Tapa como una oreja la boca de un cañón escondido, abierta en la roca.', 'That round corner is called an orillon, a big ear. It hides the mouth of a gun chamber cut into the rock.', 'Cet angle rond s’appelle un orillon, une grande oreille. Il cache la bouche d’une casemate taillée dans la roche.'],
  ]),
  escena('molinos', ['Pan para los barcos', 'Bread for the ships', 'Du pain pour les navires'], [p(0, 'molinos', { corte: true, g: 0.4, z: [1.1, 0.86], hora: h(92) }), p(1, 'horno', { corte: true, g: 0.4, z: [1.12, 0.88], hora: h(96) })], [
    ['[warmly] Arriba, el viento trabaja gratis. Este cerro se llama *Molinete*, y ya ves por qué.', 'Up here, the wind works for free. This hill is called the Molinete, and you can see why: molino means mill.', 'Là-haut, le vent travaille gratis. Cette colline s’appelle le Molinete, et vous voyez pourquoi : molino, c’est moulin.'],
    ['Muelen trigo para el *bizcocho*. No es un pastel: es un pan duro como una piedra, que aguanta meses en el mar.', 'They grind wheat for ship’s biscuit. It is no treat: it is bread as hard as stone, made to last for months at sea.', 'Ils moulent le blé du biscuit de mer. Rien d’un gâteau : un pain dur comme la pierre, qui tient des mois en mer.'],
  ]),
  escena('almarjal', ['El foso que no costó nada', 'The moat that cost nothing', 'Le fossé gratuit'], [p(0, 'almarjal', { corte: true, g: 0.4, z: [1.1, 0.86], hora: h(12) }), p(1, 'anguilas', { corte: true, g: 0.35, z: [1.12, 0.9], hora: h(20) }), p(2, 'lobos', { corte: true, g: 0.35, z: [1.12, 0.9], hora: h(26) })], [
    ['Y delante, la mejor defensa de todas. No la hizo nadie. Es el *Almarjal*, una laguna de barro y carrizo.', 'And in front, the best defence of all. Nobody built it. It is the Almarjal, a lagoon of mud and reeds.', 'Et devant, la meilleure défense de toutes. Personne ne l’a construite. C’est l’Almarjal, une lagune de boue et de roseaux.'],
    ['Aquí se pescan anguilas muy sabrosas. También hay zorros y *lobos*.', 'People catch very tasty eels here. There are foxes too, and wolves.', 'On y pêche des anguilles très savoureuses. Il y a aussi des renards et des loups.'],
    ['Y con el calor, *fiebres*. Pero esa es otra historia.', 'And in the heat, fevers. But that is another story.', 'Et avec la chaleur, des fièvres. Mais c’est une autre histoire.'],
  ]),
  escena('puerta', ['La puerta del rey', 'The king’s gate', 'La porte du roi'], [p(0, 'puerta', { corte: true, g: 0.35, z: [1.12, 0.88], hora: h(34) }), p(1, 'escudo', { corte: true, g: 0.3, z: [1.12, 0.92], hora: h(40) }), p(2, 'conjunto', { corte: true, g: 0.4, z: [0.72, 1.0], hora: h(48) })], [
    ['La obra no se acabó nunca del todo. Se arreglaba, se caía y se volvía a *arreglar*.', 'The work was never quite finished. It was mended, it fell down, and it was mended again.', 'L’ouvrage ne fut jamais tout à fait achevé. On réparait, ça tombait, et on réparait encore.'],
    ['Pero queda una puerta con el escudo de Felipe Segundo. Ya no está en su sitio: *se mudó*, como la gente.', 'But one gate survives, with the arms of Philip the Second. It is not where it was: it moved house, like the people.', 'Mais il reste une porte aux armes de Philippe II. Elle n’est plus à sa place : elle a déménagé, comme les gens.'],
    ['[softly] Y una calle del Molinete todavía se llama *Adarve*. Es el camino que va por lo alto de una muralla.', 'And a street on the Molinete is still called Adarve. It means the walkway along the top of a wall.', 'Et une rue du Molinete s’appelle toujours Adarve. C’est le chemin qui court en haut d’une muraille.'],
  ]),
];
