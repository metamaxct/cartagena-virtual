// La procesión de los niños: el trono de la Entrada en Jerusalén sale de Santa María de Gracia la tarde del Domingo de Ramos de 2026.
import * as T from '../../vendor/three.module.js';
import { painted } from './pintura.js';
import { maqueta } from './foto-maqueta.js';
import { cieloAbierto, Revelado } from './foto.js';
import { FLORES, talla } from './flores.js';
import { materialesTrono } from './encuentro-tronos.js';
import { materiales as deSantaMaria, terreno, interior, vecinas, pie } from './resucitado-obra.js';
import { fachada, cuerpos } from './resucitado-iglesia.js';
import { construir } from './ramos-escena.js';
import { sonidos } from './ramos-sonido.js';
import { ficha } from './ramos-ficha.js';
import { vistas, luz as dia, contorno, macizo, focosDe, anda, camino, fila, TRAMO, SOL, X0, X1, Z0, Z1 } from './ramos-datos.js';
import { iglesia } from './resucitado-datos.js';
const tono = (hex) => new T.Color(hex).multiplyScalar(0.62);
const materiales = (uT) => { let extra; materialesTrono(uT, ({ faldon }) => (extra = { faldonV: faldon(0x5c0c16, 'faV') })); return { ...deSantaMaria(uT), ...extra,
  vinoR: painted({ color: tono(0x74201a), strokes: 1.2, tone: 0.55, bump: 0.4, rough: 0.26, env: 1.5 }), palmaR: painted({ color: tono(0xffd98a), strokes: 2.2, tone: 0.2, bump: 0.2, rough: 0.6, env: 0.7, side: T.DoubleSide, sombra2: true }), olivoH: painted({ color: tono(0x93a676), strokes: 3, tone: 0.55, bump: 0.3, rough: 0.6, side: T.DoubleSide, sombra2: true }), ramaS: painted({ color: tono(0x6a5a3e), strokes: 3, tone: 0.6, rough: 0.9 }), sillaR: painted({ color: tono(0xb9b4a6), strokes: 0.8, tone: 0.3, rough: 0.5 }) }; };
export const luz = { ...dia, foto: { cielo: () => cieloAbierto({ alto: [0.08, 0.22, 0.48], medio: [0.24, 0.4, 0.62], bajo: [0.62, 0.62, 0.6], fuego: [1.0, 0.82, 0.56], hacia: SOL, abre: 9, nube: [0.9, 0.87, 0.82], cuanta: 0.22, suelo: [0.34, 0.3, 0.25], disco: 6 }), acabado: Revelado, reflejo: [2, 4, 9], entorno: 1, sombra: true, haciaSol: SOL } };
const paquete = (n) => `./assets/dioramas/${n}.bin.gz`;
export const recursos = ['ramos', 'encuentro', 'verano', 'palacio-adornos', 'imagenes-resucitado', 'tripo-ramos', 'adornos-tallas'].map(paquete);
const blanco = (radio, lim = [10, 30]) => ({ mat: 'blancoS', lim, radio });
export const crear = (op) => { const dato = {}; return maqueta(op, {
  semilla: 1944, empieza: 21, recursos, finos: ['tripo-ramos-fino', 'adornos-tallas-fino'].map(paquete), sirve: (k) => !/^s_(porta|romano|hachote|estandarte|banderin|cordon|tambor|corneta|bombo|cabo|saeta)/.test(k), tallas: (m) => { for (const k of Object.keys(FLORES)) m.set('flor_' + k, talla(k)); }, levanta: 'Abriendo las puertas de Santa María…', focos: (n) => focosDe[n], materiales,
  brillo: { movilE: 0.9, farolS: 0.8, tulipaE: 0.5 }, fases: [terreno, fachada, interior, cuerpos, vecinas, pie], construir, sonidos, dato, vistas, ficha, capa: { texto: 'Apartar al público de delante', quita: true }, macizo: (x, z, techada) => macizo(x, z, techada, anda(dato.t ?? 21)),
  piezas: { p_capitelp: blanco(1), p_venera: blanco(0.8), p_guirnalda: blanco(1.2), p_consola: blanco(0.8), p_urna: blanco(1.2), p_escudo: blanco(1.6), p_clave: blanco(0.6), p_mensula: blanco(0.6), p_balaustre: blanco(0.6, [8]), p_cartela: blanco(0.8), flor_hoja: { mat: 'petalo', lim: [8], radio: 0.2 }, flor_coral: { mat: 'petalo', lim: [8], radio: 0.2 } },
  limites: { x: [X0 + 0.6, X1 - 0.6], y: [0.35, 62], z: [Z0, Z1 + 50], borde: [X0, X1, Z0, Z1], lejos: 190 }, radio: 46, silueta: contorno.flatMap(([x, z]) => [[x, -2.2, z], [x, 13.5, z < 0 ? z : 0]]).concat([[0, iglesia.alto + 2, 0], [iglesia.torre.x, iglesia.torre.alto + 2.2, iglesia.torre.z]]), centro: [0, 4, 0],
  extra: { ancla: (n) => { const t = dato.t ?? 21; if (n === 'ninos') return [fila(t), 0]; const [a, b] = camino(anda(t)), [c, d] = camino(TRAMO[0]); return [a - c, b - d]; } },
}); };
