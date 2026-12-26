// La muralla de Carlos III en tres momentos: en obras (hacia 1775), terminada (hacia 1790) y hoy. Metros; +z hacia el puerto, +x hacia levante; la línea magistral de las cortinas corre por z = 0.
// [D] consta en una fuente; [F] visto en fotografías; [H] hipótesis: el baluarte es un tipo, no copia ninguno de los conservados.
import { suave, dia } from './aire.js';
const { sin, abs, max, min, hypot, floor } = Math;
export const B = [-60, 60, -46, 56], BASE = -9, CORTE = -40, SOL = [-0.52, 0.55, 0.65], CICLO = 180;
export const rect = (a, b, c, d) => [[a, c], [b, c], [b, d], [a, d]], contorno = rect(CORTE, B[1], B[2], B[3]), contornoT = rect(B[0], CORTE, B[2], B[3]);
export const CORDON = 8, TERRE = 7.6, PARA = 9.2, TALUD = 6, GRUESO = 2.6, HIL = 0.46; // [F] talud y cordón; [H] medidas
export const LINEA = [[-60, 0], [-22, 0], [-22, 13], [0, 30], [22, 13], [22, 0], [60, 0]];
export const SEG = LINEA.slice(0, -1).map((a, i) => { const b = LINEA[i + 1], L = hypot(b[0] - a[0], b[1] - a[1]), u = [(b[0] - a[0]) / L, (b[1] - a[1]) / L]; return { a, b, L, u, n: [-u[1], u[0]], s0: 0 }; }); SEG.forEach((g, i) => { if (i) g.s0 = SEG[i - 1].s0 + SEG[i - 1].L; });
export const LARGO = SEG.at(-1).s0 + SEG.at(-1).L;
// Línea desplazada d metros hacia fuera, con las esquinas a inglete
export const off = (d) => LINEA.map((p, i) => { const a = SEG[max(0, i - 1)].n, b = SEG[min(SEG.length - 1, i)].n, k = d / (1 + a[0] * b[0] + a[1] * b[1]); return [p[0] + (a[0] + b[0]) * k, p[1] + (a[1] + b[1]) * k]; });
export const en = (s, d) => { let i = SEG.length - 1; while (i && SEG[i].s0 > s) i--; const g = SEG[i], t = s - g.s0; return [g.a[0] + g.u[0] * t + g.n[0] * d, g.a[1] + g.u[1] * t + g.n[1] * d, i]; };
export function dentro(x, z) { if (z <= 0) return true; let d = false; for (let i = 1, j = 5; i <= 5; j = i++) { const p = LINEA[i], q = LINEA[j]; if (p[1] > z !== q[1] > z && x < ((q[0] - p[0]) * (z - p[1])) / (q[1] - p[1]) + p[0]) d = !d; } return d; }
export function cerca(x, z) { let m = 1e9, s = 0; for (const g of SEG) { const t = min(g.L, max(0, (x - g.a[0]) * g.u[0] + (z - g.a[1]) * g.u[1])), d = hypot(x - g.a[0] - g.u[0] * t, z - g.a[1] - g.u[1] * t); if (d < m) { m = d; s = g.s0 + t; } } return { d: dentro(x, z) ? -m : m, s }; }
const N = (x, z) => 0.5 * sin(x * 0.31 + z * 0.23 + 0.6) + 0.3 * sin(x * 0.67 - z * 0.53 + 1) + 0.2 * sin(z * 1.27 + x * 0.8);
export const orillaZ = (x) => 43 + 1.6 * sin(x * 0.09) + 0.8 * sin(x * 0.23 + 1);
// Terreno natural: playa, pie de obra y la ladera de la ciudad
export const natural = (x, z) => { const o = orillaZ(x); return 0.35 + 0.07 * N(x, z) - 0.45 * suave(24, o, z) - 3.4 * suave(o - 2, 58, z) + 7.25 * suave(-9, -27, z + 1.2 * N(x * 0.6, z * 0.4)); };
// Altura del muro en obras, a lo largo de la línea
export const ZANJA = 124;
export function tope(s) { const q = (v) => floor(v / HIL) * HIL; if (s < 57) return CORDON; if (s < 92) return q(CORDON - 4.2 * ((s - 57) / 35)); if (s < ZANJA) return q(3.8 - 3.2 * ((s - 92) / (ZANJA - 92))); if (s < ZANJA + 9) return -0.6; return -1.75; }
export const relleno = (s, d) => (s < 57 ? TERRE : max(-9, tope(s) - 0.95)) - max(0, -d - (s < 57 ? 7.5 : 6 + 1.5 * sin(s * 0.3))) * 0.62;
export function sueloObra(x, z) {
  const y = natural(x, z), { d, s } = cerca(x, z); if (s > ZANJA - 1 && d > -3.4 && d < 2.6) return y - 2.1 * suave(2.6, 1.8, d) * suave(-3.4, -2.6, d) * suave(ZANJA - 1, ZANJA, s); if (d > -0.9) return y; const f = relleno(s, d) + 0.06 * N(x * 2, z * 2); return max(y, f);
}
export const plaza = (x, z) => cerca(x, z).d < -0.3;
export const sueloGuardia = (x, z) => (plaza(x, z) ? TERRE : natural(x, z));
export const VIAL = { z0: 44, z1: 52 }, SENDA = { z0: 37.4, z1: 40.6 }, CALLE = { z0: -44, z1: -36.5 };
export const cesped = (x, z) => 0.35 + 0.05 * N(x, z);
export const sueloHoy = (x, z) => (plaza(x, z) ? TERRE + 0.04 : z > SENDA.z0 && z < SENDA.z1 ? 0.42 : z > VIAL.z0 - 2.2 ? 0.44 : cesped(x, z));
export const estado = (t) => { const u = ((t % CICLO) + CICLO) % CICLO, s = (a, b) => suave(a, b, u); return { u, obra: 1 - s(66, 68) + s(178, 179.6), guardia: s(66, 68) - s(116, 118.5), hoy: s(118.5, 121.5) - s(177, 178.6) }; };
export const FASES = [['obra', 0, 66], ['guardia', 68, 116], ['hoy', 121.5, 177]]; // entre una y otra, el cambio
export const dato = { t: 0, cerrada: true }, HORA = { obra: 6, guardia: 72, hoy: 124 };
// Dónde está cada cosa
export const CABRIA = { x: 14.6, z: 26.4 }, CALERA = { x: 45, z: 19 }, BALSA = { x: 35, z: 26 }, MESA = { x: -8, z: -30 }, CARGA = { x: -31, z: 27 }, GARITA = [0, 27.6];
export const CANONES = [[46, 0], [62, 0], [72, 0], [86, 0], [96, 0], [112, 0], [126, 0], [138, 0], [150, 0]].map(([s]) => s);
export const PALMAS = [[-32, 34], [-20, 34], [30, 34], [42, 34], [54, 34], [-30, -8], [30, -8], [44, -8], [56, -8]], FICUS = [[-22, -22], [6, -23], [34, -22]], PINOS = [[-34, 12], [36, 10], [50, 14]], FAROLAS = [[-26, 36.6], [-6, 36.6], [14, 36.6], [34, 36.6], [54, 36.6], [-30, -12], [-12, -12], [12, -12], [32, -12], [50, -12]], COCHES = [[-16, 46.2, 1, 0xb8bcc0], [22, 49.8, -1, 0x7c2f2a], [44, 46.2, 1, 0x35506a], [6, -38.4, 1, 0xd8d8d4], [40, -42, -1, 0x3c4246]];
export const BANCOS = [[-14, -9, 0], [2, 13, 0], [22, -9, 0], [-14, 35.8, 0], [24, 35.8, 0]];
export function macizo(x, z) {
  if (x < B[0] - 1 || x > B[1] + 1 || z < B[2] - 1 || z > B[3] + 1) return -40; const e = estado(dato.t), { d, s } = cerca(x, z); if (x < CORTE && !dato.cerrada) return -8;
  if (e.obra > 0.5) { if (d < 3.4 && d > -3) return max(natural(x, z), tope(s)) + (s > 38 && s < 118 && d > 0 ? 2 : 0.5); if (hypot(x - CABRIA.x, z - CABRIA.z) < 4) return 11.6; if (hypot(x - CALERA.x, z - CALERA.z) < 4) return 5.4; return sueloObra(x, z) + 0.4; }
  if (hypot(x - GARITA[0], z - GARITA[1]) < 1.9) return 12.8; if (d < 1.6 && d > -1.5) return PARA + 0.3; if (e.hoy > 0.5) { for (const [a, b] of PALMAS) if (hypot(x - a, z - b) < 2.4) return sueloHoy(x, z) + 9; for (const [a, b] of FICUS) if (hypot(x - a, z - b) < 6.4) return TERRE + 9; for (const [a, b] of PINOS) if (hypot(x - a, z - b) < 3) return 8.6; for (const [a, b] of FAROLAS) if (hypot(x - a, z - b) < 0.8) return sueloHoy(x, z) + 6.6; for (const [a, b] of COCHES) if (abs(x - a) < 2.6 && abs(z - b) < 1.3) return sueloHoy(x, z) + 1.9; return sueloHoy(x, z) + 0.35; }
  return max(0, sueloGuardia(x, z)) + 0.4;
}
const m = (n, seg) => [HORA[n], CICLO, seg];
export const vistas = {
  conjunto: { texto: 'La muralla en obras', a: 0.42, b: 0.55, d: 124, t: [2, 0, 4], momento: m('obra', 58), vertical: { a: 0.42, b: 0.62, d: 236, t: [2, 0, 4] } },
  zanja: { texto: 'La zanja de cimientos', a: 0.3, b: 0.42, d: 21, ancho: 1.3, t: [43, -0.6, 0], momento: m('obra', 56) },
  canteros: { texto: 'Los canteros', a: 0.42, b: 0.3, d: 15, ancho: 1.3, t: [-29, 1, 17], momento: m('obra', 56) },
  cal: { texto: 'El horno de cal', a: 0.16, b: 0.3, d: 24, ancho: 1.3, t: [41, 1.6, 22], momento: m('obra', 56) },
  mortero: { texto: 'Cal, arena y agua', a: 0.5, b: 0.3, d: 9.5, ancho: 1.3, t: [34.4, 0.9, 27], momento: m('obra', 56) },
  andamio: { texto: 'Sillar a sillar', a: -0.62, b: 0.24, d: 17, ancho: 1.3, t: [-10.5, 5.4, 22.6], momento: m('obra', 56) },
  tapial: { texto: 'Tierra apisonada', a: 3.5, b: 0.42, d: 15, ancho: 1.3, t: [9.5, 2.6, 15], momento: m('obra', 56) },
  tierra: { texto: 'La tierra, a hombros', a: 2.75, b: 0.4, d: 30, ancho: 1.3, t: [22, 3.4, -12], momento: m('obra', 56) },
  ingeniero: { texto: 'El plano', a: 0.5, b: 0.22, d: 8.6, ancho: 1.3, t: [-8, 8.7, -30], momento: m('obra', 56) },
  terminada: { texto: 'El baluarte, terminado', a: 0.5, b: 0.4, d: 122, t: [0, 3, 8], momento: m('guardia', 40), vertical: { a: 0.5, b: 0.44, d: 212, t: [0, 3, 6] } },
  esquina: { texto: 'La esquina del baluarte', a: 0.24, b: 0.05, d: 34, ancho: 1.3, t: [0, 5.6, 26], momento: m('guardia', 40) },
  garita: { texto: 'La garita', a: 2.7, b: 0.18, d: 12, ancho: 1.3, t: [0, 9.2, 26], momento: m('guardia', 40) },
  canones: { texto: 'Cañones hacia el mar', a: 2.35, b: 0.3, d: 22, ancho: 1.3, t: [11, 8.2, 18], momento: m('guardia', 40) },
  corte: { texto: 'La muralla por dentro', a: -1.24, b: 0.1, d: 26, ancho: 1.3, t: [-40, 3.4, -1.6], abre: true, momento: m('guardia', 40) },
  hoy: { texto: 'La muralla hoy', a: 0.44, b: 0.42, d: 124, t: [2, 3, 6], momento: m('hoy', 48), vertical: { a: 0.44, b: 0.46, d: 214, t: [2, 3, 6] } },
  paseo: { texto: 'De paseo por arriba', a: 0.62, b: 0.13, d: 19, ancho: 1.3, t: [-8, 9.6, -8], momento: m('hoy', 48) },
  mirador: { texto: 'Junto a la garita', a: 2.5, b: 0.2, d: 14, ancho: 1.3, t: [1.4, 8.8, 23], momento: m('hoy', 48) },
  pie: { texto: 'Al pie del muro', a: -0.32, b: 0.1, d: 24, ancho: 1.3, t: [-9, 4.4, 25], momento: m('hoy', 48) },
};
export const luz = { ...dia({ sol: 4.0, exposicion: 1.22 }) };
export const silueta = rect(...B).flatMap(([x, z]) => [[x, BASE - 1, z], [x, z < 0 ? 12 : 3, z]]);
export const pisa = sueloHoy, pisaObra = sueloObra;
