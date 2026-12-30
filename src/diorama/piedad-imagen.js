// La Piedad en su trono: el grupo entero, generado con Tripo a partir de una lámina propia, y la máscara de cada rostro fundida sobre él; corona y ráfaga van aparte.
import { talla, cuelga } from './tallas-tripo.js';
import { materialImagen } from './imagen-material.js';
import { COLOR_RESUCITADO } from './resucitado-imagen-datos.js';
const CORONA = { sitio: [0.055, 1.416, -0.150], vuelco: [0.24, 0.42, -0.25], k: 1.2 }, RAFAGA = { centro: [0.062, 1.5, -0.3], vuelco: [0.06, 0.12, -0.12], k: 1.3 }; // la ráfaga, detrás de la cabeza y centrada con ella
export async function imagen({ im, tallas, nivel, ligera, soltar }) {
  const X = { donde: im, tallas, nivel, ligera, soltar };
  await Promise.all([talla(X, 'i_piedad', 'tripo-piedad', { piel: [0.6, 0.53, 0.47], env: 0.28, mate: 1 }), talla(X, 'i_piedadcara', 'tripo-piedad-cara', { piel: [0.68, 0.57, 0.5], env: 0.35, mate: 0.5 }), talla(X, 'i_piedadcristo', 'tripo-piedad-cristo', { piel: [0.6, 0.53, 0.47], env: 0.12, mate: 1 })]);
  const oro = materialImagen('amor', COLOR_RESUCITADO.amor); soltar.push(oro);
  const c = cuelga(im, tallas.get('a_corona'), oro, nivel); c.position.set(...CORONA.sitio); c.rotation.set(...CORONA.vuelco, 'YXZ'); c.scale.setScalar(CORONA.k);
  const q = tallas.get('a_rafaga'), r = cuelga(im, q, oro, nivel); q[0].computeBoundingBox(); const m = q[0].boundingBox.getCenter(r.position.clone()); r.rotation.set(...RAFAGA.vuelco, 'YXZ'); r.scale.setScalar(RAFAGA.k); m.multiplyScalar(-RAFAGA.k).applyQuaternion(r.quaternion); r.position.set(...RAFAGA.centro).add(m);
}
