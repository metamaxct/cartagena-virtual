// Sonidos del Molinete, sintetizados: guitarras con música propia, palmas y tacones sobre el mismo reloj que el baile, la sala, la taberna, el agua y la noche.
import { pista, nivela, pulsa, golpea, ruido, murmullo, azar } from './sonido.js';
import { hilo } from './agua-sonido.js';
import { TIEMPO, COMPAS, CICLO, FUERTES, baile, TABLADO as TB, BAILA, BARRA, TABERNA, altura } from './molinete-datos.js';
const { sin, max, PI, abs } = Math, TAU = 2 * PI, M = (n) => 440 * 2 ** ((n - 69) / 12);
// Cadencia andaluza, común a muchos toques: la menor, sol, fa, mi. Las falsetas son propias
const ACORDES = [[45, 52, 57, 60, 64], [43, 50, 55, 59, 67], [41, 48, 53, 57, 65], [40, 47, 52, 56, 64]], CUANDO = [0, 3, 6, 9];
const FALSETAS = [[76, 74, 72, 71, 69, 71, 72, 69, 67, 69, 71, 67, 65, 67, 69, 65, 64, 65, 68, 71, 70, 68, 65, 64], [64, 69, 72, 76, 74, 72, 67, 71, 74, 79, 77, 74, 65, 69, 72, 77, 76, 72, 64, 68, 71, 76, 77, 76]];
export function guitarra() {
  const p = pista(CICLO, 24000), r = azar(4903);
  for (let c = 0; c < 8; c++) { const t0 = c * COMPAS, fal = c % 4 === 1 || c % 4 === 2;
    CUANDO.forEach((b, i) => { const A = ACORDES[i]; pulsa(p, t0 + b * TIEMPO + 0.01, M(A[0]), { vol: 0.6, dura: 1.5, brillo: 0.4, rnd: r }); if (!fal) for (const k of [0, 1, 2]) if (FUERTES.includes(b + k) || k === 0 || (i === 3 && k)) A.forEach((n, e) => pulsa(p, t0 + (b + k) * TIEMPO + 0.012 * e + 0.01, M(n), { vol: FUERTES.includes(b + k) ? 0.42 : 0.24, dura: 0.7, brillo: 0.7, rnd: r })); });
    if (fal) FALSETAS[c % 4 === 1 ? 0 : 1].forEach((n, i) => pulsa(p, t0 + (i * TIEMPO) / 2 + 0.01, M(n), { vol: i % 6 ? 0.42 : 0.6, dura: 0.75, brillo: 0.62, rnd: r })); else for (let i = 0; i < 5; i++) ACORDES[3].forEach((n, e) => pulsa(p, t0 + 11 * TIEMPO + i * 0.085 + 0.004 * e, M(n), { vol: 0.18, dura: 0.35, brillo: 0.8, rnd: r })); }
  return nivela(p, 0.1);
}
export function palmas() { const p = pista(COMPAS, 32000), r = azar(4909); for (let i = 0; i < 24; i++) { const b = i / 2, contra = i % 2, f = FUERTES.includes(b); if (contra && i % 3) continue; for (let m = 0; m < 4; m++) golpea(p, b * TIEMPO + 0.012 + 0.012 * r(), 900 + 500 * r(), { vol: (f ? 0.5 : contra ? 0.12 : 0.24) * (0.7 + 0.3 * r()), dura: f ? 0.05 : 0.03, baja: 0.2, piel: 1.6, rnd: r }); } return nivela(p, 0.05); }
export function tacones() { const p = pista(CICLO, 24000), r = azar(4919); for (let i = 0; i < CICLO / TIEMPO; i++) { const t = i * TIEMPO, k = baile(t + 0.01).tacon, f = FUERTES.includes(i % 12); golpea(p, t + 0.01, 150 + 30 * r(), { vol: (f ? 0.8 : 0.45) * k, dura: 0.09, baja: 0.9, piel: 1.2, rnd: r }); if (k > 0.8) for (const d of f ? [0.25] : [0.167, 0.333]) golpea(p, t + d + 0.01, 190 + 40 * r(), { vol: 0.35, dura: 0.06, baja: 0.8, piel: 1.2, rnd: r }); } return nivela(p, 0.05); }
const vasos = (p, r, n, seg) => { for (let i = 0; i < n; i++) { const t = r() * seg, f = 2100 + 1500 * r(); for (const [k, v] of [[1, 0.09], [2.7, 0.04]]) golpea(p, t, f * k, { vol: v, dura: 0.18, baja: 0, piel: 0.05, rnd: r }); } };
export const sala = () => { const p = pista(14, 22050), v = murmullo(14, { voces: 14, semilla: 4931 }).datos; for (let i = 0; i < p.datos.length; i++) p.datos[i] = v[i]; nivela(p, 0.06); vasos(p, azar(4933), 12, 13.7); return nivela(p, 0.045); };
export const taberna = () => { const p = pista(12, 22050), v = murmullo(12, { voces: 6, semilla: 4937 }).datos, r = azar(4943); for (let i = 0; i < p.datos.length; i++) p.datos[i] = v[i]; nivela(p, 0.06); vasos(p, r, 7, 11.7); for (let i = 0; i < 7; i++) golpea(p, 0.6 + i * 1.6 + 0.3 * r(), 260, { vol: 0.2, dura: 0.05, baja: 0.4, piel: 1.2, rnd: r }); return nivela(p, 0.04); };
export const tertulia = () => nivela(murmullo(11, { voces: 3, semilla: 4951 }), 0.03);
export const grillos = () => { const p = pista(10, 32000), d = p.datos, r = azar(4957); for (const [f, ritmo, v] of [[4300, 2.4, 0.5], [4720, 1.9, 0.3], [3980, 2.9, 0.22]]) { const n = Math.round(10 * ritmo); for (let i = 0; i < n; i++) { const t0 = (i * 10) / n + 0.02 * r(); for (let q = 0; q < 4; q++) { const o = Math.floor((t0 + q * 0.034) * 32000); for (let s = 0; s < 640; s++) d[(o + s) % d.length] += v * sin((TAU * f * s) / 32000) * sin((PI * s) / 640) ** 2; } } } return nivela(p, 0.018); };
export const viento = () => { const p = pista(16, 22050); ruido(p, { grave: 90, agudo: 520, vol: 1, onda: (u) => 0.55 + 0.3 * sin(TAU * 2 * u) + 0.15 * sin(TAU * 5 * u + 1), rnd: azar(4967) }); return nivela(p, 0.028); };
export const sonidos = () => { const y = TB.y + 1; return [
  { id: 'guitarras', crea: guitarra, pos: [-5.6, y, -5.2], cerca: 7, vol: 0.95, compas: true, eco: 0.18 }, { id: 'palmas', crea: palmas, pos: [-2.2, y, -5], cerca: 6, vol: 0.75, compas: true, eco: 0.15 }, { id: 'tacones', crea: tacones, pos: [BAILA.x, TB.y, BAILA.z], cerca: 5, vol: 0.8, compas: true, eco: 0.12 },
  { id: 'sala', crea: sala, pos: [-5, 1.2, 2], cerca: 6, vol: 0.5 }, { id: 'barra', crea: taberna, pos: [BARRA.x, 1.2, 1], cerca: 3, vol: 0.3 }, { id: 'taberna', crea: taberna, pos: [(TABERNA.x0 + TABERNA.x1) / 2, 1.2, 1.5], cerca: 5, vol: 0.55 },
  { id: 'tertulia', crea: tertulia, pos: [16.9, 1, 7], cerca: 3, vol: 0.5 }, { id: 'fuente', crea: () => hilo(), pos: [5.5, altura(5.5, -8) + 0.6, -8.8], cerca: 3, vol: 0.4 }, { id: 'grillos', crea: grillos, pos: [-20, 9, -16], cerca: 8, vol: 0.4 }, { id: 'viento', crea: viento, pos: [2, 14, -17], cerca: 12, vol: 0.45 },
]; }; void max; void abs;
