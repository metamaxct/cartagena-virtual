// La primera de España: el Cristo del Socorro ante la basílica de la Caridad, Viernes de Dolores de 2026, poco antes de amanecer.
import { maqueta } from './foto-maqueta.js';
import { cieloAbierto, Revelado } from './foto.js';
import { FLORES, talla } from './flores.js';
import { materiales, terreno, basilica, interior, vecinas, calle, pie } from './socorro-obra.js';
import { construir } from './socorro-escena.js';
import { sonidos } from './socorro-sonido.js';
import { ficha } from './socorro-ficha.js';
import { vistas, luz as alba, contorno, macizo, focosDe, falta, tronos, CICLO, ALBA, X0, X1, Z0, Z1 } from './socorro-datos.js';
export const luz = { ...alba, foto: { cielo: () => cieloAbierto({ alto: [0.006, 0.011, 0.034], medio: [0.018, 0.032, 0.078], bajo: [0.05, 0.062, 0.1], fuego: [0.34, 0.17, 0.1], hacia: ALBA, abre: 4, nube: [0.03, 0.035, 0.06], cuanta: 0.3, suelo: [0.02, 0.018, 0.018], disco: 0, linea: 0.5 }), acabado: Revelado, reflejo: [0, 3.2, 3.6], entorno: 1 } };
const paquete = (n) => `./assets/dioramas/${n}.bin.gz`;
export const recursos = ['socorro', 'encuentro', 'palacio-adornos', 'imagenes-socorro', 'tripo-cristo', 'tripo-soledad', 'adornos-tallas', 'tripo-patrona'].map(paquete);
const blanco = (radio, lim = [10, 30]) => ({ mat: 'blancoS', lim, radio });
export const crear = (op) => { const dato = {}; return maqueta(op, {
  semilla: 1689, metal: false, empieza: 6, recursos, finos: ['imagenes-socorro-fino', 'tripo-cristo-fino', 'tripo-soledad-fino', 'adornos-tallas-fino'].map(paquete), tallas: (m) => { for (const k of Object.keys(FLORES)) m.set('flor_' + k, talla(k)); }, levanta: 'Abriendo la puerta de la Caridad…', focos: (n) => focosDe[n], materiales,
  brillo: { velaE: 8, movilE: 0.9, farolS: 3.0, farolM: 1.1, ventanaM: 1.2, ventanaS: 0.6 }, fases: [terreno, basilica, interior, vecinas, calle, pie], construir, sonidos, dato, vistas, ficha, capa: { texto: 'Apartar al público de delante', quita: true }, macizo: (x, z, techada) => macizo(x, z, techada, falta(dato.t ?? 6)),
  piezas: { p_capitelp: blanco(1), p_venera: blanco(0.8), p_guirnalda: blanco(1.2), p_consola: blanco(0.8), p_urna: blanco(1.2), p_escudo: blanco(1.6), p_clave: blanco(0.6), p_mensula: blanco(0.6), p_fuste: blanco(5, [16, 60]), capitel: blanco(1, [12, 34]), p_cartela: blanco(0.8), flor_coral: { mat: 'petalo', lim: [3, 9], radio: 0.12, sombra: false } },
  limites: { x: [X0 + 1, X1 - 1], y: [0.35, 62], z: [Z0, Z1 + 45], borde: [X0, X1, Z0, Z1], lejos: 190 }, radio: 46, silueta: contorno.flatMap(([x, z]) => [[x, -5, z], [x, z < 0 ? 16 : 8, z]]).concat([[1.6, 34, -15.2]]), centro: [0, 5, -6],
  extra: { ancla: (n) => { const [a, b] = tronos[n].en(falta(dato.t ?? 6)), [c, d] = tronos[n].en(0); return [a - c, b - d]; } },
}); };
void CICLO;
