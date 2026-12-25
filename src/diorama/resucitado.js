// La carrera de la Virgen: el Resucitado recibe a la Virgen del Amor Hermoso ante Santa María de Gracia, Domingo de Resurrección de 2026, a las tres menos cuarto de la tarde.
import { maqueta } from './foto-maqueta.js';
import { cieloAbierto, Revelado } from './foto.js';
import { FLORES, talla } from './flores.js';
import { materiales, terreno, interior, vecinas, pie } from './resucitado-obra.js';
import { fachada, cuerpos } from './resucitado-iglesia.js';
import { construir } from './resucitado-escena.js';
import { sonidos } from './resucitado-sonido.js';
import { ficha } from './resucitado-ficha.js';
import { vistas, luz as dia, contorno, macizo, focosDe, falta, tronos, iglesia, SOL, X0, X1, Z0, Z1 } from './resucitado-datos.js';
export const luz = { ...dia, foto: { cielo: () => cieloAbierto({ alto: [0.07, 0.2, 0.46], medio: [0.2, 0.38, 0.62], bajo: [0.52, 0.62, 0.68], fuego: [1.0, 0.88, 0.7], hacia: SOL, abre: 9, nube: [0.88, 0.87, 0.85], cuanta: 0.18, suelo: [0.34, 0.3, 0.25], disco: 6 }), acabado: Revelado, reflejo: [2, 4, 9], entorno: 1, sombra: true, haciaSol: SOL } };
const paquete = (n) => `./assets/dioramas/${n}.bin.gz`;
export const recursos = ['resucitado', 'sanpedro', 'encuentro', 'verano', 'palacio-adornos', 'imagenes-resucitado', 'tripo-resucitado', 'tripo-amor', 'adornos-tallas'].map(paquete);
const blanco = (radio, lim = [10, 30]) => ({ mat: 'blancoS', lim, radio });
export const crear = (op) => { const dato = {}; return maqueta(op, {
  semilla: 1943, empieza: 6, recursos, finos: ['tripo-resucitado-fino', 'tripo-amor-fino', 'adornos-tallas-fino'].map(paquete), tallas: (m) => { for (const k of Object.keys(FLORES)) m.set('flor_' + k, talla(k)); }, levanta: 'Abriendo las puertas de Santa María…', focos: (n) => focosDe[n], materiales,
  brillo: { movilE: 0.9, farolS: 0.8, tulipaE: 0.5 }, fases: [terreno, fachada, interior, cuerpos, vecinas, pie], construir, sonidos, dato, vistas, ficha, capa: { texto: 'Apartar al público de delante', quita: true }, macizo: (x, z, techada) => macizo(x, z, techada, falta(dato.t ?? 6)),
  piezas: { p_capitelp: blanco(1), p_venera: blanco(0.8), p_guirnalda: blanco(1.2), p_consola: blanco(0.8), p_urna: blanco(1.2), p_escudo: blanco(1.6), p_clave: blanco(0.6), p_mensula: blanco(0.6), p_balaustre: blanco(0.6, [8]), p_cartela: blanco(0.8), flor_hoja: { mat: 'petalo', lim: [8], radio: 0.2 }, flor_coral: { mat: 'petalo', lim: [8], radio: 0.2 } },
  limites: { x: [X0 + 0.6, X1 - 0.6], y: [0.35, 62], z: [Z0, Z1 + 50], borde: [X0, X1, Z0, Z1], lejos: 190 }, radio: 46, silueta: contorno.flatMap(([x, z]) => [[x, -2.2, z], [x, 13.5, z < 0 ? z : 0]]).concat([[0, iglesia.alto + 2, 0], [iglesia.torre.x, iglesia.torre.alto + 2.2, iglesia.torre.z]]), centro: [0, 4, 0],
  extra: { ancla: (n) => { const T = tronos[n] || tronos.amor, [a, b] = T.en(falta(dato.t ?? 6)), [c, d] = T.en(0); return [a - c, b - d]; } },
}); };
