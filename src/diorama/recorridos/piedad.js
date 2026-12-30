// Recorrido guiado de la procesión de las promesas. Datos: los de su ficha.
import { vistas, CICLO } from '../piedad-datos.js';
import { escena, planosDe } from '../tomas.js';
const q = planosDe(vistas), p = (en, k, o) => q(en, k, { ...(vistas[k].d > 20 && k !== 'conjunto' && { tope: 1.35 }), ...o }), h = (s) => [s, CICLO];
export const recorrido = [
  escena('noche', ['Casi medianoche', 'Nearly midnight', 'Presque minuit'], [p(0, 'publico', { g: 0.3, z: [1.1, 0.92], hora: h(6) }), p(1, 'conjunto', { corte: true, g: 0.35, z: [0.96, 0.72], hora: h(14) })], [
    ['[warmly] Lunes Santo. Falta poco para las *doce* y la calle de la Caridad está llena.', 'Holy Monday. It is almost midnight and the street of La Caridad is full.', 'Lundi saint. Il est presque minuit et la rue de la Caridad est pleine.'],
    ['Han venido a ver llegar a una madre. Y muchos, a darle las *gracias*.', 'They have come to watch a mother arrive. And many of them, to say thank you.', 'Ils sont venus voir arriver une mère. Et beaucoup, lui dire merci.'],
  ]),
  escena('estandarte', ['Azul en la noche', 'Blue in the night', 'Du bleu dans la nuit'], [p(0, 'estandarte', { g: 0.35, z: [1.12, 0.9], hora: h(20) })], [
    ['Aquí viene el *estandarte*. Oro calado sobre malla, con la cruz y el corazón en el centro.', 'Here comes the standard. Gold openwork on mesh, with the cross and the heart in the middle.', 'Voici l’étendard. De l’or ajouré sur un filet, avec la croix et le cœur au centre.'],
    ['Lo bordaron en mil novecientos *cincuenta y tres*. Detrás viene el tercio.', 'It was embroidered in {1953|nineteen fifty-three}. Behind it come the penitents.', 'Il a été brodé en {1953|mille neuf cent cinquante-trois}. Derrière viennent les pénitents.'],
  ]),
  escena('tercio', ['Raso y silencio', 'Satin and silence', 'Satin et silence'], [p(0, 'tercio', { corte: true, g: 0.35, z: [1.05, 0.86], hora: h(38) }), p(1, 'capirote', { g: 0.35, z: [1.1, 0.92], hora: h(44) })], [
    ['Túnica *azul* eléctrico; capa y capuz gris perla. Son los marrajos, los del Nazareno.', 'Electric-blue tunics, pearl-grey capes and hoods. These are the Marrajos, the brotherhood of the Nazarene.', 'Tunique bleu électrique, cape et cagoule gris perle. Ce sont les Marrajos, la confrérie du Nazaréen.'],
    ['El fajín va bordado en *oro*. Los zapatos llevan hebilla de plata, aunque casi nadie los mira.', 'The sash is embroidered in gold. The shoes have silver buckles, though hardly anyone looks.', 'La ceinture est brodée d’or. Les souliers ont une boucle d’argent, mais presque personne ne les regarde.'],
  ]),
  escena('lema', ['Cuatro palabras', 'Four words', 'Quatre mots'], [p(0, 'banderines', { g: 0.35, z: [1.12, 0.9], hora: h(48) })], [
    ['Cuatro banderines, cuatro palabras en *latín*. Hay que leerlas en orden.', 'Four small banners, four words in Latin. You have to read them in order.', 'Quatre petites bannières, quatre mots en latin. Il faut les lire dans l’ordre.'],
    ['«Sine labe concepta originalis». Concebida sin *pecado* original.', '“Sine labe concepta originalis”. Conceived without original sin.', '« Sine labe concepta originalis ». Conçue sans péché originel.'],
  ]),
  escena('hombros', ['A hombros', 'On their shoulders', 'Sur les épaules'], [p(0, 'portapasos', { corte: true, g: 0.4, z: [1.08, 0.84], hora: h(18) }), p(1, 'hombro', { g: 0.3, z: [1.1, 0.92], hora: h(24) })], [
    ['Y aquí está la fuerza. Unos ciento *cincuenta* portapasos, codo con codo.', 'And here is the strength. About a hundred and fifty bearers, elbow to elbow.', 'Et voici la force. Environ cent cinquante porteurs, coude à coude.'],
    ['Túnica azul gris, guantes blancos y la medalla en el *pecho*.', 'Blue-grey tunics, white gloves and a medal on the chest.', 'Tunique bleu gris, gants blancs et la médaille sur la poitrine.'],
    ['Desde los años *cuarenta* hay quien carga por una promesa. Cada hombro tiene su motivo.', 'Since the nineteen-forties, some have carried it to keep a promise. Every shoulder has its reason.', 'Depuis les années quarante, certains portent pour tenir une promesse. Chaque épaule a sa raison.'],
  ]),
  escena('trono', ['Caoba y plata', 'Mahogany and silver', 'Acajou et argent'], [p(0, 'caoba', { g: 0.4, z: [1.12, 0.92], hora: h(40) }), p(1, 'trono', { g: 0.4, z: [1.08, 0.86], hora: h(48) })], [
    ['El trono es de *caoba*, con apliques de plata. Se estrenó en los años ochenta.', 'The float is mahogany with silver fittings. It dates from the nineteen-eighties.', 'Le trône est en acajou, avec des ornements d’argent. Il date des années quatre-vingt.'],
    ['Encima han levantado un *jardín*: cuatro torres de flor blanca, una en cada esquina.', 'On top they have raised a garden: four towers of white flowers, one at each corner.', 'Dessus, on a dressé un jardin : quatre tours de fleurs blanches, une à chaque coin.'],
  ]),
  escena('cera', ['Luz de cera', 'Candlelight', 'La lumière des bougies'], [p(0, 'torres', { g: 0.35, z: [1.1, 0.9], hora: h(54) }), p(1, 'cera', { g: 0.35, z: [1.12, 0.88], hora: h(60) })], [
    ['Delante arde un campo de *velas*. Velas de verdad, de las que gotean.', 'In front burns a field of candles. Real candles, the kind that drip.', 'Devant brûle un champ de bougies. De vraies bougies, de celles qui coulent.'],
    ['[playfully] Imagina llevarlas a hombros, a compás y con *viento*.', 'Imagine carrying them on your shoulders, in step and in the wind.', 'Imaginez les porter sur l’épaule, au pas et avec du vent.'],
  ]),
  escena('piedad', ['La Piedad', 'The Pietà', 'La Piété'], [p(0, 'piedad', { corte: true, g: 0.1, z: [1.1, 0.8], hora: h(46) }), p(1, 'rostro', { g: 0.3, z: [1.15, 0.92], hora: h(56) }), p(2, 'hijo', { g: 0.35, z: [1.12, 0.92], hora: h(62) })], [
    ['[softly] Y ella. La Virgen de la *Piedad*, con su hijo muerto en el regazo.', 'And her. Our Lady of Pity, with her dead son across her lap.', 'Et elle. La Vierge de la Piété, son fils mort sur les genoux.'],
    ['La talló José Capuz en mil novecientos veinticinco. Tiene una mano *alzada*, como quien pregunta por qué.', 'José Capuz carved her in {1925|nineteen twenty-five}. One hand is raised, as if asking why.', 'José Capuz l’a sculptée en {1925|mille neuf cent vingt-cinq}. Une main se lève, comme pour demander pourquoi.'],
    ['[softly] Él ya no pesa. Pesa *todo* lo demás.', 'He no longer weighs anything. Everything else does.', 'Lui ne pèse plus. C’est tout le reste qui pèse.'],
  ]),
  escena('puerta', ['La otra Piedad', 'The other Pietà', 'L’autre Piété'], [p(0, 'puerta', { corte: true, g: 0.3, z: [1.1, 0.92], hora: h(44) }), p(1, 'patrona', { g: 0.2, z: [1.1, 0.8], hora: h(52) })], [
    ['La puerta está abierta por algo. Dentro vive la *Patrona*, la Virgen de la Caridad.', 'The door is open for a reason. Inside lives the city’s patron, Our Lady of Charity.', 'La porte est ouverte pour une raison. À l’intérieur vit la patronne, la Vierge de la Caridad.'],
    ['También es una madre con su hijo en brazos. Pero ella no *sale* en procesión.', 'She too is a mother holding her son. But she does not go out in procession.', 'Elle aussi est une mère avec son fils dans les bras. Mais elle ne sort pas en procession.'],
    ['Por eso los marrajos encargaron *otra*, para que recorriera las calles.', 'That is why the Marrajos commissioned another one, to walk the streets.', 'C’est pourquoi les Marrajos en ont commandé une autre, pour parcourir les rues.'],
  ]),
  escena('parada', ['Frente a frente', 'Face to face', 'Face à face'], [p(0, 'parada', { corte: true, g: 0.3, z: [1.08, 0.86], hora: h(38) })], [
    ['Cada Lunes Santo, el trono se *para* aquí. Una madre ante la otra.', 'Every Holy Monday, the float stops here. One mother before the other.', 'Chaque Lundi saint, le trône s’arrête ici. Une mère devant l’autre.'],
    ['Callan los tambores. Se reza la *Salve*.', 'The drums fall silent. A hymn to the Virgin is prayed.', 'Les tambours se taisent. On prie le Salve.'],
  ]),
  escena('flores', ['Un ramo', 'A bouquet', 'Un bouquet'], [p(0, 'acera', { corte: true, g: 0.06, z: [1.0, 0.94], hora: h(42.6) }), p(1, 'flores', { corte: true, g: 0.1, z: [1.0, 0.85], hora: h(50) })], [
    ['Y alguien cruza con *flores* hasta la puerta. Son para la Patrona.', 'And someone crosses to the door with flowers. They are for the patron.', 'Et quelqu’un s’avance avec des fleurs jusqu’à la porte. Elles sont pour la patronne.'],
    ['Desde dentro de la iglesia se ve *así*. No es mal sitio.', 'This is what it looks like from inside the church. Not a bad place to stand.', 'Voilà ce qu’on voit de l’intérieur de l’église. Ce n’est pas une mauvaise place.'],
  ]),
  escena('promesas', ['Detrás, la gente', 'Behind, the people', 'Derrière, les gens'], [p(0, 'promesas', { corte: true, g: 0.4, z: [1.08, 0.86], hora: h(64) }), p(1, 'vela', { g: 0.06, z: [1.0, 0.9], hora: h(72) })], [
    ['Ahora mira *detrás*. No llevan túnica ni ensayan. Van con su abrigo y una vela.', 'Now look behind. No tunics, no rehearsals. Just a coat and a candle.', 'Regardez maintenant derrière. Pas de tunique, pas de répétition. Un manteau et une bougie.'],
    ['Son las *promesas*. Cientos de personas que pidieron algo, o que vienen a agradecerlo.', 'These are the promesas, the promises. Hundreds of people who asked for something, or who come to give thanks.', 'Ce sont les promesas, les promesses. Des centaines de personnes qui ont demandé quelque chose, ou qui viennent remercier.'],
    ['[softly] Nadie te dirá *cuál* es la suya. Tampoco se pregunta.', 'No one will tell you what theirs is. And you do not ask.', 'Personne ne vous dira quelle est la sienne. Et on ne demande pas.'],
  ]),
  escena('sigue', ['Arriba otra vez', 'Up again', 'On repart'], [p(0, 'parada', { corte: true, g: 0.3, z: [0.9, 1.06], hora: h(92) })], [
    ['Un toque. Todos los hombros a la *vez*. Y la Piedad echa a andar.', 'One signal. Every shoulder at once. And the Pietà moves on.', 'Un signal. Toutes les épaules à la fois. Et la Piété se remet en marche.'],
    ['Le queda un rato hasta *Santa María*, donde la espera otra Salve.', 'There is still a way to go to Santa María church, where another hymn awaits her.', 'Il lui reste un bout de chemin jusqu’à Santa María, où l’attend un autre Salve.'],
  ]),
  escena('final', ['Una vela más', 'One more candle', 'Une bougie de plus'], [p(0, 'conjunto', { corte: true, g: 0.35, z: [0.72, 0.98], hora: h(104) })], [
    ['La llaman la procesión de las *promesas*. Ya sabes por qué.', 'They call it the procession of promises. Now you know why.', 'On l’appelle la procession des promesses. Vous savez maintenant pourquoi.'],
    ['[warmly] Si algún Lunes Santo tienes algo que agradecer, *trae* una vela. Hay sitio detrás.', 'If one Holy Monday you have something to be thankful for, bring a candle. There is room behind.', 'Si un Lundi saint vous avez quelque chose à remercier, apportez une bougie. Il y a de la place derrière.'],
  ]),
];
