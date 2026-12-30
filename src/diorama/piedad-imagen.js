// La Piedad en su trono: el grupo y las dos cabezas, generados con Tripo a partir de láminas propias; corona y ráfaga van aparte.
import { talla, cuelga } from './tallas-tripo.js';
import { materialImagen } from './imagen-material.js';
import { COLOR_RESUCITADO } from './resucitado-imagen-datos.js';
const CORONA = { sitio: [0.049, 1.385, -0.245], vuelco: [0.05, 0.36, -0.28], k: 1.3 };
export async function imagen({ im, tallas, nivel, ligera, soltar }) {
  const X = { donde: im, tallas, nivel, ligera, soltar };
  await Promise.all([talla(X, 'i_piedad', 'tripo-piedad', { piel: [0.6, 0.53, 0.47], env: 0.28, mate: 1 }), talla(X, 'i_piedadcara', 'tripo-piedad-cara', { piel: [0.68, 0.57, 0.5], env: 0.35, mate: 0.5 }), talla(X, 'i_piedadcristo', 'tripo-piedad-cristo', { piel: [0.6, 0.53, 0.47], env: 0.3, mate: 0.6 })]);
  const oro = materialImagen('amor', COLOR_RESUCITADO.amor); soltar.push(oro);
  for (const k of ['a_corona', 'a_rafaga']) { const a = cuelga(im, tallas.get(k), oro, nivel); a.position.set(...CORONA.sitio); a.rotation.set(...CORONA.vuelco, 'YXZ'); a.scale.setScalar(CORONA.k); if (k === 'a_rafaga') a.translateZ(-0.11); }
}
