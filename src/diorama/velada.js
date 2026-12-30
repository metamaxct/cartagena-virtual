// La última noche de las fiestas del Carmen: la Velada Marítima del 25 de julio de 1972.
import { monta } from './aire.js';
import { cieloNoche, Revelado } from './foto.js';
import { PIEZAS } from './plaza-kit.js';
import { PIEZASC } from './cavite-obra.js';
import { materiales, epocas, plaza, piedra, muelle, toldo, auxilio, fin, PIEZASV } from './velada-obra.js';
import { construir } from './velada-escena.js';
import { sonidos } from './velada-sonido.js';
import { ficha } from './velada-ficha.js';
import * as D from './velada-datos.js';
export const luz = { ...D.luz, foto: { cielo: () => { const s = cieloNoche(); s.material.fragmentShader = s.material.fragmentShader.replace('vec3(.030,.022,.020)', 'vec3(.017,.022,.036)').replace('vec3(.0062,.0075,.0140)', 'vec3(.0058,.0085,.0175)').replace('vec3(.016,.0125,.0125)', 'vec3(.0125,.0145,.0200)'); return s; }, acabado: Revelado, reflejo: [0, 6, 20], entorno: 1, sombra: true, haciaSol: D.LUNA } };
export const recursos = ['./assets/dioramas/velada.bin.gz', './assets/dioramas/cavite.bin.gz', './assets/dioramas/palacio-adornos.bin.gz'];
export const crear = (op) => monta(op, D, { semilla: 1972, recursos, sirve: (k) => !/^w_cv_/.test(k), levanta: 'Encendiendo las bombillas del muelle…', focos: (n) => D.focosDe[n], dato: D.dato, materiales, fases: [epocas, plaza, piedra, muelle, toldo, auxilio, fin], construir, sonidos, ficha, capa: { texto: 'Quitar el toldo', quita: true }, piezas: { ...PIEZAS, ...PIEZASC, ...PIEZASV }, limites: { x: [D.B[0] - 26, D.B[1] + 26], y: [D.BASE + 2, 90], z: [D.B[2] - 26, D.B[3] + 26], borde: D.B, lejos: 640, suelo: D.AGUA + 0.6 }, lod: { alta: [5, 22, 60], media: [4, 17, 44], ligera: [2, 14, 40] }, extra: { ancla: (n) => D.dato[n] } });
