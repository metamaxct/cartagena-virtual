// San Pedro pide permiso: el trono de San Pedro ante la residencia del Almirante, dentro del Arsenal, Martes Santo de 2026, al anochecer.
import { maqueta } from './foto-maqueta.js';
import { cieloAbierto, Revelado } from './foto.js';
import { FLORES, talla } from './flores.js';
import { materiales, terreno, residencia, laPuerta, tinglado, barco, pie } from './sanpedro-obra.js';
import { construir } from './sanpedro-escena.js';
import { sonidos } from './sanpedro-sonido.js';
import { ficha } from './sanpedro-ficha.js';
import { vistas, luz as ocaso, contorno, macizo, focosDe, falta, tronos, OCASO, X0, X1, Z0, Z1 } from './sanpedro-datos.js';
export const luz = { ...ocaso, foto: { cielo: () => cieloAbierto({ alto: [0.007, 0.014, 0.05], medio: [0.03, 0.05, 0.125], bajo: [0.12, 0.1, 0.14], fuego: [0.95, 0.36, 0.14], hacia: OCASO, abre: 3.4, nube: [0.1, 0.07, 0.1], cuanta: 0.35, suelo: [0.02, 0.018, 0.018], disco: 0, linea: 0.5 }), acabado: Revelado, reflejo: [2, 3.2, 2], entorno: 1 } };
const paquete = (n) => `./assets/dioramas/${n}.bin.gz`;
export const recursos = ['sanpedro', 'encuentro', 'palacio-adornos', 'imagenes-sanpedro', 'tripo-sanpedro'].map(paquete);
const blanco = (radio, lim = [10, 30]) => ({ mat: 'blancoS', lim, radio });
export const crear = (op) => { const dato = {}; return maqueta(op, {
  semilla: 1755, empieza: 6, recursos, finos: ['imagenes-sanpedro-fino', 'tripo-sanpedro-fino'].map(paquete), tallas: (m) => { for (const k of Object.keys(FLORES)) m.set('flor_' + k, talla(k)); }, levanta: 'Abriendo la puerta del Arsenal…', focos: (n) => focosDe[n], materiales,
  brillo: { movilE: 0.9, farolM: 1.1, ventanaS: 0.8, globoP: 1, bombillaP: 1, tulipaE: 0.8 }, fases: [terreno, residencia, laPuerta, tinglado, barco, pie], construir, sonidos, dato, vistas, ficha, capa: { texto: 'Apartar al público de delante', quita: true }, macizo: (x, z, techada) => macizo(x, z, techada, falta(dato.t ?? 6)),
  piezas: { p_capitelp: blanco(1), p_venera: blanco(0.8), p_guirnalda: blanco(1.2), p_consola: blanco(0.8), p_urna: blanco(1.2), p_escudo: blanco(1.6), p_clave: blanco(0.6), p_mensula: blanco(0.6), p_balaustre: blanco(0.6, [8]), p_cartela: blanco(0.8) },
  limites: { x: [X0 + 1, X1 + 4], y: [0.35, 62], z: [Z0, Z1 + 45], borde: [X0, X1, Z0, Z1], lejos: 190 }, radio: 46, silueta: contorno.flatMap(([x, z]) => [[x, -6, z], [x, x < 0 ? 12 : 10, z]]).concat([[12, 25, -17]]), centro: [2, 4, -4],
  extra: { ancla: () => { const [a, b] = tronos.pedro.en(falta(dato.t ?? 6)), [c, d] = tronos.pedro.en(0); return [a - c, b - d]; } },
}); };
