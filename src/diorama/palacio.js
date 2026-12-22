// Montaje del Palacio Consistorial hacia 1908, al anochecer.
import * as T from '../../vendor/three.module.js';
import { unpack } from './piezas.js';
import { Obra, dice } from './obra.js';
import { materiales } from './palacio-materiales.js';
import { kit, prototipos, REPETIDAS } from './palacio-kit.js';
import { TALLAS } from './palacio-tallas.js';
import { elenco } from './elenco.js';
import { sonidos, ponTiempo } from './palacio-sonido.js';
import { ficha } from './palacio-ficha.js';
import { contorno, macizo, planta, salas, vistas } from './palacio-datos.js';
export const recursos = ['./assets/dioramas/palacio-adornos.bin.gz', './assets/dioramas/palacio-figuras.bin.gz'];
// Hora azul: sol recién puesto, faroles encendidos y ventanas con luz.
export const luz = {
  sol: [0xffb863, 1.75], relleno: [0x6f82e0, 0x8a6250, 0.68], rebote: [0x5a78ff, 0.55], entorno: 0.6,
  cielo: { tonos: [[0.34, 0.085, 0.085], [0.028, 0.036, 0.21], [0.003, 0.01, 0.075], [0.3, 0.085, 0.13], [0.022, 0.024, 0.12]], mesa: [[0.012, 0.009, 0.02], [0.034, 0.022, 0.062]], estrellas: 0.8 },
  acabado: { bruma: [0.16, 0.13, 0.26], sombra: [0.2, 0.15, 0.24] },
};
const PARTES = ['envolvente', 'plaza-fachada', 'costados', 'cupulas', 'escalera', 'despacho', 'plaza', 'gente'];
const respiro = () => new Promise((r) => setTimeout(r, 0));
export async function crear({ nivel, leer, avisar }) {
  const uT = { value: 0 }, escena = new T.Group(), lod = { alta: 1, media: 0.62, ligera: 0.36 }[nivel], det = { alta: 1, media: 0.7, ligera: 0.4 }[nivel], densidad = { alta: 1, media: 0.75, ligera: 0.5 }[nivel], soltar = [], reloj = [];
  avisar('Desembalando las figuras…'); const tallas = prototipos();
  for (const u of recursos) { try { for (const [n, l] of unpack(await leer(u))) tallas.set(n, l); } catch (e) { console.warn('sin tallas', u, e.message); } } await respiro();
  avisar('Levantando el palacio…'); const mats = materiales(uT), E = elenco({ tallas, escena, uT, lod, rnd: dice(1908) }), techos = new T.Group(); escena.add(techos); const REP = { ...REPETIDAS, ...TALLAS }, abierta = Object.fromEntries(Object.entries(salas).map(([n, s]) => [n, { ...s, abierta: false }])), tapas = [techos], faltan = new Set();
  // Resplandor de los faroles sobre las fachadas: pocas luces, sin sombra y de alcance corto.
  const foco = (x, y, z, f, r, hex = 0xffa448) => { const l = new T.PointLight(hex, f, r, 1.6); l.position.set(x, y, z); escena.add(l); return l; };
  if (nivel !== 'ligera') for (const [x, y, z, f, r] of [[-19, 5, 6, 80, 27], [19, 5, 6, 80, 27], [0, 9.4, 8, 80, 21], [-37, 6, -4, 95, 24], [-24, 5, -31, 85, 32], [30, 5, -27, 100, 32]]) foco(x, y, z, f, r);
  // En calidad ligera hay una sola luz, que alumbra la fachada o el despacho según dónde se mire.
  const unica = nivel === 'ligera' ? foco(0, 9.4, 8, 80, 21) : null, sala = new T.Vector3(-26.5, 8.6, -7.6);
  const dato = { coche: [-12, 1, 17], auto: [14, 1, 19], trote: 1 }; // lo que la escena cuenta al sonido
  const fondos = [], grupos = {}, oculta = [['escalera', new T.Vector3(0, 5, -6), 46], ['despacho', new T.Vector3(-28, 8, -8), 34]]; // interiores que de lejos no se ven
  Obra.sencilla = nivel === 'ligera';
  try {
  const quiero = globalThis.PALACIO_SOLO || PARTES;
  for (const [i, n] of quiero.entries()) {
    let m; try { m = await import(`./palacio-${n}.js`); } catch (e) { console.warn('sin parte', n, e.message); continue; }
    const pon = (padre, semilla) => { const O = new Obra(), piezas = {}, k = kit(O, piezas, det, semilla); return { O, k, piezas, cierra() { O.meshes(mats, padre); for (const [n, l] of Object.entries(piezas)) { const r = REP[n]; if (!tallas.has(n) || !r) { faltan.add(n); continue; } const b = E.repetir(n, l, typeof r[0] === 'string' ? mats[r[0]] : r[0], r[1], r[2]); if (padre !== escena) padre.add(...b.mallas); } } }; };
    // ctx.O/k: lo que siempre se ve. ctx.techo.O/k: lo que se levanta al quitar los tejados.
    // Cada parte en su grupo; las luces quedan siempre en la escena, porque cambiar su número obliga a recompilar los materiales.
    const G = new T.Group(); G.name = n; escena.add(G); grupos[n] = G; const fijo = pon(G, 1900 + i * 7), techo = pon(techos, 1950 + i * 7);
    const r = m.construir({ T, O: fijo.O, k: fijo.k, techo: { O: techo.O, k: techo.k, grupo: techos }, mats, grupo: G, E, tallas, nivel, det, densidad, fino: det > 0.5, uT, reloj, soltar, REPETIDAS: REP, abierta, grupos, dato }) || {};
    if (r.tapa) tapas.push(r.tapa); fijo.cierra(); techo.cierra(); const luces = []; G.traverse((o) => o.isLight && luces.push(o)); if (luces.length) escena.add(...luces); await respiro();
  }
  } finally { Obra.sencilla = false; }
  // De lejos, con los interiores ocultos, un fondo cálido hace de luz tras la puerta y los ventanales de la torre.
  const brillo = new T.MeshBasicMaterial({ color: new T.Color(0.5, 0.25, 0.09), side: T.DoubleSide }), P = planta.punta; soltar.push(brillo); brillo.userData.noShadow = true;
  const fondo = (n, geo, x, y, z) => { if (!grupos[n]) return; const m = new T.Mesh(geo, brillo); m.position.set(x, y, z); escena.add(m); fondos.push([grupos[n], m]); };
  fondo('escalera', new T.PlaneGeometry(4.4, 4.2), 0, 2.95, -1.5); fondo('despacho', new T.CylinderGeometry(3.3, 3.3, 4.4, 24, 1, true, P.a0, P.a1 - P.a0), P.x, 8.6, P.z);
  if (faltan.size) console.warn('piezas que faltan:', [...faltan].join(' '));
  const frustum = new T.Frustum(), mv = new T.Matrix4(), S = Object.values(abierta);
  return {
    get tiempo() { return uT.value; }, escena, vistas, ficha, E, sonidos: sonidos(dato, () => dato.trote),
    macizo: (x, z) => macizo(x, z, S.some((s) => s.abierta)), salas: abierta, boton: { texto: 'Quitar tejados', quita: true },
    limites: { x: [-48, 39], y: [0.3, 27], z: [-55, 26], borde: [-51.5, 42.5, -58.5, 29.5], lejos: 190 }, radio: 66, silueta: [...contorno.flatMap(([x, z]) => [[x, -4, z], [x, 3, z]]), [0, 30, -8.4], [-28, 26.6, -8]], centro: new T.Vector3(-4, 4, -14),
    cubre() { const v = !S.some((s) => s.abierta); for (const t of tapas) t.visible = v; },
    actualiza(dt, camara) { const t = (uT.value += dt); ponTiempo(t); const abre = S.some((s) => s.abierta); for (const [n, p, d] of oculta) if (grupos[n]) grupos[n].visible = abre || camara.position.distanceTo(p) < d; if (unica) { const s = camara.position.distanceTo(sala) < 9; unica.position.set(...(s ? [-26, 9.7, -7.6] : [0, 9.4, 8])); unica.intensity = s ? 26 : 80; } for (const [g, m] of fondos) m.visible = !g.visible; for (const f of reloj) f(t, camara); mv.multiplyMatrices(camara.projectionMatrix, camara.matrixWorldInverse); frustum.setFromProjectionMatrix(mv); E.actualiza(t, camara, frustum); },
    dispose() { E.dispose(); for (const x of soltar) x.dispose?.(); escena.traverse((o) => { if (o.isMesh && !o.isInstancedMesh) o.geometry.dispose(); }); for (const l of tallas.values()) for (const g of l) g.dispose(); for (const m of Object.values(mats)) m.dispose(); },
  };
}
