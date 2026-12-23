// Montaje de la Calle Mayor hacia 1916: tres fachadas célebres, los comercios abiertos y las casas de enfrente en una capa aparte.
import * as T from '../../vendor/three.module.js';
import { unpack } from './piezas.js';
import { Obra, dice } from './obra.js';
import { elenco } from './elenco.js';
import { prototipos } from './palacio-kit.js';
import { REPETIDAS, materiales, base, laCalle, cervantes, casino, vecina, llagostera, medianeras, comercios, casasEnfrente, pie } from './mayor-obra.js';
import { construir } from './mayor-escena.js';
import { sonidos } from './mayor-sonido.js';
import { ficha } from './mayor-ficha.js';
import { contorno, macizo, vistas, luz, libre, salas, enLaCalle } from './mayor-datos.js';
export { luz };
export const recursos = ['mayor', 'palacio-figuras', 'palacio-adornos'].map((n) => `./assets/dioramas/${n}.bin.gz`);
const respiro = () => new Promise((r) => setTimeout(r, 0));

export async function crear({ nivel, leer, avisar }) {
  const uT = { value: 6 }, escena = new T.Group(), soltar = [], rnd = dice(1916), ligera = nivel === 'ligera', lod = { alta: 1, media: 0.62, ligera: 0.36 }[nivel], densidad = { alta: 1, media: 0.75, ligera: 0.5 }[nivel], tallas = new Map(), sala = { ...salas.enfrente, abierta: false };
  avisar('Desembalando las figuras…'); for (const u of recursos) { for (const [k, l] of unpack(await leer(u))) if (!tallas.has(k)) tallas.set(k, l); await respiro(); }
  avisar('Levantando fachadas…'); const mats = materiales(uT), geo = (fn) => { const o = new Obra(), g = new T.Group(); fn(o); o.meshes(mats, g); return g.children[0].geometry; };
  for (const [n, [, fn]] of Object.entries(REPETIDAS)) tallas.set(n, [geo((o) => fn(o, 1)), geo((o) => fn(o, 0))]); for (const [n, l] of prototipos()) tallas.set(n, l);
  let A; Obra.sencilla = ligera; try { A = base(escena, { nivel }); for (const f of [laCalle, cervantes, casino, vecina, llagostera, medianeras, comercios, casasEnfrente, pie]) { f(A); await respiro(); } } finally { Obra.sencilla = false; }
  Obra.junta(A.O, A.capa.R); A.O.meshes(mats, escena); A.capa.R.meshes(mats, A.capa.g); escena.add(A.capa.g); soltar.push(...A.fuera); await respiro();
  const E = elenco({ tallas, escena, uT, lod, rnd }), Ec = elenco({ tallas, escena: A.capa.g, uT, lod, rnd }), todos = [E, Ec], vis = (l) => (ligera ? l.map((v) => v * 0.6) : l);
  for (const [e, piezas] of [[E, A.piezas], [Ec, A.capa.piezas]]) for (const [k, l] of Object.entries(piezas)) if (tallas.has(k)) e.repetir(k, l, mats[REPETIDAS[k]?.[0] || 'piedraC'], vis(/^f_/.test(k) ? [14, 45] : [22, 75]), { radio: 1.2 }); else console.warn('sin talla', k);
  const dato = { carreton: [0, 0.6, 2.6], nina: [21, 0.4, 2.5] }; await construir({ tallas, mats, escena, E, rnd, dato, densidad, ligera, respiro, avisar });
  const frustum = new T.Frustum(), mv = new T.Matrix4(); let abajo = false;
  return {
    sonidos: sonidos(dato), get tiempo() { return uT.value; }, escena, vistas, ficha, capas: { enfrente: A.capa }, actores: todos.flatMap((e) => e.actores), bandadas: todos.flatMap((e) => e.bandadas), andantes: E.andantes, quietos: E.quietos, libre,
    macizo: (x, z) => macizo(x, z, sala.abierta), salas: { enfrente: sala }, boton: { texto: 'Poner las casas de enfrente', quita: true }, limites: { x: [-34, 34], y: [0, 18], z: [-12, 19], borde: [-34.6, 34.6, -12.6, 19.1], lejos: 160 }, radio: 44, silueta: contorno.flatMap(([x, z]) => [[x, -5, z], [x, 16, z]]), centro: new T.Vector3(0, 4, 3),
    // Las casas de enfrente se ven cuando las pide el botón y también al bajar la cámara a la calle
    actualiza(dt, c) { const t = (uT.value += dt); abajo = enLaCalle(c.position, abajo ? 0.4 : 0); A.capa.g.visible = abajo || sala.abierta; mv.multiplyMatrices(c.projectionMatrix, c.matrixWorldInverse); frustum.setFromProjectionMatrix(mv); for (const e of todos) e.actualiza(t, c, frustum); },
    dispose() { for (const e of todos) e.dispose(); for (const m of Object.values(mats)) { m.userData?.mapa?.dispose(); m.dispose?.(); } for (const s of soltar) s.dispose?.(); escena.traverse((o) => { if (o.isMesh && o.geometry) o.geometry.dispose(); }); },
  };
}
