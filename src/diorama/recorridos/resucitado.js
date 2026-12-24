// Recorrido guiado de La carrera de la Virgen. Datos: los de su ficha (cofradía, Ayuntamiento, prensa). Lo interpretado se explica en la ficha.
import { vistas } from '../resucitado-datos.js';
import { escena, planosDe } from '../tomas.js';
const p = planosDe(vistas);
export const recorrido = [
  escena('domingo', ['Domingo de Resurrección', 'Easter Sunday', 'Dimanche de Pâques'], [p(0, 'conjunto', { g: 0.35, z: [1.12, 0.88], hora: [1], corte: true })], [
    ['[warmly] Domingo de Resurrección de {2026|dos mil veintiséis}. Son las tres menos cuarto de la tarde.', 'Easter Sunday, {2026|two thousand and twenty-six}. It is a quarter to three in the afternoon.', 'Dimanche de Pâques {2026|deux mille vingt-six}. Il est trois heures moins le quart.'],
    ['La última procesión de la Semana Santa de Cartagena vuelve a casa.', 'The last procession of Holy Week in Cartagena is coming home.', 'La dernière procession de la Semaine sainte de Carthagène rentre chez elle.'],
    ['[curious] Y aún falta lo mejor: una *carrera*.', 'And the best is yet to come: a run.', 'Et le meilleur reste à venir : une course.'],
  ]),
  escena('carrera', ['La Virgen, casi a la carrera', 'The Virgin, almost at a run', 'La Vierge, presque en courant'], [p(0, 'carrera', { g: 0.2, z: [1.05, 0.95], hora: [1], corte: true })], [
    ['[excited] Mírala. La Virgen del Amor Hermoso sube la calle casi corriendo, a hombros.', 'Look at her. The Virgin of Fair Love comes up the street almost at a run, on their shoulders.', 'Regardez-la. La Vierge du Bel Amour remonte la rue presque en courant, à dos d’hommes.'],
    ['Va al encuentro de su hijo.', 'She is going to meet her son.', 'Elle va à la rencontre de son fils.'],
  ]),
  escena('encuentro', ['El encuentro', 'The meeting', 'La rencontre'], [p(0, 'encuentro', { g: 0.24, hora: [15], corte: true })], [
    ['[slowly] Él ha vuelto a salir de la iglesia para recibirla.', 'He has come out of the church again to receive her.', 'Il est ressorti de l’église pour la recevoir.'],
    ['Los dos tronos quedan frente a frente, ante la puerta de Santa María de Gracia.', 'The two floats come face to face, before the door of Santa María de Gracia.', 'Les deux trônes se retrouvent face à face, devant la porte de Santa María de Gracia.'],
  ]),
  escena('saludo', ['La reverencia', 'The bow', 'La révérence'], [p(0, 'saludo', { g: 0.3, hora: [18.5], corte: true })], [
    ['[softly] Entonces se inclinan los dos a la vez. Es un saludo.', 'Then both bow at the same time. It is a greeting.', 'Alors tous deux s’inclinent en même temps. C’est un salut.'],
    ['En la maqueta lo repiten cada medio minuto, para que no te lo pierdas.', 'In the model they repeat it every half minute, so that you do not miss it.', 'Dans la maquette, ils le répètent toutes les trente secondes, pour que vous ne le manquiez pas.'],
  ]),
  escena('resucitado', ['El Resucitado', 'The Risen Christ', 'Le Ressuscité'], [p(0, 'resucitado', { g: 0.3, corte: true }), p(2, 'rostro', { g: 0.35, z: [1.15, 0.95] })], [
    ['La imagen de la cofradía es de Juan González Moreno, de {1943|mil novecientos cuarenta y tres}.', 'The brotherhood’s image is by Juan González Moreno, from {1943|nineteen forty-three}.', 'L’image de la confrérie est de Juan González Moreno, de {1943|mille neuf cent quarante-trois}.'],
    ['[softly] Ya no hay clavos ni corona de espinas. Solo alguien que se levanta.', 'No more nails, no crown of thorns. Only someone who is rising.', 'Plus de clous, plus de couronne d’épines. Seulement quelqu’un qui se relève.'],
    ['Un brazo en alto, un manto dorado y una nube bajo los pies.', 'One arm raised, a golden mantle and a cloud beneath his feet.', 'Un bras levé, un manteau doré et un nuage sous les pieds.'],
  ]),
  escena('tulipas', ['Flor blanca y cristal azul', 'White flowers, blue glass', 'Fleurs blanches et verre bleu'], [p(0, 'tulipas', { g: 0.35, corte: true }), p(1, 'canastilla', { g: 0.25 })], [
    ['[awe] Lo rodean grandes ramos de flor blanca, con lirios y tulipas de cristal azul.', 'Around him rise great sprays of white flowers, with lilies and tulip lamps of blue glass.', 'Autour de lui, de grands bouquets blancs, avec des lys et des tulipes de verre bleu.'],
    ['El trono es de talla dorada con aplicaciones de caoba. Se hizo en {1999|mil novecientos noventa y nueve}.', 'The float is gilded carving with mahogany inlays. It was made in {1999|nineteen ninety-nine}.', 'Le trône est en bois sculpté doré, avec des applications d’acajou. Il date de {1999|mille neuf cent quatre-vingt-dix-neuf}.'],
    ['Pesa unos mil seiscientos kilos. [warmly] Lo llevan cien portapasos.', 'It weighs some sixteen hundred kilos. A hundred bearers carry it.', 'Il pèse environ mille six cents kilos. Cent porteurs le portent.'],
  ]),
  escena('virgen', ['La Virgen del Amor Hermoso', 'The Virgin of Fair Love', 'La Vierge du Bel Amour'], [p(0, 'virgen', { g: 0.3, corte: true }), p(1, 'amor', { g: 0.35, z: [1.15, 0.95] })], [
    ['[warmly] Y esta es ella. No llora: su gesto es sereno.', 'And this is her. She is not weeping: her expression is serene.', 'Et la voici. Elle ne pleure pas : son visage est serein.'],
    ['La original, también de González Moreno, llegó en marzo de {1946|mil novecientos cuarenta y seis}.', 'The original, also by González Moreno, arrived in March {1946|nineteen forty-six}.', 'L’originale, elle aussi de González Moreno, arriva en mars {1946|mille neuf cent quarante-six}.'],
    ['[chuckles] El domingo de su estreno llovió. Tuvo que salir el lunes.', 'On the Sunday of her debut it rained. She had to go out on the Monday.', 'Le dimanche de sa première sortie, il plut. Elle dut sortir le lundi.'],
  ]),
  escena('corona', ['Corona y palio', 'Crown and canopy', 'Couronne et dais'], [p(0, 'corona', { g: 0.4 }), p(1, 'palio', { g: 0.3, corte: true })], [
    ['Lleva corona, y detrás una ráfaga de rayos y estrellas.', 'She wears a crown, and behind it a burst of rays and stars.', 'Elle porte une couronne et, derrière, une gloire de rayons et d’étoiles.'],
    ['El palio es de terciopelo azul, con flecos, cordones y borlas de oro.', 'The canopy is of blue velvet, with golden fringes, cords and tassels.', 'Le dais est en velours bleu, avec des franges, des cordons et des glands d’or.'],
    ['Por dentro también está bordado. [softly] Esa parte casi solo la ve ella.', 'It is embroidered on the inside too. Hardly anyone but her ever sees that part.', 'Il est brodé à l’intérieur aussi. Cette partie-là, il n’y a guère qu’elle qui la voit.'],
  ]),
  escena('portapasos', ['A hombros', 'On their shoulders', 'À dos d’hommes'], [p(0, 'portapasos', { g: 0.25, corte: true })], [
    ['Debajo, los portapasos: túnica blanca y fajín azul.', 'Beneath, the bearers: white tunic and blue sash.', 'Dessous, les porteurs : tunique blanche et ceinture bleue.'],
    ['En {1946|mil novecientos cuarenta y seis} eran treinta y dos trabajadores del puerto.', 'In {1946|nineteen forty-six} they were thirty-two port workers.', 'En {1946|mille neuf cent quarante-six}, c’étaient trente-deux ouvriers du port.'],
  ]),
  escena('tercio', ['Treinta y nueve mujeres', 'Thirty-nine women', 'Trente-neuf femmes'], [p(0, 'azules', { g: 0.3, corte: true }), p(1, 'blancos', { g: 0.25, corte: true })], [
    ['Aquel año, treinta y nueve mujeres formaron su tercio. [curious] La cofradía las considera *pioneras* en España.', 'That year, thirty-nine women formed her company of penitents. The brotherhood regards them as pioneers in Spain.', 'Cette année-là, trente-neuf femmes formèrent son cortège. La confrérie les considère comme des pionnières en Espagne.'],
    ['Entonces iban enteras de azul. Hoy el tercio viste de blanco, con capa azul.', 'Back then they were all in blue. Today the company wears white, with a blue cape.', 'À l’époque, tout était bleu. Aujourd’hui, le cortège est en blanc, avec une cape bleue.'],
  ]),
  escena('romanos', ['Soldados y banda', 'Soldiers and band', 'Soldats et fanfare'], [p(0, 'romanos', { g: 0.25, corte: true }), p(1, 'banda', { g: 0.25, corte: true })], [
    ['Los soldados romanos desfilan con la cofradía desde los años cuarenta.', 'The Roman soldiers have paraded with the brotherhood since the nineteen forties.', 'Les soldats romains défilent avec la confrérie depuis les années quarante.'],
    ['[happy] Y la música también ha cambiado. Hoy suena a fiesta.', 'And the music has changed as well. Today it sounds like a celebration.', 'Et la musique a changé, elle aussi. Aujourd’hui, elle a un air de fête.'],
  ]),
  escena('iglesia', ['Santa María de Gracia', 'Santa María de Gracia', 'Santa María de Gracia'], [p(0, 'fachada', { g: 0.25, corte: true }), p(1, 'hornacina', { g: 0.3 }), p(2, 'fachada', { g: 0.2, z: [0.62, 0.52], b: 0.02, mira: [6.5, -0.4, 0], corte: true })], [
    ['La iglesia es Santa María de Gracia: ladrillo, puertas verdes y un remate de curvas con su cruz.', 'The church is Santa María de Gracia: brick, green doors and a curved gable with its cross.', 'L’église est Santa María de Gracia : brique, portes vertes et un fronton courbe avec sa croix.'],
    ['Se empezó en {1713|mil setecientos trece}. [curious] Y la fachada nunca se terminó: el ladrillo se quedó a la vista.', 'It was begun in {1713|seventeen thirteen}. And the façade was never finished: the brick was left bare.', 'On la commença en {1713|mille sept cent treize}. Et la façade ne fut jamais achevée : la brique est restée nue.'],
    ['Arriba, la Virgen. [softly] Y junto a las puertas laterales, cuatro santos de piedra.', 'Above, the Virgin. And beside the side doors, four saints in stone.', 'En haut, la Vierge. Et près des portes latérales, quatre saints de pierre.'],
  ]),
  escena('publico', ['La cofradía más joven', 'The youngest brotherhood', 'La plus jeune confrérie'], [p(0, 'balcones', { g: 0.25, corte: true }), p(1, 'publico', { g: 0.25, corte: true })], [
    ['La del Resucitado es la más joven de las cuatro cofradías. Salió por primera vez en {1943|mil novecientos cuarenta y tres}.', 'This is the youngest of the four brotherhoods. It first went out in {1943|nineteen forty-three}.', 'C’est la plus jeune des quatre confréries. Elle sortit pour la première fois en {1943|mille neuf cent quarante-trois}.'],
    ['Su color es el blanco. [warmly] Y su día, el más alegre de la semana.', 'Its colour is white. And its day, the most joyful of the week.', 'Sa couleur est le blanc. Et son jour, le plus joyeux de la semaine.'],
  ]),
  escena('final', ['Hasta el año que viene', 'Until next year', 'À l’année prochaine'], [p(0, 'saludo', { g: -0.3, hora: [47.5], corte: true }), p(1, 'conjunto', { g: 0.3, z: [0.88, 1.12], corte: true })], [
    ['[slowly] A las tres, entre cohetes, la Virgen entrará en la iglesia.', 'At three o’clock, amid rockets, the Virgin will enter the church.', 'À trois heures, parmi les fusées, la Vierge entrera dans l’église.'],
    ['Las puertas se cerrarán, y con ellas la Semana Santa.', 'The doors will close, and Holy Week with them.', 'Les portes se fermeront, et la Semaine sainte avec elles.'],
    ['[whispers] Pero ese último saludo se queda en la calle.', 'But that last greeting stays in the street.', 'Mais ce dernier salut reste dans la rue.'],
  ]),
];
