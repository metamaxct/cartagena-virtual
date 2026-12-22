// Un trabajo de talla: figura -> mallas por nivel de detalle.
import { mesh, simplify, shade } from './taller.mjs';
import { figure } from './figuras.mjs';
const join = (list) => {
  const pos = [], index = [];
  for (const g of list) { const o = pos.length / 3; for (const v of g.pos) pos.push(v); for (const i of g.index) index.push(i + o); }
  return { pos: Float64Array.from(pos), index: Uint32Array.from(index) };
};
// Dueño de cada pieza suelta (brazos y manos): aunque un vértice atraviese la tela, sigue siendo del brazo.
function pieceOwner(g, parts) {
  const n = g.pos.length / 3, up = Int32Array.from({ length: n }, (_, i) => i), root = (i) => { while (up[i] !== i) i = up[i] = up[up[i]]; return i; };
  for (let t = 0; t < g.index.length; t += 3) for (const j of [1, 2]) up[root(g.index[t + j])] = root(g.index[t]);
  const sum = new Map(); for (let i = 0; i < n; i++) { const k = root(i); if (!sum.has(k)) sum.set(k, { n: 0, d: parts.map(() => 0) }); const e = sum.get(k), p = [g.pos[i * 3], g.pos[i * 3 + 1], g.pos[i * 3 + 2]]; e.n++; parts.forEach((q, j) => (e.d[j] += Math.abs(q.sdf(p)))); }
  const who = new Map(); for (const [k, e] of sum) { const m = Math.min(...e.d); who.set(k, m / e.n < 0.006 ? parts[e.d.indexOf(m)] : null); }
  return (i) => who.get(root(i));
}
export function carveFigure(spec, budget, cell = 0.008, fineCell = 0.0042) {
  const f = figure(spec), fine = f.parts.filter((p) => p.fine), pieces = [];
  const tagsOf = (g) => { const t = new Float32Array(g.pos.length / 3); for (let i = 0; i < t.length; i++) { const p = [g.pos[i * 3], g.pos[i * 3 + 1], g.pos[i * 3 + 2]], q = f.owner(p); t[i] = f.parts.indexOf(q) * 10 + f.paint(q, p, [0, 0, 0]).kind; } return t; };
  // Cuerpo y paños con la talla general; cabeza, manos y accesorios con la fina.
  const some = (list) => (p) => { let best = 9; for (const q of list) { const b = Math.hypot(p[0] - q.c[0], p[1] - q.c[1], p[2] - q.c[2]) - q.r; if (b > best) continue; const d = Math.max(q.sdf(p), b - 0.02); if (d < best) best = d; } return best; };
  // Sentados, los brazos van aparte: si se funden con el regazo, al aplaudir arrastran la tela.
  const arms = spec.sit ? f.parts.filter((p) => p.name.startsWith('brazo')) : [];
  const body = mesh(some(f.parts.filter((p) => !p.fine && !arms.includes(p))), f.box, cell);
  pieces.push(simplify(body, budget[0], tagsOf(body)));
  const head = fine.filter((q) => q.bones === 'head' && !/tibias/.test(q.name)), rest = fine.filter((q) => !head.includes(q)), h = f.joints.head;
  const hm = mesh(some(head), [h[0] - 0.2, h[1] - 0.24, h[2] - 0.24, h[0] + 0.2, h[1] + 0.26, h[2] + 0.24], spec.mask ? 0.0045 : 0.0036);
  pieces.push(simplify(hm, budget[1], tagsOf(hm)));
  for (const q of arms) pieces.push(simplify(mesh(q.sdf, [q.c[0] - q.r, q.c[1] - q.r, q.c[2] - q.r, q.c[0] + q.r, q.c[1] + q.r, q.c[2] + q.r], 0.008), 220));
  for (const q of rest) {
    const m = mesh(some([q]), [q.c[0] - q.r, q.c[1] - q.r, q.c[2] - q.r, q.c[0] + q.r, q.c[1] + q.r, q.c[2] + q.r], fineCell);
    pieces.push(simplify(m, q.hand ? budget[2] : budget[3] || 1500));
  }
  // Los accesorios de color propio no comparten vértices con la piel o la tela: bordes nítidos.
  const split = (g) => {
    const n = g.pos.length / 3, raw = new Uint8Array(n); for (let i = 0; i < n; i++) raw[i] = f.owner([g.pos[i * 3], g.pos[i * 3 + 1], g.pos[i * 3 + 2]]).tint === 4 ? 1 : 0;
    const pos = [...g.pos], from = [...Array(n).keys()], kind = [...raw], twin = new Map(), index = Uint32Array.from(g.index);
    for (let t = 0; t < index.length; t += 3) { const k = raw[index[t]] + raw[index[t + 1]] + raw[index[t + 2]] > 1 ? 1 : 0; for (let j = 0; j < 3; j++) { const v = index[t + j]; if (raw[v] === k) continue; if (!twin.has(v)) { twin.set(v, from.length); from.push(v); kind.push(k); pos.push(g.pos[v * 3], g.pos[v * 3 + 1], g.pos[v * 3 + 2]); } index[t + j] = twin.get(v); } }
    return { pos: Float64Array.from(pos), index, kind };
  };
  const finish = (g0, reach) => {
    const g = split(g0), of = (k) => f.parts.filter((q) => (q.tint === 4 ? 1 : 0) === k), nearest = (p, k) => { let b = 9, w = null; for (const q of of(k)) { if (spec.sit && isArm(q)) continue; if (Math.hypot(p[0] - q.c[0], p[1] - q.c[1], p[2] - q.c[2]) - q.r > 0.03) continue; const d = q.sdf(p); if (d < b) { b = d; w = q; } } return w || f.owner(p); };
    const isArm = (q) => q.hand || q.name.startsWith('brazo'), own = spec.sit ? pieceOwner(g, f.parts.filter(isArm)) : () => null;
    const s = shade(f.field, g, { reach, e: 0.002 });
    if (spec.sit) { // la tela no guarda la sombra de unos brazos que luego se levantan
      const q = shade(some(f.parts.filter((x) => !isArm(x))), g, { reach, e: 0.002 });
      for (let i = 0; i < s.ao.length; i++) if (!own(i)) { s.ao[i] = q.ao[i]; for (let j = 0; j < 3; j++) s.normal[i * 3 + j] = q.normal[i * 3 + j]; }
    }
    const n = g.pos.length / 3, color = new Float32Array(n * 3), tint = new Float32Array(n * 4), bone = new Uint8Array(n * 4), band = new Float32Array(n * 4), weight = new Float32Array(n * 4);
    for (let i = 0; i < n; i++) {
      const p = [g.pos[i * 3], g.pos[i * 3 + 1], g.pos[i * 3 + 2]], q = own(i) || nearest(p, g.kind[i]), k = f.paint(q, p, s.normal.subarray(i * 3, i * 3 + 3)), w = f.weights(q, p);
      color.set(k.c, i * 3); tint.set(k.tint, i * 4); band[i * 4] = k.band; band[i * 4 + 1] = k.sash; if (q.name === 'mascara' || q.name === 'cara') band[i * 4 + 2] = 1; if (q.hand || q.name.startsWith('brazo')) band[i * 4 + 3] = 1;
      const top = [...w.keys()].sort((a, b) => w[b] - w[a]).slice(0, 4), sum = top.reduce((a, b) => a + w[b], 0) || 1;
      top.forEach((b, j) => { bone[i * 4 + j] = b; weight[i * 4 + j] = w[b] / sum; });
    }
    return { pos: g.pos, index: g.index, ...s, color, tint, bone, weight, band };
  };
  const whole = join(pieces), out = [finish(whole, 0.07)];
  let last = whole;
  for (const n of budget[4] || []) { last = simplify(last, n, tagsOf(last), 6); out.push(finish(last, 0.1)); }
  const J = f.joints, v = (a) => a.map((x) => +x.toFixed(4));
  return { lods: out, joints: { cadera: v(J.hip), torso: v(J.waist), cabeza: v(J.neck), cara: v(J.head), escala: spec.mask ? 1.1 : 1, brazoI: v(J.SL), antebrazoI: v(J.EL), brazoD: v(J.SR), antebrazoD: v(J.ER), musloI: v(J.L.h), piernaI: v(J.L.k), musloD: v(J.R.h), piernaD: v(J.R.k), manoI: v(J.WL), manoD: v(J.WR), palmaI: spec.palmL || [-1, 0, 0], palmaD: spec.palmR || [1, 0, 0] } };
}
