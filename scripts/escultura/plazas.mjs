// Las tres estatuas de las plazas de San Francisco y del Icue. Son tallas nuevas inspiradas en la postura de los originales; ninguna copia sus medidas.
// El Augusto sale del togado con velo de la maqueta del Foro, sin cabeza y sin manos, como lo sacó la excavación.
import { capsule, ellipsoid, smin, smax, clamp, smooth, noise } from './taller.mjs';
import { caballero, carve, pz as pieza, busto, loft, obra, cabeza, manos, agarre } from './palacio-figuras.mjs';
import { brazos, piernas } from './verano.mjs';
import { carveFigure } from './tallar.mjs';
import { handFrame } from './figuras.mjs';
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
// El pez va de pie en el puño, con la boca hacia arriba: cuerpo delgado y aplastado, aleta en el lomo y cola en abanico
const pez = (B) => { const W = B.pose(1).W, m = handFrame(W, B.o.dir[1], B.o.palm[1]), g = add(add(W, m.y, 0.078), m.z, 0.027), a = add(g, m.x, -0.105), b = add(add(g, m.x, 0.185), [0, 0, 0.02]), l = hypot(...b.map((v, i) => v - a[i])), u = b.map((v, i) => (v - a[i]) / l), h0 = [1, 0, 0], q0 = h0.map((v, i) => v - u[0] * u[i]), ql = hypot(...q0), v = q0.map((x) => x / ql), n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; if (process.env.PEZ) console.log('boca', b);
  pieza(B, 'pez', uno, (p) => { const d = p.map((x, i) => x - a[i]), s = d[0] * u[0] + d[1] * u[1] + d[2] * u[2], y = d[0] * v[0] + d[1] * v[1] + d[2] * v[2], z = abs(d[0] * n[0] + d[1] * n[1] + d[2] * n[2]), t = s / l; const c = 0.64 * l, r = hypot((s - c) / (0.4 * l), y / 0.033, z / 0.021), cuerpo = (r - 1) * 0.022, cola = max(z - 0.006, abs(y) - 0.009 - 0.5 * max(0, 0.22 * l - s), -s + 0.03 * (1 - min(1, abs(y) / 0.04)), s - 0.26 * l), lomo = max(z - 0.005, abs(t - 0.68) * l - 0.04, abs(y) - 0.041 + 0.1 * abs(t - 0.68)); return min(cuerpo, cola, lomo); }, [a, b], { m: 0.07, tris: 800, bone: 'foreR', arm: 1, cell: 0.0038 }); };
// Cuerpo de crío, de una sola pieza: torso desnudo, brazos y piernas delgados. A, B y C de cada pierna: cadera, rodilla y tobillo
const PIERNA = [[[0.066, 0.92, 0], [0.066, 0.5, 0.022], [0.058, 0.085, 0.006]], [[-0.066, 0.92, 0], [-0.06, 0.5, 0.012], [-0.062, 0.085, -0.022]]], medio = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
const busteChico = loft([[0.9, 0.118, 0.088, -0.004], [0.99, 0.11, 0.08, 0], [1.08, 0.108, 0.078, 0.002], [1.2, 0.124, 0.088, 0.002], [1.3, 0.138, 0.094, 0], [1.38, 0.132, 0.08, -0.006], [1.43, 0.09, 0.062, -0.01], [1.47, 0.05, 0.05, -0.006]]);
function cuerpoChico(B) {
  B.L = PIERNA.map(([h, k, a]) => ({ h, k, a }));
  const HX = 0.146, H = [[HX, 1.372, -0.01], [-HX, 1.372, -0.01]];
  const brazo = (p, i) => { const { E, W } = B.pose(i), S = H[i], m = medio(E, W, 0.3); let d = capsule(p, S, medio(S, E, 0.45), 0.041, 0.038); d = smin(d, capsule(p, medio(S, E, 0.45), E, 0.038, 0.03), 0.02); d = smin(d, capsule(p, E, m, 0.03, 0.033), 0.014); return smin(d, capsule(p, m, W, 0.033, 0.022), 0.014); };
  const pierna = (p, i) => { const [h, k, a] = PIERNA[i], m = add(medio(k, a, 0.3), [0, 0, -0.02]); let d = capsule(p, h, k, 0.068, 0.042); d = smin(d, ellipsoid(p, add(k, [0, 0.004, 0.02]), [0.034, 0.04, 0.032]), 0.022); d = smin(d, capsule(p, k, m, 0.038, 0.043), 0.02); d = smin(d, capsule(p, m, a, 0.043, 0.026), 0.03); return smin(d, min(ellipsoid(p, add(a, [0.022, 0.004, -0.004]), [0.014, 0.017, 0.016]), ellipsoid(p, add(a, [-0.022, -0.002, -0.004]), [0.014, 0.017, 0.016])), 0.014); };
  B.put({ name: 'cuerpo', t: 0, sdf: (p) => {
    const x = abs(p[0]); let d = smin(busteChico(p), capsule(p, H[0], H[1], 0.04), 0.05);
    d = smin(d, ellipsoid([x, p[1], p[2]], [0.062, 1.315, 0.062], [0.054, 0.04, 0.022]), 0.035); d = smin(d, capsule([x, p[1], p[2]], [0.02, 1.418, 0.056], [0.13, 1.41, 0.022], 0.009), 0.022); // pecho y clavículas
    d = smin(d, capsule(p, [0, 1.42, -0.008], [0, 1.53, -0.004], 0.045, 0.043), 0.035); d = smin(d, capsule([x, p[1], p[2]], [0.03, 1.5, -0.012], [0.1, 1.41, -0.02], 0.02, 0.018), 0.03);
    d += 0.006 * Math.exp(-((hypot(p[0], (p[1] - 1.045) * 0.9) / 0.01) ** 2)) * (p[2] > 0 ? 1 : 0) + 0.0035 * Math.exp(-((p[0] / 0.012) ** 2)) * smooth(1.05, 1.12, p[1]) * smooth(1.38, 1.3, p[1]) - (p[1] > 1.12 && p[1] < 1.3 ? 0.0016 * sin(p[1] * 150 + x * 30) * smooth(0.05, 0.1, x) : 0); // ombligo, esternón y costillas
    return min(smin(d, min(brazo(p, 0), brazo(p, 1)), 0.028), pierna(p, 0), pierna(p, 1)); }, box: [[-0.34, 0.05, -0.16], [0.34, 1.55, 0.3]], m: 0.02, cell: 0.0056, tris: 5200, bone: 'chest' });
  // Pies descalzos, con los dedos
  PIERNA.forEach(([, , a], i) => { const s = i ? -1 : 1, g = s * 0.16, c = cos(g), n = sin(g); B.put({ name: 'pie' + i, upper: false, t: 0, box: [add(a, [0, -0.04, 0.05])], m: 0.17, cell: 0.0036, tris: 900, bone: i ? 'footR' : 'footL', sdf: (p) => {
    const u = p[0] - a[0], w = p[2] - a[2], q = [(u * c - w * n) * s, p[1], u * n + w * c]; // q[0] > 0 hacia fuera
    let d = capsule(q, [0, 0.036, -0.03], [0.002, 0.03, 0.02], 0.033, 0.03); d = smin(d, capsule(q, [0, a[1] + 0.01, -0.002], [-0.004, 0.04, 0.06], 0.027, 0.024), 0.03); d = smin(d, ellipsoid(q, [0.002, 0.022, 0.095], [0.043, 0.021, 0.036]), 0.03);
    for (let k = 0; k < 5; k++) { const x = [-0.03, -0.009, 0.007, 0.021, 0.034][k], r = [0.0135, 0.0095, 0.009, 0.0085, 0.008][k], z = [0.148, 0.15, 0.144, 0.135, 0.124][k]; d = smin(d, capsule(q, [x * 0.92, 0.02, 0.1], [x, r + 0.002, z], r * 1.05, r), 0.007); }
    return smax(d, 0.001 - q[1], 0.004); } }); });
  // Calzón corto y raído, atado con un cordel
  const cintura = (p) => busteChico([p[0], max(p[1], 0.9), p[2]]) - 0.012;
  const calzon = (p) => { let d = smin(smin(ellipsoid(p, [0, 0.91, -0.008], [0.142, 0.1, 0.112]), max(cintura(p), 0.88 - p[1]), 0.03), min(...PIERNA.map(([h, k]) => capsule(p, h, medio(h, k, 0.6), 0.088, 0.083))), 0.02); if (d < 0.03) d -= 0.004 * sin(atan2(p[2], abs(p[0]) - 0.06) * 6 + 4 * noise(p[0] * 9, p[1] * 7, 3)) * smooth(1.0, 0.8, p[1]) + 0.003 * sin(p[0] * 120 + p[1] * 25) * smooth(0.95, 1.0, p[1]); return d; };
  B.put({ name: 'calzon', upper: false, t: TELA, c: uno, sdf: (p) => { const a = atan2(p[2], abs(p[0]) - 0.065) + (p[0] > 0 ? 0 : 2), bajo = 0.725 + 0.012 * sin(a * 3) + 0.016 * noise(a * 3, p[0] * 4, 5); return smax(smax(calzon(p), bajo - p[1], 0.006), p[1] - 0.995 - 0.006 * sin(p[0] * 50), 0.006); }, nsdf: calzon, box: [[-0.2, 0.68, -0.16], [0.2, 1.02, 0.16]], cell: 0.0052, tris: 2400, bone: 'hips' });
  B.put({ name: 'cordel', upper: false, t: 0, sdf: (p) => { const y = p[1] - 0.972 - 0.004 * sin(p[0] * 40), aro = hypot(max(0, abs(cintura(p) - 0.004) - 0.003), y) - 0.0085, z = 0.099; return smin(aro, min(sphere3(p, [0.035, 0.97, z], 0.015), capsule(p, [0.035, 0.965, z], [0.05, 0.9, z + 0.012], 0.006, 0.005), capsule(p, [0.035, 0.965, z], [0.022, 0.915, z + 0.014], 0.006, 0.005)), 0.006); }, box: [[-0.18, 0.88, -0.14], [0.18, 1.0, 0.14]], cell: 0.0042, tris: 700, bone: 'hips' });
}
const sphere3 = (p, c, r) => hypot(p[0] - c[0], p[1] - c[1], p[2] - c[2]) - r;
// Cabeza de crío: la cara de siempre, más corta y redonda, y el pelo corto a mechones pegado al cráneo
function cabezaChico(B) {
  cabeza(B, { hair: 'ninguno', mustache: 0, seed: 4102, smile: 1 }); const c = B.pieces.find((q) => q.name === 'cara'), f0 = c.sdf, C = [0, 1.6, 0];
  const f = (p) => { const y = p[1] - C[1], Y = y < -0.02 ? -0.02 + (y + 0.02) * 1.1 : y, z = p[2] > 0.09 ? 0.09 + (p[2] - 0.09) * 1.12 : p[2], x = abs(p[0]) * 0.97, k = 0.34 * x; let d = f0([p[0] * 0.97, C[1] + Y, z]);
    d = smin(d, ellipsoid([x, Y, z], [0.036, -0.034, 0.066], [0.019, 0.016, 0.017]), 0.016); d = smax(d, -ellipsoid([x, Y - k, z], [0, -0.0565, 0.108], [0.026, 0.0042, 0.016]), 0.003); // mofletes y sonrisa
    d = smax(d, -sphere3([x, Y, z], [0.0305, 0.0015, 0.1025], 0.0042), 0.001); // ojos con la pupila marcada
    return smax((d + 0.013 * smooth(1.535, 1.485, p[1])) * 0.9, 1.468 - p[1], 0.004); };
  c.sdf = f; if (c.nsdf) c.nsdf = f;
  B.put({ name: 'pelo', head: 1, t: 1, sdf: (p) => { const y = p[1] - C[1], z = p[2], x = abs(p[0]), a = atan2(p[0], z), linea = z > 0.02 ? 0.05 - 0.008 * sin(p[0] * 90 + 1) - 0.25 * max(0, x - 0.05) : 0.05 - (0.02 - z) * 1.35, m = 0.011 + 0.0045 * sin(a * 9 + y * 60 + 5 * noise(p[0] * 14, y * 14, z * 14)) + 0.003 * sin(a * 21 - y * 90); return smax(f0(p) - m, max(linea, -0.075) - y, 0.008); }, box: [[-0.11, 1.5, -0.14], [0.11, 1.75, 0.13]], cell: 0.0036, tris: 2200, bone: 'head', fine: 'head', aoMin: 0.75 });
}
const defs = {
  // Cómico de hacia 1800: capa, chupa, calzón y la mano derecha adelantada, como quien declama
  z_maiquez: () => { const B = caballero({ armL: [[0.27, 1.13, 0.05], [0.13, 1.08, 0.24]], armR: [[-0.29, 1.17, 0.1], [-0.2, 1.33, 0.33]], dir: [[-0.7, 0.1, 0.6], [0.35, 0.7, 0.6]], palm: [[0, 0, -1], [0.4, 0.5, -0.4]], curl: [0.85, 0.2], seed: 4101, mustache: 0, smile: 0, step: 0.09, hair: 'corto', body: { coat: 'chaqueta', hem: 0.72, vtop: 0.05, vbot: 1.2, shoes: { c: uno } } }, null, {}); for (const q of B.pieces) if (q.t === 4) q.c = uno; capa(B); return [B, 15000]; },
  // Chiquillo del puerto: descalzo, sin camisa, con el calzón corto atado; el puño derecho ante el hombro, con el pez, y la mano izquierda abierta junto a la cadera
  z_icue: () => { const B = obra({ s: 0.8, hs: 1.22, seed: 4102, nino: 1, smile: 1, armL: [[0.225, 1.13, -0.03], [0.262, 0.945, 0.055]], armR: [[-0.222, 1.135, 0.045], [-0.182, 1.315, 0.185]], dir: [[0.42, -0.8, 0.35], [0.55, 0.3, 0.75]], palm: [[-0.35, 0.15, 0.9], [0.85, 0.05, -0.55]], curl: [0.15, 0.9], step: 0 });
    cabezaChico(B); cuerpoChico(B); manos(B, { curl: [0.15, 0.9], dir: B.o.dir, palm: B.o.palm }); pez(B); return [B, 14500]; },
};
export const trabajos = { ...Object.fromEntries(Object.entries(defs).map(([n, f]) => [n, () => { const [B, t] = f(); return carve(B, t, [3600, 700]); }])),
  z_augusto: () => corta(carveFigure({ ...marbles.velado, seed: 4103 }, [12000, 5200, 500, 1500, [3600, 700]]), (p) => p[1] > 1.5 || p[2] > 0.31) };
