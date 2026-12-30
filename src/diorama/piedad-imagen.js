// La Piedad en su trono: el grupo entero, generado con Tripo a partir de una lámina propia, y la máscara de cada rostro fundida sobre él; corona y ráfaga van aparte.
import { talla, cuelga } from './tallas-tripo.js';
import { materialImagen } from './imagen-material.js';
import { COLOR_RESUCITADO } from './resucitado-imagen-datos.js';
const CORONA = { sitio: [0.055, 1.416, -0.150], vuelco: [0.263, 0.56, -0.277], k: 1.26 };
export async function imagen({ im, tallas, nivel, ligera, soltar }) {
  const X = { donde: im, tallas, nivel, ligera, soltar };
  await Promise.all([talla(X, 'i_piedad', 'tripo-piedad', { piel: [0.6, 0.53, 0.47], env: 0.28, mate: 1 }), talla(X, 'i_piedadcara', 'tripo-piedad-cara', { piel: [0.68, 0.57, 0.5], env: 0.35, mate: 0.5 }), talla(X, 'i_piedadcristo', 'tripo-piedad-cristo', { piel: [0.6, 0.53, 0.47], env: 0.12, mate: 1 })]);
  const oro = materialImagen('amor', COLOR_RESUCITADO.amor); soltar.push(oro);
  for (const k of ['a_corona', 'a_rafaga']) { const a = cuelga(im, tallas.get(k), oro, nivel); a.position.set(...CORONA.sitio); a.rotation.set(...CORONA.vuelco, 'YXZ'); a.scale.setScalar(CORONA.k); if (k === 'a_rafaga') a.translateZ(-0.11); }
}
