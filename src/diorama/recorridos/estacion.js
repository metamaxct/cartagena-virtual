// Recorrido guiado de la estación de ferrocarril. Datos: los de su ficha; lo que es deducción o invención, se dice.
import { vistas, CICLO } from '../estacion-datos.js';
import { escena, planosDe } from '../tomas.js';
const p = planosDe(vistas), h = (s) => [s, CICLO];
export const recorrido = [
  escena('llegada', ['Una estación nueva', 'A brand-new station', 'Une gare toute neuve'], [p(0, 'conjunto', { g: 0.4, z: [1.05, 0.8], hora: h(2) })], [
    ['[warmly] Una mañana cualquiera, hacia mil novecientos ocho. Cartagena estrena *estación*.', 'An ordinary morning, around nineteen hundred and eight. Cartagena has a brand-new station.', 'Un matin comme un autre, vers mille neuf cent huit. Carthagène a une gare toute neuve.'],
    ['Y mira que la había esperado.', 'And it had been waiting for one for a very long time.', 'Et elle l’avait longtemps attendue.'],
  ]),
  escena('espera', ['Cuarenta años de madera', 'Forty years of wood', 'Quarante ans de bois'], [p(0, 'plaza', { corte: true, g: 0.35, z: [1.1, 0.88], hora: h(56) })], [
    ['La reina Isabel Segunda inauguró el tren en mil ochocientos sesenta y dos.', 'Queen Isabel the Second opened the railway in eighteen sixty-two.', 'La reine Isabelle Deux inaugura le chemin de fer en mille huit cent soixante-deux.'],
    ['Pero la estación eran unos barracones de *madera*. Duraron más de cuarenta años.', 'But the station was just a set of wooden huts. They lasted for more than forty years.', 'Mais la gare n’était que des baraquements de bois. Ils durèrent plus de quarante ans.'],
    ['Los cimientos de la nueva empezaron en mil novecientos tres, y aún tardó unos años.', 'The foundations of the new one began in nineteen hundred and three, and it took a few more years to finish.', 'Les fondations de la nouvelle commencèrent en mille neuf cent trois, et il fallut encore quelques années.'],
  ]),
  escena('fachada', ['La fachada', 'The façade', 'La façade'], [p(0, 'fachada', { corte: true, g: 0.3, z: [1.1, 0.86], hora: h(8) })], [
    ['[awe] Ladrillo visto, piedra clara y un gran arco de cristal.', 'Bare brick, pale stone and a great arch of glass.', 'De la brique apparente, de la pierre claire et un grand arc de verre.'],
    ['Suele decirse que es obra de Víctor Beltrí, el gran arquitecto modernista de la ciudad.', 'It is usually said to be the work of Víctor Beltrí, the city’s great modernist architect.', 'On l’attribue souvent à Víctor Beltrí, le grand architecte moderniste de la ville.'],
    ['Otro estudio se la da a Emilio Antón. Seguimos con la *duda*.', 'Another study gives it to Emilio Antón. The question is still open.', 'Une autre étude la donne à Emilio Antón. Le doute demeure.'],
  ]),
  escena('reloj', ['El reloj', 'The clock', 'L’horloge'], [p(0, 'reloj', { corte: true, g: -0.35, z: [1.12, 0.86], hora: h(14) })], [
    ['Fíjate en la hora: pasan de las nueve y diez.', 'Look at the time: it is just after ten past nine.', 'Regardez l’heure : il est un peu plus de neuf heures dix.'],
    ['La cerámica se atribuye a Daniel Zuloaga. Nuestro dibujo es más sencillo que el suyo.', 'The tiles are attributed to Daniel Zuloaga. Our pattern is simpler than his.', 'La céramique est attribuée à Daniel Zuloaga. Notre dessin est plus simple que le sien.'],
    ['[curious] ¿Y esas letras? Madrid, Zaragoza, Alicante: la compañía del tren.', 'And those letters? Madrid, Zaragoza, Alicante: the railway company.', 'Et ces lettres ? Madrid, Saragosse, Alicante : la compagnie du chemin de fer.'],
  ]),
  escena('entrada', ['La entrada', 'The way in', 'L’entrée'], [p(0, 'marquesina', { corte: true, g: 0.4, z: [1.12, 0.84], hora: h(20) })], [
    ['Aquí manda el modernismo: una marquesina de hierro y cristal, ligera como un ala.', 'Here Art Nouveau takes over: a canopy made of nothing but iron and glass, as light as a wing.', 'Ici règne l’Art nouveau : une marquise de fer et de verre, légère comme une aile.'],
  ]),
  escena('abierta', ['Quitamos la fachada', 'Off with the façade', 'On enlève la façade'], [p(0, 'seccion', { corte: true, g: 0.25, z: [1.12, 0.86], hora: h(26) })], [
    ['[mischievously] Y ahora, un truco de maqueta. *Quitamos* la fachada.', 'And now, a trick only a model can do. We take the façade away.', 'Et maintenant, un tour de maquette. On enlève la façade.'],
    ['Abajo, los viajeros. Arriba, viviendas para el personal del ferrocarril.', 'Downstairs, the travellers. Upstairs, flats for the railway staff.', 'En bas, les voyageurs. En haut, des logements pour le personnel.'],
    ['¿Y ese hueco del techo? Una cámara de aire, para que el sol no asara a nadie.', 'And that gap under the roof? An air chamber, so that the sun did not roast anyone.', 'Et ce vide sous le toit ? Une chambre d’air, pour que le soleil ne grille personne.'],
    ['Y arriba, sujetando el techo, cerchas de hierro.', 'And up there, holding the roof, trusses of riveted iron.', 'Et là-haut, pour tenir le toit, des fermes de fer.'],
  ]),
  escena('casas', ['Vivir encima del tren', 'Living above the trains', 'Vivre au-dessus des trains'], [p(0, 'viviendas', { corte: true, g: 0.4, z: [1.1, 0.9], hora: h(33) })], [
    ['[softly] Imagina vivir aquí, y despertarte con un silbato.', 'Imagine living here, and waking up to a whistle.', 'Imaginez vivre ici, et vous réveiller au son d’un sifflet.'],
    ['Los muebles y los vecinos son inventados.', 'The furniture and the neighbours are invented.', 'Les meubles et les voisins sont inventés.'],
  ]),
  escena('taquilla', ['Un billete, por favor', 'A ticket, please', 'Un billet, s’il vous plaît'], [p(0, 'vestibulo', { corte: true, g: 0.3, z: [1.08, 0.9], hora: h(40) }), p(2, 'taquilla', { corte: true, g: 0.3, z: [1.12, 0.92], hora: h(46) })], [
    ['El vestíbulo conserva hoy su techo de casetones.', 'Even today, the hall still keeps its coffered ceiling.', 'Le hall conserve aujourd’hui son plafond à caissons.'],
    ['Las paredes también estuvieron forradas de madera.', 'The walls were once panelled in wood as well.', 'Les murs aussi étaient autrefois lambrissés de bois.'],
    ['Y las taquillas *siguen* ahí. Aquí las hemos dibujado a nuestra manera.', 'And the ticket windows are still there. Here we have drawn them in our own way.', 'Et les guichets sont toujours là. Ici, nous les avons dessinés à notre manière.'],
  ]),
  escena('sala', ['La espera', 'The wait', 'L’attente'], [p(0, 'espera', { corte: true, g: 0.3, z: [1.12, 0.92], hora: h(48) })], [
    ['[quietly] En la sala de espera, el tiempo va más despacio.', 'In the waiting room, time goes by a little more slowly than it does outside.', 'Dans la salle d’attente, le temps passe plus lentement.'],
    ['Uno lee el periódico. Otra no quita ojo a la puerta.', 'One man reads his newspaper. A woman never takes her eyes off the door.', 'L’un lit son journal. Une autre ne quitte pas la porte des yeux.'],
    ['El reparto de las salas es cosa nuestra.', 'How the rooms are arranged here is our own guess.', 'La disposition des salles, c’est nous qui l’avons imaginée.'],
  ]),
  escena('anden', ['El andén', 'The platform', 'Le quai'], [p(0, 'anden', { corte: true, g: 0.1, z: [1.08, 0.86], hora: h(52) })], [
    ['[excited] ¡Al andén! Estas marquesinas de hierro ya *no* existen.', 'To the platform! These iron canopies no longer exist.', 'Sur le quai ! Ces marquises de fer n’existent plus.'],
    ['Cada pilar recogía la lluvia del tejado y la bajaba por dentro.', 'Each pillar collected the rain from the roof and carried it down inside.', 'Chaque pilier recueillait la pluie du toit et la faisait descendre à l’intérieur.'],
    ['La corrosión y un golpe acabaron con ellas en mil novecientos setenta y nueve.', 'Corrosion and a collision put an end to them in nineteen seventy-nine.', 'La corrosion et un choc eurent raison d’elles en mille neuf cent soixante-dix-neuf.'],
  ]),
  escena('locomotora', ['La locomotora', 'The locomotive', 'La locomotive'], [p(0, 'locomotora', { corte: true, g: 0.4, z: [1.12, 0.86], hora: h(60) })], [
    ['Y aquí está la reina de la mañana, cogiendo presión.', 'And here is the queen of the morning, building up steam.', 'Et voici la reine de la matinée, qui monte en pression.'],
    ['El fogonero alimenta el fuego. Otro hombre engrasa las bielas.', 'Up in the cab, the fireman feeds the fire. Down on the track, another man oils the rods.', 'Le chauffeur nourrit le feu. Un autre homme graisse les bielles.'],
    ['Es un tipo corriente de la época. No sabemos qué máquinas había aquel día.', 'It is a common type for the time. We do not know which engines were here that day.', 'C’est un type courant de l’époque. On ignore quelles machines étaient là ce jour-là.'],
  ]),
  escena('adios', ['Los que se quedan', 'Those who stay', 'Ceux qui restent'], [p(0, 'coche', { corte: true, g: -0.22, z: [1.0, 0.84], hora: h(67) })], [
    ['[softly] Siempre hay alguien que se va, y alguien que agita un *pañuelo*.', 'There is always someone who leaves, and someone who waves a handkerchief.', 'Il y a toujours quelqu’un qui part, et quelqu’un qui agite un mouchoir.'],
  ]),
  escena('maniobras', ['Las maniobras', 'Shunting', 'Les manœuvres'], [p(0, 'maniobras', { corte: true, g: 0.35, z: [1.1, 0.86], hora: h(17) })], [
    ['Mientras, una máquina pequeña mueve vagones de esparto y mineral.', 'Meanwhile, a small engine moves wagons of esparto grass and ore back and forth.', 'Pendant ce temps, une petite machine déplace des wagons de sparte et de minerai.'],
    ['La carga la hemos *imaginado*.', 'What they are carrying is something we have imagined.', 'Le chargement, nous l’avons imaginé.'],
  ]),
  escena('final', ['Sobre un pantano', 'On a marsh', 'Sur un marais'], [p(0, 'vias', { corte: true, g: 0.3, z: [0.9, 1.08], hora: h(72) })], [
    ['Todo esto se levantó en terreno blando, junto al pantano del Almarjal.', 'All of this was built on soft ground, next to the Almarjal marsh.', 'Tout cela fut bâti sur un sol mou, près du marais de l’Almarjal.'],
    ['El edificio se ha ido asentando, pero sigue en pie, y los trenes siguen llegando.', 'The building has settled over the years, but it still stands, and the trains still come in.', 'Le bâtiment s’est tassé avec le temps, mais il tient debout, et les trains arrivent encore.'],
    ['[happy] Así que, la próxima vez, llega un poco antes… y mira hacia *arriba*.', 'So next time, arrive a little early, and look up.', 'Alors, la prochaine fois, arrivez un peu en avance, et levez les yeux.'],
  ]),
];
