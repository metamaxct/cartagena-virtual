// La riada del 29 de septiembre de 1919 en la calle del Carmen, de noche y con la ciudad a oscuras.
import { monta } from './aire.js';
import { cieloNoche, Revelado } from './foto.js';
import { PIEZAS } from './plaza-kit.js';
import { materiales, terreno, casas, iglesia, tendido, agua, fin } from './riada-obra.js';
import { construir } from './riada-escena.js';
import { sonidos } from './riada-sonido.js';
import { ficha } from './riada-ficha.js';
import * as D from './riada-datos.js';
export const luz = { ...D.luz, foto: { cielo: cieloNoche, acabado: Revelado, reflejo: [0, 5, 6], entorno: 1, sombra: true, haciaSol: D.SOL } };
export const recursos = ['./assets/dioramas/riada.bin.gz', './assets/dioramas/palacio-adornos.bin.gz'];
export const crear = (op) => monta(op, D, { semilla: 1919, empieza: 46, recursos, levanta: 'Subiendo el agua…', focos: (n) => D.focosDe[n], dato: D.dato, materiales, fases: [terreno, casas, iglesia, tendido, agua, fin], construir, sonidos, ficha, capa: { texto: 'Bajar el agua', quita: true }, piezas: PIEZAS, limites: { x: [D.B[0] - 24, D.B[1] + 24], y: [D.AGUA + 0.5, 70], z: [D.B[2] - 24, D.B[3] + 34], borde: D.B, lejos: 400 }, extra: { ancla: () => [D.dato.ronda[0] - D.vistas.barca.t[0], D.dato.ronda[1] - D.vistas.barca.t[2]] } });
