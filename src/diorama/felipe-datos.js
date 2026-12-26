// La muralla de Felipe II en obras, Cartagena, 1576. Metros; +x hacia levante, +z hacia el Almarjal (norte), que es donde está quien mira. La ladera del Molinete sube hacia atrás.
// [D] consta en una fuente; [F] visto en planos o restos; [H] hipótesis: el recorrido está encogido y ordenado para que quepa en el tablero.
import { suave, dia } from './aire.js';
const { sin, cos, abs, max, min, hypot, PI, floor } = Math;
export const B = [-60, 60, -46, 40], BP = B, BASE = -5.5, contorno = [[B[0], B[2]], [B[1], B[2]], [B[1], B[3]], [B[0], B[3]]], SOL = [-0.52, 0.5, 0.6], CICLO = 100, AGUA = -0.06;
const N = (x, z) => 0.5 * sin(x * 0.23 + z * 0.17 + 0.6) + 0.3 * sin(x * 0.51 - z * 0.41 + 1) + 0.2 * sin(z * 0.97 + x * 0.6);
export const cerro = (x) => 1.6 + 13.6 * suave(36, 2, x) * suave(-92, -50, x);
export const SALE = -2; // línea del lienzo nuevo
export const CAMINO = (x, z) => suave(3.1, 1.7, abs(x - (42 + 1.2 * sin(z * 0.12) * suave(2, 12, z)))) * suave(B[2], -40, z);
// Zanja del cimiento: entre estas x el muro aún no existe
export const ZANJA = { x0: 27.5, x1: 36.2, hondo: 1.15, w: 1.5 }, PUERTA = { x: 42, z: -2, w: 3.1, h: 8.1 };
export function suelo(x, z) {
  const s = suave(23, -36, z), y = cerro(x) * s, marjal = suave(12, 19, z), n = N(x * 1.6, z * 1.6);
  const charco = 0.16 + 0.62 * n - 0.32 * suave(20, 38, z), seco = y + 0.1 + 0.12 * N(x * 2, z * 2) * (1 - 0.8 * CAMINO(x, z));
  let r = seco + (max(-0.75, charco) - seco) * marjal; const c = CAMINO(x, z) * marjal; r += (0.36 - r) * c;
  if (x > ZANJA.x0 - 0.6 && x < ZANJA.x1 + 0.6) r -= ZANJA.hondo * suave(ZANJA.w / 2 + 0.25, ZANJA.w / 2 - 0.05, abs(z - SALE)) * suave(ZANJA.x0 - 0.5, ZANJA.x0 + 0.1, x) * suave(ZANJA.x1 + 0.5, ZANJA.x1 - 0.1, x);
  for (const [a, b, w, d, y0] of RELLANOS) { const q = max(abs(x - a) - w / 2, abs(z - b) - d / 2); if (q < 3.2) r += (y0 - r) * suave(3.2, 0.1, q); }
  return r;
}
// ---------- murallas ----------
export const DEAN = [[-59.9, -7.4], [-46, -5.6], [-24, -3.6]], TORRE = { x: -40, z: -4.2, r: 4.1, alto: 5.2 }; // [D] piedra, media torre cilíndrica a mitad de la cortina
export const SERRETA = { rey: [[-24, -3.6], [-24, 1.0]], oreja: { x: -24.2, z: 3.1, r: 2.3 }, caras: [[-24, 5.2], [-12, 12.4], [-1, 4.4]], flanco: [[-1, 4.4], [-1, -2]], casamata: { x: -24, z: -1.2 } }; // [D] orejón y boca de casamata; [H] planta
export const TAPIA = { x0: -1, x1: 27.4, g: 1.8, tal: 0.2, alto: 3, l: 2, h: 0.82, rota: [6.2, 9.8] }, TAPIAL = { x0: 13, x1: 19 }; // [D] unos 3 m de alto, tapia ataluzada sobre cimiento de argamasa
export const cotaTapia = (x) => { const i = floor((x - TAPIA.x0) / TAPIA.l), a = TAPIA.x0 + (i + 0.5) * TAPIA.l; return Math.round((SALE_Y(a) + TAPIA.alto) / TAPIA.h) * TAPIA.h; };
export const SALE_Y = (x) => cerro(x) * suave(23, -36, SALE) + 0.1;
export const topeTapia = (x) => { const c = cotaTapia(x); if (x > TAPIAL.x1) return c - TAPIA.h * (x > 23 ? 2 : 1); if (x > TAPIAL.x0) return cotaTapia(16) - TAPIA.h * 0.5; if (x > TAPIA.rota[0] && x < TAPIA.rota[1]) return c - 1.5; return c; };
// ---------- lo demás ----------
export const MOLINOS = [{ x: -34, z: -35, r0: 2.7, r1: 2.2, alto: 6.4, giro: 0.35 }, { x: -15, z: -38.5, r0: 2.6, r1: 2.1, alto: 6.2, giro: 0.2 }, { x: 1, z: -36, r0: 2.6, r1: 2.15, alto: 6, giro: 0.45 }]; // [D] molinos de viento para el bizcocho; [H] número y forma
export const HORNO = { x: -24, z: -24.5, w: 9.4, d: 6.4, h: 3.3 }, MESA = { x: 7.4, z: 11.2 }, DERRIBO = { x: 32, z: -7.6, w: 6.4, d: 5.4, h: 3.8 };
const altoEn = (x, z) => cerro(x) * suave(23, -36, z) + 0.1;
// Casas: x, z, ancho, fondo, alto, tipo
export const CASAS = []; { const r = (n) => abs(sin(n * 12.9 + 2.3) * 43758.5) % 1; let n = 0; for (const [z, a, b] of [[-16.5, 11, 38], [-25.5, 8, 38], [-34.5, 9, 38], [-42.4, 9, 38], [-9.4, 46.2, 59], [-18, 46.2, 59], [-27, 46.2, 59], [-36, 46.2, 59]]) for (let x = a; x < b - 4; n++) { const w = min(b - x, 5.2 + 1.7 * r(n)), d = 5.2 + 0.7 * r(n + 40), h = r(n + 80) > 0.7 ? 5.4 : 3.3; CASAS.push([x + w / 2, z, w - 0.1, d, h, n % 5]); x += w + (n % 3 === 1 ? 2 : 0.05); } }
export const ADOSADAS = [[-55.6, -10.6, 5.6, 4.6, 3.7, 0], [-49.6, -9.6, 5.6, 4.6, 3.5, 1], [-32.6, -8, 5.6, 4.6, 3.6, 2], [-27.4, -7.6, 4.6, 4.6, 3.4, 3]]; // [D] casas pegadas al muro, con huecos abiertos en él
const RELLANOS = [...MOLINOS.map((m) => [m.x, m.z, 7, 7, altoEn(m.x, m.z)]), [HORNO.x, HORNO.z, 13, 9.5, altoEn(HORNO.x, HORNO.z)], [MESA.x, MESA.z, 3.4, 2.4, altoEn(MESA.x, MESA.z)], [-46, 30, 5, 4, 0.2], [DERRIBO.x, DERRIBO.z, 8, 6.4, altoEn(DERRIBO.x, DERRIBO.z)], ...ADOSADAS.map(([x, z, w, d]) => [x, z, w - 1, d - 1.6, altoEn(x, z)])];
export const RAMPA = { x0: 1, x1: 12.6, z: SALE - 2.05, w: 1.3 }; // tablones por dentro, hasta lo alto de la tapia
export const yRampa = (x) => { const a = SALE_Y(1) + 0.9, b = topeTapia(14) + 0.02; return x > RAMPA.x1 ? b : x < RAMPA.x0 ? suelo(x, RAMPA.z) : Math.max(suelo(x, RAMPA.z) + 0.1, a + (b - a) * suave(RAMPA.x0, RAMPA.x1, x)); };
export const dato = { t: 0 }, pisa = suelo;
const seg = (x, z, [a, b], [c, d]) => { const t = max(0, min(1, ((x - a) * (c - a) + (z - b) * (d - b)) / ((c - a) ** 2 + (d - b) ** 2))); return hypot(x - a - t * (c - a), z - b - t * (d - b)); };
export function macizo(x, z, techada = true) {
  if (x < B[0] - 1 || x > B[1] + 1 || z < B[2] - 1 || z > B[3] + 1) return -40; const y = suelo(x, z);
  for (const m of MOLINOS) { const d = hypot(x - m.x, z - m.z); if (d < 3.4) return y + m.alto + 4; const c = cos(m.giro), s = sin(m.giro), u = (x - m.x) * s + (z - m.z) * c, v = (x - m.x) * c - (z - m.z) * s; if (u > 0 && u < 5 && abs(v) < 6) return y + m.alto + 6; }
  for (let i = 1; i < DEAN.length; i++) if (seg(x, z, DEAN[i - 1], DEAN[i]) < 1.6) return y + 5; if (hypot(x - TORRE.x, z - TORRE.z) < TORRE.r + 0.8) return y + 7.4;
  for (const [a, b] of [[SERRETA.rey[0], SERRETA.rey[1]], [SERRETA.caras[0], SERRETA.caras[1]], [SERRETA.caras[1], SERRETA.caras[2]], [SERRETA.flanco[0], SERRETA.flanco[1]]]) if (seg(x, z, a, b) < 1.7) return y + 6; if (hypot(x - SERRETA.oreja.x, z - SERRETA.oreja.z) < 3) return y + 6;
  if (x > TAPIA.x0 - 0.5 && x < TAPIA.x1 + 0.6 && abs(z - SALE) < 1.9) return max(y, topeTapia(x)) + (x > TAPIAL.x0 - 1 && x < TAPIAL.x1 + 1 ? 2.8 : 0.6); if (x > RAMPA.x0 && x < TAPIAL.x1 + 1 && z < SALE && z > SALE - 3) return max(y, yRampa(x)) + 2.4;
  if (abs(x - PUERTA.x) < 5.4 && abs(z - PUERTA.z) < 2.4) return y + 10.2; if (abs(x - HORNO.x) < 5.2 && abs(z - HORNO.z) < 3.8) return y + (techada ? 6 : 3.5); if (abs(x - DERRIBO.x) < 3.8 && abs(z - DERRIBO.z) < 3.4) return y + 4.4;
  for (const [a, b, w, d, h] of CASAS.concat(ADOSADAS)) if (abs(x - a) < w / 2 + 0.7 && abs(z - b) < d / 2 + 0.7) return suelo(a, b + d / 2) + h + 2.8 + max(0, y - suelo(a, b + d / 2)) * 0.4;
  return max(y, AGUA) + 0.45;
}
export const vistas = {
  conjunto: { texto: 'La ciudad por cercar', a: 0.12, b: 0.36, d: 128, t: [0, 3, -4], vertical: { a: 0.3, b: 0.5, d: 220, t: [0, 2, -4] } },
  dean: { texto: 'La muralla vieja', a: -0.35, b: 0.12, d: 30, ancho: 1.3, t: [-42, 8.6, -5] },
  ventanas: { texto: 'Puertas en la muralla', a: 0.3, b: 0.08, d: 15, ancho: 1.3, t: [-52, 8.2, -6.4] },
  plano: { texto: 'El plano', a: -0.4, b: 0.34, d: 9, ancho: 1.3, t: [7.4, 2.9, 11] },
  serreta: { texto: 'El baluarte', a: -0.5, b: 0.24, d: 36, ancho: 1.3, t: [-13, 5, 3] },
  casamata: { texto: 'La casamata', a: -1.1, b: 0.16, d: 15, ancho: 1.3, t: [-24, 6.4, 0] },
  tapial: { texto: 'La tierra apisonada', a: 0.3, b: 0.24, d: 17, ancho: 1.3, t: [17, 6.4, -1.8] },
  pisones: { texto: 'A golpe de pisón', a: 0.5, b: 0.3, d: 9.5, ancho: 1.3, t: [16.6, 7.7, -2] },
  rampa: { texto: 'Las espuertas', a: 2.45, b: 0.52, d: 11.5, ancho: 1.3, t: [11, 7.2, -3.4] },
  corte: { texto: 'La muralla por dentro', a: 0.92, b: 0.2, d: 12, ancho: 1.3, t: [27, 2.6, -2] },
  derribo: { texto: 'La casa que estorba', a: -0.2, b: 0.36, d: 19, ancho: 1.3, t: [32, 2.6, -5.6] },
  hallazgo: { texto: 'Lo que sale de la zanja', a: 0.42, b: 0.34, d: 10, ancho: 1.3, t: [32.4, 1.1, -0.8] },
  puerta: { texto: 'La puerta del rey', a: 0.24, b: 0.14, d: 23, ancho: 1.3, t: [42, 4.2, -1.6] },
  escudo: { texto: 'El escudo', a: 0.14, b: 0.02, d: 8, ancho: 1.3, t: [42, 6.6, -1] },
  derrumbe: { texto: 'Después de la lluvia', a: -0.3, b: 0.24, d: 14, ancho: 1.3, t: [7.8, 6, -0.6] },
  molinos: { texto: 'Los molinos', a: -0.35, b: 0.16, d: 36, ancho: 1.3, t: [-24, 17, -33] },
  horno: { texto: 'El bizcocho', a: 0.2, b: 0.5, d: 14, ancho: 1.3, t: [-24, 12.6, -24], abre: true },
  almarjal: { texto: 'El Almarjal', a: 0.5, b: 0.24, d: 30, ancho: 1.3, t: [-24, 0.8, 26] },
  anguilas: { texto: 'Las anguilas', a: -0.3, b: 0.2, d: 10, ancho: 1.3, t: [-17, 0.9, 27.6] },
  lobos: { texto: 'Zorros y lobos', a: 0.5, b: 0.2, d: 12, ancho: 1.3, t: [-45, 1.2, 28.6] },
};
export const luz = { ...dia({ sol: 4.0, exposicion: 1.24 }) };
export const silueta = contorno.flatMap(([x, z]) => [[x, BASE - 1, z], [x, suelo(x, z) + 6, z]]).concat(MOLINOS.map((m) => [m.x, suelo(m.x, m.z) + 13, m.z])); void PI;
