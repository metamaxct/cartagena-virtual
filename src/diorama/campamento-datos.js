// El campamento festero de Carthagineses y Romanos, junto al estadio Cartagonova. Metros; x al este, z al sur; el norte real queda girado unos 30°.
// [D] consta en el cartel de 2026 o en los planos del campamento; [M] medido en OpenStreetMap o en vistas aéreas; [H] hipótesis para la maqueta.
const { sin, cos, PI, max, min, hypot, abs } = Math;
export const CICLO = 72; // s: arde el Fuego Sagrado, se apaga y empieza el castillo de fuegos [D 21.30 y 22.00; H el tiempo, muy resumido]
export const APAGA = 15, FUEGOS = [21, 63];
export const contorno = [[-49, -46], [49, -46], [49, 50], [-49, 50]];
export const calle = { x0: 19, x1: 32 }; // Vía Aníbal al oeste y Vía Scipión al este; ancho [M] 12–15 m
// Orden de norte a sur [D planos de años anteriores]. w: frente en metros [H 12, en las vistas aéreas van de 10 a 14]
export const parcelas = [
  ...[['NAVEGANTES DE BOMÍLCAR', 'mar'], ['MERCENARIOS DE LOBETANIA', 'fuerte'], ['TROPAS DE HIMILCÓN', 'proa'], ['GUERREROS DE UXAMA', 'torres'], ['CABALLEROS E ISIS DE CARTHAGO', 'columnata'], ['CONQUISTADORES DE IBERIA', 'muralla'], ['TROPAS DE TIRO', 'pilonos']].map(([n, t], i) => ({ n, t, bando: 'c', x: -32, z: -34 + i * 12, giro: PI / 2 })),
  ...[['SEGUIDORES DE ASDRÚBAL', 'muralla'], ['MERCENARIOS CELTAS', 'fuerte'], ['REINO DE TARTESSOS', 'toros'], ['ADHERBAL', 'pilonos'], ['PRÍNCIPES DE MASTIA', 'arco']].map(([n, t], i) => ({ n, t, bando: 'c', x: -19, z: -34 + i * 12, giro: -PI / 2 })),
  ...[['OFICINA DEL CAMPAMENTO', 'aguila'], ['CAYO LELIO', 'arco'], ['LEGIÓN DE UNIVERSITAS', 'templo'], ['ARA PACIS', 'altar'], ['SENADORES PATRICIOS', 'templo']].map(([n, t], i) => ({ n, t, bando: 'r', x: 19, z: -34 + i * 12, giro: PI / 2 })),
  ...[['COLLEGIUM CONSULUM', 'templo'], ['REHENES DE CARTHAGO', 'elefantes'], ['GUARDIA PRETORIANA', 'aguila'], ['NOVA CARTHAGO SPARTARIA', 'columnata'], ['FUERZAS DE CHOQUE', 'fuerte'], ['LEGIÓN DE ESCIPIÓN', 'muralla'], ['VIGILES', 'arco']].map(([n, t], i) => ({ n, t, bando: 'r', x: 32, z: -34 + i * 12, giro: -PI / 2 })),
].map((p, i) => ({ ...p, i, w: 11.6, f: abs(p.x) > 25 ? 16.4 : 18.4 }));
// Escenario al sur de la hilera central, mirando a la explanada de entrada [D que está en la entrada; H su sitio exacto y su medida]
export const escenario = { x: 0, z: 27.4, w: 17, f: 8, y: 1.25 }, pebetero = [0, 30.1], torre = [-39.5, 46.2];
export const enMundo = (p, x, z) => [p.x + x * cos(p.giro) + z * sin(p.giro), p.z - x * sin(p.giro) + z * cos(p.giro)];
export const enParcela = (p, X, Z) => { const dx = X - p.x, dz = Z - p.z; return [dx * cos(p.giro) - dz * sin(p.giro), dx * sin(p.giro) + dz * cos(p.giro)]; };
export const ALTO = { mar: 4.6, fuerte: 4.4, proa: 5.2, torres: 6.2, columnata: 5, muralla: 6, pilonos: 6.2, toros: 5.4, arco: 5.6, aguila: 5, templo: 6.6, altar: 5.8, elefantes: 5 };
export function macizo(x, z) {
  if (abs(x) < escenario.w / 2 + 0.6 && abs(z - escenario.z) < escenario.f / 2 + 0.4) return z < escenario.z - 2 ? 7.2 : escenario.y;
  if (hypot(x - torre[0], z - torre[1]) < 1.7) return 10;
  for (const p of parcelas) { const [a, b] = enParcela(p, x, z); if (abs(a) < p.w / 2 && b > -1.9 && b < 0.9 && abs(a) > 1.9) return ALTO[p.t]; }
  return 0;
}
// ---------- quién está y dónde ----------
export const mesas = (p) => [[-3.4, -7.2], [0.4, -8.6], [3.6, -7], [-3, -11], [3.2, -11.2], [-0.2, -5]].map(([x, z], i) => ({ x, z, g: i * 0.7 + p.i })).filter((m) => m.z > 1.6 - p.f);
export const barra = (p) => ({ z: 1.9 - p.f, w: p.w - 2.4 });
// La tropa y la legión que vuelven desfilando: ocho filas de cuatro
export const desfile = { filas: 8, fondo: 1.25, lados: [-1.35, -0.45, 0.45, 1.35], v: 0.86 };
export const ruta = (s) => [[s * 22.9, -41.3], [s * 28.3, -41.3], [s * 28.3, 21.5], [s * 22.9, 21.5]];
// Formados ante el escenario: Carthago a la izquierda y Roma a la derecha del público [H]
export function formados() { const l = []; for (const s of [-1, 1]) for (let f = 0; f < 4; f++) for (let i = 0; i < 9; i++) l.push([s * (11.6 + f * 1.15), 33 + i * 1.12, s > 0 ? -PI / 2 : PI / 2, s < 0 ? 'c' : 'r', f, i]); return l; }
const libreDe = (l, x, z, r) => l.every(([a, b]) => hypot(a - x, b - z) > r);
export function publico(rnd, n) { // [x, z, hacia dónde mira]
  const l = [], celda = new Map(), k = (x, z) => ((x + 60) | 0) + ':' + ((z + 60) | 0), cabe = (x, z, r) => { for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) if (!libreDe(celda.get(k(x + i, z + j)) || [], x, z, r)) return false; return true; }, mete = (x, z, m) => { l.push([x, z, m]); const c = k(x, z); celda.has(c) ? celda.get(c).push([x, z]) : celda.set(c, [[x, z]]); };
  for (let i = 0; i < n * 40 && l.length < n * 0.58; i++) { const x = rnd(-1, 1) * 31, z = 33 + 15.6 * rnd() ** 1.35; if (abs(x) > 10.2 && abs(x) < 16.4 && z < 43.4) continue; if (macizo(x, z) || hypot(x - torre[0], z - torre[1]) < 2.2 || (abs(x) > 17 && z < 35)) continue; if (cabe(x, z, 0.5 + 0.022 * (z - 33))) mete(x, z, [pebetero[0] + rnd(-3, 3), pebetero[1]]); }
  for (let i = 0; i < n * 30 && l.length < n; i++) { const s = rnd() < 0.5 ? -1 : 1, d = rnd() < 0.5 ? rnd(20.1, 20.9) : rnd(30.25, 31), z = rnd(-40, 23); if (!macizo(s * d, z) && cabe(s * d, z, 0.62)) mete(s * d, z, [s * 25.6, z + rnd(-5, 5)]); }
  return l;
}
export const focosDe = { alta: 34, media: 26, ligera: 12 };
const o = torre;
export const luz = { sol: [0xbfd0ff, 0.0], relleno: [0x4a5a86, 0x4a342c, 0.5], rebote: [0xffffff, 0], entorno: 1, acabado: { exposicion: 3.7, halo: 0.085, bruma: [0.017, 0.016, 0.024], densidad: 0.0032 } };
export const vistas = {
  conjunto: { texto: 'Conjunto', a: 0.42, b: 0.52, d: 122, t: [0, 0, 6], vertical: { a: 0.4, b: 0.62, d: 190, t: [0, 0, 4] } },
  escenario: { texto: 'El Fuego Sagrado', a: 0.05, b: 0.12, d: 24, ancho: 1.6, t: [0, 3.6, 30], vertical: { a: 0.05, b: 0.16, d: 32, t: [0, 5, 29] } },
  llama: { texto: 'Junto al pebetero', a: 0.34, b: 0.08, d: 7.4, ancho: 1.3, t: [0.3, 2.9, 29.6] },
  fuegos: { texto: 'El castillo de fuegos', a: 0.12, b: -0.16, d: 40, t: [-4, 17, 8], vertical: { a: 0, b: -0.2, d: 34, t: [0, 15, 16] } },
  carthago: { texto: 'Carthago formado', a: 1.0, b: 0.12, d: 9.5, ancho: 1.4, t: [-12.6, 1.7, 37] },
  roma: { texto: 'Roma formada', a: -1.0, b: 0.12, d: 9.5, ancho: 1.4, t: [12.6, 1.7, 37] },
  anibal: { texto: 'Vía Aníbal', a: 0.1, b: 0.12, d: 23, ancho: 1.5, t: [-25.4, 2.6, -6] },
  scipion: { texto: 'Vía Scipión', a: -0.1, b: 0.12, d: 23, ancho: 1.5, t: [25.4, 2.6, -6] },
  bomilcar: { texto: 'Navegantes de Bomílcar', a: PI / 2 - 0.25, b: 0.1, d: 12.5, ancho: 1.4, t: [-32.4, 2.4, -34] },
  isis: { texto: 'Caballeros e Isis de Carthago', a: PI / 2 - 0.2, b: 0.1, d: 12.5, ancho: 1.4, t: [-32.4, 2.4, 14] },
  rehenes: { texto: 'Rehenes de Carthago', a: -PI / 2 + 0.22, b: 0.1, d: 12.5, ancho: 1.4, t: [32.4, 2.4, -22] },
  ara: { texto: 'Ara Pacis', a: PI / 2 - 0.2, b: 0.1, d: 12.5, ancho: 1.4, t: [18.6, 2.6, 2] },
  tropa: { ancla: 'tropa', texto: 'La tropa desfila', a: 0.12, b: 0.2, d: 9, ancho: 1.4, t: [-22.9, 1.6, 0] },
  legion: { ancla: 'legion', texto: 'La legión desfila', a: -0.12, b: 0.2, d: 9, ancho: 1.4, t: [22.9, 1.6, 0] },
  mesas: { texto: 'En la caseta', a: -PI / 2 + 0.6, b: 0.07, d: 6.4, ancho: 1.3, t: [40.2, 1.3, -21.4] },
  publico: { texto: 'El público', a: PI - 0.25, b: 0.14, d: 10, ancho: 1.4, t: [2.5, 1.7, 38] },
}; void sin; void max; void min; void o;
