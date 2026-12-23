// Recorrido guiado del puerto y El Batel. Datos: los de su ficha (web de El Batel, OpenStreetMap). Lo inventado se dice.
import { vistas } from '../batel-datos.js';
import { escena, planosDe } from '../tomas.js';
const p = planosDe(vistas);
export const recorrido = [
  escena('llegada', ['Un atardecer de verano', 'A summer evening', 'Un soir d’été'], [p(0, 'conjunto', { g: 0.45, z: [1.3, 0.8] })], [
    ['[softly] Verano de {2026|dos mil veintiséis}. El sol se va, [happy] y el puerto se enciende.', 'Summer, {2026|two thousand and twenty-six}. The sun is going down, and the harbour lights up.', 'Été {2026|deux mille vingt-six}. Le soleil s’en va, et le port s’illumine.'],
    ['[awe] Esta es la bahía que hace más de dos mil años eligió Cartago.', 'This is the bay that Carthage chose more than two thousand years ago.', 'Voici la baie que Carthage choisit il y a plus de deux mille ans.'],
    ['[warmly] Sigue llegando gente por mar. [playfully] Pero ahora viene de *vacaciones*.', 'People still arrive by sea. But now they come on holiday.', 'On arrive toujours par la mer. Mais maintenant, on vient en vacances.'],
  ]),
  escena('paseo', ['El paseo', 'The promenade', 'La promenade'], [p(0, 'paseo', { g: 0.25 }), p(1, 'terraza', { g: -0.2, z: [1, 0.9], movil: [0, 0, 0, -0.4] })], [
    ['El paseo de madera corre junto al agua, bajo las palmeras.', 'The wooden promenade runs beside the water, under the palm trees.', 'La promenade de bois longe l’eau, sous les palmiers.'],
    ['[happy] En la terraza, algo frío y ninguna prisa.', 'On the terrace, something cold and no hurry at all.', 'En terrasse, une boisson fraîche et aucune hâte.'],
    ['[playfully] Unos caminan, otros miran, y casi todos acaban haciendo la misma *foto*.', 'Some walk, some gaze, and almost everyone ends up taking the same photo.', 'Les uns marchent, les autres regardent, et presque tous finissent par prendre la même photo.'],
    ['[softly] Es la hora buena: la luz es naranja y el calor afloja.', 'This is the best hour: the light is orange and the heat eases.', 'C’est la bonne heure : la lumière est orange et la chaleur retombe.'],
  ]),
  escena('veleros', ['Los mástiles', 'The masts', 'Les mâts'], [p(0, 'veleros', { g: 0.35, sobre: 4 })], [
    ['Veleros, motoras y un bosque de mástiles. [whispers] Si cierras los ojos, se oyen los cabos golpear.', 'Yachts, motorboats and a forest of masts. Close your eyes and you can hear the ropes tapping.', 'Voiliers, vedettes et une forêt de mâts. Fermez les yeux : on entend claquer les cordages.'],
    ['[softly] Aquí duermen barcos de todos los tamaños, atados a la ciudad por un cabo.', 'Boats of every size sleep here, tied to the city by a rope.', 'Ici dorment des bateaux de toutes tailles, attachés à la ville par un cordage.'],
    ['[warmly] Ningún barco de la maqueta copia uno real.', 'No boat in the model copies a real one.', 'Aucun bateau de la maquette ne copie un vrai.'],
  ]),
  escena('crucero', ['El crucero', 'The cruise ship', 'Le paquebot'], [p(0, 'crucero', { g: 0.35 }), p(3, 'pasarela', { g: 0.3 })], [
    ['[awe] Al fondo, un crucero: una ciudad de luces que hoy duerme aquí.', 'In the background, a cruise ship: a city of lights that is resting here tonight.', 'Au fond, un paquebot : une ville de lumières qui dort ici ce soir.'],
    ['[playfully] No lleva nombre ni bandera de compañía: es un barco inventado.', 'It bears no name and no company flag: it is an invented ship.', 'Il ne porte ni nom ni pavillon de compagnie : c’est un bateau inventé.'],
    ['[warmly] Lo hemos acercado. En la realidad el muelle queda a unos ciento ochenta metros.', 'We have brought it closer. In reality, the quay is about a hundred and eighty metres away.', 'Nous l’avons rapproché. En réalité, le quai est à environ cent quatre-vingts mètres.'],
    ['[happy] Los pasajeros bajan por la pasarela. Tienen unas horas para descubrir más de *dos* mil años.', 'The passengers come down the gangway. They have a few hours to discover more than two thousand years.', 'Les passagers descendent la passerelle. Ils ont quelques heures pour découvrir plus de deux mille ans.'],
  ]),
  escena('remeros', ['Los remeros', 'The rowers', 'Les rameurs'], [p(0, 'remeros', { g: 0.35, sobre: 4, corte: true }), p(3, 'navega', { g: 0.3 })], [
    ['[whispers] Entre tanto motor, un sonido antiguo: el de los remos.', 'Among all the engines, an ancient sound: oars.', 'Parmi tant de moteurs, un son ancien : celui des rames.'],
    ['[warmly] Todos tiran a una. Si uno se pierde, [short pause] se nota en el agua.', 'They all pull as one. If someone loses the beat, the water shows it.', 'Tous tirent ensemble. Si l’un se perd, cela se voit dans l’eau.'],
    ['[curious] Un batel es esto: una barca de remo. [warmly] Y con ese mismo nombre se conoce el edificio de enfrente.', 'This is a batel: a rowing boat. The building opposite goes by the same name.', 'Voici un batel : une barque à rames. Le bâtiment d’en face porte le même nom.'],
    ['[softly] Y un velero vuelve a casa, despacio, con el último viento de la tarde.', 'And a yacht heads home, slowly, on the last wind of the day.', 'Et un voilier rentre, lentement, avec le dernier vent du jour.'],
  ]),
  escena('batel', ['El Batel', 'El Batel', 'El Batel'], [p(0, 'batel', { g: 0.35, sobre: 4 }), p(2, 'fachada', { g: 0.3 })], [
    ['[awe] Ahí está El Batel, el auditorio. *Doscientos* metros de largo.', 'There it is: El Batel, the auditorium. Two hundred metres long.', 'Voici El Batel, l’auditorium. Deux cents mètres de long.'],
    ['[warmly] Lo diseñaron José Selgas y Lucía Cano, y dio su primer concierto en {2011|dos mil once}.', 'It was designed by José Selgas and Lucía Cano, and held its first concert in {2011|two thousand and eleven}.', 'Il est l’œuvre de José Selgas et Lucía Cano, et donna son premier concert en {2011|deux mille onze}.'],
    ['[curious] La piel es de plástico translúcido y aluminio. [playfully] De día recuerda a unos contenedores apilados.', 'Its skin is translucent plastic and aluminium. By day it recalls stacked shipping containers.', 'Sa peau est en plastique translucide et aluminium. Le jour, on dirait des conteneurs empilés.'],
    ['[awe] De noche, la luz sale de *dentro*.', 'By night, the light comes from within.', 'La nuit, la lumière vient de l’intérieur.'],
  ]),
  escena('entrada', ['Llega el público', 'The audience arrives', 'Le public arrive'], [p(0, 'entrada', { g: 0.3, sobre: 10, corte: true })], [
    ['[happy] Hoy hay concierto. Reencuentros, abrazos y la entrada en el móvil.', 'There is a concert tonight. Reunions, hugs and tickets on the phone.', 'Ce soir, il y a concert. Retrouvailles, embrassades et billet sur le téléphone.'],
    ['[warmly] Una rampa roja los lleva hacia dentro, y hacia abajo.', 'A red ramp leads them inside, and downwards.', 'Une rampe rouge les mène à l’intérieur, et vers le bas.'],
    ['[playfully] Ese muro naranja parece decir algo. Sus signos los hemos inventado nosotros.', 'That orange wall seems to be saying something. We invented its signs.', 'Ce mur orange semble dire quelque chose. Ses signes sont inventés.'],
  ]),
  escena('seccion', ['Bajo el nivel del mar', 'Below sea level', 'Sous le niveau de la mer'], [p(0, 'seccion', { g: 0.35, sobre: 16 })], [
    ['[curious] Vamos a levantar la tapa. Mira hasta dónde baja.', 'Let us lift the lid. Look how deep it goes.', 'Soulevons le couvercle. Voyez jusqu’où ça descend.'],
    ['[surprised] La sala se hunde por debajo del nivel del mar. En la realidad, todavía *más* que aquí.', 'The hall sinks below sea level. In reality, even further than here.', 'La salle s’enfonce sous le niveau de la mer. En réalité, plus encore qu’ici.'],
    ['[warmly] Así el edificio parece bajo desde el paseo, y guarda dentro una sala enorme.', 'So the building looks low from the promenade, yet holds an enormous hall.', 'Ainsi, le bâtiment paraît bas depuis la promenade, et cache une salle immense.'],
  ]),
  escena('sala', ['La sala', 'The hall', 'La salle'], [p(0, 'sala', { g: 0.12, z: [1.06, 0.92], b: 0.02, sobre: 12, corte: true, tope: 1.1 })], [
    ['[awe] Por dentro, un mar *turquesa*. Caben mil cuatrocientas personas, entre el patio y dos anfiteatros.', 'Inside, a turquoise sea. It holds fourteen hundred people, in the stalls and two balconies.', 'À l’intérieur, une mer turquoise. Mille quatre cents places, entre parterre et deux balcons.'],
    ['[whispers] Se apagan los murmullos.', 'The murmuring fades away.', 'Les murmures s’éteignent.'],
  ]),
  escena('concierto', ['El concierto', 'The concert', 'Le concert'], [p(0, 'concierto', { g: 0.12, z: [1.05, 0.85], b: 0.02, corte: true, tope: 1.1 }), p(1, 'orquesta', { g: 0.2 })], [
    ['[dramatically] El director alza los brazos, y la caja de madera se llena de música.', 'The conductor raises his arms, and the wooden box fills with music.', 'Le chef lève les bras, et la boîte de bois se remplit de musique.'],
    ['[warmly] La orquesta es imaginaria y la pieza es nuestra. [softly] El escalofrío es el de siempre.', 'The orchestra is imaginary and the piece is ours. The shiver is the same as ever.', 'L’orchestre est imaginaire et le morceau est de nous. Le frisson, lui, est le même que toujours.'],
  ], { aire: 2.4 }),
  escena('despedida', ['Mirar al mar', 'Looking out to sea', 'Regarder la mer'], [p(0, 'puerto', { g: 0.35, sobre: 16, corte: true }), p(2, 'conjunto', { g: -0.6, z: [0.75, 1.1] })], [
    ['Durante siglos, una muralla separó la ciudad de su puerto.', 'For centuries, a wall kept the city apart from its harbour.', 'Pendant des siècles, une muraille sépara la ville de son port.'],
    ['[happy] Hoy se llega paseando.', 'Today you can simply stroll there.', 'Aujourd’hui, on y va en se promenant.'],
    ['[warmly] Por aquí llegaron plata, soldados, mármol, noticias. Y gente.', 'Silver, soldiers, marble and news came in this way. And people.', 'Par ici arrivèrent l’argent, les soldats, le marbre, les nouvelles. Et les gens.'],
    ['[softly] Barcos, música y una última luz sobre el agua. [short pause] [happy] Cartagena, al atardecer.', 'Ships, music and one last light on the water. Cartagena, at dusk.', 'Des bateaux, de la musique et une dernière lumière sur l’eau. Carthagène, au crépuscule.'],
  ]),
];
