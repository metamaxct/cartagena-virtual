// Montaje de las Puertas del Muelle hacia 1899: obra, barcos, gente y capa que se levanta sobre los pasos y el cuerpo de guardia.
import * as T from '../../vendor/three.module.js';
import { unpack } from './piezas.js';
import { Obra, dice } from './obra.js';
import { taller } from './orden.js';
import { elenco } from './elenco.js';
import { materiales, base, terreno, laPuerta, muralla, lasCasas, mobiliario, pie } from './puertas-obra.js';
import { REPETIDAS, talla, edificios, elQuiosco, mercancias, gruaFija, mastil, puestosPlaza } from './puertas-muelle.js';
import { velero, laud, bote } from './puertas-barcos.js';
import { construir } from './puertas-escena.js';
import { sonidos } from './puertas-sonido.js';
import { ficha } from './puertas-ficha.js';
import { AGUA, contorno, macizo, salas, vistas, luz, libre, falucho, botes } from './puertas-datos.js';
export { luz };
export const recursos = ['puertas', 'palacio-figuras', 'palacio-adornos'].map((n) => `./assets/dioramas/${n}.bin.gz`);
const respiro = () => new Promise((r) => setTimeout(r, 0));

export async function crear({ nivel, leer, avisar }) {
  const uT = { value: 6 }, uBote = { value: new T.Vector3() }, escena = new T.Group(), soltar = [], rnd = dice(1899), ligera = nivel === 'ligera', lod = { alta: 1, media: 0.62, ligera: 0.36 }[nivel], densidad = { alta: 1, media: 0.75, ligera: 0.5 }[nivel], abierta = Object.fromEntries(Object.entries(salas).map(([k, s]) => [k, { ...s, abierta: false }]));
  avisar('Desembalando las figuras…'); const tallas = new Map(); for (const u of recursos) { for (const [k, l] of unpack(await leer(u))) if (!tallas.has(k)) tallas.set(k, l); await respiro(); }
  avisar('Labrando la puerta…'); const mats = materiales(uT, uBote), geo = (fn) => { const o = new Obra(), g = new T.Group(); fn(o); o.meshes(mats, g); return g.children[0].geometry; };
  for (const n of Object.keys(REPETIDAS)) tallas.set(n, talla(n, geo));
  let A; const naves = [], barca = { g: new T.Group() }; Obra.sencilla = ligera;
  try {
    A = base(escena, { nivel }); for (const f of [terreno, laPuerta, muralla, lasCasas]) { f(A); await respiro(); } avisar('Llenando el muelle…'); for (const f of [mobiliario, edificios, elQuiosco, mercancias, gruaFija, mastil, puestosPlaza, pie]) f(A); await respiro();
    Obra.junta(A.O, A.capa.R); A.O.meshes(mats, escena); A.capa.R.meshes(mats, A.capa.g); escena.add(A.capa.g); await respiro();
    const enPiezas = (g, fn) => { const piezas = {}, k0 = A.k; A.k = { ...A.k, ...taller(A.O, piezas, A.rnd, A.det) }; const p0 = A.pon; A.pon = (n, x, y, z, yaw = 0, s = 1, sy = s) => A.k.poner(n, x, y, z, yaw, s, sy, s); fn(); A.k = k0; A.pon = p0; A.O.meshes(mats, g); escena.add(g); return piezas; };
    for (const [k, x, z, yaw, c] of [['falucho', falucho.x, falucho.z, falucho.yaw, 0], ...botes]) { const g = new T.Group(), piezas = enPiezas(g, () => A.O.at(x, AGUA, z, yaw, () => (k === 'falucho' ? velero(A) : k === 'bote' ? bote(A, c) : laud(A, c, { suelta: k === 'velero' })))); naves.push({ k, x, z, yaw, g, piezas }); }
    enPiezas(barca.g, () => bote(A, 3, { remos: false }));
  } finally { Obra.sencilla = false; }
  soltar.push(...A.fuera);
  const reparto = (donde) => elenco({ tallas, escena: donde, uT, lod, rnd }), E = reparto(escena), todos = [E], vis = (l) => (ligera ? l.map((v) => v * 0.6) : l);
  const repite = (e, piezas) => { for (const [k, l] of Object.entries(piezas)) if (tallas.has(k)) e.repetir(k, l, mats[REPETIDAS[k]?.[0] || (k === 'q_escudo' ? 'labrada' : 'tallaLibre')], k === 'q_escudo' ? [90, 220] : vis([14, 45]), { radio: 1.2 }); else console.warn('sin talla', k); };
  repite(E, A.piezas); const Ec = elenco({ tallas, escena: A.capa.g, uT, lod, rnd }); todos.push(Ec); repite(Ec, A.capa.piezas); for (const n of naves) { n.E = reparto(n.g); todos.push(n.E); repite(n.E, n.piezas); }
  // Quien va dentro de un grupo que se mueve mide la distancia a la cámara desde el mundo, no desde su grupo
  const camara = { p: new T.Vector3(), zoom: 1 }, w = new T.Vector3(), lejos = (a) => { const d = a.detalle.bind(a); return () => d(a.g.getWorldPosition(w).distanceTo(camara.p) > 17 * camara.zoom ? 1 : 0); }, dato = { carro: [3, 1, 2], barca: [2, 0, 23] };
  const { humo } = await construir({ A, tallas, mats, escena, uT, uBote, nivel, naves, barca, E, reparto, rnd, soltar, avisar, respiro, densidad, dato, lejos, pisoQuiosco: 0.16, util: (o) => taller(o, {}, rnd, A.det) });
  for (const n of naves) for (const a of n.E.actores) a.detalle = lejos(a);
  const frustum = new T.Frustum(), mv = new T.Matrix4(), estado = () => Object.fromEntries(Object.entries(abierta).map(([k, s]) => [k, s.abierta]));
  return {
    sonidos: sonidos(dato), get tiempo() { return uT.value; }, escena, vistas, ficha, capas: { techo: A.capa }, actores: todos.flatMap((e) => e.actores), bandadas: todos.flatMap((e) => e.bandadas), andantes: E.andantes, quietos: E.quietos, libre,
    macizo: (x, z) => macizo(x, z, estado()), salas: abierta, boton: { texto: 'Levantar la cubierta', quita: true }, limites: { x: [-44, 44], y: [0, 18], z: [-30, 28], borde: [-46, 46, -32, 30], lejos: 170 }, radio: 56, silueta: contorno.flatMap(([x, z]) => [[x, -5, z], [x, 17, z]]), centro: new T.Vector3(0, 2, 0),
    cubre() { A.capa.g.visible = !Object.values(abierta).some((s) => s.abierta); },
    actualiza(dt, c) { const t = (uT.value += dt); mv.multiplyMatrices(c.projectionMatrix, c.matrixWorldInverse); frustum.setFromProjectionMatrix(mv); camara.p.copy(c.position); camara.zoom = lod * Math.min(1.6, 40 / c.fov); for (const e of todos) e.actualiza(t, c, frustum); },
    dispose() { for (const e of todos) e.dispose(); humo.dispose(); for (const m of Object.values(mats)) m.dispose?.(); for (const s of soltar) s.dispose?.(); escena.traverse((o) => { if (o.isMesh && o.geometry) o.geometry.dispose(); }); },
  };
}
