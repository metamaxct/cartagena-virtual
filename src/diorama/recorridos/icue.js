// Recorrido guiado de la plaza del Icue. Datos: los de su ficha (Región de Murcia Digital, Cartagena Diario, Murcia Today, Cartagena de Levante).
import { vistas, CICLO, HORA } from '../icue-datos.js';
import { escena, planosDe } from '../tomas.js';
const p = planosDe(vistas), hoy = [2, CICLO], h = (k, s = 0) => [HORA[k] + s, CICLO];
export const recorrido = [
  escena('llegada', ['Donde se cruzan las calles', 'Where the streets meet', 'Là où les rues se croisent'], [p(0, 'conjunto', { g: 0.35, z: [1.05, 0.74], hora: hoy })], [
    ['[softly] Es una plaza pequeña, y por ella pasa media *Cartagena*.', 'It is a small square, and half of Cartagena walks through it.', 'C’est une petite place, et la moitié de Carthagène y passe.'],
    ['Aquí se juntan cinco calles: Carmen, Jabonerías, Puerta de Murcia, Santa Florentina y Sagasta.', 'Five streets meet here: Carmen, Jabonerías, Puerta de Murcia, Santa Florentina and Sagasta.', 'Cinq rues s’y rejoignent : Carmen, Jabonerías, Puerta de Murcia, Santa Florentina et Sagasta.'],
  ]),
  escena('icue', ['El niño del pez', 'The boy with the fish', 'L’enfant au poisson'], [p(0, 'icue', { g: 0.5, z: [1.15, 0.84], hora: hoy })], [
    ['[playfully] Y en medio, él: un niño con un pescado en la mano. Es el *Icue*.', 'And in the middle, him: a boy holding a fish. He is El Icue.', 'Et au milieu, lui : un enfant, un poisson à la main. C’est l’Icue.'],
    ['Así llamaban a los críos pobres del puerto, que iban descalzos y recogían pescado menudo.', 'That was the name for the poor children of the port, who went barefoot and gathered small fish.', 'On appelait ainsi les enfants pauvres du port, pieds nus, qui ramassaient de petits poissons.'],
    ['[warmly] Los bloques donde se sube imitan los del *rompeolas*.', 'The blocks he stands on copy those of the breakwater.', 'Les blocs où il se tient imitent ceux de la jetée.'],
  ]),
  escena('pedreno', ['El Palacio Pedreño', 'Palacio Pedreño', 'Le palais Pedreño'], [p(0, 'pedreno', { g: 0.25, z: [1.12, 0.92], hora: hoy })], [
    ['[awe] Detrás, haciendo de proa entre dos calles, el Palacio *Pedreño*.', 'Behind him, like a ship’s bow between two streets, Palacio Pedreño.', 'Derrière lui, comme une proue entre deux rues, le palais Pedreño.'],
    ['Lo proyectó Carlos Mancha en {1872|mil ochocientos setenta y dos} para Andrés Pedreño, dueño de una gran fundición.', 'Carlos Mancha designed it in {1872|eighteen seventy-two} for Andrés Pedreño, owner of a great foundry.', 'Carlos Mancha le dessina en {1872|mille huit cent soixante-douze} pour Andrés Pedreño, maître d’une fonderie.'],
    ['Mientras lo construían, la ciudad se sublevó y fue sitiada. Aun así, lo *terminaron*.', 'While it was being built, the city rose up and was besieged. Even so, they finished it.', 'Pendant les travaux, la ville se souleva et fut assiégée. Ils l’achevèrent quand même.'],
  ]),
  escena('mercurio', ['Un dios vigila', 'A god keeps watch', 'Un dieu veille'], [p(0, 'coronacion', { corte: true, g: 0.45, z: [1.12, 0.86], hora: hoy })], [
    ['[curious] Levanta la vista. Entre las urnas hay una cabeza con *alas* en el casco.', 'Look up. Between the urns there is a head with wings on its helmet.', 'Levez les yeux. Entre les urnes, une tête au casque ailé.'],
    ['Es Mercurio, el dios del comercio. [playfully] Muy apropiado para un hombre de negocios.', 'It is Mercury, the Roman god of commerce. Very fitting for a man of business.', 'C’est Mercure, dieu du commerce. Bien choisi pour un homme d’affaires.'],
  ]),
  escena('dentro', ['Lo que quedó dentro', 'What was left inside', 'Ce qui est resté dedans'], [p(0, 'dentro', { g: 0.35, z: [1.12, 0.88], hora: hoy })], [
    ['[excited] Abrimos la fachada. Mira esa escalera: oval, de *mármol blanco*.', 'Let us open the façade. Look at that staircase: oval, in white marble.', 'Ouvrons la façade. Voyez cet escalier : ovale, en marbre blanc.'],
    ['Encima, el salón de baile, blanco y oro.', 'Above it, the ballroom, white and gold.', 'Au-dessus, la salle de bal, blanc et or.'],
    ['En los años ochenta se derribó parte del interior, pero la escalera y el salón se *conservaron*.', 'In the nineteen eighties part of the interior was pulled down, but the stairs and ballroom were kept.', 'Dans les années quatre-vingt, une partie fut démolie, mais l’escalier et la salle furent conservés.'],
    ['Hoy es un centro cultural.', 'Today, the whole palace works as a cultural centre.', 'C’est aujourd’hui un centre culturel.'],
  ]),
  escena('esquinas', ['Esquinas de cristal', 'Glass corners', 'Des angles de verre'], [p(0, 'florentina', { corte: true, g: 0.3, z: [1.12, 0.92], hora: hoy }), p(1, 'carmen', { corte: true, g: 0.25, z: [1.12, 0.9] })], [
    ['[warmly] Las casas de enfrente también presumen. Esta luce ladrillo, balcones blancos y miradores en la esquina.', 'The houses opposite show off too: brick, white balconies and bay windows on the corner.', 'En face, on se pare aussi : brique, balcons blancs et bow-windows à l’angle.'],
    ['Y esta, la de la calle del Carmen, hace lo mismo: tres miradores, uno sobre otro.', 'And this one, on Calle del Carmen, does the same: three bay windows, one above another.', 'Et celle-ci, rue del Carmen, fait de même : trois bow-windows, l’un sur l’autre.'],
    ['[curious] Son para *mirar* la calle sin mojarse.', 'They are for watching the street without getting wet.', 'On y regarde la rue sans se mouiller.'],
  ]),
  escena('sagasta', ['Sagasta', 'Sagasta', 'Sagasta'], [p(0, 'sagasta', { corte: true, g: 0.3, z: [1.1, 0.9], hora: hoy })], [
    ['A este lado, la calle Sagasta. Antes se llamaba el *Val* de San Antolín.', 'On this side, Calle Sagasta. It used to be called the Val de San Antolín.', 'De ce côté, la rue Sagasta. Elle s’appelait autrefois le Val de San Antolín.'],
    ['[curious] Era un cauce por donde bajaba el agua de lluvia. ¿Y para qué servía?', 'It was a channel for rainwater. And what was it good for?', 'C’était un ravin où coulait l’eau de pluie. Et à quoi servait-il ?'],
  ]),
  escena('muralla', ['Aquí acababa la ciudad', 'The city ended here', 'La ville finissait ici'], [p(0, 'muralla', { corte: true, g: 0.4, b: 0.12, z: [1.05, 0.86], hora: h('muralla', -2) })], [
    ['[awe] Para *esto*. Siglo dieciséis: la muralla de Felipe Segundo, con el cauce como foso.', 'For this. Sixteenth century: the wall of Philip II, with the channel as its moat.', 'À ceci. Seizième siècle : la muraille de Philippe II, et le ravin pour fossé.'],
    ['Por aquí se abría la puerta de *Murcia*. La puerta ya no está. El nombre, sí.', 'The Murcia Gate opened around here. The gate is gone. The name remains.', 'La porte de Murcie s’ouvrait par ici. La porte a disparu. Le nom est resté.'],
    ['Al salir empezaban el arrabal de San Roque y el camino real.', 'Outside lay the suburb of San Roque and the royal road.', 'Au-dehors commençaient le faubourg de San Roque et la route royale.'],
  ]),
  escena('crece', ['La ciudad salta el muro', 'The city jumps the wall', 'La ville saute le mur'], [p(0, 'novecientos', { corte: true, g: 0.4, z: [1.08, 0.78], hora: h('a00', -2) })], [
    ['[warmly] Luego la ciudad creció, y aquel arrabal pasó a ser la calle del *Carmen*, por el convento de los carmelitas.', 'Then the city grew, and that suburb became Calle del Carmen, after the Carmelite friary.', 'Puis la ville grandit, et ce faubourg devint la rue del Carmen, d’après le couvent des carmes.'],
    ['Hacia {1905|mil novecientos cinco} por aquí pasaban *carros*, burros y vendedores, entre toldos.', 'Around {1905|nineteen oh five}, carts, donkeys and street sellers went by here, between awnings.', 'Vers {1905|mille neuf cent cinq}, charrettes, ânes et marchands passaient ici, entre les auvents.'],
    ['El palacio era entonces el Banco de España. Lo fue hasta {1957|mil novecientos cincuenta y siete}.', 'The palace was then the Bank of Spain. It remained so until {1957|nineteen fifty-seven}.', 'Le palais était alors la Banque d’Espagne. Il le resta jusqu’en {1957|mille neuf cent cinquante-sept}.'],
  ]),
  escena('estreno', ['Mayo de 1969', 'May 1969', 'Mai 1969'], [p(0, 'sesenta', { corte: true, g: 0.4, z: [1.08, 0.72], hora: h('a69', -2) })], [
    ['[excited] {22|Veintidós} de mayo de {1969|mil novecientos sesenta y nueve}. ¡Llega el *Icue*!', '{22|Twenty-second} of May {1969|nineteen sixty-nine}. El Icue arrives!', 'Le {22|vingt-deux} mai {1969|mille neuf cent soixante-neuf}. L’Icue arrive !'],
    ['Lo hizo en bronce el escultor Manuel Ardil. Alrededor todavía había coches, y un guardia que ponía orden.', 'Manuel Ardil made him in bronze. There were still cars all around, and a policeman keeping order.', 'Manuel Ardil le fit en bronze. Autour, il y avait encore des voitures, et un agent pour la circulation.'],
    ['[playfully] El niño ni se inmutó. Él, a su pez.', 'The boy did not mind in the least. He had his fish to look after.', 'L’enfant ne broncha pas. Il avait son poisson.'],
  ]),
  escena('hoy', ['A pie', 'On foot', 'À pied'], [p(0, 'jabonerias', { corte: true, g: 0.3, z: [1.0, 0.84], hora: hoy })], [
    ['En {2009|dos mil nueve}, los coches se fueron *del todo*. Hoy mandan las terrazas, los naranjos y los bancos.', 'In {2009|two thousand and nine} the cars left for good. Now it belongs to café terraces, orange trees and benches.', 'En {2009|deux mille neuf}, les voitures partirent pour de bon. Place aux terrasses, aux orangers et aux bancs.'],
    ['Y entre las fachadas antiguas asoma este bloque más moderno, con los balcones en *pico*.', 'And among the old façades stands this more modern block, with its pointed balconies.', 'Et parmi les façades anciennes se dresse cet immeuble plus moderne, aux balcons en pointe.'],
  ]),
  escena('despedida', ['Un símbolo descalzo', 'A barefoot symbol', 'Un symbole aux pieds nus'], [p(0, 'icue', { corte: true, g: -0.6, z: [0.9, 1.5], b: 0.12, hora: hoy })], [
    ['[softly] Con los años, aquel crío del puerto se ha vuelto un *símbolo* de la ciudad.', 'Over the years, that port urchin has become a symbol of the city.', 'Avec les années, ce gamin du port est devenu un symbole de la ville.'],
    ['[warmly] Si pasas por la plaza, saluda al Icue. Seguro que ya te ha visto llegar.', 'If you walk through the square, say hello to El Icue. He has surely seen you coming.', 'Si vous passez par la place, saluez l’Icue. Il vous a sûrement vu arriver.'],
  ]),
];
