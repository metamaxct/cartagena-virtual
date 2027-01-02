import { deCatalogo, di } from './idioma.js';
// Cartagena en miniatura: qué dioramas hay, en qué época van y qué se cuenta de cada uno. Lo usan la portada, el selector y el visor.
export const epocas = [
  { id: 'prehistoria', nombre: 'Prehistoria', fechas: 'hace unos 115.000 años' },
  { id: 'punica', nombre: 'Púnica', fechas: 'siglo III a. C.' },
  { id: 'romana', nombre: 'Romana', fechas: 'del siglo II a. C. al V d. C.' },
  { id: 'spania', nombre: 'Bizantina', fechas: 'siglos VI y VII' },
  { id: 'medieval', nombre: 'Andalusí', fechas: 'hacia 1200' },
  { id: 'castellana', nombre: 'Castellana', fechas: 'siglo XIII' },
  { id: 'austrias', nombre: 'De los Austrias', fechas: 'siglos XVI y XVII' },
  { id: 'ilustrada', nombre: 'Ilustrada', fechas: 'siglo XVIII' },
  { id: 'xix', nombre: 'Siglo XIX', fechas: '1873 – 1890' },
  { id: '1899', nombre: 'Modernista', fechas: '1899 – 1916' },
  { id: 'guerra', nombre: 'Guerra Civil', fechas: '1936 – 1939' },
  { id: 'xx', nombre: 'Siglo XX', fechas: '1955 – 1992' },
  { id: 'hoy', nombre: 'Hoy', fechas: 'siglo XXI' },
];
export const catalogo = [
  { id: 'aviones', epoca: 'prehistoria', nombre: 'Neandertales en la cueva', fecha: 'hace unos 115.000 años', texto: 'Un fuego junto al mar, conchas con agujero y polvo rojo que brilla.' },
  { id: 'victoria', epoca: 'prehistoria', nombre: 'La Cueva Victoria', fecha: 'Hace 900.000 años, 1891 y hoy', texto: 'Un cubil de hienas gigantes que los mineros vaciaron sin saber lo que tenían delante.' },
  { id: 'muralla', epoca: 'punica', nombre: 'Muralla púnica', fecha: '210 a. C.', texto: 'Casamatas a la vista, la ronda, una grúa en marcha y un elefante.' },
  { id: 'puerto', epoca: 'punica', nombre: 'Puerto púnico', fecha: '215 a. C.', texto: 'Un mercante en descarga, una nave de guerra y tres almacenes abiertos.' },
  { id: 'escipion', epoca: 'punica', nombre: 'La toma de Qart Hadasht', fecha: '209 a. C.', texto: 'Escipión ataca por el istmo mientras quinientos hombres cruzan la laguna.' },
  { id: 'ciega', epoca: 'romana', nombre: 'La Torre Ciega', fecha: 'hacia el año 20', texto: 'Una torre sin puerta ni ventana, y a su alrededor la ciudad de los muertos junto al camino.' },
  { id: 'teatro', epoca: 'romana', nombre: 'Teatro Romano', fecha: '90 d. C.', texto: 'La función en marcha ante dos mil espectadores.' },
  { id: 'foro', epoca: 'romana', nombre: 'Foro y Augusteum', fecha: 'finales del siglo I', texto: 'Día de mercado, ceremonia en la plaza y la curia en sesión.' },
  { id: 'termas', epoca: 'romana', nombre: 'Termas del Puerto', fecha: 'hacia el 90', texto: 'El patio, las salas de baño y los hornos bajo el suelo.' },
  { id: 'anfiteatro', epoca: 'romana', nombre: 'Anfiteatro romano', fecha: 'hacia 125 d. C.', texto: 'Una cacería en la arena, con las fieras, el graderío y las cloacas en corte.' },
  { id: 'minas', epoca: 'romana', nombre: 'Las minas romanas de plata', fecha: 'hacia 100 a. C.', texto: 'La sierra cortada por la mitad: pozos, galerías y hornos, de la veta al lingote.' },
  { id: 'fortuna', epoca: 'romana', nombre: 'Casa de la Fortuna', fecha: 'hacia 150 d. C.', texto: 'Una vivienda romana por dentro, con sus pinturas, sus suelos y una cena en marcha.' },
  { id: 'salazones', epoca: 'romana', nombre: 'La fábrica de salazones', fecha: 'hacia el año 400', texto: 'Pescado, sal y una salsa famosa, en una playa de la bahía de Mazarrón.' },
  { id: 'bizantina', epoca: 'spania', nombre: 'El barrio bizantino', fecha: 'hacia 590', texto: 'Casas diminutas sobre las gradas del teatro, con el Mediterráneo entero en las ánforas.' },
  { id: 'alcazaba', epoca: 'medieval', nombre: 'Alcazaba', fecha: 'hacia 1200', texto: 'La puerta en recodo, un tapial en obras, el aljibe y los arqueros.' },
  { id: 'casas', epoca: 'medieval', nombre: 'Casas con patio', fecha: 'hacia 1200', texto: 'Cuatro casas que se destapan, sobre el teatro enterrado.' },
  { id: 'alfonsi', epoca: 'castellana', nombre: 'La Cartagena de Alfonso X', fecha: 'hacia 1275', texto: 'El castillo en obras, una orden de monjes guerreros del mar y tres barcos que vuelven sin capitán.' },
  { id: 'felipe', epoca: 'austrias', nombre: 'La muralla de Felipe II', fecha: '1576', texto: 'Casas derribadas, vecinos a pisón y un muro de tierra: la ciudad se cierra a toda prisa.' },
  { id: 'galeras', epoca: 'austrias', nombre: 'El puerto de las galeras', fecha: 'diciembre de 1601', texto: 'Diez galeras en el puerto, corsarios en la costa y una ciudad que pide ayuda.' },
  { id: 'sangines', epoca: 'austrias', nombre: 'San Ginés de la Jara', fecha: 'febrero de 1612', texto: 'Un convento fuerte frente al Mar Menor, un patio de naranjos enanos y nueve ermitas en el monte.' },
  { id: 'peste', epoca: 'austrias', nombre: 'La peste de 1648', fecha: 'verano de 1648', texto: 'Una ciudad cerrada, un barbero que se queda y el hombre que retiró a los muertos.' },
  { id: 'darsena', epoca: 'ilustrada', nombre: 'El Arsenal: la dársena', fecha: '1754, 1782 y hoy', texto: 'Un puerto cavado a mano: el hoyo con sus bombas, el muelle terminado y el mismo sitio hoy.' },
  { id: 'baluarte', epoca: 'ilustrada', nombre: 'La muralla de Carlos III', fecha: '1775, 1790 y hoy', texto: 'Un baluarte desde los cimientos: canteros, cal y tierra apisonada. Terminado, con sus cañones, y hoy, de paseo.' },
  { id: 'atalaya', epoca: 'ilustrada', nombre: 'La Atalaya y el Jardín Botánico', fecha: '1787, 1808, 1823 y hoy', texto: 'Un jardín con plantas de América, arrasado en 1808. Un castillo en un cerro. Y los franceses, a las puertas en 1823.' },
  { id: 'arsenal', epoca: 'ilustrada', nombre: 'El Arsenal', fecha: 'octubre de 1775', texto: 'Dos diques secos, las bombas, la máquina de fuego y un navío en la grada.' },
  { id: 'marina', epoca: 'ilustrada', nombre: 'El Hospital de Marina', fecha: 'otoño de 1785', texto: 'Las salas abiertas en corte, la muralla en obras y las fiebres que venían del Almarjal.' },
  { id: 'canton', epoca: 'xix', nombre: 'La sublevación cantonal', fecha: 'diciembre de 1873', texto: 'Una ciudad sitiada que acuña moneda, y la lancha que saca a las familias.' },
  { id: 'peral', epoca: 'xix', nombre: 'El submarino Peral', fecha: '7 de junio de 1890', texto: 'Abierto por la mitad, a diez metros, con sus once tripulantes dentro.' },
  { id: 'molinete', epoca: '1899', nombre: 'El Molinete de los cafés cantantes', fecha: 'una noche, hacia 1900', texto: 'La cuesta, los marineros y un café con su tablado, al compás de la guitarra.' },
  { id: 'lucia', epoca: '1899', nombre: 'Santa Lucía', fecha: 'una mañana hacia 1900', texto: 'El barrio de las redes y del vidrio: la pesca en el muelle y el horno en marcha.' },
  { id: 'puertas', epoca: '1899', nombre: 'Puertas del Muelle', fecha: '1899', texto: 'El carro bajo los arcos, un falucho y la dársena de botes.' },
  { id: 'estacion', epoca: '1899', nombre: 'La estación de ferrocarril', fecha: 'una mañana hacia 1908', texto: 'La fachada que se quita, el vestíbulo y sus viviendas en sección, y los andenes con el vapor a punto.' },
  { id: 'almarjal', epoca: '1899', nombre: 'La desecación del Almarjal', fecha: '1887, 1900 y 1928', texto: 'Del pantano de las fiebres a las calles del Ensanche, a fuerza de tierra.' },
  { id: 'palacio', epoca: '1899', nombre: 'Palacio Consistorial', fecha: '1908', texto: 'El Ayuntamiento al anochecer, con su escalera imperial.' },
  { id: 'mayor', epoca: '1899', nombre: 'Calle Mayor', fecha: '1916', texto: 'Casa Cervantes, Casino y Llagostera, con las tiendas abiertas.' },
  { id: 'hotel', epoca: '1899', nombre: 'Gran Hotel', fecha: '1916', texto: 'La cúpula, la plazuela y las habitaciones en sección.' },
  { id: 'espias', epoca: '1899', nombre: 'Espías en el puerto', fecha: '1916 y 1917', texto: 'Un submarino alemán amarrado en Cartagena, un consulado con dos trabajos y unas cajas en el fondo de una cala.' },
  { id: 'riada', epoca: '1899', nombre: 'La riada de 1919', fecha: '29 de septiembre de 1919', texto: 'La calle del Carmen convertida en río, con la ciudad a oscuras y una iglesia pidiendo ayuda a campanadas.' },
  { id: 'cavite', epoca: '1899', nombre: 'Los héroes de Cavite', fecha: '9 de noviembre de 1923', texto: 'El día en que los reyes y el embajador de Estados Unidos inauguraron el monumento a los marinos de 1898.' },
  { id: 's80', epoca: 'hoy', nombre: 'El submarino S-80 Plus', fecha: 'Hoy', texto: 'El submarino que se construye en Cartagena, por fuera y abierto de punta a punta.' },
  { id: 'bombardeo', epoca: 'guerra', nombre: 'El bombardeo de las cuatro horas', fecha: '25 de noviembre de 1936', texto: 'Una plaza a oscuras entre dos oleadas y un sótano convertido en refugio.' },
  { id: 'olite', epoca: 'guerra', nombre: 'El hundimiento del Castillo de Olite', fecha: '7 de marzo de 1939', texto: 'Un barco que nadie avisó, y las barcas que salieron a buscar a los náufragos.' },
  { id: 'refugio', epoca: 'guerra', nombre: 'El refugio de la calle Gisbert', fecha: 'una alarma de día, hacia 1938', texto: 'Bajo el cerro, galerías con bancos, faroles y gente que espera mientras otros siguen picando.' },
  { id: 'marmenor', epoca: 'xx', nombre: 'El Mar Menor tradicional', fecha: 'primeros de septiembre, hacia 1955', texto: 'Balnearios de madera, laúdes de vela latina y un molino que mueve la sal.' },
  { id: 'refineria', epoca: 'xx', nombre: 'La Cartagena industrial', fecha: 'Escombreras, hacia 1960', texto: 'Torres de destilación, un petrolero que descarga y un pueblo de pescadores que se queda sin sitio.' },
  { id: 'velada', epoca: 'xx', nombre: 'La Velada Marítima', fecha: '25 de julio de 1972', texto: 'La última noche de carrozas encendidas en la dársena, y el rescate que la siguió.' },
  { id: 'castillitos', epoca: 'xx', nombre: 'La batería de Castillitos', fecha: 'junio de 1977', texto: 'Los túneles en corte y el cañón de 38 centímetros, del pañol al disparo.' },
  { id: 'excavacion', epoca: 'xx', nombre: 'La excavación del Teatro', fecha: 'febrero de 1990', texto: 'Un solar, dos mil años apilados y un dintel que cambia la historia de la ciudad.' },
  { id: 'bahia', epoca: 'xx', nombre: 'La bahía de Portmán', fecha: 'de 1957 a hoy, en La Unión', texto: 'Una bahía entera rellena con los estériles de la mina: el puerto, el vertido y lo que queda.' },
  { id: 'asamblea', epoca: 'xx', nombre: 'La crisis de 1992', fecha: '3 de febrero de 1992 y hoy', texto: 'Una ciudad que perdía sus fábricas, la tarde en que ardió la Asamblea y el edificio de hoy.' },
  { id: 'sierra', epoca: 'xix', nombre: 'La sierra minera', fecha: 'hacia 1880', texto: 'Malacates, niños en fila bajo tierra, hornos de plomo y un tranvía de vapor: la mina, en corte.' },
  { id: 'ramos', epoca: 'hoy', nombre: 'La procesión de los niños', fecha: 'Domingo de Ramos de 2026, por la tarde', texto: 'El trono de la Entrada en Jerusalén sale de Santa María detrás de los niños, con palmas y ramas de olivo.' },
  { id: 'piedad', epoca: 'hoy', nombre: 'La procesión de las promesas', fecha: 'Lunes Santo de 2026, casi a medianoche', texto: 'La Virgen de la Piedad se para ante la Caridad, con sus portapasos y las velas de quienes la siguen.' },
  { id: 'socorro', epoca: 'hoy', nombre: 'La primera de España', fecha: 'Viernes de Dolores de 2026, antes de amanecer', texto: 'El Cristo del Socorro y la Soledad, con sus luces y un tambor, ante la Caridad.' },
  { id: 'sanpedro', epoca: 'hoy', nombre: 'San Pedro pide permiso', fecha: 'Martes Santo de 2026, al anochecer', texto: 'Ante la residencia del Almirante, el trono de San Pedro espera licencia para salir del Arsenal.' },
  { id: 'resucitado', epoca: 'hoy', nombre: 'La carrera de la Virgen', fecha: 'Domingo de Resurrección de 2026', texto: 'La Virgen del Amor Hermoso llega casi a la carrera a Santa María, y el Resucitado sale a recibirla.' },
  { id: 'encuentro', epoca: 'hoy', nombre: 'El Encuentro', fecha: 'Viernes Santo de 2026', texto: 'Tres tronos y una plaza llena, de madrugada en el Lago.' },
  { id: 'campamento', epoca: 'hoy', nombre: 'Carthagineses y Romanos', fecha: '27 de septiembre de 2026', texto: 'El campamento festero, el Fuego Sagrado y el castillo de fuegos.' },
  { id: 'batel', epoca: 'hoy', nombre: 'El puerto y El Batel', fecha: 'verano de 2026', texto: 'Atardecer con concierto en el auditorio, veleros y un crucero.' },
  { id: 'catedral', epoca: 'hoy', nombre: 'La Catedral Vieja', fecha: 'hacia 1910, 1939 y hoy', texto: 'El mismo templo en tres momentos: en pie, herido y en ruinas.' },
  { id: 'sanfrancisco', epoca: 'hoy', nombre: 'La plaza de San Francisco', fecha: 'hoy, y cuatro momentos anteriores', texto: 'Máiquez, el Augusto, los ficus y la Casa Maestre. Y debajo, el foro, el convento y el viejo jardín.' },
  { id: 'icue', epoca: 'hoy', nombre: 'La plaza del Icue', fecha: 'hoy, y tres momentos anteriores', texto: 'El Palacio Pedreño, que se abre por la fachada, y el niño del pez. Y antes, una puerta de la muralla.' },
  { id: 'campo', epoca: '1899', nombre: 'El Campo de Cartagena', fecha: 'hacia 1900', texto: 'Dos molinos de velas que se abren, uno de harina y otro de agua, con noria, balsa, aljibe y era.' },
  { id: 'pecio', epoca: 'hoy', nombre: 'El barco fenicio', fecha: 'otoño de 2024 y 2026', texto: 'Mazarrón II bajo dos metros de agua y, al lado, las cubas del laboratorio.' },
  { id: 'museo', epoca: 'hoy', nombre: 'El Teatro Romano y su museo', fecha: 'una mañana de 2026', texto: 'El museo de Moneo abierto en sección, el corredor bajo la iglesia y la visita a las gradas.' },
  { id: 'cabo', epoca: 'hoy', nombre: 'Cabo de Palos', fecha: 'una tarde de verano de 2026', texto: 'El faro arriba y, bajo el agua en corte, la reserva marina, con meros, buceadores y un pecio.' },
];
// Número de cada vídeo de YouTube, por orden de publicación: lo nuevo va al final para no renumerar lo ya entregado
export const ordenVideo = ['muralla', 'puerto', 'teatro', 'foro', 'termas', 'alcazaba', 'casas', 'puertas', 'palacio', 'mayor', 'hotel', 'encuentro', 'campamento', 'batel', 'museo', 'bombardeo', 'olite', 'arsenal', 'escipion', 'castillitos', 'anfiteatro', 'fortuna', 'minas', 'canton', 'peral', 'molinete', 'refugio', 'estacion', 'cabo', 'marmenor', 'socorro', 'sanpedro', 'resucitado', 'ciega', 'bizantina', 'catedral', 'galeras', 'marina', 'pecio', 'lucia', 'sanfrancisco', 'icue', 'campo', 'alfonsi', 'refineria', 'aviones', 'peste', 'excavacion', 'salazones', 'asamblea', 'sierra', 'felipe', 'darsena', 'almarjal', 'baluarte', 'atalaya', 'espias', 'cavite', 's80', 'velada', 'piedad', 'ramos', 'victoria', 'bahia', 'sangines', 'riada'];
export const conRecorrido = new Set(catalogo.map((d) => d.id)); // maquetas con recorrido guiado
export const lamina = (id) => `./assets/dioramas/mini/${id}.jpg`;
// Tarjetas agrupadas por época; actual: el diorama que ya está abierto
export function tarjetas(donde, actual) {
  const el = (t, clase, texto) => { const e = document.createElement(t); if (clase) e.className = clase; if (texto) e.textContent = texto; return e; };
  donde.replaceChildren(...epocas.map(deCatalogo).map((e) => {
    const s = el('section', 'epoca'), h = el('h2', '', e.nombre), g = el('div', 'rejilla'); s.dataset.epoca = e.id; h.append(el('small', '', e.fechas)); s.append(h, g);
    for (const d of catalogo.filter((c) => c.epoca === e.id).map(deCatalogo)) {
      const a = el('a', 'tarjeta'), i = el('img'), p = el('span', 'pie'); a.href = './diorama.html#' + d.id; if (d.id === actual) a.setAttribute('aria-current', 'page');
      Object.assign(i, { src: lamina(d.id), alt: '', width: 640, height: 400, loading: 'lazy', decoding: 'async' }); p.append(el('b', '', d.nombre), el('small', '', d.fecha), el('span', 'texto', d.texto)); if (conRecorrido.has(d.id)) p.append(el('span', 'voz', di('conRecorrido'))); a.append(i, p); g.append(a);
    }
    return s;
  }));
}
