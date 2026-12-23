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
  visita: [[-87.6, PLAZA, 28.2], [-90.4, PLAZA, 26], [-92.6, PLAZA, 20], [-90.4, PLAZA, 17.9], ...escaleras.flatMap(([d, z0, z1, y0, y1], i) => [[-d, y0, z0], [-d, y1, z1], ...(i < 3 ? [[-(d + escaleras[i + 1][0]) / 2, y1, z1 + (z1 > z0 ? 0.9 : -0.9)]] : [])]), [-86.5, CORREDOR, 17.8], [-57, CORREDOR, 17.7], [-55.2, CORREDOR, 17.5], [-52.5, CORREDOR, 16.9], [-36, CORREDOR, 16.8], [-33.2, CORREDOR, 15.5], [-31, 7.75, 14.5], ...arco(-1.13, 0.785, 26.1, 7.72, 24), [G(0.785, 25)[0], 7.6, G(0.785, 25)[1]], [G(0.785, 10.4)[0], 1.1, G(0.785, 10.4)[1]], [G(0.785, 8.9)[0], 0.56, G(0.785, 8.9)[1]], [6.4, 0.05, 2.4], [8.6, 0.05, -1.5], [12, 0.05, -1.8], [34.6, 0.05, -1.8]],
  alta: [...arco(1.4, -0.62, 39.1, 15.42, 30), ...arco(-0.62, 1.4, 40.2, 15.42, 30)],
  plaza: [[-176.8, PLAZA, 18.2], [-162, PLAZA, 18.2], [-161.4, PLAZA, 41.8], [-176.6, PLAZA, 42]], plaza2: [[-170.4, PLAZA, 23.6], [-163, PLAZA, 23.6], [-163, PLAZA, 40.6], [-170.4, PLAZA, 40.6]], plazaR: [[-176.8, PLAZA, 5.4], [-158.6, PLAZA, 5.2], [-158.4, PLAZA, 14.6], [-175.8, PLAZA, 15.6]],
  vestibulo: [[-159.6, PLAZA, 17.55], [-147, PLAZA, 17.55], [-146.8, PLAZA, 18.5], [-146.8, PLAZA, 25.15], [-136, PLAZA, 25.15], [-136, PLAZA, 18.2], [-135.4, PLAZA, 17.55], [-95, PLAZA, 17.55], [-94.4, PLAZA, 18], [-95, PLAZA, 18.4], [-134.2, PLAZA, 18.4], [-134.7, PLAZA, 19], [-134.7, PLAZA, 26], [-148, PLAZA, 26], [-148, PLAZA, 19], [-148.6, PLAZA, 18.4], [-159.6, PLAZA, 18.4]],
  sala2: [[-93.5, SALA2, 19.6], [-102.4, SALA2, 19], [-102.4, SALA2, 26.8], [-94, SALA2, 26.8]], calle: [[-107, CALLE, 18], [-107.6, CALLE, 42], [-111, CALLE, 42], [-111.4, CALLE, 18]], calle2: [[-123.6, CALLE, 42], [-124, CALLE, 18], [-120.4, CALLE, 18], [-119.8, CALLE, 42]], calleR: [[-107, CALLE, 5.2], [-107.4, CALLE, 15.8], [-111, CALLE, 15.8], [-123, CALLE, 15.4], [-123, CALLE, 5.4]],
  iglesia: [[-45.4, IGLESIA + 0.02, 27], [-74, IGLESIA + 0.02, 27], [-83, IGLESIA + 0.02, 26.6], [-83.4, IGLESIA + 0.02, 21], [-60, IGLESIA + 0.02, 20.8], [-45.2, IGLESIA + 0.02, 21.2]], escena: [[-7.4, 0.05, -2.7], [7.4, 0.05, -2.7], [7.4, 0.05, -0.9], [-7.4, 0.05, -0.9]],
};
export function senda(P, cerrada = true) { // camino con altura; quien lo usa siempre recibe x, y, z
  const n = P.length, S = [0]; for (let i = 0; i < n - (cerrada ? 0 : 1); i++) { const a = P[i], b = P[(i + 1) % n]; S.push(S[i] + hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2])); } const L = S.at(-1);
  const en = (s, d, lado = 0) => { s = ((s % L) + L) % L; let a = 0, b = S.length - 1; while (b - a > 1) { const m = (a + b) >> 1; S[m] <= s ? (a = m) : (b = m); } const p = P[a], q = P[(a + 1) % n], t = (s - S[a]) / (S[a + 1] - S[a] || 1), ux = q[0] - p[0], uz = q[2] - p[2], l = hypot(ux, uz) || 1; d.x = p[0] + ux * t - (uz / l) * lado; d.y = p[1] + (q[1] - p[1]) * t; d.z = p[2] + uz * t + (ux / l) * lado; return Math.atan2(ux, uz); };
  return { L, en, fila: (lado) => ({ L, en: (s, d) => en(s, d, lado) }) };
}
// Lo que ocupa sitio en el suelo de las salas y la plaza: [d0, d1, z0, z1, y]
export const estorbos = [[94.9, 95.9, 26.7, 27.7, PLAZA], [98.25, 99.35, 26.65, 27.75, PLAZA], [102.2, 103, 26.2, 27, PLAZA], [102, 102.8, 22, 22.8, PLAZA], [96.6, 99.6, 21.6, 24.4, PLAZA], ...[95.2, 97.9, 100.6].map((d, i) => [d - 0.58, d + 0.58, 24.82 - (i === 1 ? 0.8 : 0), 25.98 - (i === 1 ? 0.8 : 0), SALA2]), [148.4, 153.6, 23.3, 24.4, PLAZA], [138.4, 144.6, 17.6, 23.1, PLAZA], [58.4, 59.6, 19.6, 20.2, CORREDOR], [75, 76.2, 19.6, 20.2, CORREDOR], [167.6, 168.4, 19, 22, PLAZA], [167.6, 168.4, 36, 39, PLAZA], [166.7, 167.3, 29.3, 29.9, PLAZA], [106.4, 124.4, 19.85, 20.6, PLAZA], [47, 49, 22.4, 24.4, IGLESIA], [47, 49, 28.8, 30.8, IGLESIA], [54, 56, 28.8, 30.8, IGLESIA], [61, 63, 21.6, 23.6, IGLESIA], [68, 70, 21.6, 23.6, IGLESIA], [61, 63, 28.8, 30.8, IGLESIA], [68, 70, 28.8, 30.8, IGLESIA]];
export const MIRAN = ['w_camiseta', 'v_foto', 'w_vestido', 'w_camisa', 'v_sombrero', 'w_movil', 'w_blusa', 'v_plano', 'w_mochila', 'w_vestido2', 'v_apunta', 'w_brazos', 'v_foto2', 'w_marinera', 'w_ella_movil', 'w_abuela', 'w_nino', 'w_nina'];
const GUIA = [3.4, 2.6]; // centro del grupo que escucha en la orchestra
// Gente que mira o descansa en las gradas y en la orchestra: [x, y, z, giro, sentado]
export function visitantes(rnd, n) {
  const l = [], cabe = (x, z, r) => l.every(([a, , b]) => hypot(a - x, b - z) > r), esc = medidas.escalerasIma, lejos = (x, z) => ['visita', 'escena'].every((k) => rutas[k].every((p, i, q) => { const o = q[i + 1] || (k === 'visita' ? p : q[0]), dx = o[0] - p[0], dz = o[2] - p[2], t = max(0, min(1, ((x - p[0]) * dx + (z - p[2]) * dz) / (dx * dx + dz * dz || 1))); return hypot(p[0] + dx * t - x, p[2] + dz * t - z) > 1.05; }));
  for (let i = 0; i < n * 30 && l.length < n * 0.55; i++) { const g = filas[floor(rnd() * 17)], a = rnd(-1.45, 1.45), k = 1 + floor(rnd() * 3.2); if (esc.some((e) => abs(a - e) * g.r < 1.4 + k * 0.4)) continue; const q = Array.from({ length: k }, (_, j) => { const b = a + (j * 0.68) / g.r, r = g.r + 0.36; return [r * sin(b), g.y, r * cos(b), b + PI, true]; }); if (q.every(([x, , z]) => x > -D.cavea + 0.6 && cabe(x, z, 0.66) && lejos(x, z))) l.push(...q); }
  for (let i = 0; i < n * 30 && l.length < n * 0.66; i++) { const r = rnd(1.5, 6.1), a = rnd(-1.4, 1.4), x = r * sin(a), z = r * cos(a); if (cabe(x, z, 0.9) && lejos(x, z) && hypot(x - GUIA[0], z - GUIA[1]) > 3.2) l.push([x, 0.05, z, rnd(-PI, PI), false]); }
  for (let i = 0; i < n * 30 && l.length < n; i++) { const a = rnd(-0.6, 1.3), x = 41.5 * sin(a), z = 41.5 * cos(a); if (cabe(x, z, 0.8)) l.push([x, medidas.paseo.y + 0.02, z, a + PI + rnd(-0.4, 0.4), false]); }
  return l;
}
// Puestos fijos fuera de las gradas: { e: elenco (E siempre, G salas), k, x, y, z, r, mira }
export function puestos(rnd, medio = 1) {
  const l = [], libre = (x, y, z, r = 0.62) => l.every((p) => abs(p.y - y) > 1 || hypot(p.x - x, p.z - z) > r) && estorbos.every(([d0, d1, z0, z1, h]) => abs(h - y) > 1 || hypot(max(0, d0 + x, -x - d1), max(0, z0 - z, z - z1)) > 0.3), uno = () => MIRAN[floor(rnd() * MIRAN.length * 0.9999)], n = (v, m = medio) => max(1, Math.round(v * m));
  const pon = (e, k, x, y, z, r, op) => l.push({ e, k, x, y, z, r, ...op });
  // Corro alrededor de algo: centro, radio y arco; la guía mira hacia el corro
  const corro = (e, x, y, z, r, m, a0, a1, guia) => { if (guia) pon(e, 'v_guia', guia[0], y, guia[1], Math.atan2(x + r * sin((a0 + a1) / 2) - guia[0], z + r * cos((a0 + a1) / 2) - guia[1])); for (let i = 0; i < m; i++) for (let v = 0; v < 24; v++) { const a = a0 + ((a1 - a0) * (i + rnd(0.1, 0.9))) / m, q = r * rnd(0.94, 1.27), px = x + q * sin(a), pz = z + q * cos(a); if (!libre(px, y, pz)) continue; pon(e, MIRAN[(i * 5 + floor(rnd() * 4)) % MIRAN.length], px, y, pz, a + PI + rnd(-0.15, 0.15), { mira: [x, z] }); break; } };
  corro('E', GUIA[0], 0.05, GUIA[1], 1.95, n(13, max(0.6, medio)), 0.2, 2.9, [3.1, 2.5]); corro('E', -52, IGLESIA + 0.02, 24.1, 1.45, n(8), -1.4, 1.4, [-52, 23.7]); corro('E', -166.4, PLAZA, 33, 1.75, n(11), -2.4, 0.8, [-166, 33]);
  for (const [x, z, r, k] of [[-40, 15.2, PI * 0.8, 'v_foto'], [-43.6, 15.3, PI, 'w_camisa'], [-44.3, 15.35, PI * 0.9, 'w_vestido'], [-49, 15.25, PI * 1.1, 'v_apunta'], [-49.8, 15.4, PI * 0.9, 'w_blusa']]) pon('E', k, x, CORREDOR, z, r);
  for (let i = 0; i < n(15); i++) pon('E', MIRAN[(i * 7) % MIRAN.length], -158.1 - (i % 2) * 0.66 - rnd(0, 0.08), PLAZA, 19.7 + i * 0.46, PI + rnd(-0.6, 0.6), { mira: [-157, 18] }); // la cola, pegada a la fachada
  corro('G', -98.1, PLAZA, 23, 2.4, n(9), -2.6, -0.4, [-95.8, 21.6]); corro('G', -95.4, PLAZA, 27.1, 1.9, n(5), PI - 0.75, PI + 0.8); for (let i = 0; i < 3; i++) corro('G', -(95.2 + i * 2.7), SALA2, i === 1 ? 24.6 : 25.4, 1.75, n(3, max(0.7, medio)), PI - 0.6, PI + 0.6, i === 1 ? [-99.3, 23.5] : null); corro('G', -68, CORREDOR, 21.7, 2.2, n(7), PI - 0.85, PI + 0.85);
  for (const d of [107.6, 109, 112.4, 116, 117, 121.6]) pon('G', uno(), -d, PLAZA, 19.4, rnd(-0.2, 0.2));
  for (const [d, z, r, k] of [[149.6, 25.2, PI, 'w_blusa'], [152.3, 25.2, PI, 'w_polo'], [150, 22.5, 0, 'w_camisa'], [150.8, 22.3, 0, 'w_vestido'], [152.4, 22.4, 0, 'v_plano'], [137.7, 20.4, -PI / 2, 'v_foto2'], [143, 26.95, PI, 'w_ella_movil'], [129, 25.6, 0, 'w_abuela'], [131.4, 25.6, 0, 'w_camiseta']]) pon('G', k, -d, PLAZA, z, r);
  return l;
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
  seccion: { texto: 'El museo en sección', a: PI, b: 0.1, d: 100, ancho: 1.75, t: [-106, 5, CORTE], abre: true, vertical: { a: PI + 0.5, b: 0.2, d: 150, t: [-104, 0, CORTE] } },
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
