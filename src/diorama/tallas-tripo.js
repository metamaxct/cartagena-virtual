// Una imagen de los tronos: cada pieza con su lámina de color y sus calidades según la distancia.
import * as T from '../../vendor/three.module.js';
import { materialTalla, mapaDe } from './talla-textura.js';
const pasos = { ligera: [9, 30], media: [4, 12, 34], alta: [6, 15, 40] };
export const cuelga = (donde, niveles, mat, nivel) => { const lo = new T.LOD(); niveles.forEach((q, i) => { const m = new T.Mesh(q, mat); m.castShadow = m.receiveShadow = true; lo.addLevel(m, [0, ...pasos[nivel]][i] ?? 60, 0.06); }); donde.add(lo); return lo; };
export async function talla({ donde, tallas, nivel, ligera, soltar }, nombre, lamina, op = {}) {
  const mapa = await mapaDe(`./assets/dioramas/${lamina}${ligera ? '-ligera' : ''}.webp`), mat = materialTalla(mapa, { cuello: -9, env: 0.6, deFrente: true, key: 'talla_' + nombre, ...op }); soltar.push(mapa, mat);
  return cuelga(donde, tallas.get(nombre), mat, nivel);
}
