// Fachadas que no miran a la plaza: sur (puerto), poniente, los dos chaflanes y la punta curva del reloj.
// El zócalo, las impostas y la cornisa corrida las pone la envolvente; aquí van los muros, los cuerpos salientes y sus coronaciones.
import { Matrix4 } from '../../vendor/three.module.js';
import { Obra, linePath } from './obra.js';
import { finDeAla } from './palacio-plaza-fachada.js';
import { kit, perfil } from './palacio-kit.js';
import { alt, caras, vanos, planta } from './palacio-datos.js';
const { sin, cos, PI, abs, max, min, floor, ceil } = Math;

// Cornisa y pretil de coronación [[salida, altura, sombra]], con los mismos vuelos que los de finDeAla para que casen.
// La cornisa envuelve la corrida (vuela 0,8 entre 14,2 y 14,6), que queda dentro.
const CORNISA_FIN = [[-0.07, 0, 0.6], [0.13, 0.03, 0.7], [0.18, 0.1], [0.18, 0.17, 0.55], [0.95, 0.19, 0.65], [0.95, 0.53], [1.0, 0.59], [1.1, 0.95], [1.1, 1.1], [-0.4, 1.1]];
const PRETIL = [[-0.2, 0, 0.6], [0.86, 0, 0.7], [0.88, 0.05], [0.88, 0.22], [0.84, 0.26], [0.64, 0.27, 0.6], [0.64, 0.42, 0.8], [0.6, 0.46], [0.6, 0.74], [0.7, 0.78], [0.74, 0.86], [0.74, 0.9], [0.3, 0.9], [0.3, 0.26, 0.7]];
const HILADA = [[0, 0, 0.45], [0.055, 0.035], [0.065, 0.45], [0, 0.485, 0.75]];

export function construir({ O, k, fino, det, REPETIDAS }) {
  // Las tallas ajenas que uso, por si nadie las ha registrado todavía
  for (const [n, r] of Object.entries({ capitel: [0.7, [9, 32]], p_capitelp: [0.7, [14, 40]], p_clave: [0.5, [14, 40]], p_cartela: [1, [16, 45]], p_concha: [1.3, [18, 50]], p_venera: [0.8, [16, 45]], p_consola: [0.8, [15, 40]], p_voluta: [1.3, [18, 50]], p_hojas: [0.8, [14, 40]], p_guirnalda: [0.9, [15, 42]] })) REPETIDAS[n] ||= ['tallaMarmol', r[1], { radio: r[0] }];
  const { poner, pano, hueco, marco, vidrio, reja, balaustrada, pilastra, columna, diamante, tramo, canecillos, linea } = k;
  const [F0, F1] = alt.fin.cornisa, FP = alt.fin.pretil, [I0, I1] = alt.imposta, [J0, J1] = alt.imposta2, B = alt.ventanaBaja;
  // Medio aro de la carpintería de abanico (entero colgaría bajo el travesaño)
  const semiaro = (obra, x, y, z, r, g, n = 14) => { for (let i = 0; i < n; i++) { const A = (PI * i) / n, C = (PI * (i + 1)) / n, p = (t, R) => [x + R * cos(t), y + R * sin(t), z]; obra.quad('pintado', p(A, r - g), p(A, r), p(C, r), p(C, r - g)); } };
  const enCara = (c, fn) => O.at(c.x, 0, c.z, c.yaw, fn);
  const delante = (x0, z0, x1) => [[x0, z0 - 0.5], [x0, z0], [x1, z0], [x1, z0 - 0.5]]; // contorno de un cuerpo saliente, con sus vueltas
  // Muro liso de un tramo sin vanos: granito abajo y mármol encima
  const liso = (x0, x1, z = 0, y1 = alt.cornisa[0]) => { pano('granito', x0, x1, alt.zocalo, 3.8, z); pano('marmolS', x0, x1, 3.8, y1, z); };
  // Costados de un cuerpo que sale «s» del paño
  const vueltas = (x0, x1, s, y1) => { for (const [mat, a, b] of [['granito', alt.zocalo, 3.8], ['marmolS', 3.8, y1]]) { O.quad(mat, [x0, a, 0], [x0, a, s], [x0, b, s], [x0, b, 0], 1, 0.9); O.quad(mat, [x1, a, s], [x1, a, 0], [x1, b, 0], [x1, b, s], 1, 0.9); } };
  // Molduras corridas de un cuerpo saliente (las de la envolvente quedan por dentro)
  const molduras = (x0, x1, z, huecos = []) => { const c = linePath(delante(x0, z, x1)); O.sweep('rosada', c, 0, perfil.zocalo); O.sweep('marmolB', c, I0, perfil.imposta(I1 - I0, 0.34)); const p2 = perfil.imposta(J1 - J0, 0.27); if (!huecos.length) return O.sweep('marmolB', c, J0, p2); const cortes = [x0, ...huecos.flat(), x1]; for (let i = 0; i < cortes.length; i += 2) { const a = cortes[i], b = cortes[i + 1], pts = [[a, z], [b, z]]; if (!i) pts.unshift([a, z - 0.5]); if (i === cortes.length - 2) pts.push([b, z - 0.5]); O.sweep('marmolB', linePath(pts), J0, p2); } };
  const recuadro = (x, y, w, h, z, g = 0.07) => { for (const s of [-1, 1]) { O.box('marmolB', x, y + (s < 0 ? 0 : h - g), z + 0.025, w, g, 0.05, { bevel: 0.012, skip: 'n' }); O.box('marmolB', x + s * (w / 2 - g / 2), y + g, z + 0.025, g, h - 2 * g, 0.05, { bevel: 0.012, skip: 'n' }); } };
  // Disco moldurado que mira a +Z: medallones
  const medallon = (x, y, z, r, obra = O) => { const n = fino ? 20 : 10, aros = [[r, 0], [r, 0.07], [r * 0.84, 0.09], [r * 0.74, 0.045], [r * 0.5, 0.05], [r * 0.25, 0.1], [0, 0.12]]; for (let j = 0; j + 1 < aros.length; j++) for (let i = 0; i < n; i++) { const A = (2 * PI * i) / n, C = (2 * PI * (i + 1)) / n, [r0, d0] = aros[j], [r1, d1] = aros[j + 1], p = (rr, t, d) => [x + rr * cos(t), y + rr * sin(t), z + d]; obra.quad('marmolB', p(r0, A, d0), p(r0, C, d0), p(r1, C, d1), p(r1, A, d1), j === 3 ? 0.86 : 1.02, j === 3 ? 0.65 : 1); } };
  // Relieve de palma: tronco, abanico de hojas curvas y cintas
  const palma = (x, y, z) => {
    const hoja = (ang, largo, caida) => { const n = fino ? 7 : 4; for (let i = 0; i < n; i++) { const q = (t) => { const a = ang - caida * t * t; return { x: x + cos(a) * largo * t, y: y + 0.18 + sin(a) * largo * t * 0.82, nx: -sin(a), ny: cos(a), w: 0.085 * sin(PI * min(0.93, t + 0.07)) }; }, A = q(i / n), C = q((i + 1) / n); for (const s of [-1, 1]) { const b0 = [A.x + s * A.nx * A.w, A.y + s * A.ny * A.w, z + 0.015], b1 = [C.x + s * C.nx * C.w, C.y + s * C.ny * C.w, z + 0.015], c0 = [A.x, A.y, z + 0.07], c1 = [C.x, C.y, z + 0.07]; if (s > 0) O.quad('marmolB', c0, c1, b1, b0, 1.08); else O.quad('marmolB', b0, b1, c1, c0, 0.9); } } };
    for (let i = 0; i < 9; i++) { const a = PI * (0.04 + (0.92 * i) / 8); hoja(a, 0.62 + 0.3 * sin(a) ** 3, (a < PI / 2 ? 1 : -1) * 0.7); }
    O.box('marmolB', x, y - 0.12, z + 0.04, 0.11, 0.34, 0.08, { bevel: 0.02, skip: 'n' }); O.box('marmolB', x, y + 0.1, z + 0.06, 0.34, 0.09, 0.08, { bevel: 0.03, skip: 'n' });
  };
  // Remates sobre un pretil
  const urna = (x, y, z, h = 0.75) => { O.box('marmolB', x, y, z, h * 0.6, h * 0.18, h * 0.6, { bevel: 0.02 }); poner('p_urna', x, y + h * 0.18, z, 0, h); };
  // Planta baja con ventana de arco enrejada, como la de los tramos, sobre el paño z
  const bajaArco = (x, x0, x1, z, luz = 1) => O.at(0, 0, z, 0, () => {
    const ya = 3.8, a = x1 - x0; hueco('granito', x0, x1, alt.zocalo, ya, { x, w: B.w, a: B.y0, b: ya, fondo: 0.42 }); hueco('marmolS', x0, x1, ya, I0, { x, w: B.w, a: ya, b: B.arranque, arco: true, fondo: 0.42 });
    for (const s of [-1, 1]) O.box('marmolB', x + s * (B.w / 4 + a / 4 + 0.13), ya - 0.14, 0.06, a / 2 - B.w / 2 - 0.26, 0.2, 0.12, { bevel: 0.03, skip: 'n' });
    marco(x, B.w, B.y0, B.arranque, { arco: true, e: 0.24 }); vidrio(x, B.w, B.y0, B.arranque, { arco: true, z: -0.42, tramos: 5, travesano: 0, mat: 'nogal', luz }); reja(x, B.w, B.y0, B.arranque);
    poner('p_clave', x, B.arranque + B.w / 2 - 0.12, 0.1, 0, 1); for (const s of [-1, 1]) diamante(x + s * (a / 2 - 0.55), 5.1, 0);
  });

  // ——— Tramos de esquina ———
  // Vuelca en O (y en las piezas) lo dibujado en otra Obra, transformando cada vértice; «trocea» parte antes los triángulos.
  const corta = (poli, eje, x, lado) => { const out = []; for (let i = 0; i < poli.length; i++) { const p = poli[i], q = poli[(i + 1) % poli.length], e = (p[eje] - x) * lado, f = (q[eje] - x) * lado; if (e >= -1e-7) out.push(p); if ((e > 1e-7 && f < -1e-7) || (e < -1e-7 && f > 1e-7)) { const t = e / (e - f); out.push(p.map((n, j) => n + (q[j] - n) * t)); } } return out; };
  function volcar(obra, pz, trocea, punto, matriz, fuera = []) {
    for (const [mat, l] of obra.lots) {
      if (fuera.includes(mat)) continue; const d = O.lot(mat);
      const v = (i) => [l.p[3 * i], l.p[3 * i + 1], l.p[3 * i + 2], l.n[3 * i], l.n[3 * i + 1], l.n[3 * i + 2], l.c[4 * i], l.c[4 * i + 1], l.c[4 * i + 2], l.c[4 * i + 3], l.u[2 * i], l.u[2 * i + 1]];
      for (let t = 0; t < l.i.length; t += 3) for (const poli of trocea([v(l.i[t]), v(l.i[t + 1]), v(l.i[t + 2])])) {
        if (poli.length < 3) continue; const ids = poli.map(([x, y, z, nx, ny, nz, r, g, b, ao, tu, tv]) => { const [p, n] = punto(x, y, z, nx, ny, nz); return O.vert(d, ...p, ...n, { r, g, b }, ao, tu, tv); });
        for (let j = 1; j + 1 < ids.length; j++) d.i.push(ids[0], ids[j], ids[j + 1]);
      }
    }
    for (const [n, lista] of Object.entries(pz)) for (const m of lista) (k.piezas[n] ||= []).push(matriz(m));
    obra.lots.clear();
  }
  // finDeAla vuela su cornisa 1,1 m a cada lado; aquí se corta a ras del tramo y la siguen los enlaces, con ingletes en las esquinas.
  function esquina(c, x, w) {
    const C = new Obra(), pz = {}, ck = kit(C, pz, det, 1917), x0 = x - w / 2, x1 = x + w / 2;
    finDeAla({ O: C, k: ck, fino }, x, w);
    const M = new Matrix4().makeRotationY(c.yaw).setPosition(c.x, 0, c.z), cs = cos(c.yaw), sn = sin(c.yaw);
    volcar(C, pz, (tri) => [min(tri[0][1], tri[1][1], tri[2][1]) < 13.9 ? tri : corta(corta(tri, 0, x0, 1), 0, x1, -1)],
      (px, y, pz2, nx, ny, nz) => [[c.x + px * cs + pz2 * sn, y, c.z - px * sn + pz2 * cs], [nx * cs + nz * sn, ny, -nx * sn + nz * cs]], (m) => m.clone().premultiply(M));
  }
  // Cornisa y pretil de coronación a lo largo de un camino
  const enlace = (camino, dy = 0) => { O.sweep('marmolB', camino, F0 + dy, CORNISA_FIN, { smooth: false }); O.sweep('marmolB', camino, F1 + dy, PRETIL, { smooth: false }); };
  const V_ESQ = (c, xs, w) => xs.forEach((x) => esquina(c, x, w));
  const LUZ = [[1, 1, 1], [1, 0.75, 0], [0.8, 1, 1], [1, 0, 0.7], [1, 1, 0.8], [0.7, 0.85, 0]];

  // ——— Fachada sur ———
  V_ESQ(caras.sur, vanos.sur.fin, 4.9);
  enCara(caras.sur, () => {
    const V = vanos.sur, paso = V.normal[1] - V.normal[0];
    V.normal.forEach((x, i) => { if (i !== 6) tramo(x, paso, { luz: LUZ[(i * 5 + 1) % 6] }); });
    centroSur(V.normal[6], paso / 2);
  });
  function centroSur(x, m) {
    const z = V_SUR, x0 = x - m, x1 = x + m, A = alt.ventanaAtico;
    vueltas(x0, x1, z, alt.cornisa[0]); molduras(x0, x1, z);
    // Puerta de madera de dos hojas con montante de abanico
    O.at(x, 0, z, 0, () => {
      const w = 1.7, b = 3.85; hueco('granito', -m, m, alt.zocalo, 3.8, { x: 0, w, a: alt.bajo, b: 3.8, fondo: 0.42 }); hueco('marmolS', -m, m, 3.8, I0, { x: 0, w, a: 3.8, b, arco: true, fondo: 0.42 });
      pano('granito', -w / 2, w / 2, alt.zocalo, alt.bajo, -0.001); marco(0, w, alt.bajo, b, { arco: true, e: 0.24, s: 0.12, pie: false }); vidrio(0, w, 3.2, b, { arco: true, z: -0.34, tramos: 1, travesano: 0, mat: 'nogal' });
      for (const s of [-1, 1]) { O.box('nogal', s * 0.425, alt.bajo, -0.36, 0.83, 2.3, 0.08, { bevel: 0.015, skip: 'bn' }); for (const [y, h] of [[1.08, 0.55], [1.75, 0.85], [2.72, 0.38]]) O.box('caoba', s * 0.425, y, -0.31, 0.55, h, 0.04, { bevel: 0.02, skip: 'n' }); O.box('laton', s * 0.1, 2.05, -0.27, 0.05, 0.12, 0.05, { bevel: 0.015 }); }
      O.box('nogal', 0, 3.18, -0.34, w, 0.13, 0.12, { bevel: 0.02 }); O.box('marmolB', 0, alt.zocalo - 0.2, 0.2, w + 0.5, 0.2, 0.42, { bevel: 0.02 }); O.box('rosada', 0, 0, 0.3, w + 0.9, 0.36, 0.62, { bevel: 0.02 }); O.box('rosada', 0, 0.36, 0.22, w + 0.6, 0.25, 0.46, { bevel: 0.02 });
      poner('p_clave', 0, b + w / 2 - 0.15, 0.12, 0, 1.1);
    });
    // Planta noble: puerta balcón sobre ménsulas
    O.at(x, 0, z, 0, () => {
      const w = 1.4, a = I1 + 0.12, b = 9.95; hueco('marmolS', -m, m, I1, J0, { x: 0, w, a, b, fondo: 0.16 }); pano('marmolS', -m, m, I0, I1, -0.002);
      marco(0, w, a, b, { e: 0.22, s: 0.12, pie: false }); vidrio(0, w, a, b, { z: -0.15, tramos: 5 }); k.visillo(0, w - 0.18, a + 0.1, b - 0.1, -0.14);
      O.box('marmolB', 0, 6.12, 0.52, 3.0, 0.2, 1.04, { bevel: 0.05 }); O.box('marmolB', 0, 6.3, 0.54, 3.08, 0.1, 1.12, { bevel: 0.035 });
      for (const s of [-1, 1]) { poner('p_consola', s * 1.12, 5.2, 0.02, 0, 0.66, 0.92, 0.8); balaustrada(s * 1.4, 6.4, 0.6, 0.82, 0.88, { dados: false }); pilastra(s * 1.12, I1, 10.3, 0.3, 0.12); }
      O.at(0, 0, 0, 0, () => balaustrada(0, 6.4, 1.0, 2.95, 0.88));
      linea('marmolB', 2.85, 10.28, 0, [[0, 0, 0.5], [0.1, 0.04], [0.14, 0.14, 0.7], [0.34, 0.18], [0.36, 0.28], [0.42, 0.36], [0, 0.44]]); k.fronton(2.7, 10.7, 0.0, 0.55, { mat: 'marmolB', fondo: 'marmolS', sale: 0.36, grueso: 0.16 });
      poner('p_cartela', 0, 10.64, 0.14, 0, 0.7);
      const d = (A.w + A.sep) / 2; for (const s of [-1, 1]) { hueco('marmolS', min(0, s * m), max(0, s * m), J1, alt.cornisa[0], { x: s * d, w: A.w, a: A.y0, b: A.y1, fondo: 0.16 }); marco(s * d, A.w, A.y0, A.y1, { e: 0.13, s: 0.07 }); vidrio(s * d, A.w, A.y0, A.y1, { z: -0.15, hojas: 1, tramos: 3, travesano: 0 }); pilastra(s * 1.32, J1, alt.cornisa[0], 0.3, 0.1); }
    });
    // Remate sobre la cornisa: ático con escudete entre jarrones y venera
    O.at(x, 0, 0, 0, () => {
      O.box('marmolB', 0, 14.72, 0.2, 5.0, 0.2, 0.95, { bevel: 0.04 }); O.box('marmolS', 0, 14.92, 0.18, 2.3, 1.0, 0.88, { bevel: 0.02 }); O.box('marmolB', 0, 15.92, 0.2, 2.6, 0.16, 1.02, { bevel: 0.05 }); recuadro(0, 15.04, 1.9, 0.78, 0.62);
      poner('p_cartela', 0, 15.06, 0.66, 0, 0.9); poner('p_concha', 0, 16.06, 0.34, 0, 0.66);
      for (const s of [-1, 1]) { urna(s * 1.3, 14.92, 0.4, 0.8); urna(s * 1.02, 16.08, 0.25, 0.55); poner('p_voluta', s * 1.42, 14.92, 0.2, (s * PI) / 2, 0.34, 0.55, 0.5); }
    });
  }

  // ——— Fachada de poniente ———
  V_ESQ(caras.poniente, vanos.poniente.fin, 5);
  enCara(caras.poniente, () => {
    const V = vanos.poniente, L = caras.poniente.l;
    V.normal.forEach((x, i) => tramo(x, 3.4, { luz: LUZ[(i * 2 + 3) % 6] }));
    for (const s of [-1, 1]) liso(min(s * (L / 2 - 12.05), s * (V.centro.w / 2)), max(s * (L / 2 - 12.05), s * (V.centro.w / 2)));
    centroPoniente(V.centro.w / 2, V.centro.sale);
  });
  function centroPoniente(m, z) {
    const C = 5.275, [K0, K1, KP] = [14.1, 15.5, 16.55];
    vueltas(-m, m, z, K0); molduras(-m, m, z, [-3.5, 0, 3.5].map((x) => [x - 1.36, x + 1.36]));
    // Calles laterales: un tramo corriente adelantado
    for (const s of [-1, 1]) O.at(0, 0, z, 0, () => { tramo((s * (m + C)) / 2, m - C, { pilar: true }); pano('marmolS', min(s * C, s * m), max(s * C, s * m), alt.cornisa[0], K0); });
    O.at(0, 0, z, 0, () => {
      // Planta baja: puerta de caoba entre dos ventanas de arco
      bajaArco(-3.5, -C, -1.75, 0); bajaArco(3.5, 1.75, C, 0);
      const w = 2.2, b = 3.5; hueco('granito', -1.75, 1.75, alt.zocalo, 3.5, { x: 0, w, a: alt.bajo, b: 3.5, fondo: 0.42 }); hueco('marmolS', -1.75, 1.75, 3.5, I0, { x: 0, w, a: 3.5, b, arco: true, fondo: 0.42 }); pano('granito', -w / 2, w / 2, alt.zocalo, alt.bajo, -0.001);
      marco(0, w, alt.bajo, b, { arco: true, e: 0.26, s: 0.14, pie: false }); vidrio(0, w, 3.05, b, { arco: true, z: -0.34, tramos: 1, travesano: 0, mat: 'nogal' });
      for (const s of [-1, 1]) { O.box('caoba', s * 0.55, alt.bajo, -0.36, 1.08, 2.15, 0.08, { bevel: 0.015, skip: 'bn' }); for (const [y, h] of [[1.06, 0.5], [1.68, 0.8], [2.6, 0.32]]) { O.box('nogal', s * 0.55, y, -0.305, 0.76, h, 0.03, { bevel: 0.012, skip: 'n' }); O.box('caoba', s * 0.55, y + 0.09, -0.28, 0.56, h - 0.18, 0.03, { bevel: 0.015, skip: 'n' }); } O.box('laton', s * 0.11, 1.95, -0.27, 0.06, 0.14, 0.05, { bevel: 0.02 }); }
      O.box('caoba', 0, 3.02, -0.33, w, 0.14, 0.14, { bevel: 0.02 }); O.box('rosada', 0, 0, 0.34, w + 1.1, 0.3, 0.7, { bevel: 0.02 }); O.box('rosada', 0, 0.3, 0.24, w + 0.75, 0.3, 0.5, { bevel: 0.02 }); O.box('marmolB', 0, 0.6, 0.14, w + 0.4, 0.3, 0.3, { bevel: 0.02 });
      O.box('marmolB', 0, 4.82, 0.02, 2.3, 0.1, 0.16, { bevel: 0.03 }); recuadro(0, 4.95, 2.3, 0.88, 0); palma(0, 5.02, 0.02); for (const s of [-1, 1]) { pilastra(s * 1.55, alt.zocalo, 4.82, 0.34, 0.16); poner('p_hojas', s * 1.55, 5.75, 0.16, 0, 0.45); }
      // Ventanales de medio punto entre pilastras corintias
      const w2 = 2.3, a = 7.4, q = 11.3, R = w2 / 2;
      for (const [x, x0, x1] of [[-3.5, -C, -1.75], [0, -1.75, 1.75], [3.5, 1.75, C]]) {
        pano('marmolS', x0, x1, I0, I1, -0.002); hueco('marmolS', x0, x1, I1, K0, { x, w: w2, a, b: q, arco: true, fondo: 0.18, n: 20 }); marco(x, w2, a, q, { arco: true, e: 0.24, s: 0.13, n: 20 });
        vidrio(x, w2, a, q, { arco: true, z: -0.155, hojas: 3, tramos: 6, travesano: 0.99, n: 20 }); O.box('pintado', x, q - 0.06, -0.1, w2, 0.12, 0.09, {}); semiaro(O, x, q, -0.09, R * 0.52, 0.05, 20); k.visillo(x, w2 - 0.2, a + 0.1, q - 0.4, -0.145);
        poner('p_clave', x, q + R - 0.12, 0.16, 0, 1.15); for (const s of [-1, 1]) { O.box('marmolB', x + s * (R + 0.2), q - 0.2, 0.1, 0.42, 0.2, 0.2, { bevel: 0.04, skip: 'n' }); medallon(x + s * 1.06, 12.55, 0, 0.21); }
        recuadro(x, 12.9, 2.6, 1.05, 0); poner('p_guirnalda', x, 13.75, 0.05, 0, 1.25);
      }
      for (const x of [-C, -1.75, 1.75, C]) { O.box('marmolB', x, I1, 0.12, 0.72, 1.15, 0.24, { bevel: 0.03, skip: 'bn' }); pilastra(x, I1 + 1.15, K0, 0.52, 0.22); poner('p_consola', x, 5.2, 0.02, 0, 0.8, 1.1, 1.15); }
      for (const x of [-4.3, -2.75, -0.95 - 0.25, 1.2, 2.75, 4.3]) poner('p_mensula', x, 5.75, 0.02, 0, 0.4, 0.55, 0.55);
      // Balcón corrido
      O.box('marmolB', 0, 6.28, 0.56, 11.0, 0.18, 1.12, { bevel: 0.05 }); O.box('marmolB', 0, 6.44, 0.59, 11.12, 0.1, 1.2, { bevel: 0.035 });
      for (let i = 0; i < 3; i++) balaustrada((i - 1) * 3.6, 6.54, 1.04, 3.62, 0.85);
      for (const s of [-1, 1]) O.at(s * 5.3, 0, 0.5, PI / 2, () => balaustrada(0, 6.54, 0, 0.95, 0.85, { dados: false }));
      linea('marmolB', 2 * m, 13.95, 0, [[0, 0, 0.6], [0.08, 0.04], [0.1, 0.12], [0, 0.15]]);
    });
    for (const s of [-1, 1]) { O.at(0, 0, z, 0, () => pilastra(s * (m - 0.27), I1, K0, 0.5, 0.18)); }
    // Cornisa alta con canecillos, pretil con balaustradas y jarrones, y remate central
    const c = linePath(delante(-m, z, m));
    O.sweep('marmolB', c, K0, [[0, 0, 0.7], [0.06, 0.04], [0.07, 0.09], [0.4, 0.1, 0.55], [0.42, 0.42, 0.8], [0.47, 0.48], [0.3, 0.5, 0.6], [0.3, 0.8, 0.7], [0.5, 0.86, 0.6], [0.82, 0.92, 0.7], [0.84, 1.15], [0.92, 1.22], [0.96, 1.4], [-0.6, 1.4]]);
    canecillos(-m + 0.2, m - 0.2, K0 + 0.5, z + 0.3, { paso: 0.62, h: 0.36, s: 0.5 });
    const zp = z + 0.22; O.box('marmolB', 0, K1, zp - 0.1, 2 * m + 0.5, 0.14, 0.72, { bevel: 0.03 });
    const dados = [-m + 0.2, -C, -1.75, 1.75, C, m - 0.2];
    for (const x of dados) { O.box('marmolS', x, K1 + 0.14, zp - 0.12, 0.56, KP - K1 - 0.14, 0.5, { bevel: 0.02 }); O.box('marmolB', x, KP, zp - 0.12, 0.7, 0.13, 0.62, { bevel: 0.04 }); urna(x, KP + 0.13, zp - 0.12, 0.8); diamante(x, K1 + 0.58, zp + 0.13, 0.13); }
    for (const [a, b] of [[0, 1], [1, 2], [3, 4], [4, 5]]) balaustrada((dados[a] + dados[b]) / 2, K1 + 0.14, zp - 0.1, dados[b] - dados[a] - 0.56, KP - K1 - 0.14, { dados: false });
    O.box('marmolS', 0, K1 + 0.14, zp - 0.14, 2.94, 1.5, 0.5, { bevel: 0.02 }); O.box('marmolB', 0, K1 + 1.64, zp - 0.12, 3.25, 0.18, 0.64, { bevel: 0.05 }); recuadro(0, K1 + 0.3, 2.5, 1.18, zp + 0.11);
    poner('p_cartela', 0, K1 + 0.5, zp + 0.14, 0, 1.3); poner('p_concha', 0, K1 + 1.82, zp - 0.1, 0, 0.9);
    for (const s of [-1, 1]) { urna(s * 1.35, K1 + 1.82, zp - 0.12, 0.65); }
  }

  // ——— Chaflanes ———
  const mundo = (c, x) => [c.x + x * cos(c.yaw), c.z - x * sin(c.yaw)];
  const finDer = 26.75 - caras.alaDer.x, pon = caras.poniente.l / 2, sur = caras.sur.l / 2;
  chaflan(caras.chaflanN, mundo(caras.alaDer, finDer), mundo(caras.poniente, -pon + 0.25), 'alaDer', 'poniente');
  chaflan(caras.chaflanSO, mundo(caras.poniente, pon - 0.25), mundo(caras.sur, -sur + 0.3), 'poniente', 'sur');
  function chaflan(c, P0, P1) {
    enCara(c, () => {
      const loc = ([px, pz]) => [(px - c.x) * cos(c.yaw) - (pz - c.z) * sin(c.yaw), (px - c.x) * sin(c.yaw) + (pz - c.z) * cos(c.yaw)];
      const A = loc(P0), Z = loc(P1), h = c.l / 2, todo = linePath([A, [-h, 0], [h, 0], Z]), izq = linePath([A, [-h, 0], [-1.28, 0]]), der = linePath([[1.28, 0], [h, 0], Z]);
      // Paños: el propio y las dos tiras que doblan la esquina hasta los tramos vecinos
      for (const [a, b] of [[A, [-h, 0]], [[h, 0], Z]]) for (const [mat, y0, y1] of [['granito', alt.zocalo, I1], ['granitoL', I1, alt.cornisa[0]]]) O.quad(mat, [a[0], y0, a[1]], [b[0], y0, b[1]], [b[0], y1, b[1]], [a[0], y1, a[1]]);
      pano('granito', -h, h, alt.zocalo, I1); hueco('granitoL', -h, h, I1, alt.cornisa[0], { x: 0, w: 1.5, a: 7.75, b: 9.8, arco: true, fondo: 0.4, n: 20 });
      pano('marmolS', -0.76, 0.76, 7.75, 10.56, -0.4, 0.92, 0.75); poner('p_venera', 0, 9.8, -0.39, 0, 0.98);
      pano('oscuroP', -h, h, alt.zocalo, 13.55, -0.5); // respaldo: tapa el sol que entraría por dentro
      // Almohadillado de arriba abajo
      for (let y = alt.zocalo + 0.04; y < 13.5; y += 0.5) {
        if ((y + 0.48 > I0 && y < I1) || (y + 0.48 > J0 && y < J1)) continue; const mat = y < I0 ? 'granito' : 'granitoL';
        if (y + 0.48 > 7.4 && y < 11.0) { O.sweep(mat, izq, y, HILADA, { smooth: false }); O.sweep(mat, der, y, HILADA, { smooth: false }); } else O.sweep(mat, todo, y, HILADA, { smooth: false });
      }
      // Hornacina: pilastrillas, arquivolta, repisa y clave
      marco(0, 1.5, 7.75, 9.8, { arco: true, e: 0.22, s: 0.14, pie: false, n: 20 });
      for (const s of [-1, 1]) { pilastra(s * 1.12, 7.75, 9.9, 0.3, 0.16); O.box('marmolB', s * 1.12, 9.9, 0.12, 0.46, 0.2, 0.28, { bevel: 0.04 }); urna(s * 1.12, 10.1, 0.14, 0.45); }
      O.box('marmolB', 0, 7.55, 0.2, 2.9, 0.2, 0.42, { bevel: 0.05 }); O.box('marmolB', 0, 7.42, 0.14, 2.6, 0.13, 0.28, { bevel: 0.04 });
      poner('p_clave', 0, 10.4, 0.16, 0, 1); poner('p_concha', 0, 10.98, 0.06, 0, 0.34);
      // Gran cartela sobre ménsula, a caballo de la imposta
      O.box('marmolB', 0, 6.36, 0.1, 1.5, 1.06, 0.2, { bevel: 0.08, skip: 'n' }); recuadro(0, 6.46, 1.24, 0.86, 0.2); medallon(0, 6.9, 0.2, 0.32);
      for (const s of [-1, 1]) { poner('p_mensula', s * 0.92, 6.35, 0.02, 0, 0.6, 1.05, 0.6); poner('p_hojas', s * 0.55, 6.25, 0.08, 0, 0.4); }
      poner('p_consola', 0, 5.32, 0.04, 0, 1.0, 1.02, 0.55); poner('p_hojas', 0, 5.6, 0.07, 0, 0.95);
      // Pilastras de esquina y recuadro alto
      for (const s of [-1, 1]) { pilastra(s * (h - 0.36), I1, alt.cornisa[0], 0.54, 0.17); poner('p_hojas', s * (h - 0.36), 12.9, 0.2, 0, 0.38); }
      recuadro(0, 11.72, 2.5, 1.62, 0.07, 0.09); medallon(0, 12.52, 0.07, 0.48); poner('p_guirnalda', 0, 13.22, 0.14, 0, 1.3);
      // Cornisa y pretil de esquina, ligados a los de los tramos vecinos
      enlace(todo, 0.003); canecillos(-h + 0.15, h - 0.15, 13.62, 0.02, { paso: 0.6, h: 0.42, s: 0.62 });
      const nd = Math.round(c.l / 0.3); if (fino) for (let i = 0; i < nd; i++) O.box('marmolB', -h + ((i + 0.5) * c.l) / nd, F0 + 0.08, 0.2, 0.15, 0.11, 0.18, { skip: 'n' });
      recuadro(0, F1 + 0.32, 2.3, 0.4, 0.6, 0.06); poner('p_cartela', 0, F1 + 0.28, 0.63, 0, 0.8);
      for (const s of [-1, 1]) { O.box('marmolB', s * (h - 0.3), F1 + 0.26, 0.5, 0.6, FP - F1 - 0.28, 0.5, { bevel: 0.03 }); O.box('marmolB', s * (h - 0.3), FP - 0.04, 0.5, 0.74, 0.12, 0.62, { bevel: 0.035, skip: '' }); urna(s * (h - 0.3), FP + 0.08, 0.5, 0.85); }
      O.box('marmolB', 0, FP, 0.52, 1.7, 0.14, 0.5, { bevel: 0.04 }); poner('p_concha', 0, FP + 0.14, 0.52, 0, 0.62);
    });
  }

  punta();
  // ——— Punta curva: se dibuja desarrollada en plano (u a lo largo del arco) y luego se curva ———
  function punta() {
    const P = planta.punta, U = (P.r * (P.a1 - P.a0)) / 2, ac = (P.a0 + P.a1) / 2, N = 44, du = (2 * U) / N;
    const C = new Obra(), piezas = {}, c = kit(C, piezas, det, 1931), Cv = new Obra(), cv = kit(Cv, {}, det, 1933);
    const w = 1.82, a = 6.42, q = 9.72, R = w / 2, ejes = [-2.75, 0, 2.75], cortes = [-U, -1.375, 1.375, U];
    // Planta baja: puerta con reja en el eje, ventanas estrechas a los lados y pilastras pareadas
    c.hueco('marmolS', -1.375, 1.375, alt.zocalo, I0, { x: 0, w: 1.9, a: alt.bajo, b: 4.85, fondo: 0.46 }); c.pano('marmolS', -0.95, 0.95, alt.zocalo, alt.bajo, -0.002);
    for (const [s, x0, x1] of [[-1, -U, -1.375], [1, 1.375, U]]) {
      const x = s * 2.75; c.hueco('marmolS', x0, x1, alt.zocalo, I0, { x, w: 0.82, a: 1.6, b: 3.85, arco: true, fondo: 0.42 });
      c.marco(x, 0.82, 1.6, 3.85, { arco: true, e: 0.18, s: 0.1 }); c.vidrio(x, 0.82, 1.6, 3.85, { arco: true, z: -0.4, hojas: 1, tramos: 4, travesano: 0, mat: 'nogal' }); c.reja(x, 0.82, 1.6, 3.85);
      c.poner('p_clave', x, 4.16, 0.1, 0, 0.72); c.marco(x, 1.3, 1.25, 4.75, { e: 0.09, s: 0.05, pie: false }); medallon(x, 5.3, 0, 0.4, C);
    }
    c.marco(0, 1.9, alt.bajo, 4.85, { e: 0.24, s: 0.14, pie: false }); C.quad('cristal', [-0.95, alt.bajo, -0.44], [0.95, alt.bajo, -0.44], [0.95, 4.85, -0.44], [-0.95, 4.85, -0.44], 0.95);
    for (let i = 1; i < 12; i++) C.box('hierro', -0.95 + (i * 1.9) / 12, alt.bajo, -0.18, 0.035, i === 6 ? 2.95 : 3.95, 0.035, { skip: 'bt' });
    for (const y of [1.0, 1.75, 3.0, 3.85]) C.box('hierro', 0, y, -0.18, 1.9, 0.07, 0.05, {}); C.box('nogal', 0, 3.85, -0.3, 1.9, 0.12, 0.1, {}); for (const s of [-1, 1]) C.box('hierro', s * 0.92, alt.bajo, -0.18, 0.07, 3.95, 0.05, { skip: 'bt' });
    for (const s of [-1, 1]) { for (let i = 0; i < 4; i++) c.aro(s * (0.14 + i * 0.22), 1.38, -0.17, 0.1); for (const [x, y, r] of [[0.3, 4.3, 0.24], [0.66, 4.08, 0.16], [0.2, 4.68, 0.13], [0.72, 4.55, 0.2]]) { c.aro(s * x, y, -0.17, r, 0.03); c.aro(s * x, y, -0.16, r * 0.5, 0.025, 'laton'); } c.aro(s * 0.12, 2.4, -0.15, 0.09, 0.03, 'laton'); }
    c.aro(0, 4.33, -0.14, 0.34, 0.05, 'laton', 16);
    C.box('rosada', 0, 0, 0.3, 2.9, 0.3, 0.66, { bevel: 0.02 }); C.box('rosada', 0, 0.3, 0.22, 2.55, 0.3, 0.48, { bevel: 0.02 }); C.box('marmolB', 0, 0.6, 0.1, 2.2, 0.3, 0.3, { bevel: 0.02 });
    O.at(0, 0, 0, 0, () => c.poner('p_cartela', 0, 5.0, 0.04, 0, 0.9));
    const pares = [-4.55, -4.02, -1.82, -1.3, 1.3, 1.82, 4.02, 4.55];
    for (const x of pares) { c.pilastra(x, alt.zocalo, 5.22, 0.34, 0.18); C.box('rosada', x, 0, 0.14, 0.52, 1.22, 0.3, { bevel: 0.03 }); C.box('marmolB', x, 5.22, 0.12, 0.44, 0.18, 0.24, { bevel: 0.03 }); c.poner('p_mensula', x, 5.3, 0.04, 0, 0.62, 0.84, 0.82); }
    // Balcón curvo continuo
    C.box('marmolB', 0, 6.06, 0.46, 2 * U + 0.06, 0.16, 0.92, { bevel: 0.04, skip: '' }); C.box('marmolB', 0, 6.2, 0.5, 2 * U + 0.1, 0.12, 1.0, { bevel: 0.035, skip: '' });
    for (let i = 0; i < 4; i++) c.balaustrada(-U + ((i + 0.5) * U) / 2, 6.3, 0.86, U / 2 + 0.02, 0.92);
    // Planta noble: tres ventanales abiertos (se ve el despacho), entre columnas adosadas
    for (let i = 0; i < 3; i++) {
      const x = ejes[i]; c.hueco('marmolS', cortes[i], cortes[i + 1], I1, J0, { x, w, a, b: q, arco: true, fondo: 0.47, n: 20 }); c.marco(x, w, a, q, { arco: true, e: 0.2, s: 0.12, pie: false, n: 20 });
      cv.vidrio(x, w, a, q, { arco: true, z: -0.3, hojas: 2, tramos: 3, travesano: 0.985, mat: 'pintado', n: 20 }); Cv.box('pintado', x, q - 0.07, -0.25, w, 0.14, 0.1, {}); semiaro(Cv, x, q, -0.24, R * 0.5, 0.05);
      c.poner('p_clave', x, q + R - 0.14, 0.15, 0, 0.85);
      for (const s of [-1, 1]) C.box('marmolB', x + s * (R + 0.16), q - 0.18, 0.08, 0.3, 0.18, 0.18, { bevel: 0.035, skip: 'n' });
    }
    for (const x of [-4.2, -1.375, 1.375, 4.2]) { c.columna(x, 0.27, I1, J0 - I1 - 0.02, 0.38, {}); c.pilastra(x, I1, J0, 0.52, 0.08, { capitel: false, caja: false }); }
    for (const s of [-1, 1]) c.pilastra(s * (U - 0.28), I1, J0, 0.4, 0.14);
    // Ático: tres grupos de tres ventanitas entre pilastrillas
    for (let g = 0; g < 3; g++) {
      const x = ejes[g], xs = [x - 0.62, x, x + 0.62]; let x0 = cortes[g];
      xs.forEach((u, i) => { const x1 = i < 2 ? u + 0.31 : cortes[g + 1]; c.hueco('marmolS', x0, x1, J1, alt.cornisa[0], { x: u, w: 0.44, a: 11.98, b: 13.22, fondo: 0.3 }); c.marco(u, 0.44, 11.98, 13.22, { e: 0.075, s: 0.07 }); c.vidrio(u, 0.44, 11.98, 13.22, { z: -0.28, hojas: 1, tramos: 3, travesano: 0, luz: i === 1 || g !== 2 ? 1 : 0.7 }); x0 = x1; });
      C.box('marmolB', x, 13.34, 0.09, 2.0, 0.12, 0.18, { bevel: 0.03, skip: 'n' }); recuadro2(C, x, 11.55, 1.9, 0.27);
    }
    for (const x of [-4.52, -3.92, -1.62, -1.13, 1.13, 1.62, 3.92, 4.52]) c.pilastra(x, J1, alt.cornisa[0], 0.26, 0.13);
    C.quad('marmolS', [-U, I0, -0.004], [U, I0, -0.004], [U, I1, -0.004], [-U, I1, -0.004], 1, 1, [[-U, I0], [U, I0], [U, I1], [-U, I1]].map((v) => v));
    C.quad('marmolS', [-U, J0, -0.004], [-1.375, J0, -0.004], [-1.375, J1, -0.004], [-U, J1, -0.004]); C.quad('marmolS', [-1.375, J0, -0.004], [U, J0, -0.004], [U, J1, -0.004], [-1.375, J1, -0.004]);
    // Friso de celosía, cornisa alta y pretil
    C.box('marmolB', 0, 13.66, 0.035, 2 * U, 0.05, 0.07, { skip: 'n' }); C.box('marmolB', 0, 13.96, 0.035, 2 * U, 0.05, 0.07, { skip: 'n' });
    const paso = fino ? 0.25 : 0.5, nn = Math.round((2 * U) / paso); for (let i = 0; i < nn; i++) { const x = -U + ((i + 0.5) * 2 * U) / nn; for (const s of [-1, 1]) c.inclina(x, 13.835, 0.025 + s * 0.006, s * 0.72, () => C.box('marmolB', 0, -0.17, 0, 0.035, 0.34, 0.035, { skip: 'nbt' })); }
    const linea0 = linePath([[-U, 0], [U, 0]]); C.sweep('marmolB', linea0, F0, CORNISA_FIN); const nd = Math.round((2 * U) / 0.3); if (fino) for (let i = 0; i < nd; i++) C.box('marmolB', -U + ((i + 0.5) * 2 * U) / nd, F0 + 0.08, 0.2, 0.15, 0.11, 0.18, { skip: 'n' });
    // Pretil bajo y calado (hasta 15,6): encima asoma la esfera del reloj
    C.sweep('marmolB', linea0, F1, [[-0.2, 0], [0.86, 0, 0.7], [0.86, 0.1], [0.3, 0.11]]);
    const dados = [-U + 0.2, -3.0, -1.45, 1.45, 3.0, U - 0.2];
    for (const x of dados) { C.box('marmolB', x, F1 + 0.1, 0.62, 0.4, 0.4, 0.34, { bevel: 0.03 }); C.box('marmolB', x, F1 + 0.5, 0.62, 0.5, 0.07, 0.44, { bevel: 0.025, skip: '' }); if (abs(x) > 1.5) urna2(c, C, x, F1 + 0.57, 0.62, 0.55); }
    for (let i = 0; i + 1 < dados.length; i++) if (i !== 2) c.balaustrada((dados[i] + dados[i + 1]) / 2, F1 + 0.1, 0.62, dados[i + 1] - dados[i] - 0.4, 0.45, { dados: false, base: 0.06, mano: 0.1, g: 0.18 });
    for (const x of [-4.55, -1.375, 1.375, 4.55]) c.poner('p_mensula', x, 14.22 - 0.5, 0.02, 0, 0.55, 0.52, 0.8);
    c.canecillos(-U + 0.1, U - 0.1, 13.98, 0.05, { paso: 0.45, h: 0.24, s: 0.3 });
    // Se trocea en una rejilla fija de u y cada vértice se lleva al arco
    const curvar = (obra, pz, fuera) => volcar(obra, pz, (tri) => {
      const lo = min(tri[0][0], tri[1][0], tri[2][0]), hi = max(tri[0][0], tri[1][0], tri[2][0]), i0 = floor((lo + U) / du + 1e-5), i1 = max(i0, ceil((hi + U) / du - 1e-5) - 1);
      if (i1 === i0) return [tri]; const out = []; for (let s = i0; s <= i1; s++) out.push(corta(corta(tri, 0, -U + s * du, 1), 0, -U + (s + 1) * du, -1)); return out;
    }, (u, y, z, nx, ny, nz) => { const an = ac + u / P.r, sn = sin(an), cs = cos(an), rr = P.r + z; return [[P.x + rr * sn, y, P.z + rr * cs], [nx * cs + nz * sn, ny, -nx * sn + nz * cs]]; },
    (m) => { const e = m.elements, an = ac + e[12] / P.r, rr = P.r + e[14], M = m.clone().setPosition(0, 0, 0).premultiply(new Matrix4().makeRotationY(an)); return M.setPosition(P.x + rr * sin(an), e[13], P.z + rr * cos(an)); }, fuera);
    curvar(C, piezas); curvar(Cv, {}, ['cristal', 'cristalOscuro']);
  }
  function recuadro2(C, x, y, w, h, g = 0.05, z = 0) { for (const s of [-1, 1]) { C.box('marmolB', x, y + (s < 0 ? 0 : h - g), z + 0.03, w, g, 0.05, { skip: 'n' }); C.box('marmolB', x + s * (w / 2 - g / 2), y + g, z + 0.03, g, h - 2 * g, 0.05, { skip: 'n' }); } }
  function urna2(c, C, x, y, z, h) { C.box('marmolB', x, y, z, h * 0.5, h * 0.18, h * 0.5, { bevel: 0.02 }); c.poner('p_urna', x, y + h * 0.18, z, 0, h); }

  // Enlace de la punta con la fachada sur (el paño junto al ala izquierda lo cierra la fachada de la plaza)
  enCara(caras.sur, () => { const x0 = sur - 0.65; liso(x0, sur); pilastra(sur - 0.33, I1, alt.cornisa[0], 0.4, 0.12); enlace(linePath([[x0, 0], [sur, 0]])); });
  // Aquí la vuelta de la cornisa de finDeAla ya llega a x = −27,82: solo falta ese resquicio y el pretil
  enCara(caras.alaIzq, () => { const h = caras.alaIzq.l / 2; O.sweep('marmolB', linePath([[-h, 0], [-27.8 - caras.alaIzq.x, 0]]), F0, CORNISA_FIN); O.sweep('marmolB', linePath([[-h, 0], [-26.85 - caras.alaIzq.x, 0]]), F1 + 0.003, PRETIL); });
}
const V_SUR = vanos.sur.centro.sale;
