// Detalles que se ven de cerca: manos que tocan lo que manejan, gente apoyada en su asiento y ropa sin agujeros.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import * as T from '../vendor/three.module.js';
import { unpack } from '../src/diorama/piezas.js';
import { Actor } from '../src/diorama/reparto.js';
import { alcanza, coge, manivela, PLUMILLA } from '../src/diorama/manos.js';
import { Camino } from '../src/diorama/reparto.js';
import { ESPALDA, PALMA } from '../src/diorama/termas.js';
import { ESCALONES, ANILLOS, andar, suelo, polar } from '../src/diorama/bizantina-datos.js';

// La pintura pide un lienzo; aquí basta con uno que no pinte
const pincel = new Proxy({}, { get: (_, k) => (k === 'getImageData' ? (x, y, w, h) => ({ data: new Uint8ClampedArray(w * h * 4) }) : () => pincel), set: () => true });
globalThis.document = { createElement: () => ({ getContext: () => pincel }) };
const paquete = (n) => { const b = gunzipSync(readFileSync(new URL(`../assets/dioramas/${n}.bin.gz`, import.meta.url))); return unpack(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength)); };
const actor = (p, n, sitio) => { const a = new Actor(p.get(n), {}, () => {}); a.g.position.set(...sitio.slice(0, 3)); a.g.rotation.y = sitio[3] || 0; a.anda(0, 0); a.gira('torso', 0.05, 0, 0); return a; };
// Dónde queda en el mundo un punto de la talla que va con el antebrazo
const enMano = (a, lado, p) => { const j = a.mallas[0].geometry.userData.joints; a.g.updateMatrixWorld(true); return new T.Vector3(...p).sub(new T.Vector3(...j['antebrazo' + lado])).applyMatrix4(a.h['antebrazo' + lado].matrixWorld); };
const palma = (a, l) => { const j = a.mallas[0].geometry.userData.joints, W = new T.Vector3(...j['mano' + l]), C = new T.Vector3(...j['antebrazo' + l]); return W.addScaledVector(W.clone().sub(C).normalize(), 0.075).toArray(); };

test('la pluma del alcalde llega al papel', () => {
  for (const n of ['palacio-figuras', 'puertas']) { const p = paquete(n); if (!p.get('v_alcalde_s')) continue; const a = actor(p, 'v_alcalde_s', [2, 0.5, -3, 0.7]); for (const d of [-0.12, 0, 0.1]) { const q = new T.Vector3(d - 0.05, 0.27, 0.36).applyAxisAngle(new T.Vector3(0, 1, 0), 0.7).add(a.g.position); alcanza(a, 'D', q, PLUMILLA); const r = enMano(a, 'D', PLUMILLA); assert.ok(r.distanceTo(q) < 0.004, `${n}: a ${r.distanceTo(q).toFixed(3)} m`); } }
});
test('el masajista apoya las palmas en la espalda, sin hundirlas', () => {
  const p = paquete('termas'), a = actor(p, 't_masajista', [ESPALDA.x, 0, -5.98]); for (const [l, x] of [['I', 0.13], ['D', -0.13]]) { const q = new T.Vector3(ESPALDA.x + x, ESPALDA.y, ESPALDA.z); alcanza(a, l, q, PALMA[l]); assert.ok(enMano(a, l, PALMA[l]).distanceTo(q) < 0.004); }
  // ningún vértice de las manos queda por debajo de la espalda más de dos centímetros (la espalda cae hacia los lados)
  const g = a.mallas[0].geometry, P = g.attributes.position, S = g.attributes.skinIndex, W = g.attributes.skinWeight; let bajo = 9; for (let i = 0; i < P.count; i++) for (const [l, h] of [['I', 4], ['D', 6]]) if (S.getX(i) === h && W.getX(i) > 0.95 && P.getZ(i) > 0.5) bajo = Math.min(bajo, enMano(a, l, [P.getX(i), P.getY(i), P.getZ(i)]).y);
  assert.ok(bajo > ESPALDA.y - 0.02, `las manos bajan a ${bajo.toFixed(3)}`);
});
test('remos, cañas y manivelas quedan dentro de la mano', () => {
  const a = actor(paquete('marmenor'), 'l_timon', [0, 0, 0]), o = new T.Group(); o.position.set(0.2, 1.05, 0.35); o.rotation.set(0.2, 0.4, 0); coge(a, 'D', o, -0.3, 0.02, 0); const q = o.localToWorld(new T.Vector3(-0.3, 0.02, 0)); assert.ok(enMano(a, 'D', palma(a, 'D')).distanceTo(q) < 0.03);
  const p = paquete('arsenal'); for (const lado of [1, -1]) for (const k of [1, -1]) for (let w = 0; w < 6.28; w += 0.4) {
    const b = actor(p, 'w_a_bomba', [lado * 0.53, 0, k * 0.52, (-lado * Math.PI) / 2]); manivela(b, 0, 1.1, 0, w, lado, k); const [x, y] = [-0.23 * Math.sin(w) * k, 1.1 + 0.23 * Math.cos(w) * k];
    for (const l of ['I', 'D']) { const m = enMano(b, l, palma(b, l)), d = Math.hypot(m.x - x, m.y - y - 0.02); assert.ok(d < 0.03 && k * m.z > 0.15 && k * m.z < 0.9, `${lado} ${k} ${w.toFixed(1)} ${l}: ${d.toFixed(3)}, ${m.z.toFixed(2)}`); }
  }
});
test('la ropa de debajo no asoma por la camisa', () => {
  for (const [f, n] of [['marmenor', 'l_paja'], ['marmenor', 'l_capazo'], ['verano', 'w_camiseta'], ['verano', 'w_nino'], ['catedral', 'w_movil'], ['visita', 'v_foto']]) {
    const g = paquete(f).get(n)[0], P = g.attributes.position, t = g.attributes.aTint, b = g.attributes.aBanda, s = P.count, alto = {}; let bajo = 9; const esc = g.userData.joints.torso[1] / 1.09;
    for (let i = 0; i < s; i++) if (t.getZ(i) > 0.5 && b.getW(i) < 0.5) bajo = Math.min(bajo, P.getY(i));
    for (let i = 0; i < s; i++) { const y = P.getY(i); if (b.getW(i) > 0.5 || y < bajo + 0.03 * esc || y > bajo + 0.18 * esc) continue; const k = Math.floor((Math.atan2(P.getX(i), P.getZ(i)) + Math.PI) * 3), r = Math.hypot(P.getX(i), P.getZ(i)); (alto[k] ||= { fuera: 0, dentro: 0 }); if (t.getZ(i) > 0.5) alto[k].fuera = Math.max(alto[k].fuera, r); else if (t.getW(i) > 0.5) alto[k].dentro = Math.max(alto[k].dentro, r); }
    const mal = Object.values(alto).filter((q) => q.dentro > q.fuera - 0.002); assert.ok(Object.keys(alto).length > 12 && !mal.length, `${n}: ${mal.length} de ${Object.keys(alto).length}`);
  }
});
test('quien pasa por los escalones del barrio bizantino los pisa', () => {
  for (const [a, i] of ESCALONES) { const r0 = ANILLOS[i][0]; for (let r = r0 - 1.7; r < r0 - 0.1; r += 0.1) { const [x, z] = polar(r, a); assert.ok(andar(x, z) >= suelo(x, z) && andar(x, z) < suelo(x, z) + 2.5, `${a} ${r}`); } const [x, z] = polar(r0 - 1.6, a + 0.2); assert.ok(Math.abs(andar(x, z) - suelo(x, z)) < 1e-9); }
});

test('quien va y vuelve por el mismo camino se aparta a su derecha', () => {
  const c = new Camino([[0, 0, 0], [0, 0, 10]]); c.carril = 0.4; const ida = { set(x, y, z) { Object.assign(this, { x, y, z }); } }, vuelta = { set: ida.set };
  c.en(5, ida); c.en(15, vuelta); assert.ok(Math.abs(ida.z - vuelta.z) < 1e-9 && Math.abs(ida.x - vuelta.x) > 0.79 && ida.x < 0); c.en(10, ida); assert.ok(Math.abs(ida.x) < 1e-9);
});
