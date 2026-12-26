// Recorrido guiado de la inauguración del monumento de Cavite. Datos: los de su ficha.
import { vistas, CICLO } from '../cavite-datos.js';
import { escena, planosDe } from '../tomas.js';
const p = planosDe(vistas), h = (s) => [s, CICLO];
export const recorrido = [
  escena('llegada', ['Un homenaje a los vencidos', 'A tribute to the defeated', 'Un hommage aux vaincus'], [p(0, 'conjunto', { g: 0.4, z: [1.0, 0.76], hora: h(166) })], [
    ['[softly] Hay monumentos a las grandes victorias. Este recuerda dos *derrotas*.', 'There are monuments to great victories. This one remembers two defeats.', 'Il y a des monuments aux grandes victoires. Celui-ci rappelle deux défaites.'],
    ['Es el nueve de noviembre de mil novecientos *veintitrés*, y media Cartagena se ha puesto el traje bueno.', 'It is the ninth of November, {1923|nineteen twenty-three}, and half of Cartagena is in its Sunday best.', 'Nous sommes le neuf novembre {1923|mille neuf cent vingt-trois}, et la moitié de Carthagène s’est mise sur son trente et un.'],
  ]),
  escena('acorazado', ['Los reyes llegan por mar', 'The royals come by sea', 'Les souverains arrivent par la mer'], [p(0, 'acorazado', { g: 0.45, z: [1.0, 0.78], hora: h(86) }), p(1, 'borda', { g: 0.4, z: [1.12, 0.9], hora: h(94) })], [
    ['Los reyes han venido en esto: el acorazado *Jaime Primero*. Ciento cuarenta metros de barco.', 'The king and queen came in this: the battleship Jaime the First. A hundred and forty metres of ship.', 'Les souverains sont venus là-dessus : le cuirassé Jaime Premier. Cent quarante mètres de navire.'],
    ['Ocho cañones enormes en cuatro torres. Para una visita *de cortesía*, no está mal.', 'Eight enormous guns in four turrets. Not bad for a courtesy visit.', 'Huit énormes canons dans quatre tourelles. Pour une visite de courtoisie, ce n’est pas mal.'],
  ]),
  escena('muelle', ['Alfombra hasta el agua', 'A carpet down to the water', 'Un tapis jusqu’à l’eau'], [p(0, 'muelle', { g: 0.2, z: [1.12, 0.88], hora: h(170) }), p(1, 'palacio', { g: 0.35, z: [1.0, 0.84], hora: h(176) })], [
    ['Del barco se baja en falúa. Y del agua, por una *alfombra* roja.', 'You leave the ship by launch. And you leave the water on a red carpet.', 'On quitte le navire en vedette. Et l’eau, par un tapis rouge.'],
    ['Enfrente espera el Ayuntamiento, con sus *cúpulas* recién estrenadas, como quien dice.', 'The town hall is waiting opposite, its domes still almost new, so to speak.', 'En face attend l’hôtel de ville, avec ses coupoles encore presque neuves, pour ainsi dire.'],
  ]),
  escena('monumento', ['Quince metros de piedra', 'Fifteen metres of stone', 'Quinze mètres de pierre'], [p(0, 'monumento', { g: 0.45, z: [1.05, 0.84], hora: h(182) }), p(1, 'letras', { g: 0.3, z: [1.1, 0.92], hora: h(190) })], [
    ['Y aquí está el protagonista. Lo firma el escultor Julio *González Pola*: quince metros de altura.', 'And here is the star of the day. It is by the sculptor Julio González Pola: fifteen metres high.', 'Et voici la vedette du jour. Il est signé du sculpteur Julio González Pola : quinze mètres de haut.'],
    ['Lo pagó la gente, por *suscripción*. Más de trescientas treinta mil pesetas.', 'Ordinary people paid for it, by subscription. More than three hundred and thirty thousand pesetas.', 'Ce sont les gens qui l’ont payé, par souscription. Plus de trois cent trente mille pesetas.'],
    ['[mischievously] Se pensó en ponerlo en *Cádiz*. Ya ves dónde acabó.', 'They thought of putting it in Cádiz. You can see where it ended up.', 'On avait pensé à l’installer à Cadix. Vous voyez où il a fini.'],
  ]),
  escena('historia', ['1898', '1898', '1898'], [p(0, 'marcha', { g: 0.35, z: [1.12, 0.92], hora: h(88) }), p(1, 'final', { g: 0.35, z: [1.12, 0.92], hora: h(12) })], [
    ['¿Qué pasó? Mil ochocientos *noventa y ocho*. España y Estados Unidos, en guerra. Los barcos salen a combatir.', 'What happened? {1898|Eighteen ninety-eight}. Spain and the United States, at war. The ships sail out to fight.', 'Que s’est-il passé ? {1898|Mille huit cent quatre-vingt-dix-huit}. L’Espagne et les États-Unis en guerre. Les navires partent au combat.'],
    ['En Cavite, Filipinas, mueren *sesenta* hombres. En Santiago de Cuba, trescientos treinta y dos.', 'At Cavite, in the Philippines, sixty men die. At Santiago de Cuba, three hundred and thirty-two.', 'À Cavite, aux Philippines, soixante hommes meurent. À Santiago de Cuba, trois cent trente-deux.'],
    ['[softly] Las dos escuadras *desaparecieron* bajo el agua.', 'Both squadrons were lost beneath the water.', 'Les deux escadres disparurent sous les eaux.'],
  ]),
  escena('heroismo', ['Los del cañón', 'The men at the gun', 'Les hommes du canon'], [p(0, 'heroismo', { g: 0.4, z: [1.12, 0.86], hora: h(196) })], [
    ['Mira al frente. Un oficial ha caído sobre el *cañón*. Un marinero está en el suelo y otro se desploma.', 'Look at the front. An officer has fallen over the gun. One sailor is on the ground and another is collapsing.', 'Regardez devant. Un officier est tombé sur le canon. Un marin est à terre, un autre s’effondre.'],
    ['El cuarto sigue *en pie*, con el fusil. No hay victoria. Solo gente que no se fue.', 'The fourth is still standing, with his rifle. There is no victory. Just people who did not leave.', 'Le quatrième est encore debout, avec son fusil. Pas de victoire. Juste des gens qui ne sont pas partis.'],
  ]),
  escena('gloria', ['Coronas y leones', 'Wreaths and lions', 'Couronnes et lions'], [p(0, 'gloria', { g: 0.4, z: [1.12, 0.9], hora: h(20) }), p(1, 'escudo', { g: 0.3, z: [1.1, 0.92], hora: h(200) })], [
    ['A los lados, dos *Glorias* con coronas de laurel en las manos.', 'On either side, a figure of Glory holds out laurel wreaths.', 'De chaque côté, une Gloire tend des couronnes de laurier.'],
    ['Metal hay poco, y tiene su porqué: junto al mar, el metal *sufre*. La piedra aguanta mejor.', 'There is little metal, and for a reason: by the sea, metal suffers. Stone holds up better.', 'Il y a peu de métal, et pour cause : au bord de la mer, le métal souffre. La pierre résiste mieux.'],
  ]),
  escena('misa', ['Primero, silencio', 'First, silence', 'D’abord, le silence'], [p(0, 'misa', { g: 0.4, z: [1.1, 0.88], hora: h(30) }), p(1, 'tribuna', { corte: true, g: 0.35, z: [1.1, 0.9], hora: h(38) })], [
    ['La ceremonia empieza con una *misa* al pie del monumento.', 'The ceremony begins with a mass at the foot of the monument.', 'La cérémonie commence par une messe au pied du monument.'],
    ['Alfonso *Trece* y Victoria Eugenia la siguen desde la tribuna, de pie, como todos.', 'Alfonso the Thirteenth and Victoria Eugenia follow it from the stand, on their feet like everyone else.', 'Alphonse Treize et Victoire-Eugénie la suivent depuis la tribune, debout, comme tout le monde.'],
  ]),
  escena('tropa', ['Nadie se mueve', 'Nobody moves', 'Personne ne bouge'], [p(0, 'tropa', { g: 0.45, z: [1.08, 0.86], hora: h(46) }), p(1, 'banda', { g: 0.4, z: [1.12, 0.88], hora: h(100) })], [
    ['La marinería forma, *firme*. Y a esperar, que hoy hay discursos.', 'The sailors fall in and stand to attention. And then they wait: there will be speeches.', 'Les marins se rangent, au garde-à-vous. Et ils attendent : aujourd’hui, il y a des discours.'],
    ['[playfully] La banda, al menos, tiene algo que *hacer*.', 'The band, at least, has something to do.', 'La fanfare, au moins, a quelque chose à faire.'],
  ]),
  escena('medallas', ['Los que volvieron', 'The ones who came back', 'Ceux qui sont revenus'], [p(0, 'medallas', { g: 0.4, z: [1.12, 0.88], hora: h(112) }), p(1, 'ciego', { g: 0.3, z: [1.14, 0.94], hora: h(120) })], [
    ['Ahora, los importantes. Los que *volvieron*. Han pasado veinticinco años.', 'Now, the people who matter. The ones who came back. Twenty-five years have gone by.', 'Et maintenant, les plus importants. Ceux qui sont revenus. Vingt-cinq ans ont passé.'],
    ['Entre ellos hay un marino *ciego*. Y un cabo de cañón que perdió el brazo izquierdo: Damián Niebla.', 'Among them there is a blind sailor. And a gunner who lost his left arm: Damián Niebla.', 'Parmi eux, un marin aveugle. Et un canonnier qui a perdu le bras gauche : Damián Niebla.'],
    ['[softly] Reciben una *medalla*. Llega tarde, pero llega.', 'They are given a medal. It comes late, but it comes.', 'On leur remet une médaille. Elle arrive tard, mais elle arrive.'],
  ]),
  escena('ofrenda', ['Flores del enemigo', 'Flowers from the enemy', 'Les fleurs de l’ennemi'], [p(0, 'ofrenda', { g: -0.25, z: [1.12, 0.88], hora: h(206) }), p(1, 'discurso', { corte: true, g: 0.35, z: [1.12, 0.9], hora: h(216) })], [
    ['[surprised] Y entonces ocurre lo que nadie *olvidará*. Ese hombre de la corona es el embajador de Estados Unidos.', 'And then comes the moment to remember. The man with the wreath is the ambassador of the United States.', 'Puis vient le moment à retenir. L’homme à la couronne est l’ambassadeur des États-Unis.'],
    ['El país que hundió aquellos barcos trae *flores* para sus marinos.', 'The country that sank those ships brings flowers for their sailors.', 'Le pays qui a coulé ces navires apporte des fleurs à leurs marins.'],
    ['Después de eso, cualquier *discurso* se queda corto.', 'After that, any speech falls short.', 'Après cela, n’importe quel discours paraît bien court.'],
  ]),
  escena('patria', ['El lado que mira a la ciudad', 'The side that faces the city', 'Le côté qui regarde la ville'], [p(0, 'patria', { g: 0.4, z: [1.12, 0.88], hora: h(128) }), p(1, 'fotografos', { g: 0.35, z: [1.12, 0.9], hora: h(224) })], [
    ['Por detrás, la *Patria* acompaña a un oficial y a un marinero que bajan la escalinata de un muelle.', 'At the back, the nation walks with an officer and a sailor, coming down the steps of a quay.', 'Derrière, la Patrie accompagne un officier et un marin qui descendent les marches d’un quai.'],
    ['Las figuras que ves hoy son copias en *bronce* de los años ochenta. Los fotógrafos pillaron las de piedra.', 'The figures you see today are bronze copies from the {1980s|nineteen eighties}. These photographers caught the stone ones.', 'Les figures d’aujourd’hui sont des copies en bronze des années quatre-vingt. Ces photographes ont eu celles en pierre.'],
  ]),
  escena('final', ['Sigue ahí', 'It is still there', 'Il est toujours là'], [p(0, 'ciudad', { g: 0.4, z: [1.0, 0.86], hora: h(140) }), p(1, 'monumento', { g: 0.45, z: [0.86, 1.1], hora: h(232) })], [
    ['La gente se irá, y mañana la explanada volverá a ser una *explanada*.', 'People will go home, and tomorrow the esplanade will be just an esplanade again.', 'Les gens s’en iront, et demain l’esplanade redeviendra une esplanade.'],
    ['El monumento no se ha *movido*. Lo tienes enfrente del Ayuntamiento, mirando a quien pasa.', 'The monument has stayed put. You will find it opposite the town hall, watching people go by.', 'Le monument est resté là. Vous le trouverez face à l’hôtel de ville, à regarder passer les gens.'],
    ['[softly] La próxima vez que quedes allí, busca al marinero que sigue *en pie*.', 'Next time you meet someone there, look for the sailor who is still standing.', 'La prochaine fois que vous aurez rendez-vous là-bas, cherchez le marin qui est resté debout.'],
  ]),
];
