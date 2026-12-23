// La Calle Mayor en 1916. Metros; +X lleva la numeración hacia arriba y +Z es la acera de enfrente. La calle ocupa z = 0…7,5.
// [P] medido en las plantas del mapa del juego (OpenStreetMap): Casa Cervantes 31 m de fachada, Casino 16, Llagostera 14,6 y calle de unos 7,5.
// [F] proporciones leídas en fotografías; ninguna altura está acotada. [H] hipótesis de la maqueta.
// Entre el Casino (n.º 15) y la Casa Llagostera (n.º 25) hay unos 40 m de casas que aquí se resumen en una sola.
const { abs, max, min, hypot, PI } = Math, H = PI / 2;
export const ANCHO = 7.5, X0 = -33, X1 = 33, FONDO_N = -11, FONDO_S = 17.5; // [P] ancho; [H] fondos
export const contorno = [[-34.6, 19.1], [34.6, 19.1], [34.6, -12.6], [-34.6, -12.6]];
export const norte = { // [P] anchos; [F] alturas de piso
  cervantes: { nombre: 'Casa Cervantes', x0: -33, x1: -2, suelos: [0, 5.2, 9.5, 13.6], alto: 16.5 },
  casino: { nombre: 'Casino', x0: -2, x1: 14, suelos: [0, 3.5, 6.2, 11.2], alto: 15.1 },
  vecina: { nombre: 'Casa sin nombre', x0: 14, x1: 18.4, suelos: [0, 4.2, 7.6, 11.0], alto: 14.4 },
  llagostera: { nombre: 'Casa Llagostera', x0: 18.4, x1: 33, suelos: [0, 4.9, 9.2], alto: 13.6 },
};
export const sur = { // [H] casas y comercios sin nombre, para vestir la acera que las fotografías muestran llena de miradores y toldos
  cafe: { nombre: 'El café', x0: -33, x1: -17, tono: 2, bajo: 4.3, alto: 3.5, pisos: 3 },
  telas: { nombre: 'La tienda de telas', x0: -17, x1: -3.5, tono: 0, bajo: 4.3, alto: 3.4, pisos: 3 },
  barberia: { nombre: 'La barbería', x0: -3.5, x1: 5.5, tono: 3, bajo: 4.1, alto: 3.3, pisos: 3 },
  dulces: { nombre: 'La confitería', x0: 5.5, x1: 18.5, tono: 1, bajo: 4.3, alto: 3.6, pisos: 2 },
  botica: { nombre: 'La botica', x0: 18.5, x1: 33, tono: 4, bajo: 4.3, alto: 3.5, pisos: 3 },
};
export const altoSur = (c) => c.bajo + c.pisos * c.alto, CORTE = 0.95, PARED = 0.3; // las tiendas se ven cortadas a la altura de un mostrador
// Huecos de la fachada de las tiendas: los mismos que dibuja la casa de encima
export const huecos = (c, fino = true) => { const L = c.x1 - c.x0, n = max(1, Math.round(L / (fino ? 2.95 : 3.6))), a = L / n; return Array.from({ length: n }, (_, q) => ({ x: c.x1 - (q + 0.5) * a, w: q % 2 ? 1.25 : 1.9, puerta: q % 2 === 0 })); };
export const dentro = (x, z, m = 0) => x > -34.6 + m && x < 34.6 - m && z > -12.6 + m && z < 19.1 - m;
const de = (l, x) => Object.entries(l).find(([, c]) => x >= c.x0 && x <= c.x1);
export const tienda = (x, z) => (z > ANCHO + PARED && z < FONDO_S - PARED ? de(sur, x)?.[0] : null);
export const suelo = (x, z) => (tienda(x, z) ? 0.12 : 0);
// Volumen que la cámara no puede atravesar. «enfrente»: las casas de esa acera están puestas
export function macizo(x, z, enfrente = false) {
  if (!dentro(x, z)) return -4; if (z < 0.9 && z > FONDO_N - 0.5) { const c = de(norte, x); if (c) return z < 0.2 ? c[1].alto + 2.4 : 4.4; }
  if (z > ANCHO - 0.2 && z < FONDO_S + 0.4) { const c = de(sur, x); if (c) return enfrente ? altoSur(c[1]) + 1.6 : 0.3; } return 0;
}
// Las casas de enfrente aparecen solas cuando la cámara baja a la calle
export const enLaCalle = (p, m = 0) => p.z < ANCHO - 0.25 + m && p.z > 0 && p.y < 11 + m && abs(p.x) < 40;
export const luz = {
  sol: [0xffdca6, 3.6], relleno: [0xc6d6ea, 0xd2a070, 0.85], rebote: [0xffdcae, 1.05], entorno: 0.5,
  cielo: { tonos: [[0.9, 0.84, 0.74], [0.36, 0.62, 0.84], [0.1, 0.32, 0.62], [1.1, 1.0, 0.84], [0.76, 0.77, 0.83]] },
};
// ---------- muebles que comparten la obra y la gente ----------
export const BARRA = { x0: -32.2, x1: -26.6, z: 15.2 }, PIANO = [-18.6, 15.0, -H];
export const veladores = [[-31.4, 9.6], [-28.7, 9.8], [-25.9, 9.5], [-22.9, 9.8], [-19.4, 9.7], [-30.2, 12.2], [-27.2, 12.4], [-24.2, 12.3], [-21.2, 12.4], [-24.6, 15.2], [-21.8, 15.3]];
export const mostradores = { telas: [[-15.8, -8.4, 12.4], [-7.4, -4.6, 14.6]], dulces: [[7.0, 14.4, 12.6]], botica: [[20.0, 27.0, 12.2]] };
export const sillones = [[-1.6, 10.2], [1.9, 10.2]], TERTULIA = [30.2, 14.6], CAJON = [-5.2, 6.5]; // CAJON: el limpiabotas
export const organillo = [16.2, 7.02, PI], puestoFlores = [11.6, 6.35], CAMARERO_X = -25.7; // organillo: el sitio de quien le da al manubrio
const TAU = 2 * PI, SILLA = 0.78;
export const ASIENTO = 0.59; // altura de una silla sobre el suelo de la tienda
export const mesas = [...veladores.map(([x, z], i) => ({ x, z, n: i % 4 === 2 ? 2 : 3, g: i * 1.1 })), { x: 16.6, z: 9.8, n: 3, g: 0.5 }, { x: 16.2, z: 13.6, n: 2, g: 1.2 }];
export const silla = (m, i) => { const a = m.g + (i * TAU) / m.n; return [m.x + SILLA * Math.sin(a), m.z + SILLA * Math.cos(a), a + PI]; };
// ---------- por dónde se anda ----------
// Vuelta alargada: ida por z0, vuelta por z1 y extremos redondeados
export const vuelta = (x0, x1, z0, z1, r = abs(z1 - z0) / 2, n = 8) => { const o = [], arco = (cx, cz, a) => { for (let i = 0; i <= n; i++) { const b = a + (i * H) / n; o.push([cx + r * Math.cos(b), cz + r * Math.sin(b)]); } }; for (let x = x0 + r; x < x1 - r; x += 1.5) o.push([x, z0]); arco(x1 - r, z0 + r, -H); arco(x1 - r, z1 - r, 0); for (let x = x1 - r; x > x0 + r; x -= 1.5) o.push([x, z1]); arco(x0 + r, z1 - r, H); arco(x0 + r, z0 + r, PI); return o.filter((p, i) => !i || hypot(p[0] - o[i - 1][0], p[1] - o[i - 1][1]) > 0.02); };
export const rutas = {
  paseo: vuelta(-33.2, 33.2, 1.25, 5.3, 1.2), carreton: vuelta(-19.5, 13.5, 2.55, 4.05), aro: vuelta(20.5, 30.6, 2.5, 4.05), perro: vuelta(-32, -21.5, 2.5, 4.0),
};
export const CERRADAS = Object.keys(rutas);
export const servicio = [[-26.6, 13.9], [CAMARERO_X, 13.4], [CAMARERO_X, 11.6], [-25.2, 11.0], [-20.9, 11.0]]; // el camarero, entre la barra y las mesas
// Gente en pie: [talla, x, z, hacia dónde mira]
export const corros = [
  ['v_senor', -29.6, 6.45, [-28.7, 6.6]], ['y_charla', -28.7, 6.6, [-29.6, 6.45]], ['v_bombin', -29.1, 7.15, [-29.1, 6.4]],
  ['y_dama', -12.6, 6.6, [-11.8, 6.7]], ['y_dama2', -11.8, 6.7, [-12.6, 6.6]], ['v_nino', -11.1, 6.5, [-11.8, 6.7]],
  ['y_charla', 1.0, 6.7, [1.8, 6.5]], ['v_canotier', 1.8, 6.5, [1.0, 6.7]], ['v_marino', 17.6, 6.5, [16.4, 6.3]], ['v_mujer', 18.5, 6.4, [16.4, 6.3]], ['v_nino', 14.6, 6.35, [16.2, 6.4]],
  ['v_senor', 23.4, 6.5, [24.2, 6.7]], ['y_dama2', 24.2, 6.7, [23.4, 6.5]], ['v_obrero', 29.6, 6.6, [30.4, 6.5]], ['v_obrero', 30.4, 6.5, [29.6, 6.6]],
  ['y_dama', 16.9, 2.6, [16.6, 0]], ['v_nino', 17.6, 2.7, [16.6, 0]], ['v_canotier', 17.6, 3.6, [25, 8]], ['y_dama', 9.9, 6.5, [11.5, 6.5]],
];
export const clientes = [ // de pie, dentro de las tiendas
  ['y_dama2', -13.4, 11.5, [-13.2, 13]], ['v_mujer', -9.6, 11.4, [-10.4, 13]], ['y_dama', -6.4, 12.0, [-5.6, 9.6]], ['y_dama', 9.2, 11.7, [9.4, 13.4]], ['v_nino', 9.95, 11.7, [9.4, 13.4]], ['v_mujer', 12.6, 11.6, [12.2, 13.4]], ['v_bombin', 22.6, 11.3, [22.8, 13.2]], ['v_mujer', 25.2, 11.2, [24.8, 13.2]], ['v_senor', 28.9, 16.2, [30.2, 14.6]],
];
export const sentados = [ // [talla, x, z, giro, altura del asiento]
  ...[[0, 0, 'y_lee'], [1, 0, 'y_taza'], [1, 1, 'y_abanico'], [2, 1, 'y_taza'], [3, 0, 'y_taza'], [3, 1, 'y_taza'], [3, 2, 'y_lee'], [4, 0, 'y_abanico'], [4, 1, 'y_taza'], [5, 0, 'y_taza'], [5, 2, 'y_taza'], [6, 1, 'y_lee'], [7, 0, 'y_abanico'], [7, 2, 'y_abanico'], [8, 1, 'y_taza'], [8, 2, 'y_taza'], [9, 0, 'y_lee'], [10, 0, 'y_taza'], [10, 1, 'y_abanico'], [11, 0, 'y_abanico'], [11, 1, 'y_abanico'], [11, 2, 'y_taza'], [12, 0, 'y_taza'], [12, 1, 'y_abanico']].map(([m, i, k]) => [k, ...silla(mesas[m], i), ASIENTO]),
  ...[0, 1, 2, 3].map((i) => ['y_juega', TERTULIA[0] + 0.88 * Math.sin(i * H), TERTULIA[1] + 0.88 * Math.cos(i * H), i * H + PI, ASIENTO]),
  ['y_lee', 4.86, 9.6, -H, ASIENTO], ['y_taza', 4.86, 10.8, -H, ASIENTO],
];
export const asomados = [['y_dama2', 0.2, 0.42, 6.22, 0.2], ['y_dama', -17.2, 0.62, 5.24, 0.3], ['v_senor', -22.6, 0.36, 9.54, -0.2], ['y_dama2', 28.0, 0.5, 4.94, -0.3], ['v_canotier', 23.6, 0.5, 9.24, 0.2], ['y_dama', 6, 0.75, 6.22, 0]]; // en los balcones: talla, x, z, y, giro
// Personajes con esqueleto: nombre → [x, z, giro, altura]
export const oficios = {
  limpia: [CAJON[0] + 0.45, CAJON[1], -H, 0.26], calza: [CAJON[0] - 0.5, CAJON[1], H, 0], organillero: [...organillo, 0], florista: [puestoFlores[0], 7.1, PI, 0], prensa: [4.2, 6.6, PI - 0.5, 0], guardia: [8.7, 1.9, 0.5, 0], barre: [-20.4, 6.4, 0.6, 0],
  barbero: [sillones[0][0] - 0.62, sillones[0][1] - 0.32, H, 0.12], cliente: [sillones[0][0], sillones[0][1], 0, 0.64], pianista: [-19.18, PIANO[1], H, 0.66], vara: [-12.6, 13.15, PI, 0.12], modista: [-5.0, 11.6, 0.9, 0.12], pastelera: [10.2, 13.35, PI, 0.12], boticario: [23.6, 13.0, PI, 0.12],
};
const seg = (x, z, [a, b], [c, d]) => { const L = (c - a) ** 2 + (d - b) ** 2 || 1, k = max(0, min(1, ((x - a) * (c - a) + (z - b) * (d - b)) / L)); return hypot(x - a - k * (c - a), z - b - k * (d - b)); };
export const distancia = (x, z, r, cerrada = false) => { let d = 99; for (let i = 1; i < r.length; i++) d = min(d, seg(x, z, r[i - 1], r[i])); return cerrada ? min(d, seg(x, z, r.at(-1), r[0])) : d; };
const muebles = [[-14.6, 15.0, 1.1], [-11.6, 15.1, 1.1], [-8.5, 15.9, 0.7], [11.0, 9.5, 0.95], [8.0, 15.3, 1.3], [13.2, 15.8, 1.1], [16.2, 15.9, 0.9], [23.0, 15.0, 1.6], [26.9, 9.0, 1.1], [27.8, 14.4, 0.3], ...mesas.map((m) => [m.x, m.z, 0.4]), ...sillones.map(([x, z]) => [x, z, 0.4]), [...TERTULIA, 0.6], [puestoFlores[0], puestoFlores[1], 0.7], [organillo[0], 6.35, 0.6], [...CAJON, 0.2]];
export const libre = (x, z) => dentro(x, z) && !(z < 0.2 && z > FONDO_N) && !(z > ANCHO && z < ANCHO + 0.4) && !(z > FONDO_S - 0.4 && z < FONDO_S) && !Object.values(sur).some((c) => z > ANCHO && z < FONDO_S && abs(x - c.x0) < 0.15) && !muebles.some(([a, b, r]) => hypot(x - a, z - b) < r) && !Object.values(mostradores).flat().concat([[BARRA.x0, BARRA.x1, BARRA.z]]).some(([a, b, c]) => x > a && x < b && abs(z - c) < 0.33);
const lejana = [900, 900, 900]; // el botón pone las casas; ninguna vista las quita
export const salas = { enfrente: { min: lejana, max: [901, 901, 901], d: 0 } };
export const vistas = {
  conjunto: { texto: 'Conjunto', a: 0.3, b: 0.36, d: 88, t: [0, 2.6, 4], vertical: { a: 0.62, b: 0.5, d: 150, t: [0, 4, 3] } },
  paseo: { texto: 'A pie de calle', a: 1.42, b: 0.045, d: 17, t: [-6, 2.6, 3.6], ancho: 7, vertical: { a: 1.52, ancho: 4 } },
  cervantes: { texto: 'Casa Cervantes', a: 0.22, b: 0.14, d: 40, t: [-17.5, 7.4, 0], ancho: 30, vertical: { a: 0.85, b: 0.26, d: 60, ancho: 21 } },
  casino: { texto: 'Casino', a: 0.16, b: 0.12, d: 27, t: [6, 7, 0], ancho: 16, vertical: { b: 0.2, ancho: 13 } },
  llagostera: { texto: 'Casa Llagostera', a: 0.2, b: 0.12, d: 25, t: [25.7, 6.6, 0], ancho: 15, vertical: { b: 0.2, ancho: 13 } },
  azulejos: { texto: 'Los azulejos', a: 0.12, b: 0.02, d: 10, t: [25.7, 8.6, 0], ancho: 9 },
  cafe: { texto: 'El café', a: 0.5, b: 0.62, d: 16, t: [-24.6, 0.9, 11.6], ancho: 12 },
  telas: { texto: 'Tienda de telas', a: -0.3, b: 0.55, d: 11, t: [-10.8, 1, 12.4], ancho: 9 },
  barberia: { texto: 'Barbería', a: 0.6, b: 0.5, d: 7.5, t: [0.4, 1, 10.4], ancho: 6 },
  dulces: { texto: 'Confitería', a: 0.35, b: 0.5, d: 11, t: [11.4, 1, 12.2], ancho: 9 },
  botica: { texto: 'La botica', a: 0.3, b: 0.52, d: 13, t: [25.4, 1, 12.8], ancho: 11 },
  organillo: { texto: 'El organillo', a: 2.5, b: 0.14, d: 6.5, t: [16.2, 1.1, 6.2], ancho: 4, vertical: { a: 1.95, b: 0.16, d: 8.5, ancho: 2.7 } },
  limpiabotas: { texto: 'El limpiabotas', a: 2.75, b: 0.2, d: 5, t: [-5.2, 0.8, 6.5], ancho: 3, vertical: { a: 2.0, b: 0.2, d: 6.5, ancho: 2 } },
};
