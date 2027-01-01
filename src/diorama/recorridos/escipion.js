// Recorrido guiado de la toma de Qart Hadasht. Datos: Polibio, X, 8-17, y Livio, XXVI, 41-48; las dudas son las de la ficha.
import { vistas } from '../escipion-datos.js';
import { escena, planosDe } from '../tomas.js';
const p = planosDe(vistas);
export const recorrido = [
  escena('llegada', ['El asalto', 'The assault', 'L’assaut'], [p(0, 'conjunto', { g: 0.4, z: [1.02, 0.72] })], [
    ['[dramatically] Año {209|doscientos nueve} antes de Cristo. Roma y Cartago están en guerra.', '{209|Two hundred and nine} BC. Rome and Carthage are at war.', 'An {209|deux cent neuf} avant Jésus-Christ. Rome et Carthage sont en guerre.'],
    ['Esto es Qart Hadasht, la gran base cartaginesa en Hispania. Y está a punto de caer.', '{This is Qart Hadasht,|This is Kart Hadasht,} the great Carthaginian base in Hispania. And it is about to fall.', '{Voici Qart Hadasht,|Voici Kart Hadacht,} la grande base carthaginoise en Hispanie. Et elle est sur le point de tomber.'],
    ['Hemos juntado en una esquina lo que estaba a cientos de metros. La gente es imaginada.', 'We have drawn together what lay hundreds of metres apart. The people are imagined.', 'Nous avons rapproché ce qui était à des centaines de mètres. Les gens sont imaginés.'],
  ]),
  escena('escipion', ['Escipión', 'Scipio', 'Scipion'], [p(0, 'escipion', { g: 0.5, z: [1.15, 0.86], corte: true })], [
    ['Manda el ataque Publio Cornelio Escipión. No ha cumplido los treinta años.', 'The attack is led by Publius Cornelius Scipio. He is not yet thirty.', 'L’attaque est menée par Publius Cornelius Scipion. Il n’a pas trente ans.'],
    ['Trae veinticinco mil soldados de a pie. Tres hombres con grandes escudos lo protegen mientras mira.', 'He has brought twenty-five thousand foot soldiers. Three men with large shields guard him as he watches.', 'Il a amené vingt-cinq mille fantassins. Trois hommes aux grands boucliers le protègent.'],
  ]),
  escena('campamento', ['El campamento', 'The camp', 'Le camp'], [p(0, 'campamento', { g: 0.4, z: [1.08, 0.88], corte: true })], [
    ['Ha acampado en el istmo, la lengua de tierra que une la ciudad con el resto.', 'He has camped on the isthmus, the neck of land joining the city to the mainland.', 'Il campe sur l’isthme, la langue de terre qui relie la ville au continent.'],
    ['Por detrás cavó un foso doble, que aquí queda fuera. Hacia la ciudad no puso ninguna defensa.', 'Behind it he dug a double ditch, not shown here. Facing the city, he built no defences at all.', 'Derrière, il a creusé un double fossé, absent ici. Face à la ville, il n’a mis aucune défense.'],
  ]),
  escena('defensores', ['Los defensores', 'The defenders', 'Les défenseurs'], [p(0, 'defensores', { g: 0.36, z: [1.08, 0.92], corte: true })], [
    ['Dentro, el cartaginés Magón solo tiene mil soldados. Nadie esperaba un ataque aquí.', 'Inside, the Carthaginian Mago has only a thousand soldiers. Nobody expected an attack here.', 'Dedans, le Carthaginois Magon n’a que mille soldats. Personne n’attendait une attaque ici.'],
    ['Ha armado a unos dos mil vecinos. Casi todos son artesanos y pescadores.', 'He has armed some two thousand townsmen. Most people here are craftsmen and fishermen.', 'Il a armé quelque deux mille habitants. Presque tous sont artisans ou pêcheurs.'],
  ]),
  escena('escalas', ['Las escalas', 'The ladders', 'Les échelles'], [p(0, 'escalas', { g: 0.4, z: [1.14, 0.9], corte: true }), p(2, 'istmo', { g: 0.3, z: [1.04, 0.9] })], [
    ['Es el segundo asalto del día. El primero fracasó: el muro es muy alto.', 'This is the second assault of the day. The first one failed: the wall is very high.', 'C’est le deuxième assaut du jour. Le premier a échoué : le mur est très haut.'],
    ['Algunas escalas se partían con el peso. Y había quien, al llegar arriba, se mareaba.', 'Some ladders broke under the weight. And some men, on reaching the top, turned giddy.', 'Des échelles cassaient sous le poids. Et certains, arrivés en haut, avaient le vertige.'],
    ['[mischievously] Ahora Escipión ataca con más escalas y tropas frescas. Y tiene *otro plan*.', 'Now Scipio attacks with more ladders and fresh troops. And he has another plan.', 'Maintenant, Scipion attaque avec plus d’échelles et des troupes fraîches. Et il a un autre plan.'],
  ]),
  escena('guias', ['Los pescadores', 'The fishermen', 'Les pêcheurs'], [p(0, 'guias', { g: 0.4, z: [1.12, 0.92], corte: true })], [
    ['[quietly] Al norte, la ciudad da a una laguna. Por ahí nadie teme nada.', 'To the north, the city faces a lagoon. Nobody fears anything from that side.', 'Au nord, la ville donne sur une lagune. De ce côté, personne ne craint rien.'],
    ['Pero él ha preguntado a los pescadores: se puede cruzar a pie, y por la tarde baja el agua.', 'But he has asked the fishermen: it can be crossed on foot, and towards evening the water drops.', 'Mais il a interrogé les pêcheurs : on la traverse à pied, et vers le soir l’eau baisse.'],
  ]),
  escena('vado', ['Con el agua a la cintura', 'Waist-deep', 'De l’eau jusqu’à la taille'], [p(0, 'vado', { g: 0.5, z: [1.12, 0.94], corte: true })], [
    ['Quinientos hombres entran con sus escalas. A unos les llega a la rodilla; a otros, a la cintura.', 'Five hundred men wade in with their ladders. For some it is knee-deep; for others, waist-deep.', 'Cinq cents hommes entrent avec leurs échelles. L’eau leur arrive au genou, ou à la taille.'],
    ['[curious] ¿Por qué bajó el agua? Polibio habla de la marea. Tito Livio añade un fuerte viento del norte.', 'Why did the water drop? Polybius speaks of the tide. Livy adds a strong north wind.', 'Pourquoi l’eau a-t-elle baissé ? Polybe parle de la marée. Tite-Live ajoute un fort vent du nord.'],
    ['Aquí la marea casi no se nota, así que hay quien piensa en unas compuertas. Se sigue discutiendo.', 'Tides here are barely noticeable, so some suspect sluice gates. The debate goes on.', 'Ici, la marée se remarque à peine : certains pensent à des vannes. On en débat encore.'],
  ]),
  escena('neptuno', ['La promesa de Neptuno', 'Neptune’s promise', 'La promesse de Neptune'], [p(0, 'laguna', { g: 0.44, z: [1.06, 0.82], corte: true })], [
    ['Escipión había dicho a sus tropas que Neptuno, en sueños, le prometió ayuda.', 'Scipio had told his troops that Neptune, in a dream, had promised to help.', 'Scipion avait dit à ses troupes que Neptune, en rêve, lui avait promis son aide.'],
    ['[awe] Al verlos correr por la laguna, todo el ejército creyó en el milagro.', 'Seeing them race across the lagoon, the whole army believed in the miracle.', 'En les voyant courir dans la lagune, toute l’armée crut au miracle.'],
    ['[chuckles] Livio cuenta que él ya sabía que el agua bajaría… y se lo atribuyó a los dioses.', 'Livy says he already knew the water would drop… and gave the gods the credit.', 'Tite-Live raconte qu’il savait que l’eau baisserait… et qu’il l’attribua aux dieux.'],
  ]),
  escena('hachas', ['Hachas en la puerta', 'Axes at the gate', 'Des haches à la porte'], [p(0, 'puerta', { g: 0.3, z: [1.12, 0.9], corte: true }), p(1, 'hachas', { g: 0.24, z: [1.1, 0.95] })], [
    ['[excited] Los del istmo se crecen. Juntan los escudos sobre la cabeza, como un tejado…', 'The men on the isthmus take heart. They lock their shields overhead like a roof…', 'Ceux de l’isthme s’enhardissent. Ils joignent leurs boucliers sur la tête, comme un toit…'],
    ['…y golpean la puerta con hachas. Que hubo puerta consta; su forma y su torre son nuestras.', '…and hack at the gate with axes. We know there was a gate; its shape and tower are our guess.', '…et frappent la porte à la hache. Elle est attestée ; sa forme et sa tour sont supposées.'],
  ]),
  escena('tranca', ['Detrás de la puerta', 'Behind the gate', 'Derrière la porte'], [p(0, 'tranca', { g: 0.4, z: [1.12, 0.94], corte: true })], [
    ['Al otro lado, todos empujan. Hay gritos, carreras y mucha confusión.', 'On the other side, everyone pushes. There is shouting, running, great confusion.', 'De l’autre côté, tous poussent. On crie, on court, la confusion est grande.'],
    ['La ciudad entera mira hacia esta puerta. [pause] Y *nadie* mira hacia la laguna.', 'The whole city is watching this gate. And nobody is watching the lagoon.', 'Toute la ville regarde cette porte. Et personne ne regarde la lagune.'],
  ]),
  escena('ronda', ['La muralla vacía', 'The empty wall', 'Le mur désert'], [p(0, 'barro', { g: 0.3, z: [1.1, 0.92], corte: true }), p(1, 'ronda', { g: 0.4, z: [1.12, 0.9], corte: true })], [
    ['Los quinientos llegan al pie del muro y apoyan las escalas.', 'The five hundred reach the foot of the wall and set up their ladders.', 'Les cinq cents atteignent le pied du mur et dressent leurs échelles.'],
    ['Suben, saltan el pretil… [short pause] [whispers] y no hay nadie. Han tomado la muralla sin un solo golpe.', 'They climb, leap the parapet… and no one is there. They have taken the wall without striking a blow.', 'Ils montent, sautent le parapet… et il n’y a personne. Le mur est pris sans coup férir.'],
    ['Ahora corren por lo alto hacia la puerta, para abrirla desde dentro.', 'Now they run along the top towards the gate, to open it from within.', 'Ils courent maintenant sur le rempart vers la porte, pour l’ouvrir de l’intérieur.'],
  ]),
  escena('colina', ['El precio', 'The price', 'Le prix'], [p(0, 'colina', { g: 0.4, z: [1.06, 0.88], corte: true })], [
    ['[sorrowful] La ciudad cayó aquel mismo día. Escipión ordenó matar a cuantos encontraran, y después, el saqueo.', 'The city fell that same day. Scipio ordered his men to kill all they met; then came the looting.', 'La ville tomba le jour même. Scipion ordonna de tuer tous ceux qu’on croisait, puis vint le pillage.'],
    ['[softly] Luego dejó libres a los ciudadanos presos. A unos dos mil artesanos los hizo esclavos de Roma.', 'Then he freed the captive citizens. Some two thousand craftsmen he made slaves of Rome.', 'Puis il libéra les citoyens captifs. De quelque deux mille artisans, il fit des esclaves de Rome.'],
    ['Les prometió la libertad al acabar la guerra, si trabajaban bien.', 'He promised them freedom at the end of the war, if they worked well.', 'Il leur promit la liberté à la fin de la guerre, s’ils travaillaient bien.'],
  ]),
  escena('final', ['Hoy', 'Today', 'Aujourd’hui'], [p(0, 'istmo', { g: 0.3, z: [0.9, 1.1], corte: true }), p(1, 'conjunto', { g: 0.5, z: [0.62, 0.95] })], [
    ['Aquella laguna ya no existe. Pero un trozo de la muralla sigue en pie, y se puede visitar.', 'That lagoon is gone. But a stretch of the wall still stands, and you can visit it.', 'Cette lagune n’existe plus. Mais un pan du mur est toujours debout, et il se visite.'],
    ['[warmly] Cartago perdió su gran base en Hispania. Y Cartagena empezó a ser romana.', 'Carthage lost its great base in Hispania. And Cartagena began to be Roman.', 'Carthage perdit sa grande base en Hispanie. Et Carthagène commença à devenir romaine.'],
  ]),
];
