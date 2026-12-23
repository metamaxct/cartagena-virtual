// Recorrido guiado de la Calle Mayor. Datos: los de su ficha (Región de Murcia Digital, Casino de Cartagena, plantas de OpenStreetMap). Lo inventado se dice.
import { vistas } from '../mayor-datos.js';
import { escena, planosDe } from '../tomas.js';
const p = planosDe(vistas);
export const recorrido = [
  escena('llegada', ['El salón de la ciudad', 'The city’s drawing room', 'Le salon de la ville'], [p(0, 'conjunto', { g: 0.4, z: [1.4, 0.92] })], [
    ['[softly] Cartagena, {1916|mil novecientos dieciséis}. Una mañana cualquiera en la calle Mayor.', 'Cartagena, {1916|nineteen sixteen}. An ordinary morning on Calle Mayor.', 'Carthagène, {1916|mille neuf cent seize}. Un matin ordinaire dans la rue Mayor.'],
    ['[warmly] Aquí se compra, se saluda y se *mira*. [playfully] Sobre todo, se mira.', 'Here people shop, greet each other and look. Above all, they look.', 'Ici, on achète, on se salue et l’on regarde. Surtout, on regarde.'],
    ['Las minas han dejado dinero, y el dinero ha dejado fachadas.', 'The mines have brought money, and money has brought façades.', 'Les mines ont apporté de l’argent, et l’argent a apporté des façades.'],
  ]),
  escena('paseo', ['A pie de calle', 'At street level', 'Au ras de la rue'], [p(0, 'paseo', { g: 0.1, z: [0.95, 0.72], b: 0.03, sobre: 6 })], [
    ['La calle apenas mide *siete* metros y medio de ancho.', 'The street is barely seven and a half metres wide.', 'La rue fait à peine sept mètres et demi de large.'],
    ['Por eso las casas crecen hacia arriba, y se asoman con miradores.', 'So the houses grow upwards, and lean out with glazed balconies.', 'Alors les maisons poussent vers le haut et s’avancent avec leurs bow-windows.'],
    ['[playfully] Un mirador es una ventana con *paciencia*: se ve todo sin salir de casa.', 'A glazed balcony is a window with patience: you see everything without leaving home.', 'Un bow-window est une fenêtre patiente : on voit tout sans sortir de chez soi.'],
    ['[warmly] Toldos, pavimento liso, sombreros: así aparece en las fotografías antiguas.', 'Awnings, smooth paving, hats: that is how it looks in old photographs.', 'Auvents, pavé lisse, chapeaux : c’est ainsi qu’elle apparaît sur les photos anciennes.'],
  ]),
  escena('cervantes', ['Casa Cervantes', 'Casa Cervantes', 'Casa Cervantes'], [p(0, 'cervantes', { g: 0.35, sobre: 6 })], [
    ['[happy] Esta es la Casa Cervantes. La primera obra en Cartagena del arquitecto Víctor Beltrí.', 'This is Casa Cervantes. The first Cartagena building by the architect Víctor Beltrí.', 'Voici la Casa Cervantes. La première œuvre à Carthagène de l’architecte Víctor Beltrí.'],
    ['[warmly] Se terminó en {1900|mil novecientos}. Mira sus grandes miradores blancos, uno en cada extremo.', 'It was finished in {1900|nineteen hundred}. Look at its great white bay windows, one at each end.', 'Elle fut achevée en {1900|mille neuf cents}. Voyez ses grands bow-windows blancs, un à chaque bout.'],
    ['[curious] Beltrí acabaría cambiando la cara de media ciudad.', 'Beltrí would end up changing the face of half the city.', 'Beltrí finirait par changer le visage de la moitié de la ville.'],
    ['[warmly] El escudo de arriba corona la fachada como una firma.', 'The crest at the top crowns the façade like a signature.', 'L’écusson du haut couronne la façade comme une signature.'],
  ]),
  escena('casino', ['El Casino', 'The Casino', 'Le Casino'], [p(0, 'casino', { g: 0.35 })], [
    ['Al lado, de *rojo*, el Casino. Por dentro es un palacio del siglo dieciocho.', 'Next door, in red, the Casino. Behind the façade is an eighteenth-century palace.', 'À côté, en rouge, le Casino. Derrière la façade, un palais du dix-huitième siècle.'],
    ['[playfully] En {1896|mil ochocientos noventa y seis} le pusieron traje nuevo: hierro, madera en los bajos y adornos de zinc.', 'In {1896|eighteen ninety-six} it was given a new suit: iron, wood on the ground floor and zinc ornaments.', 'En {1896|mille huit cent quatre-vingt-seize}, on lui fit un habit neuf : fer, bois au rez-de-chaussée et ornements de zinc.'],
    ['[curious] No es una sala de juego. [warmly] Es un *club*: tertulia, prensa y café.', 'It is not a gambling house. It is a club: conversation, newspapers and coffee.', 'Ce n’est pas une salle de jeu. C’est un cercle : conversation, presse et café.'],
    ['Desde sus balcones se ve pasar a *todo* el mundo. [chuckles] Y todo el mundo lo sabe.', 'From its balconies you can watch everyone go by. And everyone knows it.', 'De ses balcons, on voit passer tout le monde. Et tout le monde le sait.'],
  ]),
  escena('llagostera', ['Casa Llagostera', 'Casa Llagostera', 'Casa Llagostera'], [p(0, 'llagostera', { g: 0.3 }), p(1, 'azulejos', { g: 0.25 })], [
    ['[excited] Y la recién llegada: la Casa Llagostera, terminada este mismo año.', 'And the newcomer: Casa Llagostera, finished this very year.', 'Et la nouvelle venue : la Casa Llagostera, achevée cette année même.'],
    ['[awe] Su fachada se lee como un *cuadro*. [warmly] Es cerámica pintada.', 'Its façade can be read like a painting. It is painted ceramic.', 'Sa façade se lit comme un tableau. C’est de la céramique peinte.'],
    ['Arriba y abajo, dos dioses: Mercurio, el del comercio, y Minerva, la de la sabiduría.', 'One above the other, two gods: Mercury, of commerce, and Minerva, of wisdom.', 'L’un au-dessus de l’autre, deux dieux : Mercure, le commerce, et Minerve, la sagesse.'],
    ['Y cuatro escudos: Cartagena, Murcia, Barcelona y Manlleu. [softly] El mapa de una familia.', 'And four coats of arms: Cartagena, Murcia, Barcelona and Manlleu. The map of a family.', 'Et quatre blasons : Carthagène, Murcie, Barcelone et Manlleu. La carte d’une famille.'],
  ]),
  escena('organillo', ['Música en la acera', 'Music on the pavement', 'Musique sur le trottoir'], [p(0, 'organillo', { g: 0.12, corte: true, z: [0.98, 0.9], b: 0.02, tope: 1 }), p(2, 'limpiabotas', { g: 0.12, z: [1, 0.92], tope: 1, movil: [0, 0, 0, -0.75], corte: true })], [
    ['[excited] ¡Escucha! Un organillo. [warmly] Basta girar la manivela para que la calle cambie de humor.', 'Listen! A barrel organ. Just turn the handle and the whole street changes its mood.', 'Écoutez ! Un orgue de Barbarie. Un tour de manivelle, et la rue change d’humeur.'],
    ['La tonada la hemos compuesto para esta maqueta.', 'We composed the tune for this model.', 'L’air a été composé pour cette maquette.'],
    ['Un poco más allá, el limpiabotas. [sorrowful] No todos los que están en la calle Mayor vienen a pasear.', 'A little further on, the shoeshiner. Not everyone on Calle Mayor is here for a stroll.', 'Un peu plus loin, le cireur de chaussures. Tout le monde ne vient pas rue Mayor pour flâner.'],
  ]),
  escena('cafe', ['El café', 'The café', 'Le café'], [p(0, 'cafe', { g: 0.35, sobre: 12, corte: true })], [
    ['[curious] Hemos abierto las casas de enfrente para que veas las tiendas. [playfully] Son imaginadas, y por eso no llevan nombre.', 'We have opened the houses opposite so you can see the shops. They are imagined, so they bear no name.', 'Nous avons ouvert les maisons d’en face pour montrer les boutiques. Imaginées, elles n’ont pas de nom.'],
    ['[warmly] En el café, veladores de mármol y un piano. [playfully] Aquí se arregla el *mundo* cada tarde.', 'In the café, marble tables and a piano. The world is put to rights here every afternoon.', 'Au café, des guéridons de marbre et un piano. On y refait le monde chaque après-midi.'],
    ['[softly] Un camarero cruza la sala con la bandeja en alto. Nadie tiene prisa.', 'A waiter crosses the room with his tray held high. Nobody is in a hurry.', 'Un serveur traverse la salle, plateau levé. Personne n’est pressé.'],
  ]),
  escena('telas', ['Telas y navajas', 'Cloth and razors', 'Étoffes et rasoirs'], [p(0, 'telas', { g: 0.3 }), p(1, 'barberia', { g: 0.3 })], [
    ['En la tienda de telas, el género se toca antes de comprarlo. Se mide, se corta y se apunta.', 'In the draper’s, you feel the cloth before you buy. It is measured, cut and written down.', 'Chez le marchand d’étoffes, on touche avant d’acheter. On mesure, on coupe et l’on note.'],
    ['En la barbería, toalla caliente y navaja. [playfully] Y las últimas noticias, sin haberlas pedido.', 'At the barber’s, a hot towel and a razor. And the latest news, whether you asked for it or not.', 'Chez le barbier, serviette chaude et rasoir. Et les dernières nouvelles, sans les avoir demandées.'],
  ]),
  escena('dulces', ['Dulces y remedios', 'Sweets and remedies', 'Douceurs et remèdes'], [p(0, 'dulces', { g: 0.3 }), p(1, 'botica', { g: 0.3 })], [
    ['[happy] La confitería huele a azúcar tostada. Difícil pasar de largo.', 'The confectioner’s smells of toasted sugar. Hard to walk past.', 'La confiserie sent le sucre grillé. Difficile de passer son chemin.'],
    ['[playfully] Y si te excedes, al lado está la *botica*, con sus tarros en fila y un remedio para cada cosa.', 'And if you overdo it, next door is the pharmacy, with its rows of jars and a remedy for everything.', 'Et si vous en abusez, à côté se trouve la pharmacie, ses bocaux alignés et un remède pour tout.'],
    ['[warmly] Tras el mostrador se pesa, se mezcla y se envuelve, todo a mano.', 'Behind the counter they weigh, mix and wrap, all by hand.', 'Derrière le comptoir, on pèse, on mélange et l’on emballe, tout à la main.'],
  ]),
  escena('despedida', ['La misma calle', 'The same street', 'La même rue'], [p(0, 'conjunto', { g: -0.6, z: [0.85, 1.25], sobre: 3 })], [
    ['[sorrowful] Han pasado más de cien años. Ya no hay organillo [short pause] ni sombreros.', 'More than a hundred years have passed. The barrel organ and the hats are gone.', 'Plus de cent ans ont passé. Il n’y a plus d’orgue de Barbarie, ni de chapeaux.'],
    ['[happy] Pero las tres casas siguen en su *sitio*.', 'But the three houses are still in their place.', 'Mais les trois maisons sont toujours à leur place.'],
    ['[warmly] Cuando pases por la calle Mayor, levanta la vista por encima de los escaparates. [softly] Lo mejor está arriba.', 'When you walk down Calle Mayor, look up above the shop windows. The best part is up there.', 'Quand vous passerez rue Mayor, levez les yeux au-dessus des vitrines. Le meilleur est en haut.'],
  ]),
];
