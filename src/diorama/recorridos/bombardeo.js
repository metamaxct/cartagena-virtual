// Recorrido guiado del bombardeo de las cuatro horas. Datos: los de su ficha (VSCW, Egea Bruno, Región de Murcia Digital, elDiario.es, Museo-Refugio). Lo inventado se dice.
import { vistas, CICLO } from '../bombardeo-datos.js';
import { escena, planosDe } from '../tomas.js';
const p = planosDe(vistas), h = (s) => [s, CICLO];
export const recorrido = [
  escena('llegada', ['Una plaza a oscuras', 'A square in darkness', 'Une place dans le noir'], [p(0, 'conjunto', { g: 0.4, z: [1.02, 0.72], hora: h(0.5) })], [
    ['[softly] Cartagena, {25|veinticinco} de noviembre de {1936|mil novecientos treinta y seis}. Son las nueve de la noche.', 'Cartagena, {25|twenty-fifth of} November {1936|nineteen thirty-six}. It is nine o’clock at night.', 'Carthagène, {25|vingt-cinq} novembre {1936|mille neuf cent trente-six}. Il est neuf heures du soir.'],
    ['[quietly] España lleva cuatro meses en guerra civil, y la ciudad lleva más de tres horas bajo las bombas.', 'Spain has been at civil war for four months, and the city has been under the bombs for over three hours.', 'L’Espagne est en guerre civile depuis quatre mois, et la ville est sous les bombes depuis plus de trois heures.'],
    ['Se recuerda como el bombardeo de las *cuatro horas*.', 'It is remembered as the four-hour bombing.', 'On s’en souvient comme du bombardement des quatre heures.'],
  ]),
  escena('socavon', ['El socavón', 'The crater', 'Le cratère'], [p(0, 'socavon', { g: 0.35, hora: h(9), corte: true })], [
    ['Esta es la plaza del Risueño. Aquí cayó una bomba y abrió un gran socavón.', 'This is Plaza del Risueño. A bomb fell here and left a huge crater.', 'Voici la place du Risueño. Une bombe est tombée ici et a creusé un énorme cratère.'],
    ['[softly] Los vecinos salen en una pausa, con faroles y palas, a ver a quién hace falta ayudar.', 'In a lull, the neighbours come out with lanterns and shovels to see who needs help.', 'Pendant une accalmie, les voisins sortent avec des lanternes et des pelles pour voir qui aider.'],
    ['Junto al borde quedan los hierros de una bicicleta. Se ven en una fotografía de aquellos días.', 'By the edge lies a twisted bicycle. It can be seen in a photograph from those days.', 'Près du bord gisent les restes d’une bicyclette. On les voit sur une photographie de ces jours-là.'],
  ]),
  escena('sport', ['El cine Sport', 'The Sport cinema', 'Le cinéma Sport'], [p(0, 'sport', { g: -0.28, hora: h(8), corte: true })], [
    ['Enfrente estaba el cine Sport. [pause] Una noche cualquiera, aquí habría cola.', 'Opposite stood the Sport cinema. On any other night, there would be a queue here.', 'En face se trouvait le cinéma Sport. Un soir ordinaire, il y aurait eu la queue ici.'],
    ['Su nombre se lee en las fotos; el resto de la fachada es una interpretación.', 'Its name can be read in the photographs; the rest of the façade is an interpretation.', 'Son nom se lit sur les photos ; le reste de la façade est une interprétation.'],
  ]),
  escena('casa', ['La casa hundida', 'The collapsed house', 'La maison effondrée'], [p(0, 'casa', { g: 0.3, hora: h(4), corte: true })], [
    ['[sorrowful] Una casa ha quedado abierta: se ven los colores de cada habitación.', 'A house has been torn open: you can see the colour of every room.', 'Une maison est restée béante : on voit les couleurs de chaque chambre.'],
    ['Recuerda la que se hundió muy cerca, en el arco de la Caridad. Aquí la hemos acercado a la plaza.', 'It recalls one that collapsed nearby, at the Caridad arch. Here we have moved it next to the square.', 'Elle rappelle celle qui s’effondra tout près, à l’arc de la Caridad. Nous l’avons rapprochée de la place.'],
    ['[softly] Arriba, sobre un trozo de suelo, sigue la cama.', 'Up above, on a scrap of floor, the bed is still there.', 'Là-haut, sur un morceau de plancher, le lit est toujours là.'],
  ]),
  escena('camilla', ['La camilla', 'The stretcher', 'Le brancard'], [p(0, 'camilla', { g: 0.4, z: [1.15, 1], hora: h(5), corte: true })], [
    ['Dos hombres llevan a un herido hasta una camioneta. Los hospitales también están en peligro.', 'Two men carry a wounded person to a van. The hospitals are in danger too.', 'Deux hommes portent un blessé jusqu’à une camionnette. Les hôpitaux aussi sont en danger.'],
    ['[slowly] En el de la Caridad cayó una bomba delante y otra dentro.', 'At the Caridad hospital, one bomb fell in front and another inside.', 'À l’hôpital de la Caridad, une bombe est tombée devant et une autre à l’intérieur.'],
    ['La gente de la maqueta es inventada. No retrata a nadie.', 'The people in the model are invented. They portray no one.', 'Les personnes de la maquette sont inventées. Elles ne représentent personne.'],
  ]),
  escena('arena', ['Un cubo de arena', 'A bucket of sand', 'Un seau de sable'], [p(0, 'arena', { g: 0.35, hora: h(4), corte: true })], [
    ['Primero cayeron bombas explosivas. Después, sobre todo incendiarias: pequeñas, de un kilo, y a cientos.', 'First came explosive bombs. Then mostly incendiaries: small, one kilo each, by the hundred.', 'D’abord des bombes explosives. Puis surtout des incendiaires : petites, d’un kilo, par centaines.'],
    ['Con agua podían avivarse. Lo más seguro era taparlas con *arena*.', 'Water could make them flare up. The safest thing was to smother them with sand.', 'L’eau pouvait les raviver. Le plus sûr était de les étouffer avec du sable.'],
  ]),
  escena('sirena', ['La sirena', 'The siren', 'La sirène'], [p(0, 'plaza', { g: 0.3, hora: h(23.5), corte: true })], [
    ['[quietly] Escucha. [pause] La sirena otra vez.', 'Listen. The siren again.', 'Écoutez. Encore la sirène.'],
    ['Se apagan los faroles. Cada uno corre al portal o al sótano más cercano.', 'The lanterns go out. Everyone runs to the nearest doorway or cellar.', 'Les lanternes s’éteignent. Chacun court vers le porche ou la cave la plus proche.'],
    ['[slowly] En unos segundos, la plaza se queda vacía.', 'Within seconds, the square is empty.', 'En quelques secondes, la place est vide.'],
  ]),
  escena('cielo', ['El cielo', 'The sky', 'Le ciel'], [p(0, 'cielo', { g: 0.3, hora: h(45), corte: true })], [
    ['Llegan los Junkers de la Legión Cóndor, enviada por la Alemania nazi en apoyo de los sublevados.', 'Here come the Junkers of the Condor Legion, sent by Nazi Germany to support the rebels.', 'Voici les Junkers de la légion Condor, envoyée par l’Allemagne nazie pour soutenir les insurgés.'],
    ['Eran unos veinte aviones y volvían por turnos. Los hemos bajado mucho para que se vean.', 'There were some twenty planes, returning in turns. We have brought them much lower so you can see them.', 'Une vingtaine d’avions, qui revenaient à tour de rôle. Nous les avons beaucoup abaissés pour qu’on les voie.'],
    ['Buscaban la flota. [pause] Pero trece barcos habían salido del puerto una hora antes.', 'They were looking for the fleet. But thirteen ships had left the harbour an hour earlier.', 'Ils cherchaient la flotte. Mais treize navires avaient quitté le port une heure plus tôt.'],
    ['[softly] La luna estaba casi llena. Aquella noche, la luz no ayudaba.', 'The moon was almost full. That night, its light was no help.', 'La lune était presque pleine. Cette nuit-là, sa lumière n’aidait pas.'],
  ]),
  escena('sotano', ['El sótano', 'The cellar', 'La cave'], [p(0, 'sotano', { g: 0.3, hora: h(48), corte: true, sobre: 1.6 }), p(2, 'lampara', { g: 0.35 })], [
    ['Bajo una casa, un sótano hace de refugio. En algunas se bajaba por una trampilla.', 'Beneath a house, a cellar serves as a shelter. In some, you went down through a trapdoor.', 'Sous une maison, une cave sert d’abri. Dans certaines, on descendait par une trappe.'],
    ['Los grandes refugios excavados en la roca, como los de la calle Gisbert, todavía no existían.', 'The large shelters cut into the rock, like those in Calle Gisbert, did not exist yet.', 'Les grands abris creusés dans la roche, comme ceux de la rue Gisbert, n’existaient pas encore.'],
    ['[whispers] Un candil, un banco, un niño de pecho. [pause] Y esperar.', 'A lamp, a bench, a baby. And waiting.', 'Une lampe, un banc, un nourrisson. Et attendre.'],
    ['[quietly] Muchos no salieron hasta pasadas las nueve y media, cuando todo acabó.', 'Many did not come out until after half past nine, when it was all over.', 'Beaucoup ne sortirent qu’après neuf heures et demie, quand tout fut fini.'],
  ]),
  escena('incendio', ['Hacia la calle Gisbert', 'Towards Calle Gisbert', 'Vers la rue Gisbert'], [p(0, 'gisbert', { g: 0.25, hora: h(80), corte: true })], [
    ['Las bombas cayeron en toda la ciudad: la estación, el Arsenal, San Antón, Santa Lucía.', 'Bombs fell all over the city: the station, the Arsenal, San Antón, Santa Lucía.', 'Les bombes tombèrent sur toute la ville : la gare, l’Arsenal, San Antón, Santa Lucía.'],
    ['Esa misma noche, muchas familias se marcharon con lo que pudieron cargar.', 'That very night, many families left with whatever they could carry.', 'Cette même nuit, beaucoup de familles partirent avec ce qu’elles pouvaient porter.'],
  ]),
  escena('memoria', ['La memoria', 'Remembrance', 'La mémoire'], [p(0, 'fuente', { g: 0.35, hora: h(83), corte: true }), p(2, 'conjunto', { g: 0.4, z: [0.75, 1.1] })], [
    ['[sorrowful] ¿Cuántos murieron? Un estudio del Archivo Municipal cuenta dieciséis. Otras fuentes, cincuenta y ocho.', 'How many died? A study of the Municipal Archive counts sixteen. Other sources say fifty-eight.', 'Combien de morts ? Une étude des Archives municipales en compte seize. D’autres sources, cinquante-huit.'],
    ['En toda la guerra, la ciudad sufrió más de cien bombardeos.', 'Over the whole war, the city suffered more than a hundred bombings.', 'Pendant toute la guerre, la ville subit plus de cent bombardements.'],
    ['[softly] Noventa años después, esta plaza sigue aquí, con sus terrazas y sus niños.', 'Ninety years later, this square is still here, with its cafés and its children.', 'Quatre-vingt-dix ans plus tard, cette place est toujours là, avec ses terrasses et ses enfants.'],
    ['[slowly] Mirarla una noche así es una forma de no olvidarlos.', 'To look at it on a night like this is one way of not forgetting them.', 'La regarder par une nuit pareille est une façon de ne pas les oublier.'],
  ]),
];
