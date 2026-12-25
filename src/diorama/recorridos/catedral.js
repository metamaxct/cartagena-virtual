// Recorrido guiado de la Catedral Vieja. Datos: los de su ficha.
import { vistas, CICLO } from '../catedral-datos.js';
import { escena, planosDe } from '../tomas.js';
const p = planosDe(vistas), h = (s) => [s, CICLO];
export const recorrido = [
  escena('llegada', ['Una iglesia, tres vidas', 'One church, three lives', 'Une église, trois vies'], [p(0, 'conjunto', { g: 0.4, z: [1.0, 0.76], hora: h(4) })], [
    ['[softly] Cartagena, hacia mil novecientos diez. Santa María la Vieja está *entera*.', 'Cartagena, around {1910|nineteen ten}. Santa María la Vieja stands whole.', 'Carthagène, vers {1910|mille neuf cent dix}. Santa María la Vieja est entière.'],
    ['Vamos a verla tres veces: en pie, herida, y tal como está hoy.', 'We shall see her three times: standing, wounded, and as she is today.', 'Nous la verrons trois fois : debout, blessée, et telle qu’elle est aujourd’hui.'],
  ]),
  escena('obispo', ['La vieja catedral', 'The old cathedral', 'La vieille cathédrale'], [p(0, 'puerto', { g: 0.35, z: [1.1, 0.86], hora: h(6) })], [
    ['Todos la llaman *catedral*, y no es capricho.', 'Everyone calls her the cathedral, and not on a whim.', 'Tout le monde l’appelle cathédrale, et ce n’est pas un caprice.'],
    ['En mil doscientos cincuenta, una bula del papa devolvió a Cartagena su obispado.', 'In {1250|twelve fifty} a papal bull gave Cartagena back its bishopric.', 'En {1250|mille deux cent cinquante}, une bulle du pape rendit à Carthagène son évêché.'],
    ['Pero la sede se marchó a Murcia cuarenta años después. Aquí quedó el *recuerdo*.', 'But the see moved to Murcia some forty years later. Here, the memory stayed.', 'Mais le siège partit à Murcie quarante ans plus tard. Ici resta le souvenir.'],
  ]),
  escena('beltri', ['Casi una iglesia nueva', 'Almost a new church', 'Presque une église neuve'], [p(0, 'portada', { g: 0.35, z: [1.15, 0.85], hora: h(16) })], [
    ['A finales del siglo diecinueve cedieron los cimientos, y el ábside se *hundió*.', 'In the late nineteenth century the foundations gave way, and the apse collapsed.', 'À la fin du dix-neuvième siècle, les fondations cédèrent et l’abside s’effondra.'],
    ['El arquitecto Víctor Beltrí la levantó otra vez.', 'The architect Víctor Beltrí raised her again.', 'L’architecte Víctor Beltrí la releva.'],
    ['Arcos redondos, como en la Edad Media, con algún guiño *modernista*.', 'Round arches, as in the Middle Ages, with a touch of Art Nouveau.', 'Des arcs ronds, comme au Moyen Âge, avec un clin d’œil Art nouveau.'],
    ['El resultado confunde a cualquiera: parece medieval, y en buena parte es del siglo *veinte*.', 'It would fool anyone: it looks medieval, and much of it is from the twentieth century.', 'De quoi tromper tout le monde : on la croit médiévale, et une bonne partie date du vingtième siècle.'],
  ]),
  escena('naves', ['Tres naves', 'Three aisles', 'Trois nefs'], [p(0, 'nave', { corte: true, g: 0.35, z: [1.12, 0.86], hora: h(22) })], [
    ['[curious] Quitamos el tejado. Por dentro son tres naves, con capillas a los lados.', 'Let us lift the roof. Inside there are three aisles, with chapels on either side.', 'Soulevons le toit. À l’intérieur, trois nefs, avec des chapelles de chaque côté.'],
    ['Los pilares llevan columnas pegadas, y encima corren los arcos.', 'The piers carry attached columns, and the arches run above.', 'Les piliers portent des colonnes engagées, et les arcs courent au-dessus.'],
    ['Muchas de estas piedras ya eran viejas cuando se pusieron. Luego verás de dónde *salieron*.', 'Many of these stones were already old when they were laid. You will soon see where they came from.', 'Beaucoup de ces pierres étaient déjà vieilles quand on les a posées. Tu verras bientôt d’où elles viennent.'],
  ]),
  escena('misa', ['Una mañana de misa', 'A morning Mass', 'Un matin de messe'], [p(0, 'altar', { corte: true, g: 0.3, z: [1.25, 0.85], hora: h(30) })], [
    ['[softly] El cura reza de espaldas, como se hacía *entonces*. Las mujeres se cubren la cabeza.', 'The priest prays with his back to the people, as was done then. The women cover their heads.', 'Le prêtre prie dos aux fidèles, comme on le faisait alors. Les femmes se couvrent la tête.'],
    ['Cruje un banco, alguien tose, se apaga una vela.', 'A wooden pew creaks, someone coughs, and one of the candles goes out.', 'Un banc grince, quelqu’un tousse, une bougie s’éteint.'],
    ['Nadie imagina lo que viene.', 'Nobody imagines what is coming.', 'Personne n’imagine ce qui vient.'],
  ]),
  escena('guerra', ['1939', '1939', '1939'], [p(0, 'herida', { corte: true, g: 0.4, z: [1.1, 0.84], hora: h(57) })], [
    ['[quietly] Mil novecientos treinta y nueve.', 'Nineteen thirty-nine.', 'Mille neuf cent trente-neuf.'],
    ['Al empezar la guerra la saquearon, y después fue *cárcel*.', 'When the war began she was looted, and later served as a prison.', 'Au début de la guerre, elle fut pillée, puis servit de prison.'],
    ['En los últimos meses, las bombas se llevaron los tejados.', 'In the last months, bombs took the roofs.', 'Dans les derniers mois, les bombes emportèrent les toits.'],
  ]),
  escena('escombros', ['La nave a cielo abierto', 'The nave under open sky', 'La nef à ciel ouvert'], [p(0, 'naveB', { corte: true, g: 0.35, z: [1.12, 0.86], hora: h(58) })], [
    ['[sorrowful] Donde había bancos, vigas. Donde había bóvedas, *cielo*.', 'Where there were benches, beams. Where there were vaults, sky.', 'Où il y avait des bancs, des poutres. Où il y avait des voûtes, le ciel.'],
    ['Las capillas de este lado desaparecieron por completo.', 'The chapels on this side vanished completely.', 'Les chapelles de ce côté disparurent entièrement.'],
    ['Los vecinos se acercan, miran, y casi no hablan.', 'The neighbours come up to the walls, look inside, and hardly speak.', 'Les voisins s’approchent, regardent et parlent à peine.'],
  ]),
  escena('salvados', ['Lo que se salvó', 'What was saved', 'Ce qui fut sauvé'], [p(0, 'puerto', { corte: true, g: -0.35, z: [0.9, 1.1], hora: h(60) })], [
    ['[warmly] No todo se perdió. Al empezar la guerra, Federico Casal puso a salvo los *Cuatro Santos* de Salzillo, y a la Virgen del Rosell.', 'Not everything was lost. When the war began, Federico Casal rescued Salzillo’s Four Saints and the Virgin of Rosell.', 'Tout ne fut pas perdu. Dès le début de la guerre, Federico Casal sauva les Quatre Saints de Salzillo et la Vierge du Rosell.'],
    ['Hoy están en Santa María de Gracia, a unas calles de aquí.', 'Today they are in Santa María de Gracia, a few streets away.', 'Ils sont aujourd’hui à Santa María de Gracia, à quelques rues d’ici.'],
  ]),
  escena('hoy', ['Hoy', 'Today', 'Aujourd’hui'], [p(0, 'hoy', { corte: true, g: 0.4, z: [1.1, 0.86], hora: h(88) })], [
    ['Y así ha llegado hasta nosotros: sin techo, pero *en pie*.', 'And so she has reached us: roofless, but standing.', 'Et la voici aujourd’hui : sans toit, mais debout.'],
    ['Mira lo que ha cambiado delante. Las casas ya no están.', 'See what has changed in front. The houses have gone.', 'Regarde ce qui a changé devant. Les maisons ont disparu.'],
    ['Los muros aguantan. Y la lluvia cae donde antes caía la cera de las velas.', 'The walls hold. And rain falls where candle wax once fell.', 'Les murs tiennent. Et la pluie tombe là où tombait la cire des bougies.'],
  ]),
  escena('teatro', ['La sorpresa', 'The surprise', 'La surprise'], [p(0, 'gradas', { corte: true, g: 0.4, z: [1.15, 0.85], hora: h(88) })], [
    ['[awe] Debajo de aquel barrio dormía un *teatro romano*.', 'A Roman theatre was sleeping beneath that neighbourhood.', 'Sous ce quartier dormait un théâtre romain.'],
    ['Apareció en mil novecientos ochenta y ocho. La iglesia llevaba siglos sentada en sus gradas más altas.', 'It came to light in {1988|nineteen eighty-eight}. For centuries the church had been sitting on its highest steps.', 'Il réapparut en {1988|mille neuf cent quatre-vingt-huit}. Depuis des siècles, l’église était assise sur ses plus hauts gradins.'],
    ['Quienes la construyeron sacaron de allí parte de la *piedra*.', 'The people who built it took some of their stone from there.', 'Ceux qui l’ont bâtie y ont pris une partie de leur pierre.'],
  ]),
  escena('capiteles', ['Heridas a la vista', 'Scars on show', 'Des blessures visibles'], [p(0, 'pilar', { corte: true, g: 0.4, z: [1.12, 0.86], hora: h(90) })], [
    ['Quedan pilares cortados, capiteles, ventanas sin vidrio.', 'There remain broken piers, capitals, windows without glass.', 'Il reste des piliers brisés, des chapiteaux, des fenêtres sans vitres.'],
    ['Con esas pocas piezas la hemos vuelto a levantar. Así la viste al *principio*.', 'From those few pieces we have raised it again. That is how you saw it at the beginning.', 'Avec ces quelques morceaux, nous l’avons relevée. C’est ainsi que tu l’as vue au début.'],
  ]),
  escena('socorro', ['La capilla del Socorro', 'The Socorro chapel', 'La chapelle du Socorro'], [p(0, 'socorro', { corte: true, g: 0.45, z: [1.12, 0.86], hora: h(90) })], [
    ['Este tejado de ocho lados cubre la capilla del Cristo del *Socorro*, de mil seiscientos noventa y uno.', 'This eight-sided roof covers the chapel of the Christ of Socorro, from {1691|sixteen ninety-one}.', 'Ce toit à huit pans couvre la chapelle du Christ du Socorro, de {1691|mille six cent quatre-vingt-onze}.'],
    ['La pagó un duque, el de Veragua. Es la parte que mejor ha resistido, y se restauró en {2019|dos mil diecinueve}.', 'A duke, the Duke of Veragua, paid for it. It is the best preserved part, and was restored in {2019|twenty nineteen}.', 'Un duc, celui de Veragua, la paya. C’est la partie la mieux conservée, restaurée en {2019|deux mille dix-neuf}.'],
  ]),
  escena('final', ['Sigue siendo la catedral', 'Still the cathedral', 'Toujours la cathédrale'], [p(0, 'conjunto', { corte: true, g: 0.7, z: [0.72, 1.05], hora: h(88) })], [
    ['[warmly] Hace más de ochenta años que no tiene tejado.', 'For more than eighty years she has had no roof.', 'Depuis plus de quatre-vingts ans, elle n’a plus de toit.'],
    ['[softly] Y en Cartagena, cuando alguien dice *la Catedral*, todo el mundo sabe adónde mirar.', 'And in Cartagena, when someone says “the Cathedral”, everybody knows where to look.', 'Et à Carthagène, quand quelqu’un dit « la cathédrale », tout le monde sait où regarder.'],
  ]),
];
