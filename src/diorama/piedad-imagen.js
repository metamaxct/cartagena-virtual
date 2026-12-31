// La Piedad en su trono: el grupo entero, modelado en Tripo por el autor del proyecto y pintado con sus láminas; cabezas y corazón llevan su propia textura. La corona y la ráfaga van aparte.
import * as T from '../../vendor/three.module.js';
import { talla, cuelga } from './tallas-tripo.js';
import { materialImagen } from './imagen-material.js';
import { COLOR_RESUCITADO } from './resucitado-imagen-datos.js';
import { rafagaCalada } from './piedad-orfebreria.js';
// Asiento de la corona en la capucha (columnas: derecha, arriba, frente y centro del aro), sacado cortando la propia malla donde la capucha llena el aro. La ráfaga va detrás, sin tocar la corona
const CABEZA = [0.7993, -0.1192, -0.5890, 0, 0.2564, 0.9541, 0.1548, 0, 0.5436, -0.2747, 0.7931, 0, 0.1417, 1.6728, -0.0851, 1];
const CORONA = { sitio: [0, -0.107, 0.0138], vuelco: [0, 0, 0], k: 1.15 }, RAFAGA = { sitio: [0.078, 0.172, -0.155], vuelco: [0, -0.47, 0], k: 0.92 };
const pon = (g, q) => { g.position.set(...q.sitio); g.rotation.set(...q.vuelco, 'YXZ'); g.scale.setScalar(q.k ?? 1); };
export async function imagen({ im, tallas, nivel, ligera, soltar, obra, fino }) {
  const X = { donde: im, tallas, nivel, ligera, soltar };
  await Promise.all([talla(X, 'i_piedad', 'tripo-piedad', { piel: [0.42, 0.37, 0.325], env: 0.28, mate: 1, tela: 0.42 }), talla(X, 'i_piedadcara', 'tripo-piedad-cara', { piel: [0.44, 0.385, 0.335], env: 0.7, mate: 0.8, tela: 0.42, joya: [0.069, 1.25, -0.09, 0.175] })]);
  const oro = materialImagen('amor', COLOR_RESUCITADO.amor); soltar.push(oro);
  const ca = new T.Group(); ca.applyMatrix4(new T.Matrix4().fromArray(CABEZA)); im.add(ca); pon(cuelga(ca, tallas.get('a_corona'), oro, nivel), CORONA); pon(obra((O) => rafagaCalada(O, fino), ca), RAFAGA);
}
