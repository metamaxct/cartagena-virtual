// Entradas de la segunda interpretación en español. Se comparte el resto del relato.
const opening = {
  zulo:'Fíjate en esa figura de bronce, al final de la explanada. ¿Ves cómo recoge las piernas contra el pecho?',
  estacion:'¿Empezamos nuestra ruta modernista? Estamos en la estación de Cartagena.',
  faronavidad:'¿Ves esa franja roja sobre la torre blanca? Es el faro de Navidad.',
  teatro:'Imagina las gradas llenas de gente. Estás ante el Teatro Romano.',
  palacio:'Desde la plaza del Ayuntamiento, levanta la vista. ¿Ves esas torres y cúpulas? Son las del Palacio Consistorial.',
  cavite:'Mira hacia el obelisco. Se inauguró en mil novecientos veintitrés en memoria de los caídos en Cavite y Santiago de Cuba en mil ochocientos noventa y ocho.',
  museonaval:'¿Sabías que aquí, en el Museo Naval, se conserva el submarino original de Isaac Peral? Se botó en mil ochocientos ochenta y ocho.',
  peral:'¿Reconoces el submarino de Isaac Peral? El de esta glorieta es una réplica que hicieron alumnos del Instituto Politécnico de Cartagena.',
  arqua:'¿Qué historias guarda el fondo del mar? En dos mil ocho abrió aquí, en el paseo marítimo, la sede del Museo Nacional de Arqueología Subacuática.',
  castillo:'Mira a tu alrededor. Desde el cerro de la Concepción puedes distinguir el casco antiguo, el puerto y las colinas que rodean Cartagena.',
  anfiteatro:'¿Te imaginas dos recintos de espectáculos, uno encima del otro?',
  caridad:'Aquí, en la basílica de la Caridad, se guarda la imagen de la patrona de Cartagena.',
  aguirre:'Vamos a descubrir una obra de Víctor Beltrí. Es el Palacio de Aguirre, una casa modernista.',
  granhotel:'Detente un momento en esta esquina del casco histórico. Aquí tienes el Gran Hotel.',
  punica:'Imagina la Cartagena de Asdrúbal. Este tramo de muralla recuerda a Qart Hadast, la ciudad que fundó hacia el año doscientos veintinueve antes de nuestra era.',
  ciega:'¿Una torre? A pesar de su nombre, lo que tienes delante es un monumento funerario romano del siglo primero antes de nuestra era.',
  augusteum:'¿Qué hay bajo la calle Caballero? El Augusteum conserva restos asociados al culto del emperador Augusto.',
  fortuna:'Imagina entrar en una casa romana. Parte de una de ellas se conserva aquí, bajo la plaza del Risueño.',
  refugio:'Imagina esta calle en mil novecientos treinta y siete. Entonces empezaron a excavarse los refugios bajo el cerro de la Concepción.',
  molinete:'¿Cuánto de la ciudad romana se esconde bajo nuestros pies? En la ladera del Molinete se han excavado varias manzanas.',
  moros:'Mira hacia el cerro de los Moros. Desde allí, la fortaleza protegía el sector del Hospital y las Puertas de San José.',
  despenaperros:'¿Conoces las cinco colinas históricas de Cartagena? Despeñaperros es una de ellas.',
  sanjose:'Desde aquí, junto al cerro de San José, imagina el antiguo límite oriental de Cartagena.',
  galeras:'Busca con la mirada el Castillo de Galeras, al oeste de la dársena. Desde esa altura se domina Cartagena.',
  navidad:'Fíjate en cómo el Fuerte de Navidad se adapta a la ladera, justo a la entrada de la bahía.',
  atalaya:'¿Ves el Castillo de la Atalaya? Se terminó en mil setecientos setenta y siete.',
  sanjulian:'Levanta la vista desde la carretera. ¿Ves la cumbre de San Julián?',
  roldan:'Haz una pausa en la senda del Roldán. Mira cómo la sierra baja hasta el Mediterráneo.',
  sanleandro:'Junto al dique de la Curra encontrarás la batería de San Leandro.',
  fajardo:'Fíjate en las terrazas a distintas alturas, al sur del monte de Galeras. Son las baterías de Fajardo.',
  podadera:'Mira hacia el lado occidental de la entrada al puerto. Allí está la punta de la Podadera.',
  decumano:'Imagina caminar por Carthago Nova. Bajo la plaza de los Tres Reyes aún se conservan las losas de una de sus calles.',
  decumanoMerced:'Aquí, en la plaza de la Merced, estamos en lo que los cartageneros llaman El Lago. La excavación descubrió un tramo del Decumano Máximo.',
  moreno:'¿Ves la esquina donde la calle Caballero llega a la calle de la Caridad? Ahí está la Casa Moreno.',
};

export function cercanaText(id, text) {
  if (id === 'farocurra') return 'Detente un momento. ¿Ves los dos faros, al fondo de la bahía? A un lado, la luz roja de Navidad. Al otro, la verde de la Curra. Ahora imagina que llegas a Cartagena por mar, y esas dos luces son lo primero que ves de la ciudad. Cuando caiga la noche, cuenta los destellos de la Curra. Verás grupos de tres.';
  return opening[id] ? opening[id] + text.slice(text.indexOf('. ') + 1) : text;
}
