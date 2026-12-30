// La procesión de las promesas: la Virgen de la Piedad, parada ante la basílica de la Caridad en la noche del Lunes Santo de 2026.
import { maqueta } from './foto-maqueta.js';
import { cieloNoche, Revelado } from './foto.js';
import { FLORES, talla } from './flores.js';
import { materiales, terreno, basilica, interior, vecinas, calle, pie } from './socorro-obra.js';
import { construir } from './piedad-escena.js';
import { sonidos } from './piedad-sonido.js';
import { ficha } from './piedad-ficha.js';
import { vistas, luz as noche, contorno, macizo, focosDe, lugar, EJE, X0, X1, Z0, Z1 } from './piedad-datos.js';
export const luz = { ...noche, foto: { cielo: cieloNoche, acabado: Revelado, reflejo: [0, 3.2, 3.6], entorno: 1 } };
const paquete = (n) => `./assets/dioramas/${n}.bin.gz`;
export const recursos = ['piedad', 'encuentro', 'palacio-adornos', 'imagenes-socorro', 'tripo-piedad', 'adornos-tallas', 'tripo-patrona'].map(paquete);
const blanco = (radio, lim = [10, 30]) => ({ mat: 'blancoS', lim, radio });
export const crear = (op) => { const dato = {}; return maqueta(op, {
  semilla: 1925, metal: false, empieza: 34, recursos, finos: ['tripo-piedad-fino', 'adornos-tallas-fino'].map(paquete), sirve: (k) => !/^s_(porta|romano|hachote|estandarte|banderin|cordon|tambor|corneta|bombo|cabo|saeta)/.test(k), tallas: (m) => { for (const k of Object.keys(FLORES)) m.set('flor_' + k, talla(k)); }, levanta: 'Abriendo la puerta de la Caridad…', focos: (n) => focosDe[n], materiales,
  brillo: { velaE: 8, movilE: 0.9, tulipaE: 1.2, ventanaM: 1.2, ventanaS: 0.6 }, fases: [terreno, basilica, interior, vecinas, calle, pie], construir, sonidos, dato, vistas, ficha, capa: { texto: 'Apartar al público de delante', quita: true }, macizo: (x, z, techada) => macizo(x, z, techada, lugar(dato.t ?? 34)),
  piezas: { p_capitelp: blanco(1), p_venera: blanco(0.8), p_guirnalda: blanco(1.2), p_consola: blanco(0.8), p_urna: blanco(1.2), p_escudo: blanco(1.6), p_clave: blanco(0.6), p_mensula: blanco(0.6), p_fuste: blanco(5, [16, 60]), capitel: blanco(1, [12, 34]), p_cartela: blanco(0.8), flor_coral: { mat: 'petalo', lim: [3, 9], radio: 0.12, sombra: false } },
  limites: { x: [X0 + 1, X1 - 1], y: [0.35, 62], z: [Z0, Z1 + 45], borde: [X0, X1, Z0, Z1], lejos: 190 }, radio: 46, silueta: contorno.flatMap(([x, z]) => [[x, -5, z], [x, z < 0 ? 16 : 8, z]]).concat([[1.6, 34, -15.2]]), centro: [0, 5, -6],
  extra: { ancla: () => [lugar(dato.t ?? 34), 0] },
}); };
void EJE;
