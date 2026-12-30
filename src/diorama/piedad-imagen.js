// La Piedad en su trono: el grupo entero, generado con Tripo a partir de una lámina propia, y la máscara de cada rostro fundida sobre él; corona, ráfaga y corazón van aparte.
import { talla, cuelga } from './tallas-tripo.js';
import { materialImagen } from './imagen-material.js';
import { COLOR_RESUCITADO } from './resucitado-imagen-datos.js';
import { rafagaCalada, corazonPunales } from './piedad-orfebreria.js';
const CORONA = { sitio: [0.150, 1.415, -0.105], vuelco: [0.10, 0.25, -0.12], k: 1.15 }, RAFAGA = { sitio: [0.130, 1.625, -0.200], vuelco: [0.06, 0.10, -0.05] }, CORAZON = { sitio: [0.085, 1.125, -0.112], vuelco: [-0.12, 0.05, 0] }; // la corona queda dentro del aro
const pon = (g, q) => { g.position.set(...q.sitio); g.rotation.set(...q.vuelco, 'YXZ'); g.scale.setScalar(q.k ?? 1); };
export async function imagen({ im, tallas, nivel, ligera, soltar, obra, fino }) {
  const X = { donde: im, tallas, nivel, ligera, soltar };
  await Promise.all([talla(X, 'i_piedad', 'tripo-piedad', { piel: [0.6, 0.53, 0.47], env: 0.28, mate: 1 }), talla(X, 'i_piedadcara', 'tripo-piedad-cara', { piel: [0.68, 0.57, 0.5], env: 0.35, mate: 0.5 }), talla(X, 'i_piedadcristo', 'tripo-piedad-cristo', { piel: [0.6, 0.53, 0.47], env: 0.12, mate: 1 })]);
  const oro = materialImagen('amor', COLOR_RESUCITADO.amor); soltar.push(oro);
  pon(cuelga(im, tallas.get('a_corona'), oro, nivel), CORONA); pon(obra((O) => rafagaCalada(O, fino), im), RAFAGA); pon(obra((O) => corazonPunales(O, fino), im), CORAZON);
}
