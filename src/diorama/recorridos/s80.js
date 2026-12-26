// Recorrido guiado del submarino S-80 Plus. Datos: los de su ficha.
import { vistas, CICLO } from '../s80-datos.js';
import { escena, planosDe } from '../tomas.js';
const p = planosDe(vistas), h = (s) => [s, CICLO];
export const recorrido = [
  escena('llegada', ['Hecho en Cartagena', 'Made in Cartagena', 'Fait à Carthagène'], [p(0, 'varadero', { g: 0.4, z: [1.0, 0.76], hora: h(12) }), p(1, 'proa', { g: 0.45, z: [1.12, 0.88], hora: h(22) })], [
    ['[softly] Un submarino está hecho para que *no* lo veas. Aprovecha.', 'A submarine is built so that you won’t see it. Make the most of this.', 'Un sous-marin est fait pour ne pas être vu. Profitez-en.'],
    ['Es un S ochenta *Plus*. Ochenta y un metros, y se construye aquí, en Cartagena.', 'This is an {S-80|S eighty} Plus. Eighty-one metres long, and it is built right here in Cartagena.', 'Voici un {S-80|S quatre-vingts} Plus. Quatre-vingt-un mètres, et on le construit ici, à Carthagène.'],
  ]),
  escena('popa', ['La hélice, con cuidado', 'Careful with the propeller', 'Attention à l’hélice'], [p(0, 'popa', { g: 0.4, z: [1.1, 0.88], hora: h(34) }), p(1, 'helice', { g: 0.4, z: [1.14, 0.88], hora: h(42) })], [
    ['Por detrás, los timones forman una *cruz*. Del más alto sale un sonar que se remolca, como una cola.', 'At the back, the rudders form a cross. From the tallest comes a sonar that is towed, like a tail.', 'À l’arrière, les gouvernails forment une croix. Du plus haut sort un sonar remorqué, comme une queue.'],
    ['[mischievously] La forma de la hélice es *secreta*. Esta es de las corrientes, no te emociones.', 'The shape of the propeller is secret. This is an ordinary one, so don’t get excited.', 'La forme de l’hélice est secrète. Celle-ci est ordinaire, ne vous emballez pas.'],
  ]),
  escena('operarios', ['A pie de casco', 'At the foot of the hull', 'Au pied de la coque'], [p(0, 'operarios', { g: 0.4, z: [1.12, 0.88], hora: h(60) }), p(1, 'vela', { g: 0.4, z: [1.1, 0.88], hora: h(70) })], [
    ['Visto desde abajo impone. El primero, el *Isaac Peral*, se entregó a la Armada en noviembre de dos mil veintitrés.', 'From below it is imposing. The first, Isaac Peral, was delivered to the Navy in November {2023|twenty twenty-three}.', 'Vu d’en bas, il impressionne. Le premier, l’Isaac Peral, a été livré en novembre {2023|deux mille vingt-trois}.'],
    ['Lleva el nombre de un marino *cartagenero*, que ya había hecho un submarino eléctrico en el siglo diecinueve.', 'It is named after a naval officer from Cartagena who had built an electric submarine back in the nineteenth century.', 'Il porte le nom d’un marin de Carthagène qui avait déjà fait un sous-marin électrique au dix-neuvième siècle.'],
  ]),
  escena('corte', ['Vamos a abrirlo', 'Let’s open it up', 'On l’ouvre'], [p(0, 'conjunto', { g: 0.4, z: [1.0, 0.8], hora: h(110) })], [
    ['[curious] ¿Y si le quitamos un *costado*? Dos pisos, máquinas detrás, gente en medio y torpedos delante.', 'What if we take off one side? Two decks, engines aft, people in the middle and torpedoes up front.', 'Et si on enlevait un flanc ? Deux ponts, les machines derrière, les gens au milieu, les torpilles devant.'],
    ['Vamos a recorrerlo de *popa* a proa. Agáchate en las puertas.', 'Let’s walk through it from stern to bow. Mind your head at the doors.', 'On va le parcourir de la poupe à la proue. Baissez la tête aux portes.'],
  ]),
  escena('motor', ['Un motor que no se oye', 'A motor you can’t hear', 'Un moteur qu’on n’entend pas'], [p(0, 'motor', { g: 0.3, z: [1.1, 0.86], hora: h(120) }), p(1, 'diesel', { corte: true, g: 0.3, z: [1.1, 0.86], hora: h(130) })], [
    ['Lo verde es el motor *eléctrico*. Él solo mueve casi tres mil toneladas, y sin hacer ruido.', 'The green thing is the electric motor. On its own it moves nearly three thousand tonnes, and quietly.', 'La grosse pièce verte est le moteur électrique. À lui seul, il pousse près de trois mille tonnes, sans bruit.'],
    ['Los tres diésel solo cargan las *baterías*. Pero respiran aire, así que hay que subir a buscarlo.', 'The three diesels only charge the batteries. But they breathe air, so you have to go up and get it.', 'Les trois diesels ne font que charger les batteries. Mais ils respirent : il faut remonter chercher de l’air.'],
  ]),
  escena('mastiles', ['El momento peligroso', 'The dangerous moment', 'Le moment dangereux'], [p(0, 'mastiles', { g: 0.4, z: [1.12, 0.88], hora: h(140) })], [
    ['Para eso saca un tubo fuera del agua. Y mientras está *asomado*, lo pueden descubrir.', 'To do that it raises a tube above the water. And while that is up, it can be found.', 'Pour cela, il sort un tube hors de l’eau. Et tant qu’il dépasse, on peut le repérer.'],
    ['[whispers] Un submarino que se asoma es un submarino *nervioso*.', 'A submarine that shows itself is a nervous submarine.', 'Un sous-marin qui se montre est un sous-marin nerveux.'],
  ]),
  escena('aip', ['Alcohol para no respirar', 'Alcohol instead of air', 'De l’alcool pour ne plus respirer'], [p(0, 'aip', { g: 0.3, z: [1.1, 0.88], hora: h(150) }), p(1, 'tanques', { g: 0.3, z: [1.12, 0.88], hora: h(160) })], [
    ['La solución es *bioetanol*: alcohol. Aquí se convierte en hidrógeno, y el hidrógeno en electricidad.', 'The answer is bioethanol: alcohol. Here it is turned into hydrogen, and the hydrogen into electricity.', 'La solution, c’est le bioéthanol : de l’alcool. Ici, il devient hydrogène, et l’hydrogène, électricité.'],
    ['Con ese alcohol y este depósito de *oxígeno*, puede pasar semanas sin subir.', 'With that alcohol and this tank of oxygen, it can go for weeks without coming up.', 'Avec cet alcool et ce réservoir d’oxygène, il peut passer des semaines sans remonter.'],
    ['El Isaac Peral aún no la lleva. El primero en estrenarla será el tercero de la serie, el *Cosme García*.', 'Isaac Peral does not have it yet. The first to use it will be the third in the class, Cosme García.', 'L’Isaac Peral ne l’a pas encore. Le premier à l’étrenner sera le troisième de la série, le Cosme García.'],
  ]),
  escena('mando', ['Aquí se decide todo', 'Where it is all decided', 'Ici, tout se décide'], [p(0, 'mando', { g: 0.3, z: [1.1, 0.88], hora: h(170) }), p(1, 'timon', { g: 0.3, z: [1.1, 0.9], hora: h(176) }), p(2, 'periscopio', { g: 0.3, z: [1.1, 0.9], hora: h(184) })], [
    ['La cámara de *mando*. No hay ventanas. Nadie ve el mar: lo escuchan.', 'The control room. There are no windows. Nobody sees the sea: they listen to it.', 'Le central. Pas de fenêtres. Personne ne voit la mer : on l’écoute.'],
    ['A babor, los que *conducen*. A estribor, los del sonar y las armas.', 'To port, the ones who drive. To starboard, sonar and weapons.', 'À bâbord, ceux qui conduisent. À tribord, le sonar et les armes.'],
    ['Y en el centro, el clásico: el *periscopio*. Hay cosas que no pasan de moda.', 'And in the middle, a classic: the periscope. Some things never go out of fashion.', 'Et au centre, un classique : le périscope. Il y a des choses indémodables.'],
  ]),
  escena('comida', ['¿Qué hay de comer?', 'What’s for lunch?', 'Qu’est-ce qu’on mange ?'], [p(0, 'cocina', { g: 0.3, z: [1.1, 0.9], hora: h(190) }), p(1, 'comedor', { g: 0.3, z: [1.1, 0.9], hora: h(198) })], [
    ['Justo debajo, la *cocina*. Pequeña de verdad, y para unas cuarenta personas.', 'Right below, the galley. It is truly tiny, and it feeds some forty people.', 'Juste en dessous, la cuisine. Vraiment petite, pour une quarantaine de personnes.'],
    ['[playfully] Cuando llevas semanas sin ver el sol, el menú es lo más *emocionante* del día.', 'When you haven’t seen the sun for weeks, the menu is the most exciting part of the day.', 'Quand on n’a pas vu le soleil depuis des semaines, le menu est le grand événement du jour.'],
  ]),
  escena('literas', ['Adiós a la cama caliente', 'No more hot bunks', 'Adieu la couchette chaude'], [p(0, 'literas', { g: 0.3, z: [1.1, 0.88], hora: h(206) }), p(1, 'comandante', { g: 0.3, z: [1.1, 0.9], hora: h(214) })], [
    ['Antes se dormía por turnos en la misma cama: uno salía y otro entraba. Aquí cada uno tiene la *suya*.', 'Crews used to share beds in shifts: one got out, another got in. Here everyone has their own.', 'Avant, on partageait le même lit à tour de rôle. Ici, chacun a le sien.'],
    ['Camarote individual solo hay *uno*: el de quien manda. Una cama, una mesita y poco más.', 'There is only one private cabin: the captain’s. A bed, a little desk and not much else.', 'Il n’y a qu’une cabine individuelle : celle du commandant. Un lit, une petite table et guère plus.'],
  ]),
  escena('torpedos', ['Seis tubos', 'Six tubes', 'Six tubes'], [p(0, 'torpedos', { g: 0.3, z: [1.1, 0.88], hora: h(222) }), p(1, 'tubos', { g: 0.35, z: [1.1, 0.88], hora: h(228) })], [
    ['Delante, los *torpedos*. Son largos, pesan muchísimo y hay que moverlos por este pasillo.', 'Up front, the torpedoes. They are long and heavy, and they are moved about in this passage.', 'À l’avant, les torpilles. Longues et lourdes, on les déplace dans ce couloir.'],
    ['Salen por seis tubos de medio metro de ancho. Ojalá no *salgan* nunca.', 'They leave through six tubes half a metre wide. Let’s hope they never do.', 'Elles sortent par six tubes d’un demi-mètre de large. Espérons qu’elles n’en sortent jamais.'],
  ]),
  escena('baterias', ['Lo que hay bajo el suelo', 'What lies under the floor', 'Ce qu’il y a sous le plancher'], [p(0, 'baterias', { g: 0.3, z: [1.1, 0.9], hora: h(234) })], [
    ['Bajo los pies, las *baterías*. Trescientas sesenta en total, entre proa y popa.', 'Under your feet, the batteries. Three hundred and sixty cells in all, between bow and stern.', 'Sous vos pieds, les batteries. Trois cent soixante éléments en tout, entre l’avant et l’arrière.'],
    ['Tu móvil también vive de una. Pero no lo metas en el *agua*.', 'Your phone lives off one too. But don’t try taking it underwater.', 'Votre téléphone aussi vit grâce à une batterie. Mais ne le plongez pas dans l’eau.'],
  ]),
  escena('sonar', ['Todo oídos', 'All ears', 'Tout ouïe'], [p(0, 'sonar', { g: 0.35, z: [1.1, 0.88], hora: h(108) })], [
    ['Y en la punta, el *sonar*. Los oídos del barco.', 'And right at the tip, the sonar. The ears of the boat.', 'Et tout à la pointe, le sonar. Les oreilles du bateau.'],
    ['[whispers] Aquí gana el que escucha mejor. Y el que hace menos *ruido*.', 'Down here, the best listener wins. And the one who makes the least noise.', 'Ici, c’est celui qui écoute le mieux qui gagne. Et celui qui fait le moins de bruit.'],
  ]),
  escena('final', ['Y desaparece', 'And it disappears', 'Et il disparaît'], [p(0, 'crucero', { g: 0.45, z: [0.86, 1.08], hora: h(124) })], [
    ['Cerramos el casco, y *silencio*.', 'We close the hull, and then silence.', 'On referme la coque, et puis le silence.'],
    ['Si un día miras el mar desde Cartagena y no ves nada… puede que esté *ahí*.', 'If one day you look out to sea from Cartagena and see nothing… it may well be there.', 'Si un jour vous regardez la mer depuis Carthagène et ne voyez rien… il est peut-être là.'],
  ]),
];
