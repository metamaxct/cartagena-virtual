// Sonidos de la cacería, sintetizados: el público, que sube con cada quiebro, las palmas, el galope, los gruñidos, el cuerno y el agua de la cloaca.
import { pista, nivela, golpea, ruido, murmullo, azar } from './sonido.js';
import { agua as chorro } from './agua-sonido.js';
import { gaviotas } from './palacio-sonido.js';
import { cuerno as toque } from './muralla-sonido.js';
import { CICLO, PASES, ENTRA, SALE, jabali, andado, animo, suave, FOSA, CARCEL } from './anfiteatro-datos.js';
const { sin, exp, min, max, PI, floor, abs } = Math, TAU = 2 * PI;
const SR = 16000;
// Miles de voces: ruido grave con formantes que crece cuando el animal pasa cerca. Sigue el ciclo de la cacería
export function clamor() { const p = pista(CICLO, SR), { datos: d } = p, r = azar(1301), n = d.length, f = [[420, 0.9], [760, 0.7], [1180, 0.42], [2300, 0.16]].map(([h, v]) => ({ c: 2 * Math.cos((TAU * h) / SR) * 0.965, b: 0.965 ** 2, y1: 0, y2: 0, v })); const mezcla = floor(0.5 * SR), extra = new Float32Array(mezcla); for (let i = -4000; i < n + mezcla; i++) { const x = r() * 2 - 1; let s = 0; for (const q of f) { const y = x + q.c * q.y1 - q.b * q.y2; q.y2 = q.y1; q.y1 = y; s += y * q.v; } if (i < 0) continue; const t = i / SR, sube = max(animo(t), ...PASES.map((k) => 0.8 * suave(k - 4, k, t) * (1 - suave(k + 0.4, k + 1, t)))), g = s * (0.24 + 0.05 * sin((TAU * 7 * t) / CICLO) + 0.05 * sin((TAU * 17 * t) / CICLO) + sube) * (0.9 + 0.1 * sin(TAU * t * 3)); if (i < n) d[i] = g; else extra[i - n] = g; } for (let i = 0; i < mezcla; i++) { const k = i / mezcla; d[i] = d[i] * Math.sqrt(k) + extra[i] * Math.sqrt(1 - k); } return nivela(p, 0.06); }
export function palmas() { const p = pista(CICLO, SR), r = azar(1303), { datos: d } = p; for (let k = 0; k < 5200; k++) { const t = r() * CICLO; if (r() > animo(t)) continue; const o = floor(t * SR), n = floor((0.008 + 0.012 * r()) * SR), v = 0.2 + 0.8 * r(), a = 0.3 + 0.5 * r(); let y = 0; for (let i = 0; i < n; i++) { y += a * (r() * 2 - 1 - y); d[(o + i) % d.length] += v * y * exp((-5 * i) / n) * min(1, i / 5); } } return nivela(p, 0.03); }
export function galope() { const p = pista(CICLO, SR), r = azar(1307); let u = 0; for (let t = ENTRA; t < SALE; t += 0.004) { const a = andado.jabali(t) * (5.2 / TAU); if (floor(a * 2) !== floor(u * 2)) { const v = min(1, (andado.jabali(t) - andado.jabali(t - 0.1)) / 0.45); for (const [q, w] of [[0, 1], [0.06, 0.7]]) golpea(p, t + q, 74 + 24 * r(), { vol: (0.25 + 0.75 * v) * w, dura: 0.1, baja: 0.5, piel: 0.55, rnd: r }); } u = a; } return nivela(p, 0.05); }
// Gruñido: pulsos graves y roncos
export function grunidos() { const p = pista(CICLO, SR), r = azar(1311), { datos: d } = p; for (const t0 of [9, 10.2, 13.4, 17, 20.6, 25, 26.8, 28.6, 29.8, 33, 36.4, 39, 41.4, 43, 46, 51, 57, 63, 68]) { const n = floor((0.28 + 0.2 * r()) * SR), o = floor(t0 * SR), f0 = 62 + 24 * r(); let y = 0, z = 0; for (let i = 0; i < n; i++) { const s = i / SR, e = sin((PI * i) / n) ** 0.7, pul = max(0, sin(TAU * f0 * (1 - 0.3 * i / n) * s)) ** 3; y += 0.3 * ((r() * 2 - 1) * pul + 0.7 * pul - y); z += 0.12 * (y - z); d[o + i] += e * (y - z) * 1.6; } } return nivela(p, 0.03); }
export function cuernoA() { const c = toque(), p = pista(CICLO, SR), k = c.sr / SR; let pico = 0; for (const v of c.datos) pico = max(pico, abs(v)); const n = floor(3.4 * SR); for (let i = 0; i < n; i++) { const j = min(c.datos.length - 1, floor(i * k)), e = min(1, i / 800, (n - i) / 6000); p.datos[floor(2.4 * SR) + i] = (c.datos[j] / (pico || 1)) * e; } return nivela(p, 0.03); }
export const agua = () => chorro({ semilla: 131, segundos: 10, densidad: 160, r0: 1, r1: 7, fino: 1.2, golpes: 2, espuma: 0.4, rms: 0.05 });
export const calle = () => nivela(murmullo(12, { voces: 16, semilla: 1319 }), 0.05), sala = () => nivela(murmullo(9, { voces: 4, semilla: 1321 }), 0.045), cerca = () => nivela(murmullo(11, { voces: 26, semilla: 1327 }), 0.05);
export const sonidos = (dato = {}) => [
  { id: 'público', crea: clamor, pos: [0, 7, 0], cerca: 34, vol: 0.62, compas: true },
  { id: 'palmas', crea: palmas, pos: [0, 7, -22], cerca: 26, vol: 0.5, compas: true },
  { id: 'voces de la grada', crea: cerca, pos: [11, 7, -26], cerca: 9, vol: 0.45 },
  { id: 'galope', crea: galope, pos: dato.jabali || [-8, 0.5, -8], cerca: 9, vol: 0.7, compas: true },
  { id: 'gruñidos', crea: grunidos, pos: dato.jabali || [-8, 0.5, -8], cerca: 8, vol: 0.6, compas: true },
  { id: 'cuerno', crea: cuernoA, pos: [28, 4, -6], cerca: 24, vol: 0.45, compas: true },
  { id: 'salas', crea: sala, pos: [0.8, 1.6, 29], cerca: 6, vol: 0.5 },
  { id: 'cloaca', crea: agua, pos: [0.2, -3.6, 32], cerca: 4.5, vol: 0.45 },
  { id: 'calle', crea: calle, pos: [44, 1.6, 32], cerca: 12, vol: 0.45 },
  { id: 'gaviotas', crea: gaviotas, pos: [0, 22, 60], cerca: 36, vol: 0.18 },
]; void ruido; void FOSA; void CARCEL;
