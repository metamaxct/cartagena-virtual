// Anfiteatro romano de Carthago Nova, hacia 125 d. C. Metros; x+ hacia el noreste, z+ hacia el sureste (el mar), z− el cerro de la Concepción; y = 0 en la arena.
// [V] Pérez Ballester y otros, Verdolay 13 (2011); [M] Mastia 15 (2020); [F] ficha municipal; [H] hipótesis de la maqueta.
const { exp, max, min, abs, hypot, PI, sin, cos, atan2, sqrt } = Math, TAU = 2 * PI, H = PI / 2;
export const suave = (a, b, v) => { const t = min(1, max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
export const X0 = -62, X1 = 62, Z0 = -47, Z1 = 48, BASE = -7, contorno = [[X0, Z0], [X1, Z0], [X1, Z1], [X0, Z1]];
export const SOL = [0.55, 0.6, 0.5], CICLO = 90;
// ---------- la elipse ----------
export const ARENA = { a: 30, b: 18.75 }, GRUESO = 20; // arena de 60 × 37,5 y edificio de 100 × 77 [V]
export const curva = (a, off = 0) => { const c = cos(a), s = sin(a), nx = c / ARENA.a, nz = s / ARENA.b, q = hypot(nx, nz); return { x: ARENA.a * c + (nx / q) * off, z: ARENA.b * s + (nz / q) * off, nx: nx / q, nz: nz / q }; };
const N = 1440, S0 = new Float64Array(N + 1); for (let i = 1; i <= N; i++) { const p = curva(-PI + ((i - 1) / N) * TAU), q = curva(-PI + (i / N) * TAU); S0[i] = S0[i - 1] + hypot(p.x - q.x, p.z - q.z); }
const giro = (a) => { const c = curva(a), b = atan2(c.nz, c.nx); return b < -PI + 1e-9 && a > 0 ? b + TAU : b; };
// Longitud de arco desde a = −π a cualquier distancia de la arena: en una paralela, la de la elipse más off por el giro de la normal
export const largo = (a, off = 0) => { const u = ((a + PI) / TAU) * N, i = min(N - 1, max(0, Math.floor(u))); return S0[i] + (S0[i + 1] - S0[i]) * (u - i) + off * (giro(a) + PI); };
export const angulo = (s, off = 0) => { let a = -PI, b = PI; for (let i = 0; i < 34; i++) { const m = (a + b) / 2; largo(m, off) < s ? (a = m) : (b = m); } return (a + b) / 2; };
// Distancia con signo al borde de la arena y ángulo del punto más próximo
export function sitio(x, z) { let a = atan2(z / ARENA.b, x / ARENA.a); for (let i = 0; i < 12; i++) { const c = curva(a), dx = x - c.x, dz = z - c.z, tx = -ARENA.a * sin(a), tz = ARENA.b * cos(a), k = (dx * tx + dz * tz) / (tx * tx + tz * tz); a += 0.7 * min(0.4, max(-0.4, k)); } const c = curva(a); return { a: atan2(sin(a), cos(a)), off: (x - c.x) * c.nx + (z - c.z) * c.nz }; }
// ---------- la sección ----------
export const PODIO = 2.6, SILLAS = 1.6; // 2,37–2,87 m y 1,60 m [V]
export const FILAS = [[0.45, 0.8], [0.5, 0.87], [0.44, 0.78], [0.44, 0.75]]; // alto y fondo medidos [V]
export const PASILLO = 1, BALTEO = 0.92; // corredor de 0,97–1 m [V]; muro del graderío medio [H]
export const ALTAS = 16, HUELLA = 0.72, TABICA = 0.42; // graderío medio y alto: no se conserva [H]
export const IMA = FILAS.reduce((s, f) => s + f[1], SILLAS), Y1 = FILAS.reduce((s, f) => s + f[0], PODIO), MEDIA = IMA + PASILLO, Y2 = Y1 + BALTEO, ALTO = MEDIA + ALTAS * HUELLA, CIMA = Y2 + (ALTAS - 1) * TABICA, MURO = CIMA + 1.5;
export const escalones = (() => { const l = [{ off: 0, fin: SILLAS, y: PODIO, tipo: 'sillas' }]; let o = SILLAS, y = PODIO; for (const [h, w] of FILAS) { y += h; l.push({ off: o, fin: o + w, y, tipo: 'ima' }); o += w; } l.push({ off: o, fin: o + PASILLO, y, tipo: 'pasillo' }); o += PASILLO; y = Y2; for (let i = 0; i < ALTAS; i++) { l.push({ off: o, fin: o + HUELLA, y, tipo: 'alta', i }); o += HUELLA; y += TABICA; } l.push({ off: o, fin: GRUESO - 0.6, y: CIMA, tipo: 'corona' }); return l; })();
export const alturaGrada = (off) => { for (const e of escalones) if (off < e.fin) return e.y; return MURO; };
// Aforo: la ficha municipal da entre 10 000 y 11 000 personas; con 0,40 m por persona salen de esta sección
export const aforo = () => escalones.filter((e) => e.tipo === 'ima' || e.tipo === 'alta').reduce((s, e) => s + largo(PI, (e.off + e.fin) / 2) / 0.4, 0);
// ---------- escaleras, vomitorios y puertas ----------
export const EJE = { w: 4.6, cubre: MEDIA, alto: 4.15, imposta: 1.9, sube: 1.05 }; // pasillo del suroeste: 4,60 m y 20 de largo [V]; el del noreste, por simetría [H]
export const nEsc = 16, escaleras = Array.from({ length: nEsc }, (_, i) => largo(PI) * ((i + 0.5) / nEsc)).map((s) => angulo(s)); // [H]
export const vomitorios = [1, 3, 5, 7, 9, 11, 13].map((i) => angulo((largo(PI) * i) / 16 + 1e-6)).concat(angulo((largo(PI) * 15) / 16)), VOMITA = 1.46, VFILAS = 4; // 1,46 m [V]; cuántos y dónde [H]
export const cerca = (a, b, off, w) => { let d = abs(largo(a, off) - largo(b, off)); d = min(d, largo(PI, off) - d); return d < w; };
export const enEje = (a, off, m = 0.5) => abs(curva(a, off).z) < EJE.w / 2 + m;
export const CARCEL = { w: 2.05, l: 5.4, h: 2.78, zs: [-3.95, -6.75, 3.95, 6.75], puerta: 1.15, alto: 1.75 }; // [V]
export const SALA = { w: 3, l: 20, h: 3, puerta: 1.2, abierta: 5, lado: 2.2, zl: [0], enlace: [1.1, 1.8], xl: 1.5 + 0.7 + 1.1 }; // [V]
export const CLOACA = { alta: { w: 0.6, h: 1, y: -1.55 }, baja: { w: 0.8, h: 1.5, y: -3.9 } }; // [V]
export const FOSA = { x0: -6, x1: 6, z0: -1.8, z1: 1.8, y: -2.6, abre: [[-4.6, -1.4], [1.8, 4.6]] }; // hallada en 2023, sin medidas publicadas: todo [H]
export const TRINCHERA = { x0: -4.6, x1: 0, z0: 15.4, z1: 46, y: -4.4 };
export const ADOBE = { off0: 8.4, off1: 9.05, a0: 2.36, a1: 2.72, y0: -1.5, y1: 0.5 }; // anfiteatro anterior, de adobe: situación en la maqueta [H]
export const corta = (x, z) => x < 0 && z > 0;
export const ACTO = { a0: -PI, a1: H }, FUERA = { a0: H, a1: PI };
// ---------- terreno ----------
export function suelo(x, z) {
  const { off } = sitio(x, z); if (off < 0) return 0; if (off < GRUESO && corta(x, z)) return x > TRINCHERA.x0 && z > TRINCHERA.z0 ? TRINCHERA.y : 0.06;
  if (x > TRINCHERA.x0 && x < TRINCHERA.x1 && z > TRINCHERA.z0 && z < TRINCHERA.z1) return TRINCHERA.y;
  return 0.12 + 0.93 * suave(-34, -48, x) * suave(22, 4, z) + 11.4 * suave(-6, -37, z + 0.05 * x) + 5 * suave(-36, -50, z) + 0.8 * suave(-30, -47, z) * sin(x * 0.13) - 0.5 * suave(34, 48, z);
}
export const casas = [{ x: 51, z: 37, w: 13, d: 9, h: 4.4, g: -0.5 }, { x: 54, z: 24, w: 9, d: 8, h: 3.8, g: -0.2 }, { x: -54, z: 36, w: 11, d: 9, h: 4.2, g: 0.45 }, { x: -53.5, z: 23.5, w: 8, d: 7.5, h: 3.8, g: 0.2, alta: 1 }, { x: 34, z: 42.5, w: 8, d: 6, h: 3.6, g: -0.12 }]; // [H]
// ---------- la cacería ----------
// Claves [segundo, x, z]; entre ellas, curva suave. El animal entra, rodea, embiste dos veces en vano y vuelve a su puerta.
const JABALI = [[0, -33.4, -6.75], [7, -33.4, -6.75], [9, -28, -6.75], [11.5, -21, -8.4], [14.5, -11, -13], [18, 1, -13.4], [21.5, 9, -9.6], [24, 7.6, -5.9], [27, 3.4, -5.6], [29, 2.6, -5.8], [31.4, -8, -6.6], [33.4, -16.4, -7.4], [36.5, -21.4, -10.4], [39.5, -19.8, -13], [42, -16.6, -12.6], [44.2, -8.2, -10], [46.4, 0.6, -7.8], [50, 6.4, -10.2], [55, 2, -14.2], [61, -10, -14.6], [67, -21, -10.4], [70, -27.6, -6.85], [72, -33.4, -6.75], [90, -33.4, -6.75]];
const VENATOR = [[0, -6, -11.4], [12, -6, -11.4], [16, -7.6, -7.4], [24, -8.2, -6.7], [29.2, -8.2, -6.7], [30.9, -8.7, -8.25], [34, -9.2, -8.6], [39, -8.6, -9.2], [42.3, -8.4, -9.6], [43.7, -8.7, -8.35], [47, -9.4, -7.4], [55, -8.6, -8.4], [62, -7.4, -9.6], [74, -6.6, -10.4], [82, -6, -11.4], [90, -6, -11.4]];
const pista = (K) => (t) => { t = ((t % CICLO) + CICLO) % CICLO; let i = 0; while (i < K.length - 2 && K[i + 1][0] <= t) i++; const p = K[i], q = K[i + 1], d = q[0] - p[0], u = (t - p[0]) / d, tan = (j) => { if (j <= 0 || j >= K.length - 1) return [0, 0]; const A = K[j - 1], B = K[j + 1], C = K[j]; return [1, 2].map((e) => { const m0 = (C[e] - A[e]) / (C[0] - A[0]), m1 = (B[e] - C[e]) / (B[0] - C[0]); return (hypot(C[1] - A[1], C[2] - A[2]) < 0.01 || hypot(C[1] - B[1], C[2] - B[2]) < 0.01) ? 0 : (m0 * (B[0] - C[0]) + m1 * (C[0] - A[0])) / (B[0] - A[0]); }); }, m = tan(i), n = tan(i + 1), h = (e) => { const u2 = u * u, u3 = u2 * u; return (2 * u3 - 3 * u2 + 1) * p[e] + (u3 - 2 * u2 + u) * d * m[e - 1] + (3 * u2 - 2 * u3) * q[e] + (u3 - u2) * d * n[e - 1]; }; return { x: h(1), z: h(2) }; };
export const jabali = pista(JABALI), venator = pista(VENATOR);
const recorre = (f) => { const n = 1800, L = new Float64Array(n + 1); let a = f(0); for (let i = 1; i <= n; i++) { const b = f((i / n) * CICLO * 0.999999); L[i] = L[i - 1] + hypot(a.x - b.x, a.z - b.z); a = b; } return (t) => { const u = ((((t % CICLO) + CICLO) % CICLO) / CICLO) * n, i = min(n - 1, Math.floor(u)); return L[i] + (L[i + 1] - L[i]) * (u - i); }; };
export const andado = { jabali: recorre(jabali), venator: recorre(venator) };
export const PASES = [30.9, 44.1], ENTRA = 8, SALE = 71; // para el público y el sonido
export const animo = (t) => { t = ((t % CICLO) + CICLO) % CICLO; let k = 0; for (const [a, b] of [[PASES[0] + 0.3, PASES[0] + 5], [PASES[1] + 0.3, PASES[1] + 7], [SALE, SALE + 7]]) k = max(k, suave(a, a + 0.8, t) * (1 - suave(b - 1.6, b, t))); return k; };
export const reja = (t) => { t = ((t % CICLO) + CICLO) % CICLO; return suave(5.2, 7, t) * (1 - suave(12, 14, t)) + suave(64, 66, t) * (1 - suave(73, 75, t)); }; // 1: levantada
// ---------- luz, macizo y vistas ----------
export const focosDe = { alta: 4, media: 4, ligera: 2 };
export const luz = { sol: [0xffe2ba, 5.4], relleno: [0xc6d2e6, 0x9c8564, 1.9], rebote: [0xffffff, 0], entorno: 0.78, acabado: { exposicion: 1.42, halo: 0.04, bruma: [0.6, 0.62, 0.64], densidad: 0.0005 } };
export function macizo(x, z, techada = true) {
  if (x < X0 - 1 || x > X1 + 1 || z < Z0 - 1 || z > Z1 + 1) return BASE; const { off } = sitio(x, z); if (off < -0.4) return x > FOSA.x0 && x < FOSA.x1 && z > FOSA.z0 && z < FOSA.z1 ? 0 : 0;
  if (off < GRUESO + 0.8) { if (corta(x, z) && !techada) return z > 1.2 && x < -1 ? 1.4 : 0; return off > ALTO - 0.4 ? MURO : alturaGrada(max(0, off + 0.3)); }
  for (const c of casas) if (abs(x - c.x) < c.w / 2 + 1.2 && abs(z - c.z) < c.d / 2 + 1.2) return c.h + (c.alta ? 5 : 3); return suelo(x, z);
}
export const vistas = {
  conjunto: { texto: 'El anfiteatro', a: -0.62, b: 0.62, d: 140, t: [0, 2, 1], vertical: { a: -0.62, b: 0.8, d: 232, t: [0, 2, 1] } },
  arena: { texto: 'La arena', a: -0.42, b: 0.42, d: 52, ancho: 1.4, t: [-1, 1.4, -4], abre: true },
  venatio: { texto: 'La cacería', a: 0.42, b: 0.2, d: 15, ancho: 1.3, t: [-5.6, 0.9, -7.6] },
  corredor: { texto: 'El pasillo del suroeste', a: 0.12, b: 0.16, d: 21, ancho: 1.4, t: [-39.5, 2.2, 0], abre: true },
  carceres: { texto: 'Las cárceles de las fieras', a: 1.32, b: 0.13, d: 14, ancho: 1.3, t: [-28.5, 1.7, -4.6] },
  podio: { texto: 'El podio pintado', a: 3.0, b: 0.12, d: 10.5, ancho: 1.4, t: [6, 1.5, 18.2] },
  sillas: { texto: 'Los asientos de honor', a: -0.35, b: 0.3, d: 11.5, ancho: 1.3, t: [1, 3.6, -20.8] },
  gradas: { texto: 'El graderío', a: -0.5, b: 0.24, d: 25, ancho: 1.4, t: [14, 7, -25] },
  vomitorio: { texto: 'Un vomitorio', a: -0.28, b: 0.32, d: 10.5, ancho: 1.3, t: [11.1, 5.6, -24.9] },
  inscripcion: { texto: 'La inscripción', a: -1.57, b: 0.08, d: 17, ancho: 1.3, t: [34.6, 3.6, 0] },
  fosa: { texto: 'El foso', a: 0.4, b: 0.7, d: 14.5, ancho: 1.4, t: [0.2, -0.6, 0], abre: true },
  salas: { texto: 'Las salas del sureste', a: -1.32, b: 0.1, d: 20, ancho: 1.4, t: [0, 1.3, 29], abre: true },
  cloacas: { texto: 'Las dos cloacas', a: -0.72, b: 0.5, d: 18, ancho: 1.4, t: [-2, 0, 41.4], abre: true },
  fachada: { texto: 'La fachada', a: 0.72, b: 0.16, d: 36, ancho: 1.4, t: [31, 5, 28] },
  cerro: { texto: 'Apoyado en el cerro', a: 2.35, b: 0.42, d: 62, ancho: 1.4, t: [16, 8, -26] },
  planta: { texto: 'Los cimientos', a: -0.7, b: 0.62, d: 40, ancho: 1.4, t: [-26, 1, 19], abre: true },
}; void exp; void sqrt;
