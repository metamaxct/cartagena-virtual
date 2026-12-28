// Lugares con historia: une cada sitio de la ciudad con sus maquetas, su caso del libro y su historia de sombras.
// Solo datos y progreso; la tarjeta y el álbum están en lugares-panel.js.
import { sites, progress } from './mini-links.js';
import { LISTA } from './sombras/lista.js';

export const CLAVES = { lugares: 'cartagena-lugares-v1', casos: 'cartagena-casos-v1', sombras: 'cartagena-sombras-v1', finales: 'cartagena-finales-v1', abiertos: 'cartagena-abiertos-v1' };

// Sitios sin baliza de audioguía. Coordenadas del mapa del juego, sobre la calle que se nombra.
export const PROPIOS = [
  { id: 'san-roque', nombre: 'Calle de San Roque', x: -457, z: -458 },
  { id: 'balcones-azules', nombre: 'Calle Balcones Azules', x: -60, z: -213 },
  { id: 'puertas-san-jose', nombre: 'Puertas de San José', x: 655, z: -400 },
  { id: 'la-union', nombre: 'La Unión', x: 9640, z: -1760 },
  { id: 'campo-norte', nombre: 'Carretera de Santa Ana a La Unión', x: -1530, z: -7202 },
  { id: 'antiguones', nombre: 'Antiguo Hospital de Marina', x: 534, z: 72 },
  { id: 'remedios', nombre: 'Calle Remedios', x: 1332, z: 220 },
  { id: 'santa-lucia', nombre: 'Santa Lucía', x: 1104.5, z: 229.4 },
  { id: 'san-gines', nombre: 'Parroquia de San Ginés de la Jara', x: 827, z: -1140 },
];

// nota: se dice cuando el sitio del juego no es el sitio exacto de los hechos.
export const CASOS = [
  { id: 'romero', en: 'palacio', titulo: 'La cabeza de Francisco Romero', ingles: 'The Head of Francisco Romero', fecha: '1771', nota: 'No se sabe en qué punto de Cartagena ocurrió.' },
  { id: 'borja', en: 'industria1', titulo: 'La muerte del general Borja', ingles: 'The Death of General Borja', fecha: '1808' },
  { id: 'sanjulian', en: 'sanjulian', titulo: 'El fuerte de San Julián', ingles: 'The Fort of San Julián', fecha: '1886' },
  { id: 'sanroque', en: 'san-roque', titulo: 'El crimen de la calle de San Roque', ingles: 'The Crime of Calle de San Roque', fecha: '1889' },
  { id: 'descargador', en: 'la-union', titulo: 'Los tiros de El Descargador', ingles: 'The Shots at El Descargador', fecha: '1916' },
  { id: 'piedra', en: 'molinete', titulo: 'El prestamista de la calle de la Piedra', ingles: 'The Moneylender of Calle de la Piedra', fecha: '1926', nota: 'La calle de la Piedra estaba en lo alto del Molinete.' },
  { id: 'habaneros', en: 'puertas-san-jose', titulo: 'Un disparo en Los Habaneros', ingles: 'A Shot at Los Habaneros', fecha: '1927' },
  { id: 'pan', en: 'palacio', titulo: 'El pan envenenado', ingles: 'The Poisoned Bread', fecha: '1935', nota: 'El plomo se descubrió en el laboratorio del Ayuntamiento. Los enfermos estaban en los pueblos del campo.' },
  { id: 'chipe', en: 'balcones-azules', titulo: 'La muerte de El Chipé', ingles: 'The Death of El Chipé', fecha: '1936' },
  { id: 'aljorra', en: 'campo-norte', titulo: 'Dos mayos en La Aljorra', ingles: 'Two Mays in La Aljorra', fecha: '1948 y 1949', nota: 'La Aljorra queda fuera del mapa. Se cuenta aquí, en el límite norte.' },
  { id: 'copas', en: 'estacion', titulo: 'Las tres copas', ingles: 'The Three Glasses', fecha: '1956', nota: 'Llegaron en tren a Cartagena. Ocurrió en Mazarrón, fuera del mapa.' },
  { id: 'portman', en: 'la-union', titulo: 'La bahía de Portmán', ingles: 'The Bay of Portmán', fecha: '1957-1990', nota: 'Portmán queda fuera del mapa, al sur de La Unión.' },
];
export const SOMBRAS = {
  sirio: { en: 'baterias3', nota: 'Cabo de Palos queda fuera del mapa, siguiendo la costa.' },
  animas: { en: 'remedios', nota: 'El cementerio de los Remedios no está en el mapa.' },
  mina: { en: 'industria3' }, gines: { en: 'san-gines', nota: 'La leyenda ocurre en Cabo de Palos y el monte Miral.' },
  hospital: { en: 'antiguones' }, teatro: { en: 'teatro' }, arsenal: { en: 'industria1' },
  sol: { en: 'castillo' }, fiebre: { en: 'santa-lucia' },
  baron: { en: 'la-union', nota: 'El Mar Menor queda fuera del mapa, más allá de La Unión.' },
  tetuan: { en: 'farocurra', nota: 'La fragata se hundió dentro del puerto. Aquí no se marca el punto exacto.' },
  mancha: { en: 'campo-norte', nota: 'La casa está cerca de El Albujón, fuera del mapa.' },
  castillitos: { en: 'roldan', nota: 'Cabo Tiñoso queda fuera del mapa, siguiendo la costa hacia el oeste.' },
};

// Entre las ocho y media de la tarde y las seis y media de la mañana.
export const esDeNoche = (hora) => hora >= 20.5 || hora < 6.5;
let hora = 12;
export function ponHora(h) { if (Number.isFinite(h)) hora = h; }
export const noche = () => esDeNoche(hora);

// balizas: las de la audioguía ({ id, name, x, z }).
export function reuneLugares(balizas) {
  const usadas = new Set([...Object.values(sites), ...CASOS.map((c) => c.en), ...Object.values(SOMBRAS).map((s) => s.en)]);
  const propios = new Set(PROPIOS.map((p) => p.id));
  const sitios = [...balizas.filter((b) => usadas.has(b.id) && !propios.has(b.id)).map(({ id, name, x, z }) => ({ id, nombre: name, x, z, baliza: true })), ...PROPIOS];
  return sitios.map((s) => ({
    ...s,
    maquetas: Object.keys(sites).filter((m) => sites[m] === s.id),
    casos: CASOS.filter((c) => c.en === s.id),
    sombra: LISTA.filter((l) => SOMBRAS[l.id]?.en === s.id).map((l) => ({ ...l, nota: SOMBRAS[l.id].nota }))[0] ?? null,
  }));
}

function lee(almacen, clave) {
  try { const v = JSON.parse(almacen?.getItem(clave) ?? '[]'); return Array.isArray(v) ? v.filter((s) => typeof s === 'string') : []; } catch { return []; }
}
const deCasa = () => { try { return globalThis.localStorage; } catch { return null; } };
export const vistos = (clase, almacen = deCasa()) => new Set(lee(almacen, CLAVES[clase]));
/** Apunta algo visto. Devuelve true solo la primera vez. Lo usan también el libro y el teatro desde sus páginas. */
export function apunta(clase, id, almacen = deCasa()) {
  const v = lee(almacen, CLAVES[clase]);
  if (v.includes(id)) return false;
  try { almacen?.setItem(CLAVES[clase], JSON.stringify([...v, id])); } catch { /* solo esta sesión */ }
  return true;
}

/** Cómo va una historia de sombras: null, 'vista' (de antes de apuntar finales), 'falta' (uno de los dos) o 'entera' */
export function estadoSombra(id, almacen = deCasa()) { const n = lee(almacen, CLAVES.finales).filter((q) => q === `${id}-si` || q === `${id}-no`).length; return n > 1 ? 'entera' : n ? 'falta' : lee(almacen, CLAVES.sombras).includes(id) ? 'vista' : null; }

export function crearLugares(balizas, { almacen = deCasa(), sellado = () => false } = {}) {
  const lista = reuneLugares(balizas), sesion = vistos('lugares', almacen);
  const hallado = (l) => sesion.has(l.id) || (l.baliza && sellado(l.id));
  function estado(l) {
    const casos = vistos('casos', almacen), sombras = vistos('sombras', almacen);
    const e = {
      hallado: hallado(l),
      maquetas: l.maquetas.map((id) => ({ id, hecho: !!progress(id).done })),
      casos: l.casos.map((c) => ({ ...c, hecho: casos.has(c.id) })),
      sombra: l.sombra && { ...l.sombra, hecho: sombras.has(l.sombra.id), abierta: noche() },
    };
    e.completo = e.hallado && [...e.maquetas, ...e.casos, ...(e.sombra ? [e.sombra] : [])].every((q) => q.hecho);
    return e;
  }
  return {
    lista, estado, hallado,
    descubre(l) { if (sesion.has(l.id)) return false; const nuevo = !hallado(l); sesion.add(l.id); apunta('lugares', l.id, almacen); return nuevo; },
    get hallados() { return lista.filter(hallado).length; },
    /** El más próximo a (x, z) dentro de un radio */
    cerca(x, z, radio, sirve = () => true) {
      let mejor = null, d2 = radio * radio;
      for (const l of lista) { const d = (l.x - x) ** 2 + (l.z - z) ** 2; if (d <= d2 && sirve(l)) { d2 = d; mejor = l; } }
      return mejor && { lugar: mejor, metros: Math.sqrt(d2) };
    },
  };
}

// Rangos del álbum: cuentan lugares, no historias.
const CIMA = 'Memoria de Cartagena';
const RANGOS = [[0, 'De paso'], [3, 'Paseante'], [8, 'Habitual del centro'], [16, 'Cronista de barrio'], [28, 'Cronista de la ciudad']];
export function rango(n, total) { return n >= total ? CIMA : RANGOS.findLast(([m]) => n >= m)[1]; }
export function siguienteRango(n, total) { const r = RANGOS.find(([m]) => m > n && m < total); return n >= total ? null : r ? { nombre: r[1], faltan: r[0] - n } : { nombre: CIMA, faltan: total - n }; }
