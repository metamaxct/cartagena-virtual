// La Entrada en Jerusalén: Jesús en la burra, el hebreo con el niño y la mujer que tiende su manto, generados con Tripo a partir de láminas propias. El pollino, la palma y las potencias van aparte.
import * as T from '../../vendor/three.module.js';
import { SITIO } from './ramos-trono.js';
import { talla, cuelga } from './tallas-tripo.js';
import { materialImagen } from './imagen-material.js';
import { COLOR_RESUCITADO } from './resucitado-imagen-datos.js';
const { PI } = Math;
export const TALLA = { jesus: 1.1, hombre: 1, mujer: 1 }, POTENCIAS = { sitio: [0.183, 1.915, 0.018], vuelco: [0.05, -1.25, 0], k: 0.84 };
export async function imagen({ donde, ea, tallas, nivel, ligera, soltar, obra, fino, palma }) {
  const grupo = ([x, y, z, g = 0], k) => { const q = new T.Group(); q.position.set(x, y, z); q.rotation.y = g; q.scale.setScalar(k); donde.add(q); return { donde: q, tallas, nivel, ligera, soltar }; };
  const J = grupo([...SITIO.jesus, PI / 2], TALLA.jesus), H = grupo(SITIO.hombre, TALLA.hombre), M = grupo(SITIO.mujer, TALLA.mujer), piel = [0.7, 0.57, 0.46];
  await Promise.all([talla(J, 'i_jesus', 'tripo-ramos-jesus', { piel }), talla(J, 'i_jesuscara', 'tripo-ramos-jesuscara', { piel, env: 0.5 }), talla(H, 'i_hebreo', 'tripo-ramos-hebreo', { piel }), talla(M, 'i_hebrea', 'tripo-ramos-hebrea', { piel })]);
  const oro = materialImagen('resucitado', COLOR_RESUCITADO.resucitado); soltar.push(oro); const p = cuelga(J.donde, tallas.get('a_potencias'), oro, nivel); p.position.set(...POTENCIAS.sitio); p.rotation.set(...POTENCIAS.vuelco, 'YXZ'); p.scale.setScalar(POTENCIAS.k);
  // La palma nace en el puño, a lo largo de la vara
  const rama = obra((O) => palma(O, fino), H.donde); rama.position.set(-0.226, 0.9, 0.2235); rama.rotation.set(0, 2.36, -0.106, 'ZYX'); rama.scale.setScalar(0.88);
  ea.pon('ra_pollino', ...SITIO.pollino, { fijo: 0, escala: 0.9, fase: 0 });
}
