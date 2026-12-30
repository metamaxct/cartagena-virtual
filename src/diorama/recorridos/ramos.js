// Recorrido guiado de la procesión de los niños. Datos: los de su ficha.
import { vistas, CICLO } from '../ramos-datos.js';
import { escena, planosDe } from '../tomas.js';
const q = planosDe(vistas), p = (en, k, o) => q(en, k, { ...(vistas[k].d > 20 && k !== 'conjunto' && { tope: 1.35 }), ...o }), h = (s) => [s, CICLO];
export const recorrido = [
  escena('tarde', ['Hoy salen ellos', 'Today it is their turn', 'Aujourd’hui, c’est leur tour'], [p(0, 'sillas', { g: 0.3, z: [1.1, 0.92], hora: h(24) }), p(1, 'conjunto', { corte: true, g: 0.35, z: [0.96, 0.72], hora: h(32) })], [
    ['[warmly] Domingo de Ramos, por la *tarde*. Las sillas ya están ocupadas.', 'Palm Sunday, in the afternoon. The chairs are already taken.', 'Dimanche des Rameaux, l’après-midi. Les chaises sont déjà prises.'],
    ['Hoy hay sol, hay música y hay madres nerviosas. Porque hoy salen los *niños*.', 'Today there is sunshine, there is music and there are nervous mothers. Because today the children go out.', 'Aujourd’hui, il y a du soleil, de la musique et des mères inquiètes. Parce qu’aujourd’hui, ce sont les enfants qui sortent.'],
  ]),
  escena('puerta', ['Santa María', 'Santa María', 'Santa María'], [p(0, 'fachada', { corte: true, g: 0.3, z: [1.0, 0.78], hora: h(26) }), p(1, 'salida', { g: 0.35, z: [1.1, 0.9], hora: h(6) })], [
    ['Esta es *Santa María de Gracia*. De aquí sale hoy la procesión, a las cinco de la tarde.', 'This is Santa María de Gracia. Today’s procession leaves from here, at five in the afternoon.', 'Voici Santa María de Gracia. C’est d’ici que part la procession, à cinq heures de l’après-midi.'],
    ['Las puertas verdes se abren. Y el trono asoma, muy *despacio*.', 'The green doors open. And the float appears, very slowly.', 'Les portes vertes s’ouvrent. Et le trône apparaît, tout doucement.'],
  ]),
  escena('sanjuan', ['De blanco', 'All in white', 'Tout en blanc'], [p(0, 'sanjuan', { corte: true, g: 0.4, z: [1.08, 0.86], hora: h(30) }), p(1, 'palma', { g: 0.3, z: [1.12, 0.92], hora: h(40) })], [
    ['Delante van ellos. Son los de *San Juan*, de blanco de la cabeza a los pies.', 'They go ahead of it. These are the children of Saint John, in white from head to toe.', 'Ils marchent devant. Ce sont les enfants de saint Jean, en blanc de la tête aux pieds.'],
    ['Pañuelo y manto de raso, fajín de oro y sandalias *doradas*.', 'Satin headcloth and mantle, a golden sash and golden sandals.', 'Voile et manteau de satin, ceinture d’or et sandales dorées.'],
    ['[playfully] Y una palma que mide más que *quien* la lleva.', 'And a palm that is taller than whoever is carrying it.', 'Et une palme plus grande que celui qui la porte.'],
  ]),
  escena('sudario', ['El águila', 'The eagle', 'L’aigle'], [p(0, 'sudario', { g: 0.35, z: [1.12, 0.88], hora: h(46) })], [
    ['Fíjate en el paño bordado. El *águila* es el símbolo de san Juan.', 'Look at the embroidered cloth. The eagle is the symbol of Saint John.', 'Regardez l’étoffe brodée. L’aigle est le symbole de saint Jean.'],
    ['Encima lleva una cruz de *Malta*. Los primeros niños de este grupo salieron en los años cincuenta.', 'Above it is a Maltese cross. The first children of this group walked in the nineteen-fifties.', 'Au-dessus, une croix de Malte. Les premiers enfants de ce groupe ont défilé dans les années cinquante.'],
  ]),
  escena('olivo', ['Palma u olivo', 'Palm or olive', 'Palme ou olivier'], [p(0, 'olivo', { corte: true, g: 0.4, z: [1.08, 0.88], hora: h(34) })], [
    ['Otros llevan una rama de *olivo*. Cada agrupación viste a los suyos con sus colores.', 'Others carry an olive branch. Each group dresses its children in its own colours.', 'D’autres portent un rameau d’olivier. Chaque groupe habille les siens à ses couleurs.'],
    ['Visten como los *hebreos* de los cuadros. Hoy nadie se tapa la cara.', 'They dress like the Hebrews in old paintings. Today no one covers their face.', 'Ils sont habillés comme les Hébreux des tableaux. Aujourd’hui, personne ne se cache le visage.'],
  ]),
  escena('personajes', ['La Biblia, a pie', 'The Bible, on foot', 'La Bible, à pied'], [p(0, 'personajes', { corte: true, g: 0.35, z: [1.1, 0.86], hora: h(42) })], [
    ['[playfully] ¿Reconoces a este señor de barba *blanca*? Moisés, con las tablas de la ley.', 'Do you recognise this gentleman with the white beard? Moses, with the tablets of the law.', 'Vous reconnaissez ce monsieur à la barbe blanche ? Moïse, avec les tables de la loi.'],
    ['A su lado va el rey *David*, con corona y lira. Y el Sumo Sacerdote.', 'Beside him walks King David, with a crown and a lyre. And the High Priest.', 'À côté marche le roi David, avec sa couronne et sa lyre. Et le grand prêtre.'],
    ['Salen en las procesiones de Cartagena desde el siglo *diecinueve*. La barba, eso sí, es prestada.', 'They have walked in Cartagena’s processions since the nineteenth century. The beard, mind you, is borrowed.', 'Ils défilent à Carthagène depuis le dix-neuvième siècle. La barbe, elle, est empruntée.'],
  ]),
  escena('romanos', ['Los más serios', 'The most serious ones', 'Les plus sérieux'], [p(0, 'romanos', { corte: true, g: 0.4, z: [1.08, 0.86], hora: h(50) })], [
    ['Y los romanos. Casco, escudo y cara de *pocos* amigos.', 'And the Romans. Helmet, shield and a very stern face.', 'Et les Romains. Casque, bouclier et mine sévère.'],
    ['Aquí el orden es cosa seria. Todos a la misma *distancia* y al mismo paso.', 'Here, order is a serious matter. All at the same distance and in the same step.', 'Ici, l’ordre est une affaire sérieuse. Tous à la même distance et au même pas.'],
    ['Se aprende de *pequeño*. Por eso esta tarde importa tanto.', 'You learn it when you are little. That is why this afternoon matters so much.', 'Cela s’apprend tout petit. C’est pour cela que cet après-midi compte autant.'],
  ]),
  escena('californios', ['Los de rojo', 'The ones in red', 'Ceux en rouge'], [p(0, 'nazareno', { corte: true, g: 0.35, z: [1.12, 0.9], hora: h(36) })], [
    ['De ellos cuidan los *californios*. Terciopelo rojo, guantes blancos y una vara dorada.', 'The Californios look after them. Red velvet, white gloves and a golden staff.', 'Les Californios veillent sur eux. Velours rouge, gants blancs et bâton doré.'],
    ['La cofradía es de mil setecientos cuarenta y *siete*. Esta procesión, de los años cuarenta.', 'The brotherhood dates from {1747|seventeen forty-seven}. This procession, from the nineteen-forties.', 'La confrérie date de {1747|mille sept cent quarante-sept}. Cette procession, des années quarante.'],
  ]),
  escena('trono', ['El trono', 'The float', 'Le trône'], [p(0, 'trono', { corte: true, g: 0.4, z: [1.08, 0.86], hora: h(28) }), p(1, 'talla', { g: 0.35, z: [1.1, 0.9], hora: h(38) })], [
    ['Este trono vino de *Granada* en los años setenta. Lo hizo Rafael Terón.', 'This float came from Granada in the nineteen-seventies. Rafael Terón made it.', 'Ce trône est venu de Grenade dans les années soixante-dix. C’est Rafael Terón qui l’a fait.'],
    ['Es *barroco* hasta el último rincón: guirnaldas, conchas y hojas doradas.', 'It is baroque down to the last corner: garlands, shells and golden leaves.', 'Il est baroque jusque dans les moindres recoins : guirlandes, coquilles et feuilles dorées.'],
  ]),
  escena('luz', ['Brazos de luz', 'Arms of light', 'Des bras de lumière'], [p(0, 'tulipas', { g: 0.35, z: [1.12, 0.92], hora: h(46) })], [
    ['En cada esquina, un brazo que se retuerce como una *parra*. Y tulipas de cristal en la punta.', 'At each corner, an arm that twists like a vine. And glass tulips at the tips.', 'À chaque coin, un bras qui se tord comme une vigne. Et des tulipes de verre au bout.'],
    ['Ahora no hacen falta. Pero la tarde es larga, y la luz se va a *ir*.', 'They are not needed now. But the afternoon is long, and the light will fade.', 'Pour l’instant, elles ne servent pas. Mais l’après-midi est long, et la lumière va baisser.'],
  ]),
  escena('jesus', ['En una burra', 'On a donkey', 'Sur une ânesse'], [p(0, 'jesus', { corte: true, g: 0.35, z: [1.14, 0.9], hora: h(40) }), p(1, 'rostro', { g: 0.3, z: [1.15, 0.92], hora: h(48) }), p(2, 'burra', { g: 0.35, z: [1.1, 0.92], hora: h(54) })], [
    ['[softly] Y arriba, él. Entra en *Jerusalén* sin caballo y sin ejército.', 'And up there, him. He enters Jerusalem without a horse and without an army.', 'Et là-haut, lui. Il entre dans Jérusalem sans cheval et sans armée.'],
    ['Va en una *burra*, con la mano en alto. Tranquilo.', 'He rides a donkey, one hand raised. Calm.', 'Il est sur une ânesse, la main levée. Paisible.'],
    ['Al lado trota un *pollino*. Es el favorito de la primera fila.', 'A foal trots beside him. It is the favourite of the front row.', 'Un ânon trotte à côté. C’est le préféré du premier rang.'],
  ]),
  escena('hebreos', ['Los que salen a recibirlo', 'Those who come to meet him', 'Ceux qui viennent l’accueillir'], [p(0, 'hebreos', { g: 0.4, z: [1.1, 0.9], hora: h(62) })], [
    ['La gente sale a *recibirlo*. Hay quien tiende su manto en el suelo para que pase.', 'People come out to meet him. Some spread their cloaks on the ground for him to pass.', 'Les gens viennent l’accueillir. Certains étendent leur manteau par terre pour qu’il passe.'],
    ['[softly] Dentro de cinco días, en esta misma ciudad, la historia será muy *distinta*.', 'Five days from now, in this same city, the story will be very different.', 'Dans cinq jours, dans cette même ville, l’histoire sera bien différente.'],
  ]),
  escena('vuelta', ['La vuelta', 'The turn', 'Le virage'], [p(0, 'vuelta', { corte: true, g: 0.35, z: [1.06, 0.9], hora: h(76) })], [
    ['Ahora viene lo difícil. El trono tiene que *girar* y tomar la calle del Aire.', 'Now comes the hard part. The float has to turn and take the street called Aire.', 'Maintenant, le plus difficile. Le trône doit tourner et prendre la rue del Aire.'],
    ['Sin prisa. Que los de delante tienen las piernas *cortas*.', 'No hurry. The ones in front have short legs.', 'Sans se presser. Ceux de devant ont de petites jambes.'],
  ]),
  escena('final', ['La primera vez', 'The first time', 'La première fois'], [p(0, 'fila', { corte: true, g: 0.35, z: [0.86, 1.05], hora: h(90) })], [
    ['Los californios de mañana son *estos*. Hoy empiezan con una palma en la mano.', 'These are the Californios of tomorrow. Today they begin with a palm in their hand.', 'Les Californios de demain, ce sont eux. Aujourd’hui, ils commencent une palme à la main.'],
    ['[warmly] Si vas, lleva los bolsillos *vacíos*. Los niños suelen repartir caramelos.', 'If you go, bring empty pockets. The children often hand out sweets.', 'Si vous y allez, venez les poches vides. Les enfants distribuent souvent des bonbons.'],
  ]),
];
