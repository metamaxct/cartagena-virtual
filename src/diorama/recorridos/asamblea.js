// Recorrido guiado de la crisis de 1992. Datos: los de su ficha.
import { vistas, CICLO } from '../asamblea-datos.js';
import { escena, planosDe } from '../tomas.js';
const p = planosDe(vistas), h = (s) => [s, CICLO];
export const recorrido = [
  escena('llegada', ['Una ciudad que se para', 'A city grinding to a halt', 'Une ville qui s’arrête'], [p(0, 'manana', { g: 0.35, z: [1.08, 0.86], hora: h(4) })], [
    ['[softly] Cartagena. Tres de febrero de mil novecientos noventa y dos. Lunes.', 'Cartagena. The third of February {1992|nineteen ninety-two}. A Monday.', 'Carthagène. Le trois février {1992|mille neuf cent quatre-vingt-douze}. Un lundi.'],
    ['En Sevilla preparan la Expo. En Barcelona, los Juegos. Y aquí se están cerrando las *fábricas*.', 'Seville is getting ready for its Expo. Barcelona, for the Olympics. And here, the factories are closing.', 'Séville prépare son Expo. Barcelone, les Jeux. Et ici, les usines ferment.'],
  ]),
  escena('pancarta', ['Lo que piden', 'What they want', 'Ce qu’ils demandent'], [p(0, 'pancarta', { corte: true, g: 0.3, z: [1.1, 0.88], hora: h(12) })], [
    ['Los trabajadores se han reunido ante el parlamento de la Región. Dentro hay sesión.', 'The workers have gathered outside the regional parliament. Inside, it is in session.', 'Les travailleurs se sont réunis devant le parlement de la Région. À l’intérieur, on siège.'],
    ['Piden algo muy sencillo: seguir *trabajando*.', 'What they want is very simple: to keep on working.', 'Ils demandent une chose très simple : continuer à travailler.'],
  ]),
  escena('monos', ['Quiénes son', 'Who they are', 'Qui ils sont'], [p(0, 'monos', { corte: true, g: 0.35, z: [1.1, 0.88], hora: h(22) })], [
    ['Hay gente de los astilleros de *Bazán*, de la fundición de Peñarroya y de las fábricas de abonos.', 'There are people from the Bazán shipyards, from the Peñarroya smelter and from the fertiliser plants.', 'Il y a là des gens des chantiers navals de Bazán, de la fonderie de Peñarroya et des usines d’engrais.'],
    ['Algunos llevan tres meses sin cobrar.', 'Some have not been paid for three months.', 'Certains n’ont pas été payés depuis trois mois.'],
    ['Todo cae a la vez. La prensa habla de unos quince mil empleos *perdidos*.', 'Everything is falling at once. The press speaks of some fifteen thousand jobs lost.', 'Tout s’effondre en même temps. La presse parle d’environ quinze mille emplois perdus.'],
  ]),
  escena('antes', ['Meses de protesta', 'Months of protest', 'Des mois de protestation'], [p(0, 'conjunto', { corte: true, g: 0.4, z: [0.9, 0.68], hora: h(10) })], [
    ['No es la primera protesta. En diciembre hubo una huelga general.', 'This is not the first protest. In December there was a general strike.', 'Ce n’est pas la première protestation. En décembre, il y a eu une grève générale.'],
    ['Y hace dos semanas, unas cuatro mil personas rodearon la sede del Gobierno regional, en *Murcia*.', 'And two weeks ago, some four thousand people surrounded the regional government’s headquarters, in Murcia.', 'Et il y a deux semaines, quelque quatre mille personnes ont entouré le siège du gouvernement régional, à Murcie.'],
    ['El motivo es siempre el mismo. Solo Bazán quiere prescindir de media *plantilla*.', 'The reason is always the same. Bazán alone wants to shed half its workforce.', 'La raison est toujours la même. À elle seule, Bazán veut se séparer de la moitié de son personnel.'],
  ]),
  escena('fachada', ['La Asamblea', 'The Assembly', 'L’Assemblée'], [p(0, 'fachada', { corte: true, g: 0.3, z: [1.08, 0.9], hora: h(30) }), p(1, 'mosaico', { corte: true, g: 0.4, z: [1.08, 0.88], hora: h(36) })], [
    ['El edificio está casi recién estrenado. Unos pilares de piedra, un balcón curvo y dos grandes uves del revés.', 'The building is almost brand new. Stone pillars, a curved balcony and two great upside-down Vs.', 'L’édifice est presque neuf. Des piliers de pierre, un balcon courbe et deux grands V à l’envers.'],
    ['Y arriba, *mosaico* en pedazos, como en los bancos de un parque. Bajo el arco, la Región, en mármol blanco.', 'And up above, mosaic in broken pieces, like the benches in a park. Under the arch, the Region, in white marble.', 'Et là-haut, une mosaïque en morceaux, comme sur les bancs d’un parc. Sous l’arc, la Région, en marbre blanc.'],
  ]),
  escena('tarde', ['La tarde', 'The afternoon', 'L’après-midi'], [p(0, 'barricada', { corte: true, g: 0.4, z: [1.1, 0.86], hora: h(57) })], [
    ['[slowly] Horas después, la calle es *otra*. Ha habido cargas, carreras y piedras.', 'Hours later, it is a different street. There have been charges, running and stones.', 'Quelques heures plus tard, la rue n’est plus la même. Il y a eu des charges, des courses et des pierres.'],
    ['Arden neumáticos. Arden contenedores. A los niños de un colegio cercano han tenido que sacarlos.', 'Tyres are burning. Bins are burning. The children at a nearby school have had to be taken out.', 'Des pneus brûlent. Des conteneurs brûlent. Il a fallu évacuer les enfants d’une école voisine.'],
  ]),
  escena('cordon', ['Doscientos frente a dos mil', 'Two hundred against two thousand', 'Deux cents contre deux mille'], [p(0, 'cordon', { corte: true, g: 0.2, z: [1.12, 0.9], hora: h(62) })], [
    ['La policía forma en fila, detrás de los *escudos*. Son unos doscientos. Los trabajadores, unos dos mil.', 'The police form a line behind their shields. There are about two hundred of them. The workers number about two thousand.', 'La police se range en ligne derrière ses boucliers. Ils sont environ deux cents. Les ouvriers, environ deux mille.'],
    ['A un lado y al otro hay gente de la misma edad. Y el mismo miedo a que esto acabe *mal*.', 'On both sides there are people of the same age. And the same fear that this will end badly.', 'Des deux côtés, il y a des gens du même âge. Et la même peur que tout cela finisse mal.'],
  ]),
  escena('incendio', ['El fuego', 'The fire', 'Le feu'], [p(0, 'incendio', { corte: true, g: 0.3, z: [1.1, 0.86], hora: h(70) }), p(1, 'ventana', { corte: true, g: 0.35, z: [1.12, 0.9], hora: h(76) })], [
    ['Y a media tarde sale humo *negro* de la primera planta.', 'And in mid-afternoon, black smoke pours from the first floor.', 'Et au milieu de l’après-midi, une fumée noire sort du premier étage.'],
    ['Por una ventana rota ha entrado una botella con gasolina. Prenden las cortinas, y detrás, la sala entera.', 'A bottle of petrol has come in through a broken window. The curtains catch, and behind them, the whole room.', 'Une bouteille d’essence est entrée par une fenêtre brisée. Les rideaux prennent feu et, derrière eux, toute la salle.'],
    ['Nunca se supo quién la lanzó.', 'No one ever found out who threw it.', 'On n’a jamais su qui l’avait lancée.'],
  ]),
  escena('salon', ['Los escaños vacíos', 'The empty seats', 'Les sièges vides'], [p(0, 'salon', { corte: true, g: 0.4, z: [1.08, 0.86], hora: h(84) })], [
    ['Quitamos el tejado. Los diputados ya no están: *salieron* antes, en un rato de calma.', 'We lift off the roof. The deputies are no longer here: they left earlier, during a lull.', 'Nous ôtons le toit. Les députés ne sont plus là : ils sont sortis avant, pendant une accalmie.'],
    ['Esa misma mañana había aquí un pleno. Y desde los escaños se oía la *calle*.', 'That very morning, the chamber was in session. A few steps away, the street was filling up.', 'Le matin même, on siégeait ici. À quelques pas, la rue se remplissait.'],
  ]),
  escena('bomberos', ['El agua', 'The water', 'L’eau'], [p(0, 'bomberos', { corte: true, g: 0.35, z: [1.1, 0.86], hora: h(70) })], [
    ['Llegan los bomberos. Tres hombres para una manguera: con presión, tira como un *caballo*.', 'The firefighters arrive. Three men to one hose: under pressure, it pulls like a horse.', 'Les pompiers arrivent. Trois hommes pour un tuyau : sous pression, il tire comme un cheval.'],
    ['Su rapidez evita que el fuego se coma el edificio.', 'Their speed keeps the fire from swallowing the building.', 'Leur rapidité empêche le feu de dévorer l’édifice.'],
  ]),
  escena('enfrente', ['Los que miran', 'The onlookers', 'Ceux qui regardent'], [p(0, 'enfrente', { corte: true, g: 0.25, z: [1.08, 0.88], hora: h(84) })], [
    ['Enfrente, la gente mira en *silencio*. Casi todos conocen a alguien que se queda sin trabajo.', 'Across the road, people watch in silence. Almost all of them know someone who is losing their job.', 'En face, les gens regardent en silence. Presque tous connaissent quelqu’un qui perd son travail.'],
    ['Aquel día hubo unos cuarenta heridos, entre policías y trabajadores. No murió *nadie*.', 'Some forty people were hurt that day, police and workers alike. Nobody died.', 'Il y eut ce jour-là une quarantaine de blessés, policiers et ouvriers. Personne n’est mort.'],
  ]),
  escena('hoy', ['Hoy', 'Today', 'Aujourd’hui'], [p(0, 'hoy', { corte: true, g: 0.3, z: [1.08, 0.86], hora: h(114) })], [
    ['[warmly] Y esto es *hoy*. La fachada se arregló. Los plátanos dan sombra y pasa el autobús.', 'And this is today. The façade was repaired. The plane trees give shade, and the bus goes by.', 'Et voici aujourd’hui. La façade a été réparée. Les platanes donnent de l’ombre, et l’autobus passe.'],
    ['Al año siguiente se aprobó un plan especial para Cartagena. Pero muchas de aquellas fábricas ya no volvieron.', 'The following year, a special plan for Cartagena was approved. But many of those factories never came back.', 'L’année suivante, un plan spécial pour Carthagène fut approuvé. Mais beaucoup de ces usines ne sont jamais revenues.'],
  ]),
  escena('final', ['Memoria', 'Memory', 'Mémoire'], [p(0, 'paseo', { corte: true, g: 0.4, z: [1.12, 0.86], hora: h(120) })], [
    ['En dos mil veinte, una *película* volvió a contarlo, con la voz de quienes lo vivieron. Ganó dos premios Goya.', 'In {2020|twenty twenty}, a film told the story again, in the voices of those who had lived it. It won two Goya awards.', 'En {2020|deux mille vingt}, un film l’a raconté de nouveau, avec la voix de ceux qui l’avaient vécu. Il a reçu deux prix Goya.'],
    ['Cuando pases por aquí, mira ese balcón. Una ciudad entera se jugó ahí su *futuro*.', 'When you pass by, look up at that balcony. A whole city’s future was at stake there.', 'Quand tu passeras par ici, regarde ce balcon. Toute une ville y a joué son avenir.'],
  ]),
];
