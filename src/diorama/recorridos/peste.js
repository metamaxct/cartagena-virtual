// Recorrido guiado de la peste de 1648. Datos: los de su ficha.
import { vistas, CICLO } from '../peste-datos.js';
import { escena, planosDe } from '../tomas.js';
const p = planosDe(vistas), h = (s) => [s, CICLO];
export const recorrido = [
  escena('llegada', ['Una ciudad callada', 'A silent town', 'Une ville muette'], [p(0, 'conjunto', { g: 0.35, z: [1.0, 0.8], hora: h(2) })], [
    ['[softly] Cartagena, verano de mil seiscientos cuarenta y ocho. Casi no hay nadie en la calle.', 'Cartagena, summer of {1648|sixteen forty-eight}. There is hardly anyone in the streets.', 'Carthagène, été {1648|mille six cent quarante-huit}. Il n’y a presque personne dans les rues.'],
    ['La peste lleva aquí desde abril. Y esta semana, por fin, parece que se marcha.', 'The plague has been here since April. And this week, at last, it seems to be leaving.', 'La peste est là depuis avril. Et cette semaine, enfin, elle semble s’en aller.'],
  ]),
  escena('hambre', ['Primero, el hambre', 'First came hunger', 'D’abord, la faim'], [p(0, 'almudi', { g: 0.3, z: [1.1, 0.9], hora: h(12) })], [
    ['Antes que la enfermedad llegó el *hambre*. Quien no tenía pan comía algarrobas, hierbas y palmitos.', 'Before the sickness came hunger. Those with no bread ate carobs, wild herbs and palm hearts.', 'Avant la maladie est venue la faim. Sans pain, on mangeait des caroubes, des herbes et des cœurs de palmier.'],
    ['En enero, un regidor pide guardar el trigo con tres candados. Una llave para el alcalde, y dos para los regidores.', 'In January, a councillor asks to lock the wheat away with three padlocks. One key for the mayor, two for the councillors.', 'En janvier, un échevin demande de garder le blé sous trois cadenas. Une clé pour le maire, deux pour les échevins.'],
  ]),
  escena('puerta', ['Nadie entra', 'Nobody comes in', 'Personne n’entre'], [p(0, 'puerta', { corte: true, g: 0.35, z: [1.1, 0.9], hora: h(24) }), p(1, 'espera', { corte: true, g: 0.3, z: [1.1, 0.92], hora: h(32) })], [
    ['En abril se cierran las puertas. Hay guardias en los caminos, con orden de *disparar* a quien insista.', 'In April the gates are shut. There are guards on the roads, with orders to shoot anyone who insists.', 'En avril, on ferme les portes. Des gardes surveillent les routes, avec ordre de tirer sur ceux qui insistent.'],
    ['Las familias ricas ya se han ido al campo. Fuera espera quien llega tarde.', 'The wealthy families have already left for the countryside. Outside, those who came too late are waiting.', 'Les familles riches sont déjà parties à la campagne. Dehors attendent ceux qui arrivent trop tard.'],
  ]),
  escena('medicos', ['Ni médicos ni boticas', 'No doctors, no medicine', 'Ni médecins ni remèdes'], [p(0, 'consejo', { corte: true, g: 0.4, z: [1.1, 0.88], hora: h(42) })], [
    ['[quietly] No sirve de nada. En abril, tres médicos firman que el contagio ya está dentro.', 'It does no good. In April, three doctors sign a statement: the contagion is already inside.', 'Cela ne sert à rien. En avril, trois médecins le certifient : la contagion est déjà dans la ville.'],
    ['En mayo no queda *ninguno*. De los cuatro boticarios, uno ha muerto y tres han desaparecido.', 'By May, not one of them is left. Of the four apothecaries, one has died and three have disappeared.', 'En mai, il n’en reste aucun. Des quatre apothicaires, un est mort et trois ont disparu.'],
  ]),
  escena('hospital', ['El hospital de Santa Ana', 'Santa Ana hospital', 'L’hôpital Santa Ana'], [p(0, 'hospital', { corte: true, g: 0.3, z: [1.05, 0.88], hora: h(52) })], [
    ['Abrimos el hospital de Santa Ana. Todas las camas, ocupadas o recién vacías.', 'Let us open Santa Ana hospital. Every bed is taken, or has only just been left empty.', 'Ouvrons l’hôpital Santa Ana. Tous les lits sont occupés, ou viennent de se libérer.'],
    ['¿Quién cuida de toda esta gente, si no hay médicos?', 'If the doctors are gone, who is looking after all these people?', 'Et qui s’occupe de tous ces gens, puisqu’il n’y a plus de médecins ?'],
  ]),
  escena('barbero', ['Salvador Álvarez', 'Salvador Álvarez', 'Salvador Álvarez'], [p(0, 'barbero', { corte: true, g: 0.3, z: [1.08, 0.88], hora: h(62), ancho: 1 })], [
    ['[warmly] Un *barbero*. Se llama Salvador Álvarez, y no se ha ido.', 'A barber. His name is Salvador Álvarez, and he has stayed.', 'Un barbier. Il s’appelle Salvador Álvarez, et lui, il est resté.'],
    ['Sangra a los enfermos y los cura como puede. Se juega la vida cada día.', 'He bleeds the sick, as was done back then, and treats them as best he can. He risks his life every single day.', 'Il saigne les malades et les soigne comme il peut. Chaque jour, il risque sa vie.'],
  ]),
  escena('archivo', ['Papeles al fuego', 'Papers in the fire', 'Des papiers au feu'], [p(0, 'archivo', { corte: true, g: 0.35, z: [1.1, 0.88], hora: h(72), ancho: 1 })], [
    ['Como no caben todos, el archivo del Ayuntamiento también se convierte en hospital.', 'There is no room for everyone, so the town hall archive becomes a hospital too.', 'Comme il n’y a pas assez de place, les archives de la mairie deviennent aussi un hôpital.'],
    ['Hace falta agua caliente, y se echa mano de los *papeles*: historia de la ciudad, para calentar una tisana.', 'They need hot water. So the papers burn: the history of the town, to warm a cup of herbal tea.', 'Il faut de l’eau chaude. Alors on brûle les papiers : l’histoire de la ville, pour chauffer une tisane.'],
  ]),
  escena('fuente', ['Agua limpia', 'Clean water', 'De l’eau propre'], [p(0, 'fuente', { corte: true, g: 0.4, z: [0.98, 0.84], hora: h(82), ancho: 1 })], [
    ['Mucha gente sospecha del agua de los pozos. Hay que arreglar la fuente de San Sebastián.', 'Many people suspect the water from the wells. The fountain of San Sebastián must be repaired.', 'Beaucoup se méfient de l’eau des puits. Il faut réparer la fontaine de San Sebastián.'],
    ['El Concejo no tiene dinero. Lo presta un mercader. Y el agua vuelve a correr.', 'The town council has no money, so a merchant lends it. And the water runs again.', 'La ville n’a pas d’argent. Un marchand le prête. Et l’eau coule de nouveau.'],
  ]),
  escena('ropa', ['La ropa, al fuego', 'Clothes to the flames', 'Le linge au feu'], [p(0, 'ropa', { corte: true, g: 0.35, z: [1.1, 0.88], hora: h(92) })], [
    ['El veinte de julio se pregona por las plazas: la ropa de los enfermos, a la calle. Y al fuego.', 'On the twentieth of July the criers announce it: the clothes of the sick must go out into the street. And into the fire.', 'Le vingt juillet, on le crie sur les places : le linge des malades, à la rue. Et au feu.'],
    ['Ese mismo día se quema una casa entera, con los muebles dentro. Allí había muerto toda una familia.', 'That same day a whole house is burned, furniture and all. An entire family had died there.', 'Le même jour, on brûle une maison entière, avec ses meubles. Toute une famille y était morte.'],
  ]),
  escena('arrabal', ['El arrabal de San Roque', 'The San Roque quarter', 'Le faubourg de San Roque'], [p(0, 'arrabal', { corte: true, g: 0.35, z: [1.08, 0.9], hora: h(102) }), p(1, 'tapiada', { corte: true, g: 0.3, z: [1.1, 0.92], hora: h(110), ancho: 1 })], [
    ['Este es el arrabal de San Roque. Ningún barrio perdió a tantos vecinos.', 'This is the quarter of San Roque. No other part of town lost so many people.', 'Voici le faubourg de San Roque. Aucun quartier n’a perdu autant d’habitants.'],
    ['[slowly] En agosto, las puertas de las casas vacías se *tapian*. Una detrás de otra.', 'In August, the doors of the empty houses are walled up. One after another.', 'En août, on mure les portes des maisons vides. L’une après l’autre.'],
  ]),
  escena('hombre', ['Un hombre sin nombre', 'A man without a name', 'Un homme sans nom'], [p(0, 'cementerio', { corte: true, g: 0.35, z: [1.05, 0.86], hora: h(118) }), p(1, 'hombre', { corte: true, g: 0.25, z: [1.1, 0.94], hora: h(126), ancho: 1 })], [
    ['Alguien tenía que retirar a los muertos. Nadie quiso hacerlo, por ningún dinero.', 'Someone had to take away the dead. Nobody would do it, not for any money.', 'Quelqu’un devait emporter les morts. Personne n’a voulu le faire, à aucun prix.'],
    ['[quietly] Lo hizo él. Un hombre *esclavizado*, un moro. Los papeles dan el nombre de su dueño, pero no el suyo.', 'He did it. An enslaved man, a Moor. The papers give his owner’s name, but not his own.', 'C’est lui qui l’a fait. Un homme réduit en esclavage, un Maure. Les papiers donnent le nom de son maître, pas le sien.'],
    ['El Concejo le prometió la libertad. El dueño dijo que no, si antes no cobraba.', 'The council promised him his freedom. His owner refused, unless he was paid first.', 'La ville lui a promis la liberté. Son maître a refusé, à moins d’être payé d’abord.'],
  ]),
  escena('carro', ['Arde el carro', 'The cart burns', 'La charrette brûle'], [p(0, 'carro', { corte: true, g: 0.4, z: [1.12, 0.88], hora: h(136) })], [
    ['Este carro llevó a los muertos, y también a los que se curaban. El veintisiete de julio lo *queman* aquí. Se acabó.', 'This cart carried the dead, and also those who recovered. On the twenty-seventh of July they burn it here. It is over.', 'Cette charrette a porté les morts, et aussi ceux qui guérissaient. Le vingt-sept juillet, on la brûle ici. C’est fini.'],
    ['¿Y la promesa? En agosto, el Concejo decide cumplirla: pagar al dueño, y dar a ese hombre su *libertad*.', 'And the promise? In August the council decides to keep it: to pay the owner, and give that man his freedom.', 'Et la promesse ? En août, la ville décide de la tenir : payer le maître, et rendre à cet homme sa liberté.'],
  ]),
  escena('final', ['Los que quedaron', 'Those who were left', 'Ceux qui sont restés'], [p(0, 'conjunto', { corte: true, g: 0.35, z: [0.8, 1.05], hora: h(148) })], [
    ['¿Cuántos murieron? Los regidores calcularon más de mil quinientos. Otros papeles dicen catorce mil. Nadie lo sabe.', 'How many died? The councillors reckoned over fifteen hundred. Other papers say fourteen thousand. Nobody knows.', 'Combien sont morts ? Les échevins disent plus de mille cinq cents. D’autres papiers, quatorze mille. Personne ne le sait.'],
    ['[softly] El día de San Miguel hubo procesión, y salvas de pólvora. Después del silencio, por fin, un poco de ruido.', 'On Saint Michael’s Day there was a procession, and gunpowder salutes. After all that silence, at last, a little noise.', 'Le jour de la Saint-Michel, il y eut une procession et des salves de poudre. Après tout ce silence, enfin, un peu de bruit.'],
  ]),
];
