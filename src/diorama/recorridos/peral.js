// Recorrido guiado del submarino Peral. Datos: los de su ficha; lo que es deducción o invención, se dice.
import { vistas, CICLO } from '../peral-datos.js';
import { escena, planosDe } from '../tomas.js';
const p = planosDe(vistas), h = (s) => [s, CICLO];
export const recorrido = [
  escena('llegada', ['Nadie lo ve', 'Out of sight', 'Personne ne le voit'], [p(0, 'lancha', { g: 0.4, z: [1.12, 0.9], hora: h(4) }), p(2, 'conjunto', { g: 0.35, z: [1.0, 0.82], hora: h(14) })], [
    ['[softly] Siete de junio de mil ochocientos noventa, frente a la costa de Cádiz.', 'The seventh of June, eighteen ninety, off the coast of Cádiz.', 'Le sept juin mille huit cent quatre-vingt-dix, au large de Cadix.'],
    ['Varios barcos buscan algo entre las olas. Y no lo encuentran.', 'Several ships are searching for something among the waves. They cannot find it.', 'Plusieurs navires cherchent quelque chose parmi les vagues. Ils ne le trouvent pas.'],
    ['[mischievously] Está justo *debajo*, a diez metros de profundidad.', 'It is right beneath them, ten metres down.', 'C’est juste en dessous, à dix mètres de profondeur.'],
  ]),
  escena('casco', ['El submarino Peral', 'The Peral submarine', 'Le sous-marin Peral'], [p(0, 'casco', { corte: true, g: 0.5, z: [1.1, 0.88], hora: h(22) })], [
    ['Es el submarino Peral: veintidós metros de acero, sin chimenea y sin vela.', 'This is the Peral submarine: twenty-two metres of steel, with no funnel and no sail.', 'Voici le sous-marin Peral : vingt-deux mètres d’acier, sans cheminée ni voile.'],
    ['Lo inventó un marino de Cartagena, Isaac Peral, y se construyó en San Fernando.', 'It was invented by a naval officer from Cartagena, Isaac Peral, and built in San Fernando.', 'Il fut inventé par un marin de Carthagène, Isaac Peral, et construit à San Fernando.'],
    ['Por debajo iba pintado de negro. Por arriba, de color plomo, casi azul.', 'It was painted black below, and the colour of lead, almost blue, above.', 'Il était peint en noir dessous, et couleur de plomb, presque bleu, dessus.'],
  ]),
  escena('dentro', ['Once personas', 'Eleven people', 'Onze personnes'], [p(0, 'corte', { corte: true, g: 0.3, z: [1.05, 0.85], hora: h(34) })], [
    ['[curious] ¿Lo abrimos? Dentro iban *once* personas, encerradas con sus máquinas.', 'Shall we open it up? Inside were eleven people, shut in with their machines.', 'On l’ouvre ? À l’intérieur, onze personnes, enfermées avec leurs machines.'],
    ['Sabemos sus nombres. El puesto de cada uno, en cambio, lo hemos imaginado.', 'We know their names. Where each one stood, though, we have had to imagine.', 'Nous connaissons leurs noms. La place de chacun, en revanche, nous l’avons imaginée.'],
    ['También la luz era eléctrica, cuando muchas casas aún se alumbraban con velas y candiles.', 'The lighting was electric too, when many homes still made do with candles and oil lamps.', 'L’éclairage aussi était électrique, quand bien des maisons s’éclairaient encore à la bougie.'],
  ]),
  escena('pilas', ['Seiscientas baterías', 'Six hundred batteries', 'Six cents batteries'], [p(0, 'pilas', { g: 0.35, z: [1.15, 0.9], hora: h(42) })], [
    ['Bajo el suelo está su secreto: más de seiscientos acumuladores eléctricos.', 'Its secret lies under the floor: more than six hundred electric batteries.', 'Son secret est sous le plancher : plus de six cents accumulateurs électriques.'],
    ['Cada uno pesaba unos cincuenta kilos, más o menos como un saco de cemento.', 'Each one weighed about fifty kilos, roughly as much as a sack of cement.', 'Chacun pesait environ cinquante kilos, à peu près comme un sac de ciment.'],
    ['Nada de fuego ni de humo. Todo se movía con *electricidad*.', 'No fire and no smoke. Everything ran on electricity.', 'Ni feu ni fumée. Tout marchait à l’électricité.'],
  ]),
  escena('motores', ['Dos motores', 'Two motors', 'Deux moteurs'], [p(0, 'motores', { g: 0.35, z: [1.12, 0.9], hora: h(2) }), p(1, 'helices', { corte: true, g: 0.45, z: [1.1, 0.9], hora: h(8) })], [
    ['Aquí atrás, dos motores de treinta caballos.', 'Back here, two motors of thirty horsepower each.', 'Ici, à l’arrière, deux moteurs de trente chevaux.'],
    ['Cada uno hacía girar una hélice. Eso era todo lo que lo empujaba.', 'Each one turned a propeller. That was all there was to push it along.', 'Chacun faisait tourner une hélice. C’était tout ce qui le poussait.'],
  ]),
  escena('profundidad', ['No subir, no bajar', 'Holding level', 'Ni monter, ni descendre'], [p(0, 'aparato', { corte: true, g: 0.3, z: [1.1, 0.9], hora: h(12) }), p(2, 'vertical', { corte: true, g: 0.4, z: [1.1, 0.92], hora: h(14) })], [
    ['Lo difícil no era hundirse. Era quedarse *quieto* a la misma profundidad.', 'Sinking was not the hard part. Staying at the same depth was.', 'Le plus difficile n’était pas de plonger, mais de rester à la même profondeur.'],
    ['Peral ideó esta máquina, el aparato de profundidades. Se quiso mantener en *secreto*.', 'Peral devised this machine, the depth apparatus. It was meant to be kept secret.', 'Peral conçut cette machine, l’appareil de profondeur. On voulut la garder secrète.'],
    ['Mandaba dos hélices pequeñas, una en cada punta, que empujaban hacia arriba o hacia abajo.', 'It drove two small propellers, one at each end, that pushed the boat up or down.', 'Elle commandait deux petites hélices, une à chaque bout, qui poussaient vers le haut ou vers le bas.'],
    ['[awe] En una prueba, contó Peral, el error no pasó de dos o tres decímetros.', 'In one trial, Peral wrote, it was never off by more than two or three tenths of a metre.', 'Lors d’un essai, écrivit Peral, l’erreur ne dépassa pas deux ou trois décimètres.'],
  ]),
  escena('mesa', ['Mirar desde abajo', 'Seeing from below', 'Voir d’en bas'], [p(0, 'torre', { corte: true, g: 0.35, z: [1.1, 0.9], hora: h(26) }), p(1, 'mesa', { g: 0.35, z: [1.1, 0.9], hora: h(31) })], [
    ['En la torreta, un tubo óptico salía por encima del casco.', 'In the tower, an optical tube rose above the hull.', 'Dans la tourelle, un tube optique dépassait de la coque.'],
    ['Cerca de la superficie, la imagen de fuera caía sobre esta *mesa*, como un dibujo que se mueve.', 'Near the surface, the view outside fell onto this table, like a drawing that moves.', 'Près de la surface, l’image du dehors tombait sur cette table, comme un dessin qui bouge.'],
  ]),
  escena('timon', ['El rumbo', 'The course', 'Le cap'], [p(0, 'timon', { g: 0.35, z: [1.1, 0.88], hora: h(38) })], [
    ['A diez metros ya no se veía nada de arriba. Se navegaba con la brújula.', 'At ten metres, nothing above could be seen. They steered by compass.', 'À dix mètres, on ne voyait plus rien d’en haut. On naviguait à la boussole.'],
    ['Y era una brújula especial, porque tanta electricidad podía *engañarla*.', 'It was a special compass, because so much electricity could lead it astray.', 'Et c’était une boussole spéciale, car tant d’électricité pouvait la tromper.'],
  ]),
  escena('aire', ['Respirar', 'Breathing', 'Respirer'], [p(0, 'aire', { g: 0.35, z: [1.1, 0.88], hora: h(45) })], [
    ['[quietly] Once personas gastan mucho aire.', 'Eleven people use up a lot of air.', 'Onze personnes consomment beaucoup d’air.'],
    ['Lo llevaban comprimido, y una bomba lo limpiaba y lo renovaba.', 'They carried it compressed, and a pump cleaned and refreshed it.', 'Ils l’emportaient comprimé, et une pompe le purifiait et le renouvelait.'],
  ]),
  escena('torpedos', ['Un arma', 'A weapon', 'Une arme'], [p(0, 'torpedos', { corte: true, g: 0.3, z: [1.1, 0.92], hora: h(6) }), p(1, 'tubo', { g: 0.35, z: [1.1, 0.9], hora: h(12) })], [
    ['Porque era un arma. Llevaba tres torpedos.', 'Because it was a weapon. It carried three torpedoes.', 'Car c’était une arme. Il portait trois torpilles.'],
    ['Salían por este tubo, en la proa, sin que el barco tuviera que asomarse.', 'They were fired through this tube in the bow, without the boat having to surface.', 'Elles partaient par ce tube, à la proue, sans que le bateau ait à faire surface.'],
    ['Días después, en una prueba nocturna, se acercó a un crucero sin que lo *descubrieran*.', 'Days later, in a night trial, it crept up on a cruiser without being spotted.', 'Quelques jours plus tard, lors d’un essai de nuit, il s’approcha d’un croiseur sans être repéré.'],
  ]),
  escena('hora', ['Una hora y tres minutos', 'An hour and three minutes', 'Une heure et trois minutes'], [p(0, 'corte', { corte: true, g: -0.35, z: [0.95, 1.1], hora: h(24) }), p(2, 'lancha', { corte: true, g: -0.4, z: [0.95, 1.1], hora: h(33) })], [
    ['Aquel día le pidieron una hora bajo el agua.', 'That day, they had been asked for one hour under water.', 'Ce jour-là, on leur demandait une heure sous l’eau.'],
    ['Aguantaron una hora y *tres* minutos.', 'They managed an hour and three minutes.', 'Ils tinrent une heure et trois minutes.'],
    ['[happy] Y salieron frente a Chipiona, mientras los demás los buscaban en vano.', 'And they came up off Chipiona, while the others searched for them in vain.', 'Et ils refirent surface devant Chipiona, pendant que les autres les cherchaient en vain.'],
  ]),
  escena('final', ['La vuelta a casa', 'Coming home', 'Le retour'], [p(0, 'casco', { corte: true, g: -0.45, z: [0.92, 1.1], hora: h(42) }), p(3, 'conjunto', { g: -0.3, z: [0.85, 1.05], hora: h(3) })], [
    ['La comisión reconoció sus méritos, pero también le puso muchos reparos.', 'The commission recognised its merits, but it raised many objections too.', 'La commission reconnut ses mérites, mais elle émit aussi beaucoup de réserves.'],
    ['[sighs] Pocos meses después, el proyecto se cerró. Todavía hoy se discute por qué.', 'A few months later the project was shut down. People still argue about why.', 'Quelques mois plus tard, le projet fut arrêté. On discute encore pourquoi.'],
    ['El casco vacío estuvo a punto de acabar como chatarra.', 'The empty hull came close to ending up as scrap.', 'La coque vide faillit finir à la ferraille.'],
    ['En mil novecientos veintinueve lo remolcaron hasta Cartagena, la ciudad de su inventor.', 'In nineteen twenty-nine it was towed to Cartagena, its inventor’s home town.', 'En mille neuf cent vingt-neuf, on la remorqua jusqu’à Carthagène, la ville de son inventeur.'],
    ['[warmly] Hoy está en el Museo Naval. Puedes ponerte a su lado… y *escuchar* el silencio.', 'Today it is in the Naval Museum. You can stand right beside it, and listen to the silence.', 'Aujourd’hui, elle est au Musée naval. On peut se tenir à côté d’elle, et écouter le silence.'],
  ]),
];
