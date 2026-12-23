// Recorrido guiado de las Puertas del Muelle. Datos: los de su ficha (fotografía anterior a 1900, Almarza, Murcia Economía, Murgetana). Lo inventado se dice.
import { vistas } from '../puertas-datos.js';
import { escena, planosDe } from '../tomas.js';
const p = planosDe(vistas);
export const recorrido = [
  escena('llegada', ['La ciudad y el mar', 'The city and the sea', 'La ville et la mer'], [p(0, 'conjunto', { g: 0.45, z: [1.4, 0.9] })], [
    ['[softly] Cartagena, {1899|mil ochocientos noventa y nueve}. Se acaba un siglo.', 'Cartagena, {1899|eighteen ninety-nine}. A century is ending.', 'Carthagène, {1899|mille huit cent quatre-vingt-dix-neuf}. Un siècle s’achève.'],
    ['[warmly] Entre la ciudad y el puerto se alza una *muralla*. Y en la muralla, una puerta.', 'Between the city and the harbour stands a wall. And in the wall, a gate.', 'Entre la ville et le port se dresse une muraille. Et dans la muraille, une porte.'],
    ['[dramatically] Todo lo que llega por mar pasa por aquí.', 'Everything that arrives by sea comes through here.', 'Tout ce qui arrive par la mer passe par ici.'],
  ]),
  escena('puerta', ['Dos arcos', 'Two arches', 'Deux arcs'], [p(0, 'puerta', { g: 0.4 })], [
    ['La muralla la mandó construir Carlos tercero, en el siglo dieciocho.', 'The wall was ordered by King Charles the Third, in the eighteenth century.', 'La muraille fut commandée par le roi Charles trois, au dix-huitième siècle.'],
    ['Tenía tres puertas: la de Madrid, la de San José [short pause] [happy] y esta, la del *Muelle*.', 'It had three gates: Madrid, San José and this one, the Quay Gate.', 'Elle avait trois portes : celle de Madrid, celle de San José et celle-ci, la porte du Quai.'],
    ['[warmly] Dos arcos iguales, cuatro pilastras y una garita en medio. [curious] La conocemos por una fotografía.', 'Two equal arches, four pilasters and a sentry box between them. We know it from a photograph.', 'Deux arcs égaux, quatre pilastres et une guérite au milieu. Nous la connaissons par une photographie.'],
  ]),
  escena('escudo', ['El escudo', 'The coat of arms', 'Les armoiries'], [p(0, 'escudo', { g: 0.35 })], [
    ['Arriba, un escudo y una lápida. En la foto apenas se distinguen.', 'Above, a coat of arms and a stone tablet. In the photo they are barely visible.', 'En haut, des armoiries et une plaque. Sur la photo, on les distingue à peine.'],
    ['[playfully] Por eso la lápida tiene trazos sin letras. Preferimos no *inventar* lo que decía.', 'That is why the tablet has strokes but no letters. We would rather not invent what it said.', 'C’est pourquoi la plaque porte des traits sans lettres. Nous préférons ne pas inventer ce qu’elle disait.'],
  ]),
  escena('carro', ['Pasa el carro', 'Here comes the cart', 'Voilà la charrette'], [p(0, 'carro', { g: 0.35 }), p(2, 'pasos', { g: 0.3, sobre: 16 })], [
    ['[excited] ¡Paso! Un carro de mula cruza bajo el arco, camino del muelle.', 'Make way! A mule cart passes under the arch, heading for the quay.', 'Place ! Une charrette à mule passe sous l’arc, en route vers le quai.'],
    ['Las ruedas retumban y los paseantes se apartan.', 'The wheels rumble and the strollers step aside.', 'Les roues grondent et les promeneurs s’écartent.'],
    ['[warmly] Al levantar la cubierta se ven los dos pasos. [playfully] Su interior es una suposición nuestra.', 'With the top lifted off, you can see both passages. Their interior is our own guess.', 'En soulevant le dessus, on voit les deux passages. Leur intérieur est une supposition de notre part.'],
  ]),
  escena('guardia', ['El cuerpo de guardia', 'The guardroom', 'Le corps de garde'], [p(0, 'guardia', { g: 0.35 })], [
    ['Aquí descansa la guardia: unos camastros, una mesa [short pause] [sighs] y muchas horas por delante.', 'Here the guard rests: a few bunks, a table and long hours ahead.', 'Ici se repose la garde : quelques couchettes, une table et de longues heures devant soi.'],
    ['[softly] En la garita de fuera, un centinela aguanta de pie.', 'In the sentry box outside, one of them stands his watch.', 'Dans la guérite, dehors, une sentinelle reste debout.'],
    ['[warmly] Cartagena es plaza militar, y se nota en cada esquina.', 'Cartagena is a military town, and it shows on every corner.', 'Carthagène est une place militaire, et cela se voit à chaque coin de rue.'],
  ]),
  escena('plaza', ['Del lado de la ciudad', 'On the city side', 'Côté ville'], [p(0, 'plaza', { g: 0.35, sobre: 6 }), p(1, 'miradores', { g: 0.35, sobre: 14 })], [
    ['[curious] Por detrás, la ciudad. De este lado no hemos encontrado *ninguna* imagen.', 'Behind it, the city. We have found no picture of this side at all.', 'Derrière, la ville. De ce côté, nous n’avons trouvé aucune image.'],
    ['[warmly] Las casas altas, con balcones y miradores, sí asoman en las fotos por encima del muro.', 'The tall houses, with balconies and bay windows, do appear in the photos above the wall.', 'Les hautes maisons, à balcons et bow-windows, apparaissent bien sur les photos, au-dessus du mur.'],
    ['[softly] Desde esas ventanas se veían llegar los barcos.', 'From those windows you could watch the ships come in.', 'De ces fenêtres, on voyait arriver les bateaux.'],
  ]),
  escena('puesto', ['Al pie del muro', 'At the foot of the wall', 'Au pied du mur'], [p(0, 'puesto', { g: 0.35, sobre: 16 }), p(1, 'capitania', { g: 0.3 })], [
    ['[happy] Al pie del muro hay de todo: un puesto con toldo, una caseta, un pabellón de cristal.', 'At the foot of the wall there is a bit of everything: a stall, a hut, a glass pavilion.', 'Au pied du mur, il y a de tout : un étal, une cabane, un pavillon vitré.'],
    ['[warmly] Y la Capitanía, donde se apunta cada barco que entra y cada barco que sale.', 'And the harbour office, where every ship in and every ship out is written down.', 'Et la capitainerie, où l’on note chaque bateau qui entre et chaque bateau qui sort.'],
    ['El reparto de los edificios sigue una vista antigua del puerto.', 'The layout of the buildings follows an old view of the harbour.', 'La disposition des bâtiments suit une vue ancienne du port.'],
  ]),
  escena('darsena', ['La dársena', 'The boat basin', 'La darse'], [p(0, 'darsena', { g: 0.4 }), p(3, 'redes', { g: 0.2, z: [0.78, 0.68], mira: [-1.1, 0, 1.2] })], [
    ['[softly] En la dársena se mecen las barcas de vela latina.', 'In the basin, the lateen-sailed boats are rocking.', 'Dans la darse se balancent les barques à voile latine.'],
    ['[warmly] Estaba donde hoy está la plaza de los Héroes de Cavite. [surprised] Sí: donde ahora se pasea, había *agua*.', 'It lay where the Héroes de Cavite square is now. Yes: where people stroll today, there was water.', 'Elle se trouvait là où est la place des Héros de Cavite. Oui : là où l’on se promène, il y avait de l’eau.'],
    ['[playfully] La hemos encogido un poco, para que quepa en la maqueta.', 'We have shrunk it a little, so that it fits in the model.', 'Nous l’avons un peu rétrécie, pour qu’elle tienne dans la maquette.'],
    ['[warmly] En los escalones, los pescadores repasan sus redes.', 'On the steps, the fishermen go over their nets.', 'Sur les marches, les pêcheurs vérifient leurs filets.'],
  ]),
  escena('espuertas', ['El esparto, otra vez', 'Esparto, once again', 'Le sparte, encore'], [p(0, 'espuertas', { g: 0.35 })], [
    ['[curious] Fíjate en las espuertas. Son de *esparto*, como hace dos mil años.', 'Look at the baskets. They are made of esparto, as they were two thousand years ago.', 'Regardez les couffins. Ils sont en sparte, comme il y a deux mille ans.'],
    ['[sighs] Se llenan, se pesan y vuelta a empezar.', 'They are filled, weighed, and it all starts again.', 'On les remplit, on les pèse, et l’on recommence.'],
    ['[warmly] Aquí se carga y se descarga a *mano*. Cada bulto tiene detrás una espalda.', 'Here everything is loaded and unloaded by hand. Behind every load there is a back.', 'Ici, on charge et on décharge à la main. Derrière chaque charge, il y a un dos.'],
  ]),
  escena('falucho', ['El falucho', 'The felucca', 'La felouque'], [p(0, 'falucho', { g: 0.4, sobre: 9 }), p(1, 'grua', { g: 0.3, sobre: 5 })], [
    ['Un falucho acaba de atracar en el muelle de Alfonso doce, inaugurado en {1877|mil ochocientos setenta y siete}.', 'A felucca has just docked at the Alfonso the Twelfth quay, opened in {1877|eighteen seventy-seven}.', 'Une felouque vient d’accoster au quai Alphonse douze, inauguré en {1877|mille huit cent soixante-dix-sept}.'],
    ['[excited] Dos hombres giran el torno, y la carga vuela hasta tierra.', 'Two men turn the winch, and the cargo flies ashore.', 'Deux hommes tournent le treuil, et la cargaison vole jusqu’à terre.'],
    ['[warmly] La grúa y el barco los hemos imaginado, siguiendo los de las fotos.', 'We have imagined the crane and the boat, following those in the photos.', 'La grue et le bateau sont imaginés, d’après ceux des photos.'],
  ]),
  escena('quiosco', ['Un respiro', 'A moment’s rest', 'Un moment de répit'], [p(0, 'quiosco', { g: 0.35, sobre: 5 })], [
    ['[happy] Y para quien no trabaja, el quiosco. Un refresco, un poco de sombra y un acordeón.', 'And for those not working, the kiosk. A cool drink, a little shade and an accordion.', 'Et pour ceux qui ne travaillent pas, le kiosque. Une boisson fraîche, un peu d’ombre et un accordéon.'],
    ['[playfully] La melodía es nuestra. [warmly] El quiosco de cúpula se ve en las imágenes del puerto.', 'The melody is ours. The domed kiosk does appear in pictures of the harbour.', 'La mélodie est de nous. Le kiosque à coupole, lui, figure sur les images du port.'],
  ]),
  escena('despedida', ['Abrir la ciudad', 'Opening up the city', 'Ouvrir la ville'], [p(0, 'remos', { g: 0.25 }), p(1, 'conjunto', { g: -0.7, z: [0.8, 1.2] })], [
    ['[sorrowful] A esta puerta le queda *muy* poco.', 'This gate does not have long left.', 'Cette porte n’en a plus pour longtemps.'],
    ['[warmly] A comienzos del siglo veinte la derribaron, para abrir la ciudad al puerto.', 'At the start of the twentieth century it was pulled down, to open the city to the harbour.', 'Au début du vingtième siècle, on l’abattit pour ouvrir la ville sur le port.'],
    ['[playfully] Las fuentes no se ponen de acuerdo en el año.', 'The sources do not agree on the year.', 'Les sources ne s’accordent pas sur l’année.'],
    ['[happy] La ciudad ganó el mar. [sorrowful] Y perdió su puerta.', 'The city gained the sea. And lost its gate.', 'La ville y gagna la mer. Et perdit sa porte.'],
  ]),
];
