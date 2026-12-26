// Sonidos sintetizados: agua y pájaros en el jardín, golpes y gentío en 1808, pasos y voces de tropa, fuego de campamento, tambores y viento en el cerro.
import { son } from './aire.js';
import { fase, dato } from './atalaya-datos.js';
const en = (...f) => () => (f.includes(fase(dato.t)) ? 1 : 0);
export const sonidos = () => [
  { id: 'pajaros', crea: son.pajaros(1787), pos: [0, 5, 0], cerca: 24, vol: 0.45, nivel: en('jardin') },
  { id: 'azadas', crea: son.golpes(1.9, 8, 210, 1788, { filo: 0.3, rms: 0.026 }), pos: [-22, 0.6, 12], cerca: 9, vol: 0.35, nivel: en('jardin') },
  { id: 'paseantes', crea: son.voces(5, 1789, 0.022), pos: [3, 1.6, 6], cerca: 12, vol: 0.4, nivel: en('jardin') },
  { id: 'gentio', crea: son.voces(16, 1808, 0.036), pos: [2, 1.6, 10], cerca: 20, vol: 0.55, nivel: en('saqueo') },
  { id: 'picos', crea: son.golpes(0.8, 14, 320, 1809, { filo: 0.6, rms: 0.034 }), pos: [0, 0.8, 2], cerca: 14, vol: 0.45, nivel: en('saqueo') },
  { id: 'guarnicion', crea: son.voces(7, 1823, 0.024), pos: [1, 4, 6], cerca: 16, vol: 0.45, nivel: en('castillo') },
  { id: 'campamento', crea: son.voces(10, 1824, 0.028), pos: [-44, 1.6, -24], cerca: 18, vol: 0.5, nivel: en('sitio') },
  { id: 'hoguera', crea: son.fuego(1825, 0.028), pos: [-41, 0.6, -12], cerca: 7, vol: 0.45, nivel: en('sitio') },
  { id: 'faena', crea: son.golpes(1.3, 9, 150, 1826, { filo: 0.2, rms: 0.03 }), pos: [-12, 0.8, -10], cerca: 12, vol: 0.4, nivel: en('sitio') },
  { id: 'cajas', crea: son.golpes(0.5, 16, 170, 1827, { filo: 0.5, rms: 0.034 }), pos: [50, 1.2, 14], cerca: 14, vol: 0.5, nivel: en('entrega') },
  { id: 'publico', crea: son.voces(8, 1828, 0.022), pos: [36, 1.6, 12], cerca: 14, vol: 0.4, nivel: en('entrega') },
  { id: 'visitas', crea: son.voces(3, 2026, 0.018), pos: [1, 4, 12], cerca: 10, vol: 0.35, nivel: en('hoy') },
  { id: 'brisa', crea: son.brisa(1829), pos: [0, 14, 0], cerca: 60, vol: 0.45 },
];
