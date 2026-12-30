// La Piedad en su trono: el grupo entero, generado con Tripo a partir de una lámina propia, con las dos cabezas enteras; corona, ráfaga y corazón van aparte.
import * as T from '../../vendor/three.module.js';
import { talla, cuelga } from './tallas-tripo.js';
import { materialImagen } from './imagen-material.js';
import { COLOR_RESUCITADO } from './resucitado-imagen-datos.js';
import { rafagaCalada, corazonPunales } from './piedad-orfebreria.js';
// Lugar de la cabeza de la Virgen en la talla (columnas: derecha, arriba y frente); la imprime scripts/escultura/tripo-piedad.py. La corona y su aro cuelgan de ella, para que asienten en la toca
const CABEZA = [0.9459, -0.1815, -0.2690, 0, 0.2516, 0.9337, 0.2548, 0, 0.2049, -0.3087, 0.9288, 0, 0.1629, 1.2015, -0.2284, 1];
const CORONA = { sitio: [-0.010, 0.234, 0.004], vuelco: [-0.10, 0, 0], k: 1 }, RAFAGA = { sitio: [-0.010, 0.435, -0.045], vuelco: [-0.10, 0, 0], k: 0.94 }, CORAZON = { sitio: [0.128, 1.160, -0.140], vuelco: [-0.36, 0, 0], k: 0.94 };
const pon = (g, q) => { g.position.set(...q.sitio); g.rotation.set(...q.vuelco, 'YXZ'); g.scale.setScalar(q.k ?? 1); };
export async function imagen({ im, tallas, nivel, ligera, soltar, obra, fino }) {
  const X = { donde: im, tallas, nivel, ligera, soltar };
  await Promise.all([talla(X, 'i_piedad', 'tripo-piedad', { piel: [0.52, 0.43, 0.35], env: 0.28, mate: 1 }), talla(X, 'i_piedadcara', 'tripo-piedad-cara', { piel: [0.59, 0.475, 0.39], env: 0.35, mate: 0.5 }), talla(X, 'i_piedadcristo', 'tripo-piedad-cristo', { piel: [0.52, 0.43, 0.35], env: 0.12, mate: 1 })]);
  const oro = materialImagen('amor', COLOR_RESUCITADO.amor); soltar.push(oro);
  const ca = new T.Group(); ca.applyMatrix4(new T.Matrix4().fromArray(CABEZA)); im.add(ca); pon(cuelga(ca, tallas.get('a_corona'), oro, nivel), CORONA); pon(obra((O) => rafagaCalada(O, fino), ca), RAFAGA); pon(obra((O) => corazonPunales(O, fino), im), CORAZON);
}
