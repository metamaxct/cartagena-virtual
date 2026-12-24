// Recorrido guiado del Molinete. Datos: los de su ficha; lo que es deducción o invención, se dice.
import { vistas, CICLO } from '../molinete-datos.js';
import { escena, planosDe } from '../tomas.js';
const p = planosDe(vistas), h = (s) => [s, CICLO];
export const recorrido = [
  escena('llegada', ['El Molinete', 'El Molinete', 'El Molinete'], [p(0, 'conjunto', { g: 0.45, z: [1.05, 0.82], hora: h(4) })], [
    ['[softly] Es de noche en Cartagena, hacia el año mil novecientos.', 'Night has fallen over Cartagena, around the year nineteen hundred.', 'Il fait nuit à Carthagène, vers l’an mille neuf cents.'],
    ['Los barcos están en el puerto. Y los marineros suben *esta* cuesta.', 'The ships are in port. And the sailors are climbing this hill.', 'Les navires sont au port. Et les marins montent cette côte.'],
    ['[playfully] Arriba suena una guitarra. ¿Vamos a ver?', 'Somewhere up there a guitar is playing. Shall we go and see?', 'Là-haut, une guitare joue. On va voir ?'],
  ]),
  escena('molinos', ['Los dos molinos', 'The two mills', 'Les deux moulins'], [p(0, 'molinos', { corte: true, g: 0.4, z: [1.08, 0.88], hora: h(16) }), p(2, 'ermita', { corte: true, g: 0.35, z: [1.08, 0.92], hora: h(22) })], [
    ['El cerro se llama Molinete por los molinos de viento que tenía en lo alto.', 'The hill is called Molinete, little mill, after the windmills that stood on top.', 'La colline s’appelle Molinete, petit moulin, à cause des moulins à vent de son sommet.'],
    ['Molían el trigo para el pan de la ciudad y para el bizcocho de los barcos.', 'They ground wheat for the city’s bread and for the ships’ biscuit.', 'Ils moulaient le blé pour le pain de la ville et le biscuit des navires.'],
    ['Quedan dos. Uno acabó siendo una casa. El otro, una *ermita*.', 'Two remain. One ended up as a house. The other became a chapel.', 'Il en reste deux. L’un finit par servir de maison. L’autre devint une chapelle.'],
  ]),
  escena('cuesta', ['Calles retorcidas', 'Twisting streets', 'Des rues tortueuses'], [p(0, 'cuesta', { corte: true, g: 0.3, z: [1.12, 0.85], hora: h(30) })], [
    ['Las calles eran estrechas y retorcidas, y trepaban por el cerro.', 'The streets were narrow and winding, and they clambered up the hill.', 'Les rues étaient étroites et tortueuses, et grimpaient sur la colline.'],
    ['Aquí las hemos apretado para que quepan. Las casas y sus colores son *imaginados*.', 'We have squeezed them together to fit. The houses and their colours are imagined.', 'Nous les avons serrées pour qu’elles tiennent. Les maisons et leurs couleurs sont imaginées.'],
  ]),
  escena('vecinas', ['Un barrio con vecinos', 'People lived here', 'Un quartier habité'], [p(0, 'vecinas', { corte: true, g: 0.35, z: [1.1, 0.88], hora: h(38) }), p(2, 'sereno', { corte: true, g: 0.3, z: [1.1, 0.9], hora: h(44) })], [
    ['[warmly] Porque aquí también vivía gente. Familias que sacaban la silla a la puerta.', 'Because people lived here too. Families who brought their chairs out to the doorstep.', 'Car des gens vivaient ici aussi. Des familles qui sortaient leur chaise devant la porte.'],
    ['Los niños se acostaban tarde, como en cualquier noche de verano.', 'The children stayed up late, as on any summer night.', 'Les enfants se couchaient tard, comme n’importe quel soir d’été.'],
    ['Y el sereno hacía su ronda, con el farol y el chuzo.', 'And the night watchman made his rounds, with his lantern and his pike.', 'Et le veilleur de nuit faisait sa ronde, avec sa lanterne et sa pique.'],
  ]),
  escena('marineros', ['La pequeña Marsella', 'Little Marseille', 'La petite Marseille'], [p(0, 'noche', { corte: true, g: 0.4, z: [1.05, 0.8], hora: h(6) })], [
    ['Pero el barrio era *famoso* por otra cosa: sus noches.', 'But the neighbourhood was famous for something else: its nights.', 'Mais le quartier était célèbre pour autre chose : ses nuits.'],
    ['Soldados y marineros venían a olvidar que estaban lejos de casa.', 'Soldiers and sailors came to forget how far they were from home.', 'Soldats et marins venaient oublier qu’ils étaient loin de chez eux.'],
    ['Por eso a Cartagena la llamaron «la pequeña Marsella».', 'That is why Cartagena was nicknamed “little Marseille”.', 'C’est pour cela qu’on surnomma Carthagène « la petite Marseille ».'],
    ['[chuckles] Había hasta una copla que avisaba: que se arreglen todas, que llega un barco lleno de marineros.', 'There was even a song that gave the warning: do your hair, a ship full of sailors is coming in.', 'Une chanson prévenait même : faites-vous belles, un navire plein de marins arrive.'],
    ['[sorrowful] También hubo prostitución, y muchas mujeres llevaron una vida muy *dura*.', 'There was prostitution too, and many women led very hard lives.', 'Il y eut aussi de la prostitution, et bien des femmes y menèrent une vie très dure.'],
  ]),
  escena('taberna', ['La taberna', 'The tavern', 'La taverne'], [p(0, 'taberna', { corte: true, g: 0.3, z: [1.08, 0.85], hora: h(18) })], [
    ['En la taberna se bebe vino y se juega a las cartas.', 'In the tavern they drink wine and play cards.', 'À la taverne, on boit du vin et on joue aux cartes.'],
    ['Y se canta. En Cartagena se cantaba en las tabernas, en los talleres y hasta en las bodas.', 'And they sing. In Cartagena people sang in taverns, in workshops and even at weddings.', 'Et on chante. À Carthagène, on chantait dans les tavernes, dans les ateliers et même aux noces.'],
  ]),
  escena('cafe', ['El café cantante', 'The singing café', 'Le café chantant'], [p(0, 'cafe', { corte: true, g: 0.35, z: [1.05, 0.85], hora: h(26) })], [
    ['[excited] Y ahora, lo mejor. Quitamos el tejado y… *aquí* está el café cantante.', 'And now for the best part. Off comes the roof, and here is the singing café.', 'Et maintenant, le meilleur. On enlève le toit, et voici le café chantant.'],
    ['Los primeros de la ciudad aparecen ya en mil ochocientos setenta y uno.', 'The city’s first ones appear as early as eighteen seventy-one.', 'Les premiers de la ville apparaissent dès mille huit cent soixante et onze.'],
    ['El Trianón, El Gato Negro, La Puñalá. Así se llamaban tres locales del barrio.', 'El Trianón, El Gato Negro, La Puñalá. Those were the names of three local haunts.', 'El Trianón, El Gato Negro, La Puñalá : c’étaient les noms de trois établissements du quartier.'],
    ['El Gato Negro, por ejemplo, se perdió con los bombardeos de la Guerra Civil.', 'El Gato Negro, for one, was lost in the bombing raids of the Civil War.', 'El Gato Negro, par exemple, disparut sous les bombes de la guerre civile.'],
    ['Este no es ninguno de ellos. Lo hemos montado con lo que se sabe de otras ciudades.', 'This is none of them. We have pieced it together from what is known of other cities.', 'Celui-ci n’est aucun des trois. Nous l’avons composé d’après ce qu’on sait d’autres villes.'],
  ]),
  escena('sala', ['Entre las mesas', 'Among the tables', 'Entre les tables'], [p(0, 'publico', { corte: true, g: 0.3, z: [1.08, 0.88], hora: h(36) }), p(3, 'palcos', { corte: true, g: 0.3, z: [1.08, 0.9], hora: h(41) })], [
    ['Una sala con columnas, mesas de mármol, espejos y carteles de toros.', 'A room with columns, marble tables, mirrors and bullfight posters.', 'Une salle à colonnes, des tables de marbre, des miroirs et des affiches de corridas.'],
    ['Abajo se sentaba casi todo el mundo.', 'Almost everyone sat down here.', 'En bas s’asseyait presque tout le monde.'],
    ['Las camareras van y vienen con la bandeja, sin perderse una nota.', 'The waitresses come and go with their trays, and never miss a note.', 'Les serveuses vont et viennent avec leur plateau, sans perdre une note.'],
    ['[mischievously] Arriba, en los palcos, quien podía pagar *más*.', 'Up in the boxes sat those who could pay more.', 'En haut, dans les loges, ceux qui pouvaient payer davantage.'],
  ]),
  escena('tablado', ['El tablado', 'The stage', 'La scène'], [p(0, 'tablado', { corte: true, g: 0.35, z: [1.1, 0.88], hora: h(2) }), p(2, 'guitarra', { corte: true, g: 0.3, z: [1.1, 0.92], hora: h(9) })], [
    ['[quietly] Y al fondo, el tablado. Silencio, que empieza.', 'And at the far end, the stage. Hush now, they’re starting.', 'Et au fond, la scène. Silence, ça commence.'],
    ['Uno canta. Dos tocan la guitarra. Y los demás llevan el compás con las palmas.', 'One man sings. Two play guitar. And the rest keep time with their hands.', 'L’un chante. Deux jouent de la guitare. Et les autres marquent le rythme avec les mains.'],
    ['La música que oyes la hemos compuesto para esta maqueta.', 'The music you hear was composed for this model.', 'La musique que vous entendez a été composée pour cette maquette.'],
  ]),
  escena('baile', ['El baile', 'The dance', 'La danse'], [p(0, 'baile', { g: 0.4, z: [1.12, 0.88], hora: h(17) })], [
    ['[awe] Mira a la bailaora. Los brazos van despacio. Los *tacones*, no.', 'Watch the dancer. Her arms move slowly. Her heels do not.', 'Regardez la danseuse. Ses bras vont lentement. Ses talons, non.'],
    ['Cuenta con ella: doce tiempos, y vuelta a empezar.', 'Count with her: twelve beats, and round again.', 'Comptez avec elle : douze temps, et on recommence.'],
  ]),
  escena('final', ['Lo que había debajo', 'What lay beneath', 'Ce qu’il y avait dessous'], [p(0, 'cuesta', { corte: true, g: -0.3, z: [0.9, 1.1], hora: h(28) }), p(2, 'conjunto', { corte: true, g: -0.4, z: [0.82, 1.05], hora: h(36) })], [
    ['En los años sesenta y setenta, el viejo barrio se derribó.', 'In the nineteen sixties and seventies, the old neighbourhood was pulled down.', 'Dans les années soixante et soixante-dix, le vieux quartier fut démoli.'],
    ['[sighs] Se perdieron las casas, las tabernas y los cafés.', 'The houses, the taverns and the cafés were lost.', 'Les maisons, les tavernes et les cafés disparurent.'],
    ['[curious] Pero debajo esperaba otra ciudad. La *romana*, con sus templos y sus calles.', 'But another city was waiting underneath. The Roman one, with its temples and streets.', 'Mais une autre ville attendait dessous. La romaine, avec ses temples et ses rues.'],
    ['Hoy es un parque arqueológico, y arriba siguen los dos molinos.', 'Today it is an archaeological park, and the two mills still stand on top.', 'Aujourd’hui, c’est un parc archéologique, et les deux moulins sont toujours là-haut.'],
    ['[warmly] Si subes al atardecer, párate un momento. Quizá *oigas* una guitarra.', 'If you climb up at sunset, stop for a moment. You may just hear a guitar.', 'Si vous y montez au coucher du soleil, arrêtez-vous un instant. Vous entendrez peut-être une guitare.'],
  ]),
];
