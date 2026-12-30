// La Piedad en su trono: el grupo y las dos cabezas, generados con Tripo a partir de láminas propias; corona y ráfaga van aparte.
import * as T from '../../vendor/three.module.js';
import { painted } from './pintura.js';
import { PANO_PUREZA } from './piedad-pano.js';
import { talla, cuelga } from './tallas-tripo.js';
import { materialImagen } from './imagen-material.js';
import { COLOR_RESUCITADO } from './resucitado-imagen-datos.js';
const CORONA = { sitio: [0.049, 1.385, -0.245], vuelco: [0.05, 0.36, -0.28], k: 1.3 };
// Paño de pureza de lino, aparte de la talla: da la vuelta a las caderas y cae por delante sobre el manto
function pureza(soltar) {
  const { filas: a, columnas: b, p, luz } = PANO_PUREZA, uv = [], idx = [], g = new T.BufferGeometry(); for (let i = 0; i < a; i++) for (let j = 0; j < b; j++) { uv.push(i / 56, j / 48); if (i + 1 < a && j + 1 < b) { const k = i * b + j; idx.push(k, k + b, k + 1, k + 1, k + b, k + b + 1); } }
  g.setAttribute('position', new T.Float32BufferAttribute(p.map((v) => v / 1e4), 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setAttribute('aDet', new T.BufferAttribute(new Uint8Array(a * b * 4).map((_, i) => (i % 4 === 3 ? 255 : 70 + luz[i >> 2] * 1.7)), 4, true)); g.setIndex(idx); g.computeVertexNormals();
  const m = painted({ color: new T.Color(0xa99c82), strokes: 2.4, tone: 0.16, bump: 0.35, rough: 0.82, side: T.DoubleSide }); soltar.push(m); const q = new T.Mesh(g, m); q.castShadow = q.receiveShadow = true; return q;
}
export async function imagen({ im, tallas, nivel, ligera, soltar }) {
  const X = { donde: im, tallas, nivel, ligera, soltar };
  await Promise.all([talla(X, 'i_piedad', 'tripo-piedad', { piel: [0.6, 0.53, 0.47], env: 0.28, mate: 1 }), talla(X, 'i_piedadcara', 'tripo-piedad-cara', { piel: [0.68, 0.57, 0.5], env: 0.35, mate: 0.5 }), talla(X, 'i_piedadcristo', 'tripo-piedad-cristo', { piel: [0.6, 0.53, 0.47], env: 0.12, mate: 1 })]);
  im.add(pureza(soltar));
  const oro = materialImagen('amor', COLOR_RESUCITADO.amor); soltar.push(oro);
  for (const k of ['a_corona', 'a_rafaga']) { const a = cuelga(im, tallas.get(k), oro, nivel); a.position.set(...CORONA.sitio); a.rotation.set(...CORONA.vuelco, 'YXZ'); a.scale.setScalar(CORONA.k); if (k === 'a_rafaga') a.translateZ(-0.11); }
}
