// Sonidos sintetizados: el taller y el muelle en el varadero; dentro, ventilación, teclas, cubiertos y un sonar lejano.
import { son } from './aire.js';
import { pista, nivela, ruido, azar } from './sonido.js';
import { fase, dato, Y } from './s80-datos.js';
const { sin, exp, floor } = Math, TAU = 2 * Math.PI, en = (f, dentro) => () => (fase(dato.t) === f && (dentro === undefined || dentro === !dato.cerrada) ? 1 : 0);
const zumbido = (f, rms, semilla) => () => { const p = pista(8), r = azar(semilla); ruido(p, { grave: 40, agudo: 260, vol: 0.5, onda: (u) => 0.85 + 0.15 * sin(TAU * 2 * u), rnd: r }); for (let i = 0; i < p.datos.length; i++) { const s = i / p.sr; p.datos[i] += 0.16 * sin(TAU * f * s) + 0.08 * sin(TAU * f * 2 * s) + 0.03 * sin(TAU * f * 5 * s); } return nivela(p, rms); };
const eco = () => { const p = pista(12); for (const [t, v] of [[0.4, 1], [1.5, 0.28], [2.4, 0.1], [6.6, 0.9], [7.7, 0.24]]) { const o = floor(t * p.sr); for (let k = 0; k < 1.6 * p.sr && o + k < p.datos.length; k++) { const s = k / p.sr; p.datos[o + k] += v * sin(TAU * 1180 * s) * exp(-s * 3.4) * Math.min(1, s * 160); } } return nivela(p, 0.012); };
export const sonidos = () => [
  { id: 'taller', crea: son.golpes(1.9, 7, 210, 8001, { filo: 0.4, rms: 0.026 }), pos: [-10, 4, -24], cerca: 26, vol: 0.4, nivel: en('dique') },
  { id: 'operarios', crea: son.voces(4, 8002, 0.02), pos: [3, 1.6, 6.4], cerca: 12, vol: 0.4, nivel: en('dique') },
  { id: 'muelle', crea: son.olas(8003, 0.026), pos: [0, -1, 28], cerca: 26, vol: 0.45, nivel: en('dique') },
  { id: 'brisa', crea: son.brisa(8004), pos: [0, 14, 0], cerca: 60, vol: 0.4, nivel: en('dique') },
  { id: 'fondo', crea: zumbido(52, 0.022, 8005), pos: [0, Y, 0], cerca: 60, vol: 0.4, nivel: en('mar') },
  { id: 'ventilacion', crea: zumbido(98, 0.016, 8006), pos: [-8, Y + 2, 0], cerca: 18, vol: 0.4, nivel: en('mar', true) },
  { id: 'eco', crea: eco, pos: [-36, Y - 1, 0], cerca: 26, vol: 0.35, nivel: en('mar') },
  { id: 'teclas', crea: son.golpes(0.23, 22, 1600, 8007, { filo: 0.7, rms: 0.014 }), pos: [-11, Y + 1.5, -1.5], cerca: 5, vol: 0.35, nivel: en('mar', true) },
  { id: 'mando', crea: son.voces(3, 8008, 0.015), pos: [-9, Y + 2, 0], cerca: 6, vol: 0.35, nivel: en('mar', true) },
  { id: 'comedor', crea: son.voces(4, 8009, 0.018), pos: [-12, Y - 0.6, -1.7], cerca: 6, vol: 0.35, nivel: en('mar', true) },
  { id: 'cubiertos', crea: son.golpes(1.7, 6, 1900, 8010, { filo: 0.9, rms: 0.012 }), pos: [-12, Y - 0.9, -1.7], cerca: 5, vol: 0.3, nivel: en('mar', true) },
];
