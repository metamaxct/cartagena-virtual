// Un remero de espaldas a la proa con un remo en cada mano, que giran sobre la borda
import * as T from '../../vendor/three.module.js';
import { Obra } from './obra.js';
import { coge } from './manos.js';
import { tubo } from './puerto-barcos.js';
const { sin, cos } = Math, DENTRO = 0.62, BOGA = 3;
// Par de remos: [el de -x, el de +x]; x, y, z: chumacera de +x en el bote
export function parRemos(mats, bote, { x, y, z, largo = 1.95, c }) {
  return [-1, 1].map((k) => { const O = new Obra(), g = new T.Group(); tubo(O, 'palo', [[-k * DENTRO, 0.06, 0], [0, 0, 0], [k * largo, -0.1, 0]], 0.03, 5, c); O.box('palo', k * (largo + 0.25), -0.13, 0, 0.6, 0.035, 0.15, { color: c, skip: '' }); O.meshes(mats, g); g.position.set(k * x, y, z); g.userData.k = k; bote.add(g); return g; });
}
// Gesto del remero: mece el tronco, mueve los dos remos y las manos van con ellos
export function boga(a, t, izq, der, f = 1) {
  const w = (t / BOGA) * 2 * Math.PI, u = sin(w) * f; for (const o of [izq, der]) { const k = o.userData.k; o.rotation.set(0, -k * 0.34 * u, k * (-0.2 + 0.1 * cos(w) * f)); }
  a.gira('torso', 0.1 + 0.2 * u, 0, 0); a.gira('cabeza', -0.1 * u, 0.12 * sin(t * 0.4), 0); coge(a, 'I', izq, DENTRO - 0.06, 0.055, 0); coge(a, 'D', der, 0.06 - DENTRO, 0.055, 0);
}
