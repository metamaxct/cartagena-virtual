// Recorrido guiado de San Pedro pide permiso. Datos: los de su ficha (páginas de la agrupación, Armada y prensa local); lo aproximado se explica allí.
import { vistas } from '../sanpedro-datos.js';
import { escena, planosDe } from '../tomas.js';
const p = planosDe(vistas);
export const recorrido = [
  escena('arsenal', ['Dentro del Arsenal', 'Inside the Arsenal', 'Dans l’Arsenal'], [p(0, 'conjunto', { g: 0.35, z: [1.1, 0.88], hora: [0], corte: true })], [
    ['[softly] Martes Santo de {2026|dos mil veintiséis}. Anochece dentro del Arsenal de Cartagena.', 'Holy Tuesday, {2026|two thousand and twenty-six}. Night is falling inside the Arsenal of Cartagena.', 'Mardi saint {2026|deux mille vingt-six}. La nuit tombe dans l’Arsenal de Carthagène.'],
    ['[curious] Un trabajador quiere salir, y necesita *permiso*.', 'A worker wants to go out, and he needs permission.', 'Un ouvrier veut sortir, et il lui faut une permission.'],
    ['[warmly] El trabajador es San Pedro.', 'That worker is Saint Peter himself.', 'Cet ouvrier, c’est saint Pierre.'],
  ]),
  escena('hombros', ['A hombros', 'On their shoulders', 'À l’épaule'], [p(0, 'portapasos', { g: 0.25, hora: [9], corte: true })], [
    ['Llega a hombros, con todos los portapasos al mismo paso.', 'He arrives on their shoulders, all the bearers in step.', 'Il arrive à l’épaule, tous les porteurs au même pas.'],
    ['[awe] Son ciento sesenta para mover dos mil kilos.', 'There are one hundred and sixty of them, to move two thousand kilos.', 'Ils sont cent soixante, pour déplacer deux mille kilos.'],
    ['[curious] Fíjate en las varas: acaban en cabeza de pez, como manda un pescador.', 'Look at the bars: they end in fish heads, as befits a fisherman.', 'Regardez les barres : elles finissent en tête de poisson, comme il sied à un pêcheur.'],
  ]),
  escena('llegada', ['Ante la residencia', 'Before the residence', 'Devant la résidence'], [p(0, 'llegada', { g: 0.22, z: [1.08, 0.94], corte: true }), p(1, 'fachada', { g: -0.2, corte: true })], [
    ['El trono se detiene ante la residencia del Almirante, engalanada con banderas.', 'The float stops before the Admiral’s residence, decked with flags.', 'Le trône s’arrête devant la résidence de l’Amiral, pavoisée de drapeaux.'],
    ['Todavía está en recinto militar. [curious] Sin licencia, no puede cruzar la puerta.', 'It is still on military ground. Without leave, it cannot pass the gate.', 'Il est encore en enceinte militaire. Sans permission, il ne peut franchir la porte.'],
  ]),
  escena('ayudante', ['La petición', 'The request', 'La demande'], [p(0, 'ayudante', { g: 0.2, corte: true })], [
    ['Quien habla por él es el Ayudante Mayor del Arsenal.', 'The one who speaks for him is the Senior Adjutant of the Arsenal.', 'Celui qui parle pour lui est l’Adjudant-major de l’Arsenal.'],
    ['[slowly] Saluda, y pide que San Pedro pueda salir hasta el jueves.', 'He salutes, and asks that Saint Peter may go out until Thursday.', 'Il salue, et demande que saint Pierre puisse sortir jusqu’au jeudi.'],
  ]),
  escena('almirante', ['La respuesta', 'The answer', 'La réponse'], [p(0, 'almirante', { g: 0.25, corte: true })], [
    ['[mischievously] El Almirante contesta con un discurso. Un año empezó haciéndose de rogar.', 'The Admiral replies with a speech. One year he began by playing hard to get.', 'L’Amiral répond par un discours. Une année, il commença par se faire prier.'],
    ['[chuckles] Al final concedió el permiso, con una condición: nada de volver a ritmo de pasodoble.', 'In the end he granted leave, on one condition: no coming back to the beat of a pasodoble.', 'Il finit par accorder la permission, à une condition : pas question de rentrer au rythme d’un paso doble.'],
  ]),
  escena('pedro', ['Pedro Marina Cartagena', 'Pedro Marina Cartagena', 'Pedro Marina Cartagena'], [p(0, 'pedro', { g: 0.35, corte: true })], [
    ['[mischievously] Aquí tiene hasta apellidos: Pedro Marina Cartagena, carpintero del Arsenal.', 'Here he even has surnames: Pedro Marina Cartagena, carpenter at the Arsenal.', 'Ici, il a même des noms de famille : Pedro Marina Cartagena, charpentier de l’Arsenal.'],
    ['Y tiene *nómina*, desde {1941|mil novecientos cuarenta y uno}.', 'And he has been on the payroll since {1941|nineteen forty-one}.', 'Et il touche un salaire depuis {1941|mille neuf cent quarante et un}.'],
    ['El vínculo es mucho más viejo. En {1763|mil setecientos sesenta y tres}, los calafates ya cuidaban de su trono.', 'The bond is much older. In {1763|seventeen sixty-three}, the ship caulkers were already looking after his float.', 'Le lien est bien plus ancien. En {1763|mille sept cent soixante-trois}, les calfats veillaient déjà sur son trône.'],
  ]),
  escena('rostro', ['El apóstol', 'The apostle', 'L’apôtre'], [p(0, 'rostro', { g: 0.4, z: [1.15, 0.95] }), p(1, 'llaves', { g: 0.16 })], [
    ['[softly] Acércate. La mano en el pecho, la frente arrugada, la barba gris y rizada.', 'Come closer. A hand on his chest, a furrowed brow, a curly grey beard.', 'Approchez. La main sur la poitrine, le front plissé, la barbe grise et bouclée.'],
    ['Viste terciopelo rojo bordado en oro, bajo un manto negro.', 'He wears red velvet, richly embroidered in gold, under a black mantle.', 'Il porte du velours rouge brodé d’or, sous un manteau noir.'],
    ['Y en la mano izquierda, sus dos llaves: las del cielo.', 'And in his left hand, his two keys: the keys of heaven.', 'Et dans la main gauche, ses deux clefs : celles du ciel.'],
  ]),
  escena('gallo', ['El gallo', 'The rooster', 'Le coq'], [p(0, 'gallo', { g: 0.4 })], [
    ['[curious] A sus pies, un gallo. Recuerda la noche en que Pedro negó tres veces a Jesús.', 'At his feet, a rooster. It recalls the night Peter denied Jesus three times.', 'À ses pieds, un coq. Il rappelle la nuit où Pierre renia Jésus trois fois.'],
  ]),
  escena('cupula', ['Una cúpula de plata', 'A silver dome', 'Une coupole d’argent'], [p(0, 'cupula', { g: 0.4 }), p(1, 'torres', { g: 0.3 })], [
    ['[awe] Lo sostiene una cúpula plateada, que recuerda a la del Vaticano.', 'He stands on a silver dome that recalls the one in the Vatican.', 'Il se dresse sur une coupole argentée, qui rappelle celle du Vatican.'],
    ['Alrededor, torres de flor blanca y más de ciento cincuenta luces.', 'Around it, towers of white flowers and more than one hundred and fifty lights.', 'Autour, des tours de fleurs blanches et plus de cent cinquante lumières.'],
  ]),
  escena('canastilla', ['Oro y caoba', 'Gold and mahogany', 'De l’or et de l’acajou'], [p(0, 'canastilla', { g: 0.3 })], [
    ['Debajo, talla dorada, terciopelo y plata sobre madera oscura.', 'Below, gilded carving, velvet and silver over dark wood.', 'Dessous, sculpture dorée, velours et argent sur bois sombre.'],
    ['[softly] Las varas atraviesan el trono de punta a punta. Así se reparte el peso.', 'The bars run the whole length of the float. That is how the weight is shared.', 'Les barres traversent le trône de bout en bout. Le poids se partage ainsi.'],
  ]),
  escena('formacion', ['La formación', 'The parade', 'La formation'], [p(0, 'granaderos', { g: 0.25, corte: true }), p(1, 'guardias', { g: 0.25, corte: true }), p(2, 'buque', { g: 0.16, corte: true })], [
    ['Lo escoltan granaderos con uniforme de la antigua artillería de marina.', 'He is escorted by grenadiers in the uniform of the old naval artillery.', 'Il est escorté par des grenadiers en uniforme de l’ancienne artillerie de marine.'],
    ['Junto al trono forman veintitrés guardiamarinas.', 'Beside the float stand twenty-three midshipmen.', 'Autour du trône, vingt-trois aspirants sont alignés.'],
    ['Y desde el muelle, la dotación de un buque mira en silencio.', 'And from the quay, a ship’s crew looks on in silence.', 'Et depuis le quai, l’équipage d’un navire regarde en silence.'],
  ]),
  escena('banda', ['La marcha', 'The march', 'La marche'], [p(0, 'banda', { g: 0.3, corte: true })], [
    ['[warmly] La marcha que oyes es «Mektub», de Mariano San Miguel, de {1925|mil novecientos veinticinco}.', 'The march you hear is “Mektub”, by Mariano San Miguel, from {1925|nineteen twenty-five}.', 'La marche que vous entendez est « Mektub », de Mariano San Miguel, de {1925|mille neuf cent vingt-cinq}.'],
    ['[softly] Es la marcha de San Pedro.', 'It is Saint Peter’s march.', 'C’est la marche de saint Pierre.'],
  ]),
  escena('puerta', ['La puerta y el reloj', 'The gate and the clock', 'La porte et l’horloge'], [p(0, 'reloj', { g: 0.2, corte: true })], [
    ['Y esta es la puerta que quiere cruzar, con su torre del reloj.', 'And this is the gate he wants to pass, with its clock tower.', 'Et voici la porte qu’il veut franchir, avec sa tour de l’horloge.'],
    ['El reloj da la hora desde febrero de {1866|mil ochocientos sesenta y seis}. Tiene cuatro esferas.', 'The clock has been telling the time since February {1866|eighteen sixty-six}. It has four faces.', 'L’horloge donne l’heure depuis février {1866|mille huit cent soixante-six}. Elle a quatre cadrans.'],
  ]),
  escena('tercio', ['El tercio de capirotes', 'The hooded penitents', 'Les pénitents en capirote'], [p(0, 'penitentes', { g: 0.2, corte: true }), p(1, 'capirote', { g: 0.3, corte: true })], [
    ['[awe] Delante, en dos filas, forma el tercio de San Pedro.', 'In front, in two files, stand the penitents of Saint Peter.', 'Devant, sur deux files, se tiennent les pénitents de saint Pierre.'],
    ['Túnica de terciopelo blanco, capa negra y un capirote blanco, muy alto.', 'A white velvet tunic, a black cape and a very tall white hood.', 'Tunique de velours blanc, cape noire et très haute cagoule blanche.'],
    ['[curious] Mira el hachote: tres ángeles rodean la luz, bajo la tiara y las llaves.', 'Look at the torch: three angels surround the light, beneath the tiara and the keys.', 'Regardez la torche : trois anges entourent la lumière, sous la tiare et les clefs.'],
    ['[slowly] Mañana, Miércoles Santo, los colores se invierten: túnica negra y capa blanca.', 'Tomorrow, Holy Wednesday, the colours are reversed: black tunic and white cape.', 'Demain, Mercredi saint, les couleurs s’inversent : tunique noire et cape blanche.'],
  ]),
  escena('salida', ['Permiso concedido', 'Leave granted', 'Permission accordée'], [p(0, 'permiso', { g: -0.25, corte: true }), p(2, 'conjunto', { g: 0.35, z: [0.88, 1.12], corte: true })], [
    ['[playfully] Pero San Pedro no siempre cumple. En {2023|dos mil veintitrés} volvió tarde de la procesión.', 'But Saint Peter does not always obey. In {2023|twenty twenty-three} he came back late from the procession.', 'Mais saint Pierre n’obéit pas toujours. En {2023|deux mille vingt-trois}, il rentra en retard de la procession.'],
    ['[chuckles] El Almirante lo *arrestó* hasta la primavera siguiente.', 'The Admiral placed him under arrest until the following spring.', 'L’Amiral le mit aux arrêts jusqu’au printemps suivant.'],
    ['[softly] Esta noche la puerta está abierta. [whispers] Y la ciudad lo espera.', 'Tonight the gate is open. And the city is waiting for him.', 'Ce soir, la porte est ouverte. Et la ville l’attend.'],
  ]),
];
