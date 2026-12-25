// Montaje de El Encuentro: la plaza, el palacio, los tres tronos y su gente.
import * as T from '../../vendor/three.module.js';
import { unpack } from './piezas.js';
import { Obra, dice } from './obra.js';
import { elenco } from './elenco.js';
import { REPETIDAS, prototipos } from './palacio-kit.js';
import { materiales, base, terreno, elPalacio, vecinos, casaEsquina, jardines, pie } from './encuentro-obra.js';
import { materialesTrono } from './encuentro-tronos.js';
import { sonidos } from './encuentro-sonido.js';
import { ficha } from './encuentro-ficha.js';
import { construir } from './encuentro-escena.js';
import { tronos, falta, contorno, macizo, vistas, luz as noche, libre } from './encuentro-datos.js';
import { painted } from './pintura.js';
import { cieloNoche, Revelado } from './foto.js';
import { modo } from './foto-materiales.js';
import { FLORES, talla } from './flores.js';
import { sueltaBordado } from './bordado.js';
// Única maqueta con revelado de fotografía en vez del acabado de lámina
export const luz = { ...noche, foto: { cielo: cieloNoche, acabado: Revelado, reflejo: [0.6, 3.3, -3.4], entorno: 1 } };
const IMAGENES = ['tripo-nazareno', 'tripo-dolorosa', 'tripo-sanjuan'].map((n) => ['', '-fino'].map((s) => `./assets/dioramas/${n}${s}.bin.gz`)); // la talla fina sólo se baja en calidad media y alta
export const recursos = [...['encuentro', 'palacio-adornos'].map((n) => `./assets/dioramas/${n}.bin.gz`), ...IMAGENES.map((l) => l[0])], finos = IMAGENES.map((l) => l[1]);
// Lo encendido, en proporción a lo que alumbra: así el objetivo lo quema y le saca halo
const BRILLO = { tulipaE: 0.5, velaE: 9, hachoteE: 5.5, movilE: 0.9, farolS: 3.4, globo: 3, esfera: 4, ventanaM: 0.8, ventanaS: 0.42, caladoN: 0.1, caladoD: 0.09, caladoJ: 0.12 };
const respiro = () => new Promise((r) => setTimeout(r, 0));

export async function crear(op) { painted.foto = modo; try { return await montar(op); } finally { painted.foto = null; } }
async function montar({ nivel, leer, avisar }) {
  const uT = { value: 6 }, escena = new T.Group(), soltar = [], rnd = dice(2026), ligera = nivel === 'ligera', lod = { alta: 1, media: 0.62, ligera: 0.36 }[nivel];
  avisar('Desembalando las figuras…'); const tallas = prototipos(); for (const k of Object.keys(FLORES)) tallas.set('flor_' + k, talla(k)); for (const u of ligera ? recursos : [...recursos, ...finos]) { for (const [k, l] of unpack(await leer(u))) if (finos.includes(u)) tallas.set(k, [l[0], ...tallas.get(k)]); else if (!tallas.has(k)) tallas.set(k, l); await respiro(); }
  avisar('Levantando el palacio…'); const mats = { ...materiales(uT), ...materialesTrono(uT) }; for (const [k, v] of Object.entries(BRILLO)) if (mats[k]) mats[k].emissiveIntensity *= v; let A, techada = true; Obra.sencilla = ligera;
  try { A = base(escena, { nivel }); for (const f of [terreno, elPalacio, vecinos, casaEsquina, jardines, pie]) { f(A); await respiro(); } Obra.junta(A.O, A.capa.R); A.O.meshes(mats, escena); A.capa.R.meshes(mats, A.capa.g); escena.add(A.capa.g); } finally { Obra.sencilla = false; }
  soltar.push(...A.fuera);
  const E = elenco({ tallas, escena, uT, lod, rnd }), Ec = elenco({ tallas, escena: A.capa.g, uT, lod, rnd }), todos = [E, Ec];
  const repite = (e, piezas) => { for (const [k, l] of Object.entries(piezas)) if (tallas.has(k)) { const [, lim, op] = REPETIDAS[k] || [0, [13, 40], { radio: 1.2 }]; e.repetir(k, l, mats.piedraC2, ligera ? lim.map((v) => v * 0.6) : lim, op); } else console.warn('sin talla', k); };
  repite(E, A.piezas); repite(Ec, A.capa.piezas);
  const dato = { banda: [15.5, 1.4, -14.2], nazareno: [0, 1, 0], dolorosa: [0, 1, 0], sanJuan: [0, 1, 0] };
  const S = await construir({ dato, A, tallas, mats, escena, uT, nivel, lod, rnd, soltar, avisar, respiro }); todos.push(...S.todos);
  const frustum = new T.Frustum(), mv = new T.Matrix4();
  return {
    sonidos: sonidos(dato), get tiempo() { return uT.value; }, escena, vistas, ficha, capas: { casa: A.capa }, actores: todos.flatMap((e) => e.actores), bandadas: todos.flatMap((e) => e.bandadas), andantes: {}, quietos: Object.assign({}, ...S.todos.map((e) => e.quietos)), libre,
    ancla: (n) => { const [a, b] = tronos[n].en(falta(uT.value)), [c, d] = tronos[n].en(0); return [a - c, b - d]; }, macizo: (x, z) => macizo(x, z, { esquina: !techada }, falta(uT.value)), salas: {}, ponTecho(v) { techada = v; A.capa.g.visible = v; }, boton: { texto: 'Quitar la casa de enfrente', quita: true }, limites: { x: [-29, 29], y: [0, 22], z: [-42, 22], borde: [-31, 31, -44.5, 24], lejos: 150 }, radio: 48, silueta: contorno.flatMap(([x, z]) => [[x, -5, z], [x, 15, z]]), centro: new T.Vector3(0, 3, -10),
    actualiza(dt, c) { const t = (uT.value += dt); mv.multiplyMatrices(c.projectionMatrix, c.matrixWorldInverse); frustum.setFromProjectionMatrix(mv); E.actualiza(t, c, frustum); Ec.actualiza(t, c, frustum); S.actualiza(t, c, frustum); },
    dispose() { for (const e of todos) e.dispose(); for (const m of Object.values(mats)) m.dispose?.(); sueltaBordado(); for (const s of soltar) s.dispose?.(); escena.traverse((o) => { if (o.isMesh && o.geometry) o.geometry.dispose(); }); },
  };
}
