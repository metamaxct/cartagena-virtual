// Recorrido guiado de San Pedro pide permiso. Datos: los de su ficha (páginas de la agrupación, prensa local). Lo inventado se dice.
import { vistas } from '../sanpedro-datos.js';
import { escena, planosDe } from '../tomas.js';
const p = planosDe(vistas);
export const recorrido = [
  escena('arsenal', ['Dentro del Arsenal', 'Inside the Arsenal', 'Dans l’Arsenal'], [p(0, 'conjunto', { g: 0.35, z: [1.12, 0.85], hora: [1], corte: true })], [
    ['[softly] Martes Santo de {2026|dos mil veintiséis}. Anochece dentro del Arsenal de Cartagena.', 'Holy Tuesday, {2026|two thousand and twenty-six}. Night is falling inside the Arsenal of Cartagena.', 'Mardi saint {2026|deux mille vingt-six}. La nuit tombe dans l’Arsenal de Carthagène.'],
    ['[curious] Un trabajador quiere salir, y necesita *permiso*.', 'A worker wants to go out, and he needs permission.', 'Un ouvrier veut sortir, et il lui faut une permission.'],
    ['[warmly] El trabajador es San Pedro.', 'The worker is Saint Peter.', 'Cet ouvrier, c’est saint Pierre.'],
  ]),
  escena('llegada', ['Ante el balcón', 'Before the balcony', 'Devant le balcon'], [p(0, 'llegada', { g: 0.25, z: [1.1, 0.92], corte: true })], [
    ['El trono se ha parado ante la residencia del Almirante, de cara al balcón principal.', 'The float has stopped before the Admiral’s residence, facing the main balcony.', 'Le trône s’est arrêté devant la résidence de l’Amiral, face au balcon principal.'],
    ['Todavía está en recinto militar. [curious] Sin licencia, no puede cruzar la puerta.', 'It is still on military ground. Without leave, it cannot pass the gate.', 'Il est encore en enceinte militaire. Sans permission, il ne peut franchir la porte.'],
  ]),
  escena('ayudante', ['La petición', 'The request', 'La demande'], [p(0, 'ayudante', { g: 0.2, corte: true })], [
    ['Quien habla por él es el Ayudante Mayor, su jefe en el Arsenal.', 'The one who speaks for him is the Senior Adjutant, his superior in the Arsenal.', 'Celui qui parle pour lui est l’Adjudant-major, son chef à l’Arsenal.'],
    ['[slowly] Saluda, y pide que San Pedro pueda salir hasta el jueves.', 'He salutes, and asks that Saint Peter may go out until Thursday.', 'Il salue, et demande que saint Pierre puisse sortir jusqu’au jeudi.'],
  ]),
  escena('almirante', ['La respuesta', 'The answer', 'La réponse'], [p(0, 'almirante', { g: 0.25, corte: true })], [
    ['[warmly] Desde el balcón, el Almirante contesta con un discurso y le concede el permiso.', 'From the balcony, the Admiral replies with a speech and grants him leave.', 'Du balcon, l’Amiral répond par un discours et lui accorde la permission.'],
    ['El acto es joven: se celebra desde la segunda década de este siglo.', 'The ceremony is young: it dates from the second decade of this century.', 'La cérémonie est jeune : elle date de la deuxième décennie de ce siècle.'],
    ['[softly] Las figuras son inventadas. Ninguna retrata a un mando real.', 'The figures are invented. None portrays a real officer.', 'Les personnages sont inventés. Aucun ne représente un officier réel.'],
  ]),
  escena('pedro', ['Pedro Marina Cartagena', 'Pedro Marina Cartagena', 'Pedro Marina Cartagena'], [p(0, 'pedro', { g: 0.35, corte: true })], [
    ['[mischievously] Aquí tiene hasta apellidos: Pedro Marina Cartagena, operario del Arsenal.', 'Here he even has surnames: Pedro Marina Cartagena, worker at the Arsenal.', 'Ici, il a même des noms de famille : Pedro Marina Cartagena, ouvrier de l’Arsenal.'],
    ['Y tiene *nómina*. [chuckles] El sueldo es la ayuda de la Marina a la agrupación.', 'And he is on the payroll. His wage is the Navy’s aid to the brotherhood group.', 'Et il touche un salaire : c’est l’aide de la Marine à son groupe de confrères.'],
    ['El vínculo es viejo. En {1763|mil setecientos sesenta y tres}, los calafates se hicieron cargo de su trono.', 'The bond is old. In {1763|seventeen sixty-three}, the ship caulkers took charge of his float.', 'Le lien est ancien. En {1763|mille sept cent soixante-trois}, les calfats prirent son trône en charge.'],
  ]),
  escena('rostro', ['Una talla propia', 'Our own carving', 'Une sculpture à nous'], [p(0, 'rostro', { g: 0.4, z: [1.15, 0.95] }), p(1, 'llaves', { g: 0.16 })], [
    ['La imagen que sale es de José Sánchez Lozano, de {1940|mil novecientos cuarenta}.', 'The image carried in the procession is by José Sánchez Lozano, from {1940|nineteen forty}.', 'L’image portée en procession est de José Sánchez Lozano, de {1940|mille neuf cent quarante}.'],
    ['[softly] Esta la hemos esculpido nosotros. No copia aquella ni su rostro.', 'We sculpted this one ourselves. It copies neither that image nor its face.', 'Celle-ci, nous l’avons sculptée nous-mêmes. Elle ne copie ni l’autre ni son visage.'],
    ['Sí lleva lo suyo: túnica roja bordada en oro, manto negro y las dos llaves.', 'It does wear what is his: a red tunic embroidered in gold, a black mantle and the two keys.', 'Elle porte bien ses attributs : tunique rouge brodée d’or, manteau noir et les deux clefs.'],
  ]),
  escena('gallo', ['El gallo', 'The rooster', 'Le coq'], [p(0, 'gallo', { g: 0.4 })], [
    ['[curious] A sus pies, un gallo. Recuerda la noche en que Pedro negó tres veces a Jesús.', 'At his feet, a rooster. It recalls the night Peter denied Jesus three times.', 'À ses pieds, un coq. Il rappelle la nuit où Pierre renia Jésus trois fois.'],
  ]),
  escena('cupula', ['Una cúpula de plata', 'A silver dome', 'Une coupole d’argent'], [p(0, 'cupula', { g: 0.4 }), p(1, 'torres', { g: 0.3 })], [
    ['[awe] Lo sostiene una cúpula plateada. Reproduce la del Vaticano.', 'He stands on a silver dome. It reproduces the one in the Vatican.', 'Il se dresse sur une coupole argentée. Elle reproduit celle du Vatican.'],
    ['Alrededor, cuatro torres de flor blanca con luces dentro.', 'Around it, four towers of white flowers with lights inside.', 'Autour, quatre tours de fleurs blanches, avec des lumières à l’intérieur.'],
  ]),
  escena('canastilla', ['Oro y hombros', 'Gold and shoulders', 'De l’or et des épaules'], [p(0, 'canastilla', { g: 0.3 }), p(1, 'portapasos', { g: 0.25 })], [
    ['Debajo, volutas, conchas y guirnaldas doradas. [softly] Acércate y verás hasta las perlas de la moldura.', 'Below, golden scrolls, shells and garlands. Come closer and you will see the beads on the moulding.', 'Dessous, volutes, coquilles et guirlandes dorées. Approchez : on voit jusqu’aux perles de la moulure.'],
    ['Una carta del Almirante habla de ciento sesenta portapasos y dos mil kilos.', 'A letter from the Admiral speaks of one hundred and sixty bearers and two thousand kilos.', 'Une lettre de l’Amiral parle de cent soixante porteurs et de deux mille kilos.'],
    ['Van de blanco, con fajín negro. En la maqueta caben menos.', 'They wear white, with a black sash. Fewer of them fit in the model.', 'Ils sont en blanc, avec une ceinture noire. La maquette en contient moins.'],
  ]),
  escena('formacion', ['La formación', 'The parade', 'La formation'], [p(0, 'granaderos', { g: 0.25, corte: true }), p(1, 'guardias', { g: 0.25, corte: true })], [
    ['Lo escoltan granaderos con uniforme de la antigua artillería de marina.', 'He is escorted by grenadiers in the uniform of the old naval artillery.', 'Il est escorté par des grenadiers en uniforme de l’ancienne artillerie de marine.'],
    ['Y a los lados del trono, veintitrés guardiamarinas de la Escuela Naval, como en la carta de {2024|dos mil veinticuatro}.', 'Beside the float, twenty-three midshipmen of the Naval School, as in the letter of {2024|twenty twenty-four}.', 'Autour du trône, vingt-trois aspirants de l’École navale, comme dans la lettre de {2024|deux mille vingt-quatre}.'],
  ]),
  escena('banda', ['Una marcha de verdad', 'A real march', 'Une vraie marche'], [p(0, 'banda', { g: 0.3, corte: true })], [
    ['[warmly] La marcha que oyes es «Mektub», de Mariano San Miguel, de {1925|mil novecientos veinticinco}.', 'The march you hear is “Mektub”, by Mariano San Miguel, from {1925|nineteen twenty-five}.', 'La marche que vous entendez est « Mektub », de Mariano San Miguel, de {1925|mille neuf cent vingt-cinq}.'],
    ['Es la marcha de San Pedro. La toca un sintetizador nuestro, con acordes propios.', 'It is Saint Peter’s march. Our own synthesiser plays it, with chords of our own.', 'C’est la marche de saint Pierre. Notre synthétiseur la joue, avec nos propres accords.'],
    ['[curious] No sabemos qué suena durante el permiso. Aquí hemos elegido esta.', 'We do not know what is played during the request. Here we chose this one.', 'Nous ignorons ce qui se joue pendant la demande. Ici, nous avons choisi celle-ci.'],
  ]),
  escena('residencia', ['Lo que es y lo que no', 'What is real and what is not', 'Le vrai et l’inventé'], [p(0, 'fachada', { g: -0.2, corte: true }), p(1, 'buque', { g: 0.16, corte: true })], [
    ['La fachada es interpretación: no hemos encontrado una descripción de la residencia.', 'The façade is an interpretation: we found no description of the residence.', 'La façade est une interprétation : nous n’avons trouvé aucune description de la résidence.'],
    ['También hemos juntado los edificios. Y el buque es inventado, sin nombre ni número.', 'We have also brought the buildings closer together. And the ship is invented, with no name or number.', 'Nous avons aussi rapproché les bâtiments. Et le navire est inventé, sans nom ni numéro.'],
  ]),
  escena('puerta', ['La puerta y el reloj', 'The gate and the clock', 'La porte et l’horloge'], [p(0, 'reloj', { g: 0.2, corte: true }), p(1, 'penitentes', { g: 0.2, corte: true })], [
    ['Esta es la puerta del Arsenal, con su torre del reloj. Es el camino a la ciudad.', 'This is the Arsenal gate, with its clock tower. It is the way to the city.', 'Voici la porte de l’Arsenal, avec sa tour de l’horloge. C’est le chemin de la ville.'],
    ['[slowly] Los penitentes, de terciopelo rojo, ya la cruzan. El rojo es el color de los californios.', 'The penitents, in red velvet, are already passing through. Red is the colour of the Californios.', 'Les pénitents, en velours rouge, la franchissent déjà. Le rouge est la couleur des Californios.'],
  ]),
  escena('salida', ['Permiso concedido', 'Leave granted', 'Permission accordée'], [p(0, 'permiso', { g: -0.25, corte: true }), p(2, 'conjunto', { g: 0.35, z: [0.85, 1.12], corte: true })], [
    ['[playfully] Pero San Pedro no siempre cumple. En {2023|dos mil veintitrés} se retrasó al volver de la procesión.', 'But Saint Peter does not always obey. In {2023|twenty twenty-three} he came back late from the procession.', 'Mais saint Pierre n’obéit pas toujours. En {2023|deux mille vingt-trois}, il rentra en retard de la procession.'],
    ['[chuckles] El Almirante lo *arrestó* hasta la primavera siguiente.', 'The Admiral placed him under arrest until the following spring.', 'L’Amiral le mit aux arrêts jusqu’au printemps suivant.'],
    ['[softly] Esta noche la puerta está abierta. [whispers] Y la ciudad lo espera.', 'Tonight the gate is open. And the city is waiting for him.', 'Ce soir, la porte est ouverte. Et la ville l’attend.'],
  ]),
];
