// Montaje del Gran Hotel de 1916: la esquina con su cúpula, la plazuela y, por detrás, las habitaciones en sección.
import * as T from '../../vendor/three.module.js';
import { unpack } from './piezas.js';
import { Obra, dice } from './obra.js';
import { elenco } from './elenco.js';
import { painted } from './pintura.js';
import { prototipos } from './palacio-kit.js';
import { REPETIDAS, materiales, base, fachadas, rotonda, entrada, traseras, interior, plazuela, pie } from './hotel-obra.js';
import { construir } from './hotel-escena.js';
import { sonidos } from './hotel-sonido.js';
import { ficha } from './hotel-ficha.js';
import { contorno, macizo, vistas, luz, libre, salas, detras, PUNTA } from './hotel-datos.js';
export { luz };
export const recursos = ['hotel', 'mayor', 'palacio-figuras', 'palacio-adornos'].map((n) => `./assets/dioramas/${n}.bin.gz`);
const respiro = () => new Promise((r) => setTimeout(r, 0));

export async function crear({ nivel, leer, avisar }) {
  const uT = { value: 6 }, escena = new T.Group(), soltar = [], rnd = dice(1916), ligera = nivel === 'ligera', lod = { alta: 1, media: 0.62, ligera: 0.36 }[nivel], densidad = { alta: 1, media: 0.75, ligera: 0.5 }[nivel], tallas = new Map(), sala = { ...salas.medianera, abierta: false };
  avisar('Desembalando las figuras…'); for (const u of recursos) { for (const [k, l] of unpack(await leer(u))) if (!tallas.has(k)) tallas.set(k, l); await respiro(); }
  avisar('Levantando la esquina…'); const mats = materiales(uT); mats.sabana = painted({ color: new T.Color(1.55, 1.52, 1.44), strokes: 0.6, tone: 0.25, rough: 0.85, side: T.DoubleSide });
  const geo = (fn) => { const o = new Obra(), g = new T.Group(); fn(o); o.meshes(mats, g); return g.children[0].geometry; };
  for (const [n, [, fn]] of Object.entries(REPETIDAS)) tallas.set(n, [geo((o) => fn(o, 1)), geo((o) => fn(o, 0))]); for (const [n, l] of prototipos()) tallas.set(n, l);
  let A; Obra.sencilla = ligera; try { A = base(escena, { nivel }); for (const f of [fachadas, rotonda, entrada, traseras, interior, plazuela, pie]) { f(A); await respiro(); } } finally { Obra.sencilla = false; }
  Obra.junta(A.O, A.dentro.O, A.capa.O); A.O.meshes(mats, escena); for (const c of [A.dentro, A.capa]) { c.O.meshes(mats, c.g); escena.add(c.g); } soltar.push(...A.fuera); await respiro();
  const E = elenco({ tallas, escena, uT, lod, rnd }), Ei = elenco({ tallas, escena: A.dentro.g, uT, lod, rnd }), Ec = elenco({ tallas, escena: A.capa.g, uT, lod, rnd }), todos = [E, Ei, Ec], vis = (l) => (ligera ? l.map((v) => v * 0.6) : l);
  for (const [e, piezas] of [[E, A.piezas], [Ei, A.dentro.piezas], [Ec, A.capa.piezas]]) for (const [k, l] of Object.entries(piezas)) if (tallas.has(k)) e.repetir(k, l, mats[REPETIDAS[k]?.[0] || 'piedraC'], vis(/^f_/.test(k) ? [14, 45] : [20, 70]), { radio: 1.2 }); else console.warn('sin talla', k);
  // Reflejo cálido del cielo por el lado del corte, que siempre queda a la sombra; no arroja sombras
  const contra = new T.DirectionalLight(0xffd9b0, 1.15); contra.position.set(60, 34, -52); contra.target.position.set(0, 10, -12); escena.add(contra, contra.target);
  const dato = { auto: [0, 1, 8], coche: [0, 1, 12], cabina: [0, 1, 0], trote: 0 }; await construir({ tallas, mats, escena, dentro: A.dentro.g, uT, E, Ei, rnd, dato, densidad, ligera, fino: A.fino, veleta: A.veleta, tendedero: A.tendedero, respiro, avisar });
  const frustum = new T.Frustum(), mv = new T.Matrix4();
  return {
    sonidos: sonidos(dato, () => dato.trote), get tiempo() { return uT.value; }, escena, vistas, ficha, capas: { dentro: A.dentro, medianera: A.capa }, actores: todos.flatMap((e) => e.actores), bandadas: todos.flatMap((e) => e.bandadas), andantes: E.andantes, quietos: E.quietos, libre,
    macizo: (x, z) => macizo(x, z, sala.abierta), salas: { medianera: sala }, boton: { texto: 'Tapar el interior', quita: true }, limites: { x: [-26, 20], y: [0, 36], z: [-31, 17], borde: [-27, 21, -31.5, 17], lejos: 170 }, radio: 44, silueta: [...contorno.flatMap(([x, z]) => [[x, -5, z], [x, 6, z]]), [0, PUNTA + 0.6, 0]], centro: new T.Vector3(-3, 9, -7),
    // Las habitaciones sólo se dibujan cuando la cámara está de su lado y no las tapa la medianera
    actualiza(dt, c) { const t = (uT.value += dt); A.capa.g.visible = sala.abierta; A.dentro.g.visible = !sala.abierta && detras(c.position); mv.multiplyMatrices(c.projectionMatrix, c.matrixWorldInverse); frustum.setFromProjectionMatrix(mv); for (const e of todos) e.actualiza(t, c, frustum); },
    dispose() { for (const e of todos) e.dispose(); for (const m of Object.values(mats)) { m.userData?.mapa?.dispose(); m.dispose?.(); } for (const s of soltar) s.dispose?.(); escena.traverse((o) => { if (o.isMesh && o.geometry) o.geometry.dispose(); }); },
  };
}
