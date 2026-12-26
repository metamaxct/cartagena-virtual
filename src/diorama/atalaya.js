// La Atalaya, el Jardín Botánico y el sitio de 1823: tres lugares que se ven por turno.
import { monta, luzDe } from './aire.js';
import { PIEZAS } from './plaza-kit.js';
import { materiales, epocas, PIEZASA, jardin, plantas, castillo, guarnicion, ruina, campamento, fin } from './atalaya-obra.js';
import { construir } from './atalaya-escena.js';
import { sonidos } from './atalaya-sonido.js';
import { ficha } from './atalaya-ficha.js';
import * as D from './atalaya-datos.js';
export const luz = luzDe(D.luz, D.SOL, 'dia', [2, 6, 3]);
export const recursos = ['./assets/dioramas/atalaya.bin.gz', './assets/dioramas/plazas.bin.gz', './assets/dioramas/palacio-adornos.bin.gz'];
export const crear = (op) => monta(op, D, { semilla: 1787, recursos, levanta: 'Plantando el jardín…', materiales, fases: [epocas, jardin, plantas, castillo, guarnicion, ruina, campamento, fin], construir, sonidos, ficha, capa: { texto: 'Abrir los edificios', quita: true }, piezas: { ...PIEZAS, ...PIEZASA }, limites: { x: [D.B[0] - 26, D.B[1] + 26], y: [D.BASE + 2, 100], z: [D.B[2] - 26, D.B[3] + 26], borde: D.B, lejos: 640, suelo: -0.2 } });
