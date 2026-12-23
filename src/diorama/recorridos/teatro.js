// Recorrido guiado del Teatro Romano: qué se cuenta y qué se ve en cada momento.
// Cada escena tiene frases y planos. Un plano empieza en la frase «en» y la cámara deriva de «de» hasta «a» mientras dura.
// Frase: es, en, fr = subtítulo; voz = lo que se lee en alto cuando no coincide; cora = versión con indicaciones para ElevenLabs.
// Datos: Museo del Teatro Romano (guía didáctica y «Partes del monumento») y Cartagena Puerto de Culturas. La obra, la música y los rostros son inventados y así se dice.
export const recorrido = [
  {
    id: 'llegada', titulo: { es: 'La llegada', en: 'Arrival', fr: 'L’arrivée' },
    planos: [{ en: 0, de: { a: -0.62, b: 0.6, d: 150, t: [3, 0, 5] }, a: { a: -0.2, b: 0.46, d: 96, t: [1, 2, 6] } }],
    frases: [
      { es: 'Carthago Nova, hacia el año 90.', en: 'Carthago Nova, around the year 90.', fr: 'Carthago Nova, vers l’an 90.', voz: { es: 'Cartago Nova, hacia el año noventa.', en: 'Carthago Nova, around the year ninety.', fr: 'Cartago Nova, vers l’an quatre-vingt-dix.' }, cora: '[softly] Cartago Nova… [pause] hacia el año noventa.' },
      { es: 'Es día de teatro, y la ciudad ha venido a ver y a dejarse ver.', en: 'It is a theatre day, and the city has come to see and to be seen.', fr: 'C’est jour de théâtre, et la ville est venue voir et se montrer.', cora: 'Es día de teatro, y la ciudad ha venido a ver… [mischievously] y a DEJARSE ver.' },
      { es: 'Acércate. La función ya ha empezado.', en: 'Come closer. The performance has already begun.', fr: 'Approchez. La représentation a déjà commencé.', cora: '[whispers] Acércate. [excited] La función ya ha empezado.' },
    ],
  },
  {
    id: 'ladera', titulo: { es: 'Un teatro en el monte', en: 'A theatre in the hill', fr: 'Un théâtre dans la colline' },
    planos: [{ en: 0, sobre: 19, de: { a: 0.5, b: 0.32, d: 92, t: [0, 6, 12] }, a: { a: 1.12, b: 0.3, d: 80, t: [0, 5, 12] } }],
    frases: [
      { es: 'Los constructores contaron con un buen aliado: el propio monte.', en: 'Its builders had a good ally: the hill itself.', fr: 'Ses bâtisseurs avaient un bon allié : la colline elle-même.', cora: '[curious] Los constructores contaron con un buen aliado: [pause] el propio MONTE.' },
      { es: 'El centro de las gradas está tallado en la roca. Los lados, al parecer, descansaban sobre bóvedas.', en: 'The centre of the seating is cut into the rock. The sides, it seems, rested on vaults.', fr: 'Le centre des gradins est taillé dans la roche. Les côtés, semble-t-il, reposaient sur des voûtes.', cora: 'El centro de las gradas está tallado en la ROCA. Los lados, al parecer, descansaban sobre bóvedas.' },
      { es: 'De un extremo a otro mide 87 metros.', en: 'From end to end it measures 87 metres.', fr: 'D’un bout à l’autre, il mesure 87 mètres.', voz: { es: 'De un extremo a otro mide ochenta y siete metros.', en: 'From end to end it measures eighty-seven metres.', fr: 'D’un bout à l’autre, il mesure quatre-vingt-sept mètres.' }, cora: '[slowly] De un extremo a otro mide OCHENTA Y SIETE metros.' },
      { es: 'Cabían unas siete mil personas. Aquí hemos sentado a menos, para que las distingas una a una.', en: 'It held about seven thousand people. We have seated fewer, so you can pick them out one by one.', fr: 'Il accueillait environ sept mille personnes. Nous en avons assis moins, pour que vous puissiez les distinguer une à une.', cora: '[awe] Cabían unas siete mil personas. [softly] Aquí hemos sentado a menos, para que las distingas… una a una.' },
    ],
  },
  {
    id: 'sectores', titulo: { es: 'Cada uno en su sitio', en: 'Everyone in their place', fr: 'Chacun à sa place' },
    planos: [{ en: 0, tope: 1, de: { a: 3.6, b: 0.14, d: 19, t: [-3, 4.6, 17] }, a: { a: 3.3, b: 0.12, d: 25, t: [-6, 11.8, 27] } }],
    frases: [
      { es: 'Nadie se sienta donde quiere: el asiento dice quién eres.', en: 'Nobody sits where they please: your seat says who you are.', fr: 'Personne ne s’assoit où il veut : la place dit qui vous êtes.', cora: 'Nadie se sienta donde quiere: [pause] el asiento dice QUIÉN eres.' },
      { es: 'Abajo, los privilegiados. Más arriba, los soldados y los hombres libres.', en: 'Below, the privileged. Higher up, the soldiers and the free men.', fr: 'En bas, les privilégiés. Plus haut, les soldats et les hommes libres.', cora: '[softly] Abajo, los privilegiados. [slowly] Más ARRIBA, los soldados y los hombres libres.' },
      { es: 'En la maqueta también lo cuenta la ropa: colores vivos abajo, mantos pardos en lo alto.', en: 'In the model, the clothes tell the same story: bright colours below, brown cloaks at the top.', fr: 'Dans la maquette, les vêtements le disent aussi : couleurs vives en bas, manteaux bruns tout en haut.', cora: 'En la maqueta también lo cuenta la ropa: colores VIVOS abajo… mantos pardos en lo alto.' },
    ],
  },
  {
    id: 'rostros', titulo: { es: 'Entre el público', en: 'Among the audience', fr: 'Parmi le public' },
    planos: [{ en: 0, de: { a: 2.7, b: 0.22, d: 7.4, t: [4.6, 4.7, 16.8] }, a: { a: 2.92, b: 0.18, d: 4.7, t: [3.9, 4.6, 16.4] } }],
    frases: [
      { es: 'Ahora, de cerca. Togas, velos, mantos de todos los colores.', en: 'Now, a closer look. Togas, veils, cloaks of every colour.', fr: 'Maintenant, de près. Des toges, des voiles, des manteaux de toutes les couleurs.', cora: '[quietly] Ahora, de cerca. Togas, velos, mantos… de TODOS los colores.' },
      { es: 'Los rostros los hemos inventado. Las ganas de pasar una buena tarde, seguro que no.', en: 'We have invented the faces. The wish for a good afternoon out, surely not.', fr: 'Les visages, nous les avons inventés. L’envie de passer un bon après-midi, sûrement pas.', cora: 'Los rostros los hemos inventado. [chuckles] Las ganas de pasar una buena tarde, SEGURO que no.' },
    ],
  },
  {
    id: 'orchestra', titulo: { es: 'La orchestra', en: 'The orchestra', fr: 'L’orchestra' },
    planos: [{ en: 0, de: { a: 0.75, b: 0.52, d: 21, t: [0, 0.8, 2.4] }, a: { a: 0.3, b: 0.4, d: 14, t: [0, 1.2, 1.6] } }],
    frases: [
      { es: 'Al pie de las gradas se abre la orchestra, un semicírculo de trece metros de diámetro.', en: 'At the foot of the seating lies the orchestra, a semicircle thirteen metres across.', fr: 'Au pied des gradins s’ouvre l’orchestra, un demi-cercle de treize mètres de diamètre.', voz: { es: 'Al pie de las gradas se abre la orquestra, un semicírculo de trece metros de diámetro.', fr: 'Au pied des gradins s’ouvre l’orkestra, un demi-cercle de treize mètres de diamètre.' }, cora: 'Al pie de las gradas se abre la orquestra, un semicírculo de trece metros de diámetro.' },
      { es: 'La rodean tres filas de honor, reservadas a las autoridades.', en: 'Around it run three rows of honour, reserved for the authorities.', fr: 'Trois rangs d’honneur l’entourent, réservés aux autorités.', cora: 'La rodean tres filas de HONOR, [slowly] reservadas a las autoridades.' },
      { es: 'Y en el centro, el coro: avanza en rueda y alza los brazos al compás de la música.', en: 'And in the centre, the chorus: it moves in a ring, arms rising in time with the music.', fr: 'Et au centre, le chœur : il avance en ronde et lève les bras au rythme de la musique.', cora: '[excited] Y en el centro… ¡el coro! [softly] avanza en rueda y alza los brazos al compás de la música.' },
    ],
  },
  {
    id: 'actores', titulo: { es: 'Los actores', en: 'The actors', fr: 'Les acteurs' },
    planos: [{ en: 0, de: { a: 0.24, b: 0.1, d: 9.5, t: [2.2, 2.4, -5.8] }, a: { a: 0.02, b: 0.05, d: 5.6, t: [2.5, 2.5, -5.8] } }],
    frases: [
      { es: 'Sobre la tarima, los actores llevan máscara: su gesto tiene que llegar hasta la última fila.', en: 'On the stage, the actors wear masks: their expression has to reach the very last row.', fr: 'Sur les planches, les acteurs portent un masque : leur expression doit atteindre le dernier rang.', cora: 'Sobre la tarima, los actores llevan MÁSCARA: [pause] su gesto tiene que llegar hasta la última fila.' },
      { es: 'No sabemos qué obras se vieron aquí. Esta la hemos imaginado nosotros.', en: 'We do not know which plays were seen here. This one we have imagined.', fr: 'Nous ignorons quelles pièces ont été jouées ici. Celle-ci, nous l’avons imaginée.', cora: '[curious] No sabemos qué obras se vieron aquí… [softly] Esta la hemos imaginado nosotros.' },
    ],
  },
  {
    id: 'musicos', titulo: { es: 'Los músicos', en: 'The musicians', fr: 'Les musiciens' },
    planos: [{ en: 0, de: { a: -0.1, b: 0.08, d: 7.6, t: [-5.2, 2.4, -5.4] }, a: { a: 0.3, b: 0.05, d: 5.2, t: [-5.5, 2.5, -5.3] } }],
    frases: [
      { es: 'Los acompañan tres músicos: el aulós, de doble tubo, la cítara y un pandero.', en: 'Three musicians play along: the double-piped aulos, the cithara and a frame drum.', fr: 'Trois musiciens les accompagnent : l’aulos à deux tuyaux, la cithare et un tambourin.', voz: { en: 'Three musicians play along: the double-piped owlos, the kithara and a frame drum.' }, cora: 'Los acompañan tres músicos: el aulós, de doble tubo, la cítara… y un pandero.' },
      { es: 'La melodía también es nuestra: la suya no ha llegado hasta nosotros.', en: 'The melody is ours too: theirs has not come down to us.', fr: 'La mélodie est de nous aussi : la leur ne nous est pas parvenue.', cora: 'La melodía también es nuestra: [sorrowful] la suya… no ha llegado hasta nosotros.' },
    ],
  },
  {
    id: 'frente', titulo: { es: 'El frente de la escena', en: 'The stage front', fr: 'Le mur de scène' },
    planos: [{ en: 0, tope: 1.15, de: { a: -0.4, b: 0.1, d: 22, t: [-7, 5, -9] }, a: { a: 0.32, b: 0.1, d: 30, t: [4, 8.6, -10] } }],
    frases: [
      { es: 'Levanta la vista.', en: 'Look up.', fr: 'Levez les yeux.', cora: '[whispers] Levanta la vista.' },
      { es: 'Tras los actores se alza un palacio de piedra: dos pisos de columnas y unos quince metros de altura.', en: 'Behind the actors rises a palace of stone: two storeys of columns, as tall as a modern five-floor building.', fr: 'Derrière les acteurs se dresse un palais de pierre : deux étages de colonnes, une quinzaine de mètres de haut.', cora: '[awe] Tras los actores se alza un palacio de PIEDRA: dos pisos de columnas y unos QUINCE metros de altura.' },
      { es: 'El muro se curva en tres grandes nichos, y la luz de la tarde los dibuja.', en: 'The wall curves back into three great recesses, drawn out by the evening light.', fr: 'Le mur se creuse en trois grandes niches, que dessine la lumière du soir.', cora: '[slowly] El muro se curva en tres grandes nichos, [softly] y la luz de la tarde los dibuja.' },
      { es: 'Las columnas son de travertino rojizo, traído de Mula. El podio, gris.', en: 'The columns are reddish travertine, brought from Mula. The podium is grey.', fr: 'Les colonnes sont en travertin rougeâtre, venu de Mula. Le podium est gris.', voz: { en: 'The columns are reddish travertine, brought from Moola. The podium is grey.', fr: 'Les colonnes sont en travertin rougeâtre, venu de Moula. Le podium est gris.' }, cora: 'Las columnas son de travertino ROJIZO, traído de Mula. El podio, gris.' },
    ],
  },
  {
    id: 'capiteles', titulo: { es: 'El mármol', en: 'The marble', fr: 'Le marbre' },
    planos: [{ en: 0, de: { a: 0.62, b: 0.02, d: 6.6, t: [6.6, 7.4, -9.8] }, a: { a: 0.26, b: 0.0, d: 3.9, t: [6.3, 7.8, -9.8] } }],
    frases: [
      { es: 'Y en lo alto de cada columna, el mármol blanco se vuelve hoja.', en: 'And at the top of each column, white marble turns into leaves.', fr: 'Et au sommet de chaque colonne, le marbre blanc devient feuille.', cora: 'Y en lo alto de cada columna… [awe] el mármol blanco se vuelve HOJA.' },
      { es: 'Son capiteles corintios: acanto que lleva dos mil años sin marchitarse.', en: 'These are Corinthian capitals: acanthus that has not withered in two thousand years.', fr: 'Des chapiteaux corinthiens : en deux mille ans, leurs feuilles n’ont pas fané.', cora: 'Son capiteles corintios: [softly] acanto que lleva dos mil años… sin marchitarse.' },
    ],
  },
  {
    id: 'aras', titulo: { es: 'Los tres altares', en: 'The three altars', fr: 'Les trois autels' },
    planos: [
      { en: 0, de: { a: -0.3, b: 0.2, d: 13, t: [0, 1.7, -4.1] }, a: { a: -0.22, b: 0.18, d: 10, t: [-3, 1.8, -4.1] } },
      { en: 1, de: { a: -0.2, b: 0.15, d: 3, t: [-8.4, 1.95, -4.1] }, a: { a: -0.04, b: 0.13, d: 2.7, t: [-8.4, 1.95, -4.1] } },
      { en: 2, de: { a: -0.12, b: 0.15, d: 3, t: [0, 1.95, -4.1] }, a: { a: 0.04, b: 0.13, d: 2.7, t: [0, 1.95, -4.1] } },
      { en: 3, de: { a: -0.12, b: 0.15, d: 3, t: [8.4, 1.95, -4.1] }, a: { a: 0.05, b: 0.13, d: 2.7, t: [8.4, 1.95, -4.1] } },
    ],
    frases: [
      { es: 'Aquí hemos colocado los tres altares de la Tríada Capitolina.', en: 'Here we have placed the three altars of the Capitoline Triad.', fr: 'Nous avons placé ici les trois autels de la Triade capitoline.', cora: '[curious] Aquí hemos colocado los tres altares de la Tríada Capitolina.' },
      { es: 'La lechuza es de Minerva, la sabiduría.', en: 'The owl belongs to Minerva, wisdom.', fr: 'La chouette est celle de Minerve, la sagesse.', cora: '[quietly] La LECHUZA es de Minerva, la sabiduría.' },
      { es: 'El águila, de Júpiter, el señor del cielo.', en: 'The eagle to Jupiter, lord of the sky.', fr: 'L’aigle, celui de Jupiter, maître du ciel.', cora: '[slowly] El ÁGUILA, de Júpiter, el señor del cielo.' },
      { es: 'Y el pavo real, de Juno, su esposa. Los originales te esperan en el museo.', en: 'And the peacock to Juno, his wife. The originals await you in the museum.', fr: 'Et le paon, celui de Junon, son épouse. Les originaux vous attendent au musée.', cora: '[softly] Y el PAVO REAL, de Juno, su esposa. [pause] Los originales te esperan en el museo.' },
    ],
  },
  {
    id: 'dinteles', titulo: { es: 'Dos nombres en la piedra', en: 'Two names in stone', fr: 'Deux noms dans la pierre' },
    planos: [
      { en: 0, de: { a: -0.8, b: 0.16, d: 12, t: [9.4, 2.6, -1.4] }, a: { a: -1.1, b: 0.1, d: 8, t: [10, 2.8, -1.7] } },
      { en: 1, tope: 1.8, de: { a: -1.3, b: 0.03, d: 5.4, t: [10.2, 3, -1.8] }, a: { a: -1.5, b: 0.0, d: 4.2, t: [10.2, 3.05, -1.8] } },
      { en: 2, tope: 1.8, de: { a: 1.25, b: 0.04, d: 5.4, t: [-10.2, 3, -1.8] }, a: { a: 1.5, b: 0.0, d: 4.2, t: [-10.2, 3.05, -1.8] } },
      { en: 3, sobre: 11, de: { a: 1.0, b: 0.14, d: 10, t: [-9, 2.8, -2] }, a: { a: 0.7, b: 0.22, d: 17, t: [-5, 3, -3] } },
    ],
    frases: [
      { es: 'Dos pasillos laterales llevaban a los mejores asientos. Sobre sus puertas se leían dos nombres.', en: 'Two side passages led to the best seats. Above their doors, two names could be read.', fr: 'Deux couloirs latéraux menaient aux meilleures places. Au-dessus des portes, on lisait deux noms.', cora: 'Dos pasillos laterales llevaban a los mejores asientos. [curious] Sobre sus puertas se leían… dos nombres.' },
      { es: 'A un lado, Lucio César.', en: 'On one side, Lucius Caesar.', fr: 'D’un côté, Lucius César.', cora: '[slowly] A un lado, LUCIO César.' },
      { es: 'Al otro, probablemente, su hermano Cayo. Los dos eran nietos de Augusto.', en: 'On the other, probably, his brother Gaius. Both were grandsons of Augustus.', fr: 'De l’autre, probablement, son frère Caius. Tous deux étaient petits-fils d’Auguste.', cora: '[slowly] Al otro, probablemente, su hermano CAYO. Los dos eran nietos de Augusto.' },
      { es: 'Gracias a ellos sabemos que el Teatro se levantó entre los años 5 y 1 antes de Cristo.', en: 'Thanks to them, we know the Theatre was built between 5 and 1 BC.', fr: 'Grâce à eux, nous savons que le Théâtre fut construit entre 5 et 1 avant Jésus-Christ.', voz: { es: 'Gracias a ellos sabemos que el Teatro se levantó entre los años cinco y uno antes de Cristo.', en: 'Thanks to them, we know the Theatre was built between five and one B C.', fr: 'Grâce à eux, nous savons que le Théâtre fut construit entre cinq et un avant Jésus-Christ.' }, cora: '[excited] Gracias a ELLOS sabemos que el Teatro se levantó entre los años cinco y uno antes de Cristo.' },
    ],
  },
  {
    id: 'portico', titulo: { es: 'El jardín', en: 'The garden', fr: 'Le jardin' },
    planos: [{ en: 0, sobre: 21, de: { a: 2.66, b: 0.36, d: 38, t: [0, 3, -27] }, a: { a: 2.98, b: 0.16, d: 16, t: [0, 1.8, -31] } }],
    frases: [
      { es: 'Al otro lado del muro, el bullicio se apaga.', en: 'On the other side of the wall, the bustle fades.', fr: 'De l’autre côté du mur, le brouhaha s’éteint.', cora: '[quietly] Al otro lado del muro, el bullicio se apaga.' },
      { es: 'Hay un jardín, y a su alrededor una doble galería para pasear a la sombra.', en: 'There is a garden, and around it a double gallery for strolling in the shade.', fr: 'Il y a un jardin et, autour, une double galerie pour se promener à l’ombre.', cora: '[softly] Hay un jardín, y a su alrededor una doble galería para pasear a la sombra.' },
      { es: 'Es fácil imaginar aquí los saludos, los tratos y las primeras críticas a la obra.', en: 'It is easy to imagine the greetings, the deals and the first reviews of the play.', fr: 'On imagine sans peine les saluts, les affaires et les premières critiques de la pièce.', cora: 'Es fácil imaginar aquí los saludos, los tratos… [mischievously] y las PRIMERAS críticas a la obra.' },
    ],
  },
  {
    id: 'aplauso', aire: 2.6, titulo: { es: 'El aplauso', en: 'The applause', fr: 'Les applaudissements' },
    planos: [{ en: 0, tope: 1, sobre: 19, aplaude: 4, de: { a: 3.0, b: 0.2, d: 15, t: [2, 3, 13] }, a: { a: 3.3, b: 0.24, d: 21, t: [0, 5, 17] } }],
    frases: [
      { es: 'Y al volver, el público rompe a aplaudir.', en: 'And as we return, the audience bursts into applause.', fr: 'Et à notre retour, le public éclate en applaudissements.', cora: '[excited] Y al volver… ¡el público rompe a APLAUDIR!' },
    ],
  },
  {
    id: 'despedida', titulo: { es: 'Lo que vino después', en: 'What came after', fr: 'Ce qui vint ensuite' },
    planos: [
      { en: 0, de: { a: 1.15, b: 0.34, d: 66, t: [0, 4, 3] }, a: { a: 0.62, b: 0.42, d: 80, t: [0, 3, 4] } },
      { en: 3, de: { a: 0.52, b: 0.48, d: 92, t: [0, 2, 5] }, a: { a: -0.05, b: 0.62, d: 140, t: [2, 0, 5] } },
    ],
    frases: [
      { es: 'Pero un día los aplausos se acabaron.', en: 'But one day the applause came to an end.', fr: 'Mais un jour, les applaudissements se turent.', cora: '[sorrowful] Pero un día… los aplausos se acabaron.' },
      { es: 'A finales del siglo III, un incendio arruinó el edificio. Encima llegaron un mercado, una iglesia y un barrio entero.', en: 'At the end of the third century, fire ruined the building. On top came a market, a church and a whole neighbourhood.', fr: 'À la fin du IIIe siècle, un incendie ruina l’édifice. Par-dessus vinrent un marché, une église et tout un quartier.', voz: { es: 'A finales del siglo tercero, un incendio arruinó el edificio. Encima llegaron un mercado, una iglesia y un barrio entero.', fr: 'À la fin du troisième siècle, un incendie ruina l’édifice. Par-dessus vinrent un marché, une église et tout un quartier.' }, cora: 'A finales del siglo tercero, un INCENDIO arruinó el edificio. [slowly] Encima llegaron un mercado… una iglesia… y un barrio entero.' },
      { es: 'El Teatro quedó debajo, y la ciudad lo olvidó.', en: 'The Theatre lay underneath, and the city forgot it.', fr: 'Le Théâtre resta dessous, et la ville l’oublia.', cora: '[quietly] El Teatro quedó debajo, [pause] y la ciudad lo OLVIDÓ.' },
      { es: 'Hasta que, a finales de los años ochenta, unas obras removieron el suelo y la piedra volvió a asomar.', en: 'Until, in the late nineteen-eighties, building work broke the ground and the stone showed itself again.', fr: 'Jusqu’à ce que, à la fin des années quatre-vingt, des travaux ouvrent le sol et que la pierre réapparaisse.', cora: '[curious] Hasta que, a finales de los años ochenta, unas obras removieron el suelo… [excited] ¡y la piedra volvió a ASOMAR!' },
      { es: 'Hoy está de nuevo a la luz, en el mismo lugar. Y tú ya sabes mirarlo.', en: 'Today it stands in the light again, in the very same place. And now you know how to look at it.', fr: 'Aujourd’hui, il est de nouveau à la lumière, au même endroit. Et vous, vous savez désormais le regarder.', cora: '[softly] Hoy está de nuevo a la luz, en el MISMO lugar. [pause] Y tú… ya sabes mirarlo.' },
    ],
  },
];
