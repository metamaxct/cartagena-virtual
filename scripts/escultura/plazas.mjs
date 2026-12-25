// Las tres estatuas de las plazas de San Francisco y del Icue. Son tallas nuevas inspiradas en la postura de los originales; ninguna copia sus medidas.
// El Augusto sale del togado con velo de la maqueta del Foro, sin cabeza y sin manos, como lo sacó la excavación.
import { capsule, ellipsoid, smin, smax, clamp, smooth, noise } from './taller.mjs';
import { caballero, carve, pz as pieza, busto, loft, obra, cabeza, manos, agarre } from './palacio-figuras.mjs';
import { brazos, piernas } from './verano.mjs';
import { carveFigure } from './tallar.mjs';
import { marbles } from './foro.mjs';
const { sin, cos, abs, max, min, hypot, atan2, PI } = Math, uno = [1, 1, 1], TELA = 2;
const add = (a, b, s = 1) => a.map((v, i) => v + b[i] * s);
const pliegue = (u) => { const t = abs((((u % 1) + 1) % 1) * 2 - 1); return 1 - 1.7 * t * t * t - 0.25; };
// Capa larga echada sobre los hombros: abierta por delante, recogida por la mano izquierda
function capa(B) {
  const F = loft([[0.14, 0.33, 0.27, -0.05], [0.5, 0.3, 0.24, -0.04], [0.95, 0.255, 0.195, -0.02], [1.2, 0.245, 0.17, -0.005], [1.36, 0.235, 0.135, -0.005], [1.44, 0.17, 0.11, -0.01], [1.52, 0.1, 0.095, -0.01]]);
  const f = (p) => { const a = atan2(p[0], p[2] + 0.03), k = smooth(1.45, 0.7, p[1]); return F(p) - (0.004 + 0.024 * k) * pliegue((a / (2 * PI)) * 17 + 0.7 * noise(cos(a) * 2, p[1] * 1.3, sin(a) * 2) + 0.15 * p[1]); };
  const boca = (p) => (p[2] > -0.02 ? 0.075 + 0.1 * smooth(1.45, 1.0, p[1]) + 0.05 * smooth(0.9, 0.2, p[1]) - (abs(p[0]) + (p[0] > 0 ? 0.05 * smooth(1.2, 0.8, p[1]) : 0)) : -1);
  B.put({ name: 'capa', t: TELA, c: uno, sdf: (p) => smax(smax(abs(f(p)) - 0.013, 0.17 + 0.02 * sin(atan2(p[0], p[2]) * 5) - p[1], 0.01), max(boca(p), p[1] - 1.5), 0.012), nsdf: f, box: [[-0.4, 0.12, -0.38], [0.4, 1.54, 0.3]], cell: 0.0078, tris: 3600, bone: 'chest', aoMin: 0.55 });
  B.put({ name: 'cuello', t: TELA, c: uno, sdf: (p) => { const r = hypot(p[0] / 1.1, p[2] + 0.012); return max(abs(r - 0.092 - 0.35 * max(0, 1.49 - p[1])) - 0.012, abs(p[1] - 1.475) - 0.045, p[2] > 0 ? 0.03 - abs(p[0]) : -1); }, box: [[-0.15, 1.42, -0.15], [0.15, 1.53, 0.14]], cell: 0.005, tris: 260, bone: 'chest' });
}
// Quita de una talla lo que queda por encima de y y lo que pasa de los puños
const corta = (r, fuera) => { for (const g of r.lods) { const { pos, index } = g, bien = []; for (let i = 0; i < index.length; i += 3) { let n = 0; for (let k = 0; k < 3; k++) { const v = index[i + k] * 3; if (fuera([pos[v], pos[v + 1], pos[v + 2]])) n++; } if (n < 3) bien.push(index[i], index[i + 1], index[i + 2]); } g.index = Uint32Array.from(bien); } return r; };
// El pez va de pie en el puño, con la boca hacia arriba: cuerpo aplastado, aleta en el lomo y cola en abanico
const pez = (B) => { const g = add(agarre(B, 1), [0, 0.02, 0.02]), a = add(g, [0.03, -0.15, -0.03]), b = add(g, [-0.045, 0.21, 0.06]), l = hypot(...b.map((v, i) => v - a[i])), u = b.map((v, i) => (v - a[i]) / l), h0 = [1, 0, 0], q0 = h0.map((v, i) => v - u[0] * u[i]), ql = hypot(...q0), v = q0.map((x) => x / ql), n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; if (process.env.PEZ) console.log('boca', b);
  pieza(B, 'pez', uno, (p) => { const d = p.map((x, i) => x - a[i]), s = d[0] * u[0] + d[1] * u[1] + d[2] * u[2], y = d[0] * v[0] + d[1] * v[1] + d[2] * v[2], z = abs(d[0] * n[0] + d[1] * n[1] + d[2] * n[2]), t = s / l; const c = 0.6 * l, r = hypot((s - c) / (0.41 * l), y / 0.052, z / 0.03), cuerpo = (r - 1) * 0.03, cola = max(z - 0.007, abs(y) - 0.012 - 0.6 * max(0, 0.24 * l - s), -s + 0.045 * (1 - min(1, abs(y) / 0.06)), s - 0.26 * l), lomo = max(z - 0.006, abs(t - 0.58) * l - 0.075, abs(y) - 0.066 + 0.1 * abs(t - 0.58)); return min(cuerpo, cola, lomo); }, [a, b], { m: 0.09, tris: 900, bone: 'foreR', arm: 1, cell: 0.0042 }); };
const defs = {
  // Cómico de hacia 1800: capa, chupa, calzón y la mano derecha adelantada, como quien declama
  z_maiquez: () => { const B = caballero({ armL: [[0.27, 1.13, 0.05], [0.13, 1.08, 0.24]], armR: [[-0.29, 1.17, 0.1], [-0.2, 1.33, 0.33]], dir: [[-0.7, 0.1, 0.6], [0.35, 0.7, 0.6]], palm: [[0, 0, -1], [0.4, 0.5, -0.4]], curl: [0.85, 0.2], seed: 4101, mustache: 0, smile: 0, step: 0.09, hair: 'corto', body: { coat: 'chaqueta', hem: 0.72, vtop: 0.05, vbot: 1.2, shoes: { c: uno } } }, null, {}); for (const q of B.pieces) if (q.t === 4) q.c = uno; capa(B); return [B, 15000]; },
  // Chiquillo del puerto en calzón corto y descalzo, con un pececillo en la mano derecha a la altura de la barbilla
  z_icue: () => { const B = obra({ s: 0.8, hs: 1.24, seed: 4102, nino: 1, smile: 0.35, armL: [[0.27, 1.13, -0.02], [0.3, 0.92, 0.1]], armR: [[-0.31, 1.12, 0.08], [-0.27, 1.3, 0.27]], dir: [[0.1, -0.7, 0.6], [0.35, 0.75, 0.35]], palm: [[-0.3, 0.3, 0.9], [0.8, 0, 0.5]], curl: [0.25, 0.8], step: 0.08 });
    cabeza(B, { hair: 'corto', mustache: 0, seed: 4102, smile: 0.35 }); piernas(B, { t: TELA, c: uno, corte: 0.64, ancho: 0.02, piel: 1, zap: uno, paso: 0.09 }); B.put({ name: 'pecho', t: 0, sdf: (p) => { let d = smin(max(ellipsoid(p, [0, 1.0, -0.006], [0.138, 0.2, 0.1]), p[1] - 1.16), max(busto(p, 0, B.W), 1.02 - p[1]), 0.05); d = smin(d, capsule(p, [0, 1.42, -0.01], [0, 1.52, 0.0], 0.052, 0.048), 0.03); return max(d, p[1] - 1.53, 0.86 - p[1]); }, box: [[-0.25, 0.85, -0.17], [0.25, 1.54, 0.18]], cell: 0.0064, tris: 1300, bone: 'chest' }); brazos(B); manos(B, { curl: [0.25, 0.8], dir: B.o.dir, palm: B.o.palm }); pez(B); return [B, 12000]; },
};
export const trabajos = { ...Object.fromEntries(Object.entries(defs).map(([n, f]) => [n, () => { const [B, t] = f(); return carve(B, t, [3600, 700]); }])),
  z_augusto: () => corta(carveFigure({ ...marbles.velado, seed: 4103 }, [12000, 5200, 500, 1500, [3600, 700]]), (p) => p[1] > 1.5 || p[2] > 0.31) };
