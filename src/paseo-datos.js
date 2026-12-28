// Paseo del misterio: qué crímenes e historias se pueden seguir a pie y cuáles quedan fuera. Los sitios salen de lugares.js.
import { CASOS, PROPIOS, SOMBRAS } from './lugares.js';
import { LISTA } from './sombras/lista.js';
import { LISTA as INGLES } from './sombras/en/comun.js';

// En el orden en que se andan (lo calcula scripts/paseo/mapa.mjs)
export const ORDEN = ['industria1', 'san-roque', 'balcones-azules', 'molinete', 'teatro', 'castillo', 'antiguones', 'puertas-san-jose', 'santa-lucia'];
const NOMBRES = {
  industria1: ['Arsenal', 'The Arsenal', 'Es recinto militar: la parada es en la calle.', 'It is a military site: the stop is out in the street.'],
  'san-roque': ['Calle de San Roque', 'Calle de San Roque'], 'balcones-azules': ['Calle Balcones Azules', 'Calle Balcones Azules'],
  molinete: ['Cerro del Molinete', 'Molinete hill', 'La calle de la Piedra estaba en lo alto.', 'Calle de la Piedra was at the top.'],
  teatro: ['Teatro Romano', 'Roman Theatre', 'La parada es en la cuesta de la Baronesa, junto al teatro.', 'The stop is on Cuesta de la Baronesa, next to the theatre.'], castillo: ['Castillo de la Concepción', 'Castillo de la Concepción'],
  antiguones: ['Hospital de Marina', 'Naval Hospital', 'Hoy es de la universidad.', 'Today it belongs to the university.'],
  'puertas-san-jose': ['Puertas de San José', 'Puertas de San José'], 'santa-lucia': ['Santa Lucía', 'Santa Lucía'],
};
// Paradas que se hacen en la calle, junto al sitio y no dentro.
const CALLE = { teatro: { x: 32.5, z: 53.8 } };
// Lo que no está en el paseo, y por qué. Nada de esto lleva punto en el mapa.
export const FUERA = {
  romero: ['No se sabe en qué punto de la ciudad ocurrió.', 'Nobody knows where in the city it happened.'],
  sanjulian: ['En el castillo de San Julián, sobre un monte.', 'At the Castillo de San Julián, on a hill.'],
  descargador: ['En La Unión.', 'In La Unión.'], aljorra: ['En La Aljorra, al norte.', 'In La Aljorra, to the north.'],
  pan: ['En La Aljorra y otros pueblos del Campo de Cartagena.', 'In La Aljorra and other villages of the Campo de Cartagena.'], copas: ['En la playa de Nares, en Mazarrón.', 'On Nares beach, in Mazarrón.'], portman: ['En Portmán, junto a La Unión.', 'In Portmán, by La Unión.'],
  tetuan: ['La fragata se hundió en el puerto. No marcamos el punto exacto.', 'The frigate sank in the harbour. We do not mark the exact spot.'],
  animas: ['En el Campo de Cartagena. La verja es la del cementerio de los Remedios.', 'In the Campo de Cartagena. The gate is the one at the Los Remedios cemetery.'],
  mancha: ['Cerca de El Albujón.', 'Near El Albujón.'], mina: ['En la Sierra Minera, junto a La Unión.', 'In the Sierra Minera, by La Unión.'],
  gines: ['En Cabo de Palos y el monte Miral.', 'At Cabo de Palos and Monte Miral.'], sirio: ['Frente a Cabo de Palos.', 'Off Cabo de Palos.'],
  baron: ['En una isla privada del Mar Menor.', 'On a private island in the Mar Menor.'], castillitos: ['En Cabo Tiñoso.', 'At Cabo Tiñoso.'],
};
const TODO = [...CASOS.map((c) => ({ tipo: 'crimen', id: c.id, en: c.en, titulo: [c.titulo, c.ingles], cuando: [c.fecha, c.fecha.replace(' y ', ' and ')], href: `./crimenes.html#${c.id}` })), ...LISTA.map((h) => ({ tipo: 'sombra', id: h.id, en: SOMBRAS[h.id].en, titulo: [h.titulo, INGLES[h.id][0]], cuando: [h.lugar, INGLES[h.id][1]], href: h.id === 'sirio' ? './sombras.html' : `./sombras.html?h=${h.id}` }))];
export const LEJOS = TODO.filter((q) => FUERA[q.id]).map((q) => ({ ...q, porque: FUERA[q.id] }));
/** balizas: { id, x, z } de la audioguía */
export const paradas = (balizas) => ORDEN.map((id) => { const { x, z } = CALLE[id] ?? PROPIOS.find((p) => p.id === id) ?? balizas.find((b) => b.id === id), [es, en, nota, note] = NOMBRES[id]; return { id, x, z, nombre: [es, en], nota: nota ? [nota, note] : null, cosas: TODO.filter((q) => q.en === id && !FUERA[q.id]) }; });

// El mapa del juego, en metros, y las coordenadas del GPS (la misma cuenta que gps.js)
const MX = 111320 * Math.cos((37.6 * Math.PI) / 180);
export const aMapa = (lat, lon) => ({ x: (lon + 0.985) * MX, z: (37.6 - lat) * 110574 });
export const aGps = ({ x, z }) => ({ lat: 37.6 - z / 110574, lon: -0.985 + x / MX });
