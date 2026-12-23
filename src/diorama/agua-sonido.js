// El agua suena a burbujas: al romper la superficie atrapa aire y cada burbuja da una nota breve que sube al estallar.
// Tono y duración salen de su radio (Minnaert; van den Doel, «Physically based models for liquid sounds», 2005). Sin ruido continuo, que es lo que zumba.
import { pista, nivela, azar } from './sonido.js';
const { sin, exp, max, min, floor, round, PI } = Math, TAU = 2 * PI;

export function burbuja(p, t, r, vol, sube = 0.1) { // r: radio en metros
  const { sr, datos } = p, f = 3.1 / r, d = 0.13 / r + 0.0072 * r ** -1.5; if (f > sr * 0.42) return;
  const n = min(datos.length, floor((5.5 / d) * sr)), o = round(t * sr), s = (sube * d) / 2; let i = 0;
  for (; i < n; i++) { const u = i / sr; datos[(o + i) % datos.length] += vol * sin(TAU * f * (1 + s * u) * u) * exp(-d * u) * min(1, i / 6); }
}
// Curva irregular y cerrada entre 0 y 1: el caudal nunca es parejo
export function caudal(segundos, porSegundo, rnd) { const n = max(4, round(segundos * porSegundo)), v = Array.from({ length: n }, () => rnd()); return (t) => { const x = ((t / segundos) * n) % n, i = floor(x), f = x - i, k = f * f * (3 - 2 * f); return v[i % n] * (1 - k) + v[(i + 1) % n] * k; }; }
// densidad: burbujas por segundo; r0 y r1: radios en milímetros; fino: cuánto dominan las pequeñas; espuma: siseo a ráfagas de la salpicadura
export function agua({ segundos = 13, sr = 32000, semilla = 31, densidad = 620, r0 = 0.45, r1 = 4.2, fino = 1.9, espuma = 1.5, golpes = 0, rms = 0.07, onda = () => 1 } = {}) {
  const p = pista(segundos, sr), rnd = azar(semilla), lento = caudal(segundos, 1.3, rnd), vivo = caudal(segundos, 9, rnd), n = round(segundos * densidad);
  const fuerza = (t) => (0.35 + 0.4 * lento(t) + 0.65 * vivo(t) ** 2) * onda(t / segundos);
  for (let i = 0; i < n; i++) { const t = rnd() * segundos, k = fuerza(t); if (rnd() > k) continue; const r = (r0 * (r1 / r0) ** (rnd() ** fino)) / 1000; burbuja(p, t, r, (0.25 + 0.75 * rnd() ** 3) * (r * 1000) ** -0.25 * (0.5 + 0.5 * k), 0.05 + 0.15 * rnd()); }
  // Borbotones: racimos que bajan de tamaño, como cuando el chorro se traga una bocanada de aire
  for (let g = 0; g < golpes * segundos; g++) { const t = rnd() * segundos, m = 5 + floor(rnd() * 8); let u = t, r = 4 + 5 * rnd(); for (let j = 0; j < m; j++) { burbuja(p, u % segundos, r / 1000, 0.42 * (1 - j / (m + 3)), 0.12); u += 0.018 + 0.05 * rnd(); r *= 0.82 + 0.16 * rnd(); } }
  if (espuma) { // gotas minúsculas: chasquidos de pocos milisegundos, agrupados
    const m = round(segundos * 1500), d = p.datos; for (let i = 0; i < m; i++) { const t = rnd() * segundos, k = fuerza(t); if (rnd() > k * k) continue; const o = floor(t * sr), l = floor(sr * (0.001 + 0.005 * rnd() ** 2)), v = espuma * (0.3 + rnd()) * k; const tono = 0.25 + 0.35 * rnd(); let a = 0, b = 0; for (let j = 0; j < l; j++) { b += tono * (rnd() * 2 - 1 - b); a += 0.12 * (b - a); d[(o + j) % d.length] += (b - a) * v * min(1, j / 5) * (1 - j / l) ** 1.5; } }
  }
  return nivela(p, rms, 0.92);
}
// Surtidor sobre pila de piedra, caño grueso, hilo en la alberca y orilla del puerto
export const fuente = () => agua({ golpes: 0.8 });
export const cano = () => agua({ semilla: 57, segundos: 11, densidad: 460, r0: 0.6, r1: 7, fino: 1.6, golpes: 2.4, espuma: 1.7 });
export const hilo = () => agua({ semilla: 71, segundos: 12, densidad: 170, r0: 0.6, r1: 3.6, fino: 1.5, golpes: 0.5, espuma: 0.6, rms: 0.05 });
export const orilla = () => agua({ semilla: 83, segundos: 16, densidad: 420, r0: 0.8, r1: 9, fino: 1.6, golpes: 1, espuma: 1.6, rms: 0.06, onda: (u) => 0.1 + 0.9 * max(0, sin(TAU * 4 * u) * 0.75 + 0.35 * sin(TAU * 7 * u + 1)) ** 1.5 });
