// El Teatro Romano de Cartagena hoy y el museo de Rafael Moneo en sección. Metros; origen en el centro de la orchestra, +z hacia las gradas.
// El recorrido va hacia −x: teatro, corredor bajo Santa María la Vieja, edificio de salas, paso bajo la calle y Palacio Pascual de Riquelme.
// [D] consta en una fuente; [M] medido sobre la sección publicada por el museo, con un margen de 1 m; [H] hipótesis para la maqueta.
import { medidas, gradas as filas, ladera } from './teatro-datos.js';
const { sin, cos, PI, max, min, hypot, abs, floor } = Math;
export { medidas, filas };
export const PLAZA = -13.8, CALLE = -9, IGLESIA = 14.6, CORREDOR = 8, SALA2 = -4, HONDO = -14.8, CORTE = 17, CERCA = 4; // [M] cotas respecto a la orchestra; el corredor queda a +17,01 en la numeración del proyecto [D]
// Distancias a lo largo del recorrido (d = −x) [M]
export const D = { cavea: 32.8, foso: 56, iglesia: 34, salas: [86, 104.6], palacio: [126, 156.5], fin: 178 };
export const ancho = { salas: [6, 29], palacio: [6, 28], corredor: [17, 20.6], paso: [14.4, 20.6], iglesia: [4, 36], patio: [137, 146, 17, 24.5] };
export const plantas = [PLAZA, -9.6, -5.4, -1.2]; // suelos del palacio [M] y su azotea
export const contorno = [[-D.foso, -38], [52, -38], [52, 56], [-88, 56], [-88, 44], [-D.fin, 44], [-D.fin, CERCA], [-D.foso, CERCA]];
const paso = (a, b, v) => { const t = min(1, max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
export const cuesta = (d) => (d < D.palacio[0] ? CALLE : d > D.palacio[1] ? PLAZA : CALLE + ((PLAZA - CALLE) * (d - D.palacio[0])) / (D.palacio[1] - D.palacio[0])); // la calle baja hacia la plaza
export function suelo(x, z) {
  const d = -x; if (d > D.salas[0]) return d < D.palacio[0] ? CALLE : cuesta(d);
  if (d > D.iglesia && z > 19) return IGLESIA + (z > 37 ? 0.9 * paso(37, 50, z) : 0); if (d > D.foso) return IGLESIA; return z > 0 && d < D.iglesia ? ladera(x, z) + 0.6 * paso(43, 52, z) : z < -17 ? -0.5 : 0;
}
// Altura de lo construido, para que la cámara no se meta en la piedra
export function macizo(x, z, techada = true) {
  const d = -x, r = hypot(x, z);
  if (d > D.foso && z < CERCA) return HONDO; if (d > D.foso && z < CORTE && !techada) return HONDO;
  if (d > D.salas[0] && d < D.salas[1] && z > ancho.salas[0] && z < ancho.salas[1]) return 13.4;
  if (d > D.palacio[0] && d < D.palacio[1] && z > ancho.palacio[0] && z < ancho.palacio[1]) return hypot(d - 153, z - 9.4) < 3.4 ? 13 : 1.4;
  if (d > 126 && d < D.palacio[1] && z > 33) return 3; if (d > D.iglesia && d < D.salas[0] && z > (d < D.foso ? 19 : CERCA) && z < 37) return d > 75.5 && d < 83.5 && z > 28 ? 33 : z > 34 || (d < 42 && z > 21) ? 24 : z < 6 ? 18.4 : IGLESIA;
  if (z > 0 && r < 43.6 && d < D.cavea) { if (r > 42.2) return 16.6; if (r > medidas.paseo.r0) return medidas.paseo.y; let y = r > medidas.balteus ? 0.6 : 0; for (const g of filas) if (r >= g.r - 0.3) y = g.y; else break; return y; }
  if (x > 11 && x < 22 && z < -9 && z > -15) return 16; if (x > 25 && z < -26) return 14; if (z < 0 && z > -3.7 && abs(x) > 10 && abs(x) < 33) return 2.6; if (d > 32 && d < D.foso && z > 13 && z < 19) return CORREDOR; return suelo(x, z);
}
// Escaleras mecánicas en zigzag, dos por planta [D: las hay; H: su trazado]
export const escaleras = [[90.4, 18.8, 27.6, PLAZA, -8.9], [88.3, 27.6, 18.8, -8.9, SALA2], [90.4, 18.8, 27.6, SALA2, 2], [88.3, 27.6, 18.8, 2, CORREDOR]];
const R = 26.1, G = (a, r = R) => [r * sin(a), r * cos(a)];
const arco = (a, b, r, y, n) => Array.from({ length: n + 1 }, (_, i) => { const [x, z] = G(a + ((b - a) * i) / n, r); return [x, y, z]; });
// Recorridos [x, y, z]. «visita» sube del museo al teatro, rodea la grada por el corredor y baja a la orchestra; empieza en el ascensor y acaba en el túnel de salida
export const rutas = {
  visita: [[-87.6, PLAZA, 28.2], [-90.4, PLAZA, 26], [-92.6, PLAZA, 20], [-90.4, PLAZA, 17.9], ...escaleras.flatMap(([d, z0, z1, y0, y1], i) => [[-d, y0, z0], [-d, y1, z1], ...(i < 3 ? [[-(d + escaleras[i + 1][0]) / 2, y1, z1 + (z1 > z0 ? 0.9 : -0.9)]] : [])]), [-86.5, CORREDOR, 18], [-72, CORREDOR, 18.3], [-60, CORREDOR, 18.4], [-56, CORREDOR, 16.2], [-34, CORREDOR, 15.6], [-31, 7.75, 14.5], ...arco(-1.13, 0.785, 26.1, 7.72, 24), [G(0.785, 25)[0], 7.6, G(0.785, 25)[1]], [G(0.785, 10.4)[0], 1.1, G(0.785, 10.4)[1]], [G(0.785, 8.9)[0], 0.56, G(0.785, 8.9)[1]], [6.4, 0.05, 2.4], [8.6, 0.05, -1.5], [12, 0.05, -1.8], [34.6, 0.05, -1.8]],
  alta: [...arco(1.4, -0.62, 39.1, 15.42, 30), ...arco(-0.62, 1.4, 40.2, 15.42, 30)],
  plaza: [[-176.6, PLAZA, 20.4], [-160, PLAZA, 21], [-159.5, PLAZA, 40], [-172, PLAZA, 41.4]], plaza2: [[-169.6, PLAZA, 29], [-162.4, PLAZA, 22.4], [-161.5, PLAZA, 41.5], [-169.6, PLAZA, 39.6]], plazaR: [[-176.8, PLAZA, 5.4], [-158.6, PLAZA, 5.2], [-158.4, PLAZA, 14.6], [-175.8, PLAZA, 15.6]],
  vestibulo: [[-166, PLAZA, 17.4], [-157, PLAZA, 17.7], [-150, PLAZA, 18.6], [-147.4, PLAZA, 25.6], [-134, PLAZA, 25.8], [-131, PLAZA, 19], [-126, PLAZA, 18.4], [-105, PLAZA, 18.2], [-97, PLAZA, 18.4], [-96, PLAZA, 25], [-98.5, PLAZA, 26], [-103, PLAZA, 21], [-105, PLAZA, 19.4], [-126, PLAZA, 19.5], [-133, PLAZA, 21], [-134.6, PLAZA, 24.6], [-146.8, PLAZA, 24.8], [-149, PLAZA, 17.9], [-157, PLAZA, 18.6], [-166, PLAZA, 19]],
  sala2: [[-93.5, SALA2, 19], [-102.6, SALA2, 18.6], [-103, SALA2, 26.8], [-94, SALA2, 26.4]], calle: [[-107, CALLE, 18], [-107.6, CALLE, 42], [-111, CALLE, 42], [-111.4, CALLE, 18]], calle2: [[-123.6, CALLE, 42], [-124, CALLE, 18], [-120.4, CALLE, 18], [-119.8, CALLE, 42]], calleR: [[-107, CALLE, 5.2], [-107.4, CALLE, 15.8], [-111, CALLE, 15.8], [-123, CALLE, 15.4], [-123, CALLE, 5.4]],
  iglesia: [[-45.4, IGLESIA + 0.02, 27], [-74, IGLESIA + 0.02, 27], [-83, IGLESIA + 0.02, 26.6], [-83.4, IGLESIA + 0.02, 21], [-60, IGLESIA + 0.02, 20.8], [-45.2, IGLESIA + 0.02, 21.2]], escena: [[-8, 0.05, -1.2], [8, 0.05, -1.2], [5, 0.05, 3.4], [0, 0.05, 5.2], [-5, 0.05, 3.4]],
};
export function senda(P, cerrada = true) { // camino con altura; quien lo usa siempre recibe x, y, z
  const n = P.length, S = [0]; for (let i = 0; i < n - (cerrada ? 0 : 1); i++) { const a = P[i], b = P[(i + 1) % n]; S.push(S[i] + hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2])); } const L = S.at(-1);
  const en = (s, d, lado = 0) => { s = ((s % L) + L) % L; let a = 0, b = S.length - 1; while (b - a > 1) { const m = (a + b) >> 1; S[m] <= s ? (a = m) : (b = m); } const p = P[a], q = P[(a + 1) % n], t = (s - S[a]) / (S[a + 1] - S[a] || 1), ux = q[0] - p[0], uz = q[2] - p[2], l = hypot(ux, uz) || 1; d.x = p[0] + ux * t - (uz / l) * lado; d.y = p[1] + (q[1] - p[1]) * t; d.z = p[2] + uz * t + (ux / l) * lado; return Math.atan2(ux, uz); };
  return { L, en, fila: (lado) => ({ L, en: (s, d) => en(s, d, lado) }) };
}
// Gente que mira o descansa en las gradas y en la orchestra: [x, y, z, giro, sentado]
export function visitantes(rnd, n) {
  const l = [[3.4, 0.05, 2.6, 0, false]], cabe = (x, z, r) => l.every(([a, , b]) => hypot(a - x, b - z) > r), esc = medidas.escalerasIma;
  for (let i = 0; i < n * 30 && l.length < n * 0.55; i++) { const g = filas[floor(rnd() * 17)], a = rnd(-1.45, 1.45), k = 1 + floor(rnd() * 3.2); if (esc.some((e) => abs(a - e) * g.r < 1.4 + k * 0.4)) continue; const q = Array.from({ length: k }, (_, j) => { const b = a + (j * 0.68) / g.r, r = g.r + 0.36; return [r * sin(b), g.y, r * cos(b), b + PI, true]; }); if (q.every(([x, , z]) => x > -D.cavea + 0.6 && cabe(x, z, 0.66))) l.push(...q); }
  for (let i = 0; i < n * 30 && l.length < n * 0.68; i++) { const r = rnd(1.5, 6.1), a = rnd(-1.4, 1.4), x = r * sin(a), z = r * cos(a); if (cabe(x, z, 0.9) && abs(z - 3) > 0.5) l.push([x, 0.05, z, rnd(-PI, PI), false]); }
  for (let i = 0; i < n * 30 && l.length < n; i++) { const a = rnd(-0.6, 1.3), x = 41 * sin(a), z = 41 * cos(a); if (cabe(x, z, 0.8)) l.push([x, medidas.paseo.y + 0.02, z, a + PI + rnd(-0.4, 0.4), false]); }
  return l.slice(1);
}
export const focosDe = { alta: 40, media: 28, ligera: 14 };
export const luz = { sol: [0xfff0da, 4.4], relleno: [0xb4ccf0, 0xb8ab9a, 0.95], rebote: [0xffe6c4, 0.22], entorno: 0.75, acabado: { exposicion: 1.06, halo: 0.03, bruma: [0.34, 0.42, 0.54], densidad: 0.0005 } };
export const vistas = {
  conjunto: { texto: 'Conjunto', a: PI + 0.2, b: 0.4, d: 222, t: [-68, -3, 0], vertical: { a: PI + 0.5, b: 0.5, d: 390, t: [-62, -2, 8] } },
  teatro: { texto: 'El Teatro hoy', a: 0.42, b: 0.44, d: 62, ancho: 1.5, t: [2, 3, 0], vertical: { a: 0.35, b: 0.5, d: 96, t: [1, 3, 4] } },
  gradas: { texto: 'Las gradas', a: PI + 0.42, b: 0.13, d: 30, ancho: 1.5, t: [-4, 6.5, 17] },
  escena: { texto: 'Las columnas', a: -0.42, b: 0.1, d: 17, ancho: 1.3, t: [15.5, 6, -10.6] },
  orchestra: { texto: 'La orchestra', a: 0.7, b: 0.3, d: 14, ancho: 1.4, t: [0, 0.8, 1] },
  visitantes: { texto: 'Visitantes en la grada', a: PI + 0.5, b: 0.12, d: 7.5, ancho: 1.4, t: [-5.6, 4.2, 14.4] },
  seccion: { texto: 'El museo en sección', a: PI, b: 0.1, d: 92, ancho: 1.75, t: [-101, -0.5, CORTE], abre: true, vertical: { a: PI + 0.5, b: 0.2, d: 150, t: [-104, 0, CORTE] } },
  palacio: { texto: 'El Palacio de Riquelme', a: -PI / 2 - 0.35, b: 0.1, d: 32, ancho: 1.4, t: [-155, -7, 16] },
  vestibulo: { texto: 'El vestíbulo', a: PI + 0.24, b: 0.1, d: 19, ancho: 1.5, t: [-143, -10, 20], abre: true },
  paso: { texto: 'El paso bajo la calle', a: PI - 0.3, b: 0.05, d: 13, ancho: 1.5, t: [-115, -12.1, 19], abre: true },
  sala1: { texto: 'La sala de las esculturas', a: PI + 0.2, b: 0.09, d: 17, ancho: 1.3, t: [-97, -10, 21], abre: true },
  sala2: { texto: 'La sala de los altares', a: PI + 0.22, b: 0.1, d: 14, ancho: 1.3, t: [-98, -1.6, 21], abre: true },
  corredor: { texto: 'El corredor bajo la iglesia', a: PI - 0.25, b: 0.06, d: 14, ancho: 1.5, t: [-69, 9.4, 20], abre: true },
  pasarela: { texto: 'La salida al Teatro', a: PI + 0.36, b: 0.16, d: 21, ancho: 1.4, t: [-43, 9.6, 16] },
  iglesia: { texto: 'Santa María la Vieja', a: PI + 0.35, b: 0.3, d: 40, ancho: 1.5, t: [-60, 18, 28] },
  fachada: { texto: 'El edificio de Moneo', a: -PI / 2 - 0.6, b: 0.02, d: 19, ancho: 1.2, t: [-104.6, -1.5, 18] },
  cerro: { texto: 'Desde el parque', a: 0.42, b: 0.42, d: 62, ancho: 1.6, t: [-12, 5, 4] },
};
