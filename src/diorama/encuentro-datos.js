// El Encuentro: madrugada del Viernes Santo en la plaza de la Merced («el Lago»), junto al Palacio de Aguirre. Metros.
// Planta real: los contornos salen de OpenStreetMap, girados 17,5° para que la esquina del palacio mire a +Z. Y = 0 es la calzada.
// [P] planta medida. [V] visto en la retransmisión de 2026 o en fotografías. [A] altura estimada por comparación con las personas. [H] hipótesis de la maqueta.
const { abs, max, min, hypot, ceil, sin, cos, atan2, PI, round } = Math;
export const contorno = [[-31, 24], [31, 24], [31, -44.5], [-31, -44.5]];
export const dentro = (x, z) => x > -31 && x < 31 && z > -44.5 && z < 24;
// ---------- calles y fachadas ----------
// Un frente: origen a pie de fachada, dirección u a lo largo y normal n hacia la calle; p(u, f) → [x, z] a f metros de la pared
export function frente(a, b, lado) { const L = hypot(b[0] - a[0], b[1] - a[1]), u = [(b[0] - a[0]) / L, (b[1] - a[1]) / L], n = lado > 0 ? [-u[1], u[0]] : [u[1], -u[0]]; return { a, b, L, u, n, giro: atan2(n[0], n[1]), p: (t, f = 0) => [a[0] + u[0] * t + n[0] * f, a[1] + u[1] * t + n[1] * f] }; }
export const palacio = [[1.1, -11.4], [4.0, -11.9], [12.9, -22.3], [-5.3, -43.4], [-9.8, -39.3], [-5.4, -33.9], [-9.6, -29.8], [-7.2, -27.2], [-10.1, -24.6]]; // [P]
export const fachadas = { plaza: frente([1.1, -11.4], [-10.1, -24.6], -1), diego: frente([4.0, -11.9], [12.9, -22.3], 1), torre: frente([1.1, -11.4], [4.0, -11.9], 1) }; // [P]
export const muram = [[-10.1, -24.6], [-7.2, -27.2], [-9.6, -29.8], [-5.4, -33.9], [-9.8, -39.3], [-10.1, -39.2], [-17.3, -32.6]], frenteMuram = frente([-10.1, -24.6], [-17.3, -32.6], -1); // [P]
export const contiguo = [[-17.3, -32.6], [-10.1, -39.2], [-14.95, -44.5], [-27.62, -44.5]], frenteContiguo = frente([-17.3, -32.6], [-27.62, -44.5], -1); // [P] recortado en el borde
export const esquina = [[11.3, 1.2], [23.5, -13.3], [31, -21.15], [31, 14.57]], frenteEsquina = { diego: frente([23.5, -13.3], [11.3, 1.2], 1), diego2: frente([31, -21.15], [23.5, -13.3], 1), alto: frente([11.3, 1.2], [31, 14.57], 1) }; // [P] recortado
export const vecino = [[14, -44.5], [20.2, -44.5], [23.1, -41.2], [19.6, -37.6], [12.9, -22.3]]; // [H] el solar tras el palacio se deja como patio
// Alturas del palacio [A]: el halo de la Dolorosa, a unos 5,3 m, llega al balcón
export const alto = { zocalo: 1.05, bajo: 5.1, balcon: 5.3, noble: 9.3, segundo: 13.1, cornisa: 14.1, pretil: 15.0, torre: 15.4, cupula: 20.6, remate: 24.4 };
export const vanos = { plaza: { t0: 2.75, t1: 16.55, n: 5, puerta: 2 }, diego: { t0: 2.35, t1: 13.2, n: 5, puerta: -1 } };
export const ejes = (f) => { const v = vanos[f], a = (v.t1 - v.t0) / v.n; return Array.from({ length: v.n }, (_, i) => v.t0 + (i + 0.5) * a); };
export const calzada = [[24, -24.8], [4.7, -2.5], [3.2, -0.6], [-8.7, 16.5], [-14, 24]], anchoCalzada = 8; // [P] San Diego y su salida hacia la calle del Duque
export const alta = [[31, 18], [20.5, 10.9], [7.7, 2.1]]; // [P] calle del Alto, peatonal
export const jardin = [[-31, -27.6], [-15.5, -17.9], [-0.5, -1.5], [-11.8, 12.5], [-20.1, 24], [-31, 24]]; // [P] el Lago
export const macizos = [ // [P] parterres con bordillo; entre ellos quedan los paseos, llenos de gente
  [[-31, -25.4], [-16.6, -16.9], [-13, -13.2], [-18.4, -9.3], [-25.6, -13.4], [-31, -14.6]], [[-11.6, -11.2], [-4.4, -3.6], [-6.4, 0.4], [-15.4, -4.4], [-16.2, -7.6]], [[-31, -9.6], [-26, -8.4], [-19.6, -4.6], [-20.6, 2.4], [-24.6, 5.4], [-31, 5]], [[-16.2, 1.2], [-9.4, 4.4], [-14, 11.6], [-21.6, 7.4]],
];
export const arboles = [['araucaria', -20.2, -12.6, 17.4], ['araucaria', -14.2, -7.7, 14.4], ['palma', -19.7, -17.4, 7.4], ['laurel', -15.6, 6.4, 7.2], ['palma', -27.4, -18.6, 8.6], ['ombu', -26.4, -1.4, 11], ['naranjo', 16.4, 17.4, 5.6], ['naranjo', 9.6, 12, 5.4]]; // [P] las araucarias y sus alturas; el resto, aproximado
export const farolas = [[-6.3, -0.9, 2.45], [13.35, -0.65, -0.8], [16.1, -19.33, 2.3], [-16.6, 14.6, 1.1], [2.2, 14.2, -0.9], [-19.8, -26.1, 2.4], [22.4, 15.9, -2.2], [-22.2, -9, 0.6], [-18.7, 1.4, -0.4]]; // [V] fuste negro y tulipas en racimo; el sitio exacto es [H]
export const candelabros = [[-3.4, -4.7], [6.6, 4.6]], jardineras = [[-10.2, 11.9, 0.95], [-12.2, 14.7, 0.95], [-14.2, 17.5, 0.95], [-8.2, 9.1, 0.95]]; // [V]
export const busto = [-7.8, -3.4], panel = [-12.8, -9.4, 0.72]; // [V] bronce sobre pedestal y panel de información

// ---------- el cortejo ----------
export const PASO_T = 1.8; // [H] segundos del paso completo: una pisada cada 0,9 s
export const SAETA = 28.8, CICLO = 57.6; // segundos: la marcha llena la primera mitad del ciclo y la saeta la segunda
// Golpes por paso completo: el bombo marca cada pisada y la caja redobla en corcheas
export const toques = { bombo: [0, 0.5], tambor: [0, 0.25, 0.375, 0.5, 0.75, 0.875] };
export const trono = { base: 1.46, w: 2.5, l: 4.9, vara: 9.6, filas: 5, sep: 0.47, fondo: 0.66 }; // hombros a 1,46 m; largo total con varas 9,6 m [A]
const F = fachadas.plaza, D = [-0.654, 0.756], CALLE = [4.7, -2.5];
// Posición de cada trono: s es lo que le falta para llegar a su sitio
export const AVANCE = { ini: 2, dura: 26, largo: 5.4 };
const S = (t) => { const u = min(1, max(0, (t - AVANCE.ini) / AVANCE.dura)); return AVANCE.largo * (1 - (u < 0.8 ? u * 1.111 : 0.8888 + 0.1112 * (1 - ((1 - u) / 0.2) ** 2))); };
export const falta = S; // metros que faltan en el instante t
export const andando = (t) => max(0, min(1, (S(t - 0.05) - S(t + 0.05)) / 0.1 / (AVANCE.largo * 1.111 / AVANCE.dura)));
export const tronos = {
  nazareno: { giro: atan2(D[0], D[1]), en: (s) => [CALLE[0] - D[0] * (6 + s), CALLE[1] - D[1] * (6 + s)] },
  dolorosa: { giro: atan2(-F.u[0], -F.u[1]), en: (s) => F.p(2.7 + s, 4.05) },
  sanJuan: { giro: atan2(-F.u[0], -F.u[1]), en: (s) => F.p(16.4 + s, 4.05) },
};
export const enTrono = (n, s, x, z) => { const T = tronos[n], [a, b] = T.en(s), c = cos(T.giro), q = sin(T.giro); return [a + x * c + z * q, b - x * q + z * c]; };
// Portapasos: cinco filas delante y cinco detrás, y una hilera a cada costado [V, el número es H]
export const portan = (() => { const o = [], { w, l, vara, sep, fondo } = trono; for (const s of [1, -1]) for (let j = 0; j < 3; j++) for (let i = 0; i < 6; i++) o.push([(i - 2.5) * sep, s * (l / 2 + 0.42 + j * 0.72)]); for (const s of [1, -1]) for (let j = 0; j < 7; j++) o.push([s * (w / 2 + 0.24), (j - 3) * fondo]); void vara; return o; })();
export const lado = (r, d, f) => { // punto a d metros por una polilínea y f a su izquierda
  for (let i = 1; i < r.length; i++) { const [a, b] = [r[i - 1], r[i]], L = hypot(b[0] - a[0], b[1] - a[1]); if (d <= L || i === r.length - 1) { const u = [(b[0] - a[0]) / L, (b[1] - a[1]) / L]; return [a[0] + u[0] * d + u[1] * f, a[1] + u[1] * d - u[0] * f, atan2(u[0], u[1])]; } d -= L; } };
export const salida = [[3.2, -0.6], [-8.7, 16.5], [-14, 24]];
export const tercio = { // el del Nazareno, ya dentro de la plaza [V]
  hachotes: Array.from({ length: 20 }, (_, i) => lado(salida, 1.2 + floorDiv(i) * 2.15, i % 2 ? 2.55 : -2.55)), banderines: [22.9, 20.6, 18.3, 16, 13.7].map((d) => lado(salida, d, 0)), estandarte: lado(salida, 8.4, 0), cordones: [lado(salida, 8.9, 1.05), lado(salida, 8.9, -1.05)], // cinco banderines abren el tercio y el estandarte va detrás [V]
};
function floorDiv(i) { return Math.floor(i / 2); }
export const blancos = { hachotes: Array.from({ length: 8 }, (_, i) => [...F.p(-0.6 + i * 2.05, 6.95), tronos.dolorosa.giro]), sudario: [-0.55, -4.1, 0.5], cordones: [[-1.45, -3.7, 0.5], [0.35, -4.45, 0.5]] }; // [H] el sitio exacto
// Bordados de las insignias: casillas de assets/dioramas/encuentro-enseres.webp (las mismas de scripts/escultura/enseres-marrajos.py)
export const ENSERES = { lado: 2048, estandarte: [0, 0, 800, 1280], sudario: [800, 0, 800, 1200], escudo: [1600, 0, 448, 640], avemaria: [1600, 640, 448, 640], g0: [0, 1280, 680, 380], g1: [680, 1280, 680, 380], g2: [1360, 1280, 680, 380], g3: [0, 1660, 680, 380], g4: [680, 1660, 680, 380] };
export const banda = Array.from({ length: 20 }, (_, i) => ({ x: (i % 4 - 1.5) * 0.98, z: -(5.9 + Math.floor(i / 4) * 1.25), que: ['tambor', 'tambor', 'corneta', 'corneta', 'bombo'][Math.floor(i / 4)] })); // sigue al Nazareno
export const cabos = [['nazareno', -0.7, 5.75], ['dolorosa', 0.6, 5.7], ['sanJuan', 0, 5.7]]; // quien manda el trono va delante, de cara a él
export const encuentro = [2.3, -5.6]; // donde se miran

// ---------- público ----------
export const enPoligono = (x, z, p) => { let d = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) if (p[i][1] > z !== p[j][1] > z && x < ((p[j][0] - p[i][0]) * (z - p[i][1])) / (p[j][1] - p[i][1]) + p[i][0]) d = !d; return d; };
export const distancia = (x, z, r, cierra = false) => { let d = 99; const q = cierra ? [...r, r[0]] : r; for (let i = 1; i < q.length; i++) { const [a, b] = q[i - 1], [c, e] = q[i], L = (c - a) ** 2 + (e - b) ** 2, t = min(1, max(0, ((x - a) * (c - a) + (z - b) * (e - b)) / (L || 1))); d = min(d, hypot(x - a - t * (c - a), z - b - t * (e - b))); } return d; };
export const edificios = [palacio, muram, contiguo, esquina];
export const estorbos = [...farolas.map(([x, z]) => [x, z, 0.4]), ...candelabros.map(([x, z]) => [x, z, 0.65]), ...jardineras.map(([x, z]) => [x, z, 0.8]), [...busto, 0.8], [panel[0], panel[1], 0.9], ...arboles.map(([k, x, z]) => [x, z, k === 'ombu' ? 1.8 : 0.6])];
// Lo que barre el cortejo desde el principio hasta su sitio
export const barrido = (x, z, m = 0) => { for (const n of Object.keys(tronos)) for (let s = 0; s <= AVANCE.largo + 0.01; s += 0.9) { const T = tronos[n], [a, b] = T.en(s), dx = x - a, dz = z - b, c = cos(T.giro), q = sin(T.giro), u = dx * c - dz * q, v = dx * q + dz * c, atras = n === 'nazareno' ? 12.2 : 5; if (abs(u) < 1.95 + m && v < 5.2 + m + (n === 'nazareno' || n === 'dolorosa' ? 0.9 : 0.8) && v > -atras - m) return true; } return false; };
export const fijos = [...tercio.hachotes, ...tercio.banderines, tercio.estandarte, ...tercio.cordones, ...blancos.hachotes, blancos.sudario, ...blancos.cordones];
const zonas = [
  { p: [[5.6, 4.2], [11, 2.8], [31, 16.4], [31, 24], [-9, 24]] }, // sur, junto a la calle del Alto
  { p: [[-0.6, -1.4], [-20, 24], [-31, 24], [-31, -9], [-16, -16.6]] }, // paseos del Lago
  { p: [[-1.6, 1.6], [-16.5, 24], [-19.5, 24], [-3.6, 1.2]] }, // acera del jardín
  { p: [F.p(0.2, 0.55), F.p(17.2, 0.55), F.p(17.2, 1.6), F.p(0.2, 1.6)] }, { p: [frenteMuram.p(0.2, 0.6), frenteMuram.p(10.6, 0.6), frenteMuram.p(10.6, 1.7), frenteMuram.p(0.2, 1.7)] }, // al pie de las fachadas
  { p: [fachadas.diego.p(0.4, 0.6), fachadas.diego.p(13.4, 0.6), fachadas.diego.p(13.4, 2.9), fachadas.diego.p(0.4, 2.9)] }, { p: [[9.7, 0.6], [22.6, -14.8], [28.6, -21.4], [27, -22.8], [20.8, -16.2], [8.2, -1.2]] }, // aceras de San Diego
  { p: [frenteMuram.p(-1, 7.4), frenteMuram.p(13, 6.6), frenteMuram.p(13, 8.4), frenteMuram.p(-1, 9)] }, { p: [frenteMuram.p(1, 6.4), frenteMuram.p(16, 6.2), frenteMuram.p(16, 10), frenteMuram.p(1, 10.6)] }, // San Juan
];
export function gentio(rnd, tope = 2200, junto = 1) { // junto: separación mínima respecto a la de una bulla de verdad (medio metro)
  const C = 0.7, celda = new Map(), en = (x, z) => Math.floor(x / C) * 4096 + Math.floor(z / C), libre = (x, z, r) => { for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) for (const [a, b] of celda.get(en(x + i * C, z + j * C)) || []) if (hypot(a - x, b - z) < r) return false; return true; };
  const ok = (x, z) => abs(x) < 30.5 && z < 23.6 && distancia(x, z, salida) > 3.35 && !fijos.some(([a, b]) => hypot(a - x, b - z) < 0.85) && !estorbos.some(([a, b, r]) => hypot(a - x, b - z) < r + 0.3) && !edificios.some((p) => enPoligono(x, z, p) || distancia(x, z, p, true) < 0.4) && !macizos.some((p) => enPoligono(x, z, p) || distancia(x, z, p, true) < 0.36) && !barrido(x, z, 0.35);
  const [sx, sz] = tronos.sanJuan.en(0), lejos = (x, z) => min(hypot(x - encuentro[0], z - encuentro[1]), hypot(x - sx, z - sz) + 4), o = [];
  // Más apretados cuanto más cerca de donde pasa todo
  for (const { p } of zonas) { const xs = p.map((v) => v[0]), zs = p.map((v) => v[1]), x0 = min(...xs), x1 = max(...xs), z0 = min(...zs), z1 = max(...zs), n = round((x1 - x0) * (z1 - z0) * 26); for (let i = 0; i < n; i++) { const x = rnd(x0, x1), z = rnd(z0, z1); if (!enPoligono(x, z, p)) continue; const r = min(0.68, max(0.46, (0.46 + 0.006 * max(0, lejos(x, z) - 8)) * junto) * rnd(1, 1.12)); if (libre(x, z, r) && ok(x, z)) { const q = [x, z], k = en(x, z); o.push(q); celda.has(k) ? celda.get(k).push(q) : celda.set(k, [q]); } } }
  // Si sobran, se aligera el fondo
  o.sort((a, b) => lejos(...a) - lejos(...b)); return o.length <= tope ? o : o.filter((_, i) => i < tope * 0.74 || (i * 7919) % o.length < ((tope * 0.26) / (o.length - tope * 0.74)) * o.length);
}
// ---------- cámara ----------
const huella = (p, x, z, m) => enPoligono(x, z, p) || (m && distancia(x, z, p, true) < m);
export function macizo(x, z, abierta = {}, s = 0) {
  if (!dentro(x, z)) return -4;
  if (hypot(x - 2.3, z + 13.6) < 2.6) return alto.remate; if (huella(palacio, x, z, 1.3)) return alto.pretil + 0.8; if (huella(muram, x, z, 0.4)) return 15; if (huella(contiguo, x, z, 0.5)) return 14;
  if (!abierta.esquina && huella(esquina, x, z, 1.4)) return 21.5;
  for (const [n, T] of Object.entries(tronos)) { const [a, b] = T.en(s), c = cos(T.giro), q = sin(T.giro), u = abs((x - a) * c - (z - b) * q), v = abs((x - a) * q + (z - b) * c); if (u < 1.45 && v < 2.6) return hypot(u, v) < 0.75 ? 5.3 : 4.1; if (u < 1.75 && v < 4.9) return 1.75; } // s: metros que les faltan
  return 0;
}
export const salas = {};
// Luna de Viernes Santo, siempre cerca de llena: a las 4:30 cae ya hacia el suroeste. Lo demás lo ponen las farolas.
export const luz = { sol: [0xa9bdf0, 0.10], relleno: [0x5a6a92, 0x4a3a2c, 0.28], rebote: [0x6f86c8, 0.0], entorno: 1, acabado: { exposicion: 3.5 } };
const T0 = tronos.nazareno.en(0), T1 = tronos.dolorosa.en(0), T2 = tronos.sanJuan.en(0);
export const vistas = {
  conjunto: { texto: 'Conjunto', a: -0.12, b: 0.42, d: 88, t: [-1, 3, -9], vertical: { a: -0.12, b: 0.6, d: 150, t: [0, 3, -10] } },
  encuentro: { texto: 'El encuentro', a: 0.02, b: 0.14, d: 30, ancho: 1.7, t: [2.2, 4.2, -7.5], vertical: { a: 0.02, b: 0.2, d: 40, t: [2, 5, -7.5] } },
  nazareno: { ancla: 'nazareno', texto: 'Jesús Nazareno', a: -1.0, b: 0.13, d: 11, ancho: 1.4, t: [T0[0], 3.5, T0[1]] },
  rostro: { ancla: 'nazareno', texto: 'La cruz a cuestas', a: -1.05, b: 0.03, d: 3.8, ancho: 1.3, t: [T0[0], 4.75, T0[1]] },
  dolorosa: { ancla: 'dolorosa', texto: 'Virgen Dolorosa', a: 0.95, b: 0.13, d: 10, ancho: 1.4, t: [T1[0], 3.5, T1[1]] },
  virgen: { ancla: 'dolorosa', texto: 'La Pequeñica, de cerca', a: 1.25, b: 0.05, d: 3.3, ancho: 1.2, t: [T1[0], 4.8, T1[1]] },
  manto: { ancla: 'dolorosa', texto: 'El manto', a: -2.0, b: 0.26, d: 6.5, ancho: 1.3, t: [T1[0], 4.1, T1[1]] },
  sanJuan: { ancla: 'sanJuan', texto: 'San Juan', a: 0.8, b: 0.13, d: 11, ancho: 1.4, t: [T2[0], 3.8, T2[1]] },
  apostol: { ancla: 'sanJuan', texto: 'San Juan, de cerca', a: 1.2, b: 0.02, d: 3, ancho: 1.2, t: [T2[0], 4.95, T2[1]] },
  portapasos: { ancla: 'nazareno', texto: 'Portapasos', a: -0.55, b: 0.07, d: 5.4, ancho: 1.3, t: [T0[0] - 1.7, 1.75, T0[1] + 2.4] },
  tercio: { texto: 'El tercio morado', a: -0.38, b: 0.16, d: 12, ancho: 1.5, t: [-3.6, 1.8, 9.2] },
  estandarte: { texto: 'El estandarte', a: -0.42, b: 0.07, d: 5, ancho: 1.3, t: [tercio.estandarte[0], 2.05, tercio.estandarte[1]] },
  escudo: { texto: 'El escudo marrajo', a: -0.68, b: 0.07, d: 2.75, ancho: 1.2, t: [tercio.banderines[0][0], 1.25, tercio.banderines[0][1]] },
  sudario: { texto: 'Nazarenos de la Virgen', a: 0.5, b: 0.07, d: 4.3, ancho: 1.4, t: [-0.8, 2.1, -4.3] },
  palacio: { texto: 'Palacio de Aguirre', a: 0.12, b: 0.1, d: 38, ancho: 1.5, t: [1.6, 9.6, -14] },
  cupula: { texto: 'La cúpula', a: 0.1, b: 0.16, d: 17, ancho: 1.3, t: [2.3, 17.6, -13.6] },
  saeta: { texto: 'La saeta', a: 0.17, b: 0.02, d: 7.2, ancho: 1.3, t: [2.7, 7.4, -11] },
  azulejos: { texto: 'Azulejos y ladrillo', a: -0.7, b: 0.06, d: 13, ancho: 1.4, t: [...((p) => [p[0], 11.2, p[1]])(F.p(7, 0.3))] },
  banda: { texto: 'La banda', a: 2.0, b: 0.34, d: 13, ancho: 1.4, t: [17.4, 1.5, -17.2] },
  publico: { texto: 'Entre el público', a: 0.14, b: 0.06, d: 11, ancho: 1.5, t: [3.4, 2.6, 6.2] },
  lago: { texto: 'El Lago', a: -0.95, b: 0.3, d: 30, ancho: 1.5, t: [-14, 3.4, -4.6] },
};
export const libre = (x, z) => dentro(x, z) && macizo(x, z) < 0.2; void ceil;
