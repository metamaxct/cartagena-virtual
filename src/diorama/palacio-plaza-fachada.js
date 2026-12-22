// Fachada principal a la plaza: cuerpo central, pórtico, frontis con MCMVII y los dos tramos de esquina de las alas.
// Exporta para otras fachadas:  finDeAla({ O, k, fino }, x, w)
//   Tramo de esquina completo (planta baja a pretil, y 0,8–17) centrado en x del sistema en curso, ancho total w (≥ 4,7), paño en z = 0.
//   Cubre el paño de [x − w/2, x + w/2]; la cornisa y el pretil vuelan hasta 1,1 m más por cada lado. El zócalo lo pone la envolvente.
import { linePath, perfil } from './palacio-kit.js';
import { alt, caras, portico, planta } from './palacio-datos.js';
const { sin, cos, atan2, hypot, asin, PI, max, min, round, abs } = Math, H = PI / 2;

// --- Ayudas comunes ---------------------------------------------------------------------------
// Sillares almohadillados sueltos entre x0 y x1: cada uno sobresale s del plano z.
function almohada(O, x0, x1, y0, y1, z = 0, s = 0.11, mat = 'granitoL', alto = 0.5, largo = 1.15) {
  const n = max(1, round((y1 - y0) / alto)), h = (y1 - y0) / n, l = x1 - x0;
  for (let j = 0; j < n; j++) { const m = max(1, round(l / largo)), w = l / m, cortes = [x0]; for (let i = 1; i < m + (j % 2 && m > 0 ? 1 : 0); i++) cortes.push(x0 + (i - (j % 2 ? 0.5 : 0)) * w); cortes.push(x1); for (let i = 0; i + 1 < cortes.length; i++) O.box(mat, (cortes[i] + cortes[i + 1]) / 2, y0 + j * h + 0.025, z + s / 2, cortes[i + 1] - cortes[i] - 0.05, h - 0.05, s, { bevel: 0.045, skip: 'n', color: 0.95 + ((i * 5 + j * 3) % 4) * 0.035 }); }
}
// Cornisilla cerrada de tres cuerpos (guardapolvos, capiteles de pilar, remates).
function cornisilla(O, x, y, w, s, h = 0.3, z = 0, mat = 'marmolB') {
  O.box(mat, x, y, z + s * 0.25, w - s, h * 0.34, s * 0.5, { bevel: 0.02, skip: 'n' }); O.box(mat, x, y + h * 0.34, z + s * 0.4, w - s * 0.5, h * 0.24, s * 0.8, { bevel: 0.03, skip: 'n' }); O.box(mat, x, y + h * 0.58, z + s / 2, w, h * 0.42, s, { bevel: 0.035, skip: 'n' });
}
// Recuadro moldurado sobre un paño.
function recuadro(O, x, y0, y1, w, z = 0, g = 0.11, s = 0.06, mat = 'marmolB') {
  for (const e of [-1, 1]) O.box(mat, x + e * (w / 2 - g / 2), y0, z + s / 2, g, y1 - y0, s, { bevel: 0.025, skip: 'n' }); for (const y of [y0, y1 - g]) O.box(mat, x, y, z + s / 2, w - 2 * g, g, s, { bevel: 0.025, skip: 'n' });
}
// Marco circular torneado que mira a +Z (respaldo de la talla del óculo).
const aroOculo = (O, k, x, y, z, R) => k.inclina(x, y, z, H, () => O.lathe('marmolB', 0, 0, 0, [[R + 0.4, 0], [R + 0.38, 0.09], [R + 0.22, 0.08], [R + 0.16, 0.15], [R + 0.05, 0.12], [R, 0.02], [R - 0.02, -0.18]], k.seg(28)), 'X');
// Óculo completo dentro del hueco cuadrado de lado 2a: aro, cristal rehundido y parteluces.
function oculo(O, k, x, y, R, { luz = 0, esc = 1, z = 0, talla = 'p_ojo' } = {}) {
  const a = R + 0.07;
  k.vidrio(x, 2 * a, y - a, y + a, { z: z - 0.2, hojas: 2, tramos: 2, travesano: 0, luz, mat: 'nogal' });
  aroOculo(O, k, x, y, z + 0.01, R); k.poner(talla, x, y, z + 0.02, 0, esc);
}
// Frontón triangular partido (ramas inclinadas que dejan un hueco central).
function frontonRoto(O, k, x, y, w, sube, hueco, s = 0.4) {
  const ang = atan2(sube, w / 2), corte = hueco / 2, L = (w / 2 - corte) / cos(ang);
  cornisilla(O, x, y, w, s, 0.2);
  for (const e of [-1, 1]) { const cx = x + e * (w / 2 + corte) / 2, cy = y + 0.2 + (sube * (w / 2 - corte)) / w; k.inclina(cx, cy, 0, -e * ang, () => { O.box('marmolB', 0, -0.06, s * 0.3, L, 0.1, s * 0.6, { bevel: 0.02, skip: 'n' }); O.box('marmolB', 0, 0.04, s * 0.5, L + 0.04, 0.13, s, { bevel: 0.035, skip: 'n' }); });
    const t = [x + e * (w / 2 - 0.1), y + 0.2], u = [x + e * corte, y + 0.2], v = [x + e * corte, y + 0.2 + sube * (1 - (2 * corte) / w)]; const p = e > 0 ? [u, t, v] : [t, u, v]; k.tri('marmolS', [...p[0], 0.07], [...p[1], 0.07], [...p[2], 0.07], 0.95, 0.8); }
}
// Frontón curvo partido sobre las ventanas nobles del cuerpo central.
function frontonCurvo(O, k, x, y, w, sube, hueco, s = 0.36) {
  const c = w / 2, R = (c * c + sube * sube) / (2 * sube), cy = y + 0.2 + sube - R, A = asin(c / R), B = asin(hueco / 2 / R), n = k.seg(7);
  cornisilla(O, x, y, w + 0.1, s, 0.2);
  for (const e of [-1, 1]) {
    const P = (r, q, z) => [x + e * r * sin(q), cy + r * cos(q), z], cara = (a, b, c, d, t = 1, ao = 1) => (e > 0 ? O.quad('marmolB', a, b, c, d, t, ao) : O.quad('marmolB', b, a, d, c, t, ao));
    for (const [r0, r1, d] of [[R - 0.09, R, s * 0.6], [R, R + 0.13, s]]) {
      for (let i = 0; i < n; i++) { const a = B + ((A - B) * i) / n, b = B + ((A - B) * (i + 1)) / n; cara(P(r0, a, d), P(r0, b, d), P(r1, b, d), P(r1, a, d)); cara(P(r1, a, d), P(r1, b, d), P(r1, b, 0), P(r1, a, 0), 1.08); cara(P(r0, a, 0), P(r0, b, 0), P(r0, b, d), P(r0, a, d), 0.9, 0.55); }
      cara(P(r0, A, d), P(r0, A, 0), P(r1, A, 0), P(r1, A, d)); cara(P(r0, B, 0), P(r0, B, d), P(r1, B, d), P(r1, B, 0));
    }
    for (let i = 0; i < n; i++) { const a = B + ((A - B) * i) / n, b = B + ((A - B) * (i + 1)) / n, p = P(R - 0.05, a, 0.07), q = P(R - 0.05, b, 0.07), p0 = [p[0], y + 0.2, 0.07], q0 = [q[0], y + 0.2, 0.07]; e > 0 ? O.quad('marmolS', p0, q0, q, p, 0.95, 0.8) : O.quad('marmolS', q0, p0, p, q, 0.95, 0.8); }
  }
  for (const e of [-1, 1]) O.lathe('marmolB', x + e * (hueco / 2 + 0.03), y + 0.2 + sube - 0.14, s * 0.55, [[0.1, 0], [0.12, 0.06], [0.07, 0.12], [0, 0.15]], 8);
}
// Dado macizo de pretil con remate y urna.
function dado(O, k, x, y, z, w, h, urna = 0.85, pieza = 'p_urna', mat = 'marmolB') {
  O.box(mat, x, y, z, w, h, w * 0.8, { bevel: 0.035 }); O.box(mat, x, y + h, z, w + 0.14, 0.12, w * 0.8 + 0.14, { bevel: 0.035, skip: '' }); O.box(mat, x, y, z, w + 0.1, 0.16, w * 0.8 + 0.1, { bevel: 0.03 });
  recuadro(O, x, y + 0.24, y + h - 0.12, w - 0.22, z + w * 0.4, 0.07, 0.035);
  if (urna) k.poner(pieza, x, y + h + 0.12, z, 0, urna);
}

// Pilastra con el capitel corintio entero por delante (el de k.pilastra queda medio embutido en su caja).
function orden(O, k, x, y0, y1, w, s) {
  const cap = 1.2 * w; k.pilastra(x, y0, y1 - cap, w, s, { capitel: false });
  O.box('marmolB', x, y1 - cap, s / 2, w * 0.86, cap, s, { skip: 'btn' }); k.poner('p_capitelp', x, y1 - cap, s, 0, w, cap / 0.8, w);
  O.box('marmolB', x, y1 - 0.07, s / 2 + w * 0.16, w * 1.2, 0.09, s + w * 0.32, { bevel: 0.02, skip: 'n' });
}

// --- Tramo de esquina de un ala -----------------------------------------------------------------
export function finDeAla({ O, k, fino }, x, w) {
  const { poner, pano, hueco, marco, vidrio, visillo, reja, balaustrada, pilastra } = k, techoPano = alt.cornisa[0] + 0.03, h = w / 2, x0 = x - h, x1 = x + h, B = alt.ventanaBaja, [i0, i1] = alt.imposta, [, j1] = alt.imposta2;
  // Planta baja: ventana de arco entre dos pilares de granito almohadillado
  hueco('granito', x0, x1, alt.zocalo, i0, { x, w: B.w, a: B.y0, b: B.arranque, arco: true, fondo: 0.45 });
  marco(x, B.w, B.y0, B.arranque, { arco: true, e: 0.2, s: 0.12 }); vidrio(x, B.w, B.y0, B.arranque, { arco: true, z: -0.45, tramos: 5, travesano: 0, mat: 'nogal' }); reja(x, B.w, B.y0, B.arranque);
  poner('p_clave', x, B.arranque + B.w / 2 - 0.12, 0.12, 0, 0.9); O.box('oscuroP', x, 0.32, 0.125, 0.5, 0.24, 0.02, { skip: 'nb' });
  const pe = min(h - 0.04, 2.5), pi = 1.06;
  for (const e of [-1, 1]) { const a = e < 0 ? x - pe : x + pi, b = e < 0 ? x - pi : x + pe; almohada(O, a, b, alt.zocalo, i0 - 0.3, 0, 0.17); cornisilla(O, (a + b) / 2, i0 - 0.3, b - a + 0.1, 0.24, 0.3, 0, 'granitoL'); }
  if (fino) for (const e of [-1, 1]) O.box('marmolB', x + e * 0.99, 3.82, 0.11, 0.3, 0.16, 0.22, { bevel: 0.04, skip: 'n' });
  // Balcón de mármol sobre dos grandes ménsulas
  const bw = 3.9, vu = 0.95;
  for (const e of [-1, 1]) { poner('p_consola', x + e * 1.38, 4.92, 0.06, 0, 0.72, 1.02, 0.82); O.box('marmolB', x + e * 1.38, 4.72, 0.13, 0.5, 0.22, 0.2, { bevel: 0.05, skip: 'n' }); }
  O.box('marmolB', x, 5.93, vu / 2 - 0.06, bw - 0.16, 0.16, vu - 0.1, { bevel: 0.05, skip: 'n' }); O.box('marmolB', x, 6.09, vu / 2, bw, 0.21, vu + 0.04, { bevel: 0.07, skip: 'n' });
  balaustrada(x, i1, vu - 0.14, bw - 0.1, 0.96, { g: 0.19, paso: 0.21 });
  for (const e of [-1, 1]) O.at(x + e * (bw / 2 - 0.16), 0, (vu - 0.14) / 2, e * H, () => balaustrada(0, i1, 0, vu - 0.34, 0.96, { g: 0.17, paso: 0.2, dados: false }));
  // Planta noble: balconera con frontón partido
  const bn = 1.35, by = 9.8;
  hueco('marmolS', x0, x1, i1, 11.2, { x, w: bn, a: i1, b: by, fondo: 0.38 }); marco(x, bn, i1, by, { e: 0.2, s: 0.11, pie: false }); vidrio(x, bn, i1, by, { z: -0.38, tramos: 6, travesano: 0.74 }); visillo(x, bn - 0.16, i1 + 0.1, by - 0.1, -0.37);
  for (const e of [-1, 1]) { pilastra(x + e * 1.07, i1, by + 0.3, 0.24, 0.13, { capitel: false }); poner('p_mensula', x + e * 1.07, by + 0.02, 0.1, 0, 0.34, 0.42, 0.3); }
  O.box('marmolB', x, by + 0.24, 0.06, 2.0, 0.2, 0.1, { bevel: 0.02, skip: 'n' }); frontonRoto(O, k, x, by + 0.46, 2.75, 0.68, 0.7, 0.46);
  poner('p_cartela', x, by + 0.68, 0.1, 0, 0.56); O.box('marmolB', x, by + 0.66, 0.08, 0.34, 0.46, 0.14, { bevel: 0.08, skip: 'n' });
  // Imposta del paño alto y óculo de marco pesado
  pano('marmolS', x0, x1, 11.2, j1);
  const oy = 12.66, a = 0.65; pano('marmolS', x0, x - a, j1, techoPano); pano('marmolS', x + a, x1, j1, techoPano); pano('marmolS', x - a, x + a, j1, oy - a); pano('marmolS', x - a, x + a, oy + a, techoPano);
  oculo(O, k, x, oy, 0.58, { luz: 1, esc: 0.92 });
  // Pilastras altas con capitel y consola
  for (const e of [-1, 1]) { const px = x + e * 1.88; orden(O, k, px, i1, 13.55, 0.56, 0.3); O.box('marmolB', px, 13.55, 0.2, 0.5, 0.5, 0.4, { bevel: 0.03, skip: 'n' }); poner('p_mensula', px, 13.52, 0.36, 0, 0.62, 0.62, 0.55);
    for (const y of [8.6, 11.2]) O.box('marmolB', px, y, 0.17, 0.66, 0.16, 0.34, { bevel: 0.03, skip: 'n' }); poner('p_hojas', px, 12.66, 0.31, 0, 0.34, 0.5, 0.35); }
  // Cornisa propia, más alta, que tapa la corrida
  const [c0, c1] = alt.fin.cornisa, c = c1 - c0;
  O.sweep('marmolB', linePath([[x0, -0.3], [x0, 0.03], [x1, 0.03], [x1, -0.3]]), c0, [[-0.1, 0, 0.6], [0.1, 0.03, 0.7], [0.15, 0.1], [0.15, 0.17, 0.55], [0.9, 0.19, 0.65], [0.9, 0.24], [0.94, 0.26], [0.94, c * 0.44], [0.89, c * 0.46, 0.45], [0.89, c * 0.51, 0.5], [0.97, c * 0.54], [0.99, c * 0.62, 0.8], [1.05, c * 0.74], [1.11, c * 0.86], [1.11, c * 0.91, 0.55], [1.07, c * 0.93], [1.07, c], [-0.4, c]]);
  if (fino) { const n = round(w / 0.3); for (let i = 0; i < n; i++) O.box('marmolB', x0 + ((i + 0.5) * w) / n, c0 + 0.08, 0.2, 0.15, 0.11, 0.18, { skip: 'n' }); }
  // Pretil: plinto, dados con urna y balaustrada en el centro
  O.box('marmolB', x, c1, 0.45, w + 0.3, 0.26, 0.86, { bevel: 0.04 });
  const y = c1 + 0.26, top = alt.fin.pretil, dw = 0.74;
  for (const e of [-1, 1]) { dado(O, k, x + e * (h - dw / 2 - 0.02), y, 0.5, dw, top - y - 0.05); O.at(x + e * (h - 0.16), 0, -0.02, H, () => O.box('marmolB', 0, y, 0, 0.5, top - y - 0.15, 0.22, { bevel: 0.02 })); }
  balaustrada(x, y, 0.6, w - 2 * dw - 0.05, top - y, { paso: 0.24, g: 0.2 });
  poner('p_concha', x, top, 0.6, 0, 0.42, 0.38, 0.42);
}

// Columna corintia estriada: como k.columna, con piezas «pf_» que conservan las estrías y el detalle vistas desde la plaza.
function columnaGrande(O, k, x, z, y, h, d) {
  const pl = 0.2 * d, ba = 0.3 * d, cap = 1.12 * d;
  O.box('marmolB', x, y, z, d * 1.42, pl, d * 1.42, { bevel: 0.02 }); O.lathe('marmolB', x, y + pl, z, [[0.7, 0], [0.73, 0.05], [0.68, 0.11], [0.58, 0.13], [0.56, 0.18], [0.62, 0.21], [0.62, 0.25], [0.53, 0.28], [0.51, 0.3]], k.seg(24), { scale: d });
  k.poner('pf_fuste', x, y + pl + ba, z, 0, d, h - pl - ba - cap, d); k.poner('pf_capitel', x, y + h - cap, z, 0, d);
}

// --- Cuerpo central ---------------------------------------------------------------------------
const CX = planta.cuerpo.x, ZF = planta.cuerpo.fondo;
function cuerpo({ O, k, fino }) {
  const { poner, pano, hueco, marco, vidrio, visillo, pilastra } = k, [i0, i1] = alt.imposta, [j0, j1] = alt.imposta2, [c0, c1] = alt.centro.cornisa, U = 5.65;
  const planoU = [[-CX, ZF], [-CX, 0], [CX, 0], [CX, ZF]];
  O.sweep('rosada', linePath(planoU), 0, perfil.zocalo); O.sweep('marmolB', linePath(planoU), i0, perfil.imposta(i1 - i0, 0.3));
  for (const e of [-1, 1]) { const q = [[e * CX, ZF], [e * CX, 0], [e * (U - 0.15), 0]]; O.sweep('marmolB', linePath(e < 0 ? q : q.reverse()), j0, perfil.imposta(j1 - j0, 0.24)); }
  // --- Paños laterales: granito abajo, mármol con pilastras corintias arriba
  for (const e of [-1, 1]) {
    const a = e < 0 ? -CX : 6.35, b = e < 0 ? -6.35 : CX;
    pano('granito', a, b, alt.zocalo, i0); almohada(O, a + 0.95, b - 0.95, alt.zocalo, i0 - 0.34, 0, 0.09); cornisilla(O, (a + b) / 2, i0 - 0.34, b - a, 0.2, 0.3, 0, 'granitoL');
    for (const px of [a + 0.48, b - 0.48]) almohada(O, px - 0.47, px + 0.47, alt.zocalo, i0 - 0.34, 0, 0.22, 'granitoL', 0.5, 2);
    pano('marmolS', e < 0 ? -CX : U, e < 0 ? -U : CX, i1, c0 + 0.05);
    for (const px of [e * 9.38, e * 6.12]) { O.box('marmolB', px, i1, 0.09, 0.94, 0.95, 0.18, { bevel: 0.04, skip: 'n' }); recuadro(O, px, i1 + 0.16, i1 + 0.8, 0.66, 0.18, 0.07, 0.04); orden(O, k, px, i1 + 0.95, c0, 0.72, 0.24); O.box('marmolB', px, j0, 0.15, 0.84, j1 - j0, 0.3, { bevel: 0.04, skip: 'n' }); }
    const m = e * 7.75; recuadro(O, m, 7.35, 10.85, 1.9, 0, 0.13, 0.08);     recuadro(O, m, 11.75, 13.0, 1.9, 0, 0.11, 0.07); poner('p_cartela', m, 11.98, 0.04, 0, 0.8); poner('p_guirnalda', m, 13.72, 0.03, 0, 1.3, 1.1, 1.1);
  }
  // --- Centro: tres calles con ventana noble, frontón curvo y óculo
  const cortes = [-U, -1.88, 1.88, U];
  [-3.75, 0, 3.75].forEach((x, i) => {
    const a = cortes[i], b = cortes[i + 1], w = 1.35, y1 = 9.85, oy = 12.6, s = 0.72;
    hueco('marmolS', a, b, i1, 11.25, { x, w, a: 6.72, b: y1, fondo: 0.4 }); marco(x, w, 6.72, y1, { e: 0.22, s: 0.13, pie: false }); vidrio(x, w, 6.72, y1, { z: -0.4, tramos: 6, travesano: 0.74 }); visillo(x, w - 0.16, 6.82, y1 - 0.1, -0.39);
    pano('marmolS', a, x - s, 11.25, c0 + 0.05); pano('marmolS', x + s, b, 11.25, c0 + 0.05); pano('marmolS', x - s, x + s, 11.25, oy - s); pano('marmolS', x - s, x + s, oy + s, c0 + 0.05);
    oculo(O, k, x, oy, 0.65, { luz: 0.8, talla: 'pf_ojo' });
    for (const e of [-1, 1]) { O.box('marmolB', x + e * 1.05, i1, 0.05, 0.22, y1 - i1 + 0.15, 0.1, { bevel: 0.02, skip: 'n' }); poner('p_mensula', x + e * 1.03, y1 - 0.02, 0.08, 0, 0.42, 0.52, 0.34); poner('p_hojas', x + e * 1.05, y1 - 0.08, 0.11, 0, 0.2, 0.5, 0.3); }
    O.box('marmolB', x, y1 + 0.24, 0.05, 1.95, 0.24, 0.08, { bevel: 0.02, skip: 'n' }); frontonCurvo(O, k, x, 10.44, 2.55, 0.62, 0.55);
    poner('p_cartela', x, 10.68, 0.1, 0, 0.62); O.box('marmolB', x, 10.64, 0.09, 0.36, 0.52, 0.16, { bevel: 0.1, skip: 'n' });
    if (fino) for (const e of [-1, 1]) recuadro(O, x + e * 1.42, 12.95, 13.9, 0.34, 0, 0.05, 0.035);
  });
  for (const e of [-1, 1]) { O.box('marmolB', e * 5.45, i1, 0.1, 0.56, 0.95, 0.2, { bevel: 0.03, skip: 'n' }); orden(O, k, e * 5.45, i1 + 0.95, c0, 0.42, 0.2);
    // Grandes columnas exentas sobre pedestal
    const x = e * 1.88, z = 0.5; O.box('marmolB', x, i1, z - 0.02, 1.26, 0.86, 1.1, { bevel: 0.04 }); recuadro(O, x, i1 + 0.14, i1 + 0.72, 0.94, z + 0.53, 0.07, 0.04); O.box('marmolB', x, i1 + 0.86, z - 0.02, 1.36, 0.14, 1.2, { bevel: 0.045, skip: '' });
    columnaGrande(O, k, x, z, i1 + 1.0, c0 - i1 - 1.0, 0.85); pilastra(x, i1 + 1.0, c0, 0.9, 0.08, { capitel: false, caja: false });
  }
  // --- Costados hasta las alas
  for (const e of [-1, 1]) O.at(e * CX, 0, ZF / 2, e * H, () => {
    const l = -ZF / 2; pano('granito', -l, l, alt.zocalo, i0); almohada(O, -l, l, alt.zocalo, i0 - 0.34, 0, 0.09); cornisilla(O, 0, i0 - 0.34, -ZF, 0.2, 0.3, 0, 'granitoL');
    pano('marmolS', -l, l, i1, c0 + 0.05); const q = e * -(l - 0.42); orden(O, k, q, i1, c0, 0.62, 0.2); recuadro(O, -q * 0.22, 7.35, 10.85, 2.0, 0, 0.12, 0.07); recuadro(O, -q * 0.22, 11.75, 13.5, 2.0, 0, 0.1, 0.06); poner('p_cartela', -q * 0.22, 12.2, 0.03, 0, 0.9);
  });
  // --- Entablamento y cornisa, con el resalto sobre las columnas
  const h = c1 - c0, R = 2.52, Z = 0.88, z0 = 0.1;
  const camino = [[-CX - 0.04, ZF], [-CX - 0.04, z0], [-R, z0], [-R, Z], [R, Z], [R, z0], [CX + 0.04, z0], [CX + 0.04, ZF]];
  O.sweep('marmolB', linePath(camino), c0, [[-0.95, 0, 0.5], [0, 0, 0.85], [0, 0.16], [0.05, 0.18], [0.05, 0.34], [0.12, 0.4], [0.12, 0.45, 0.7], [0, 0.47, 0.75], [0, 0.9, 0.8], [0.08, 0.93], [0.17, 1.03, 0.65], [0.17, 1.17, 0.5], [0.72, 1.19, 0.65], [0.72, 1.38], [0.77, 1.42], [0.87, 1.56], [0.87, h], [-0.5, h]]);
  if (fino) for (let i = 0; i + 1 < camino.length; i++) { const [ax, az] = camino[i], [bx, bz] = camino[i + 1], l = hypot(bx - ax, bz - az), n = round(l / 0.27), nx = -(bz - az) / l, nz = (bx - ax) / l, yaw = atan2(nx, nz); for (let j = 0; j < n; j++) { const t = (j + 0.5) / n; O.box('marmolB', ax + (bx - ax) * t + nx * 0.19, c0 + 0.94, az + (bz - az) * t + nz * 0.19, 0.13, 0.09, 0.12, { yaw, skip: 'tn' }); } }
  for (let i = 0; i + 1 < camino.length; i++) { const [ax, az] = camino[i], [bx, bz] = camino[i + 1], l = hypot(bx - ax, bz - az); if (l < 1) continue; const nx = -(bz - az) / l, nz = (bx - ax) / l; O.at((ax + bx) / 2, 0, (az + bz) / 2, atan2(nx, nz), () => k.canecillos(-l / 2 + 0.15, l / 2 - 0.15, c0 + 0.98, 0.14, { paso: 0.68, h: 0.21, s: 0.55 })); }
  O.box('marmolB', 0, c1 - 0.12, (Z - 0.4 - 0.1) / 2, 2 * R + 0.5, 0.11, Z - 0.3, { skip: 'b' }); // tapa del resalto, hasta la base del frontis
  // Friso: guirnaldas entre los dados de las pilastras
  for (const [x, z, s] of [[-7.75, z0, 1.2], [7.75, z0, 1.2], [-3.95, z0, 1.1], [3.95, z0, 1.1], [0, Z, 1.25], [-1.85, Z, 0.55], [1.85, Z, 0.55]]) poner('p_guirnalda', x, c0 + 0.87, z + 0.01, 0, s, 0.85, 0.8);
  for (const e of [-1, 1]) for (const x of [9.38, 6.12]) O.box('marmolB', e * x, c0 + 0.45, z0 + 0.07, 0.72, 0.48, 0.16, { bevel: 0.035, skip: 'n' });
  // --- Pretil: plinto, tramos de balaustrada y de recuadro, dados con urnas
  const y = c1, top = alt.centro.pretil - 0.12, z = 0.22;
  for (const e of [-1, 1]) {
    O.box('marmolB', e * 6.45, y, z, 7.14, 0.24, 0.62, { bevel: 0.035 });
    for (const x of [9.6, 6.12]) dado(O, k, e * x, y + 0.24, z, 0.82, top - y - 0.24, 1.15, 'pf_urna');
    k.poner('pf_urna', e * 4.5, y + 0.24 + 0.0, z + 0.05, 0, 0.62);
    k.balaustrada(e * 7.86, y + 0.24, z, 2.66, top - y - 0.24, { paso: 0.25 });
    O.box('marmolB', e * 5.29, y + 0.24, z, 0.86, top - y - 0.34, 0.3, { bevel: 0.02 }); recuadro(O, e * 5.29, y + 0.36, top - 0.22, 0.66, z + 0.15, 0.08, 0.05); O.box('marmolB', e * 5.29, top - 0.12, z, 0.9, 0.14, 0.42, { bevel: 0.04, skip: '' });
    O.at(e * (CX - 0.28), 0, ZF / 2 - 0.15, e * H, () => { O.box('marmolB', 0, y, 0, -ZF - 0.2, 0.24, 0.5, { bevel: 0.03 }); k.balaustrada(0, y + 0.24, 0, -ZF - 0.85, top - y - 0.24, { paso: 0.27 }); });
    dado(O, k, e * 9.6, y + 0.24, ZF + 0.36, 0.72, top - y - 0.24, 0.95, 'pf_urna');
  }
  O.box('marmolB', 0, y, ZF + 0.14, 2 * CX - 0.6, 1.0, 0.28, { bevel: 0.03 });
}

// --- Frontis: base con MCMVII y volutas; edículo con escudo y frontón --------------------------
// Costado en voluta pegado a x = x0, hacia fuera según e (±1), entre los planos zb y zf.
function voluta(O, k, x0, e, y, w, h, zf, zb, mat = 'marmolB') {
  const p = [[0, 0], [1, 0], [1.02, 0.16], [0.97, 0.3], [0.84, 0.37], [0.66, 0.36], [0.46, 0.42], [0.29, 0.54], [0.17, 0.7], [0.11, 0.86], [0.14, 0.96], [0, 1]].map(([u, v]) => [x0 + e * u * w, y + v * h]);
  for (let i = 1; i + 1 < p.length; i++) { const a = p[0], b = p[i], c = p[i + 1]; e > 0 ? k.tri(mat, [...a, zf], [...b, zf], [...c, zf], 0.95) : k.tri(mat, [...a, zf], [...c, zf], [...b, zf], 0.95); e > 0 ? k.tri(mat, [...a, zb], [...c, zb], [...b, zb], 0.9) : k.tri(mat, [...a, zb], [...b, zb], [...c, zb], 0.9); }
  for (let i = 1; i + 1 < p.length; i++) { const a = p[i], b = p[i + 1], q = [[...a, zf], [...a, zb], [...b, zb], [...b, zf]]; O.quad(mat, ...(e > 0 ? q : q.reverse()), 1.05); }
  // rollos torneados en los dos frentes y baquetón por el borde
  for (const [u, v, r] of [[0.76, 0.19, 0.17], [0.13, 0.86, 0.09]]) for (const [z, s] of [[zf, 1], [zb, -1]]) k.inclina(x0 + e * u * w, y + v * h, z, s * H, () => O.lathe(mat, 0, 0, 0, [[r * h, 0], [r * h, 0.07], [r * h * 0.72, 0.1], [r * h * 0.5, 0.05], [r * h * 0.3, 0.12], [0, 0.14]], 14), 'X');
  for (let i = 2; i + 1 < p.length; i++) { const a = p[i], b = p[i + 1], l = hypot(b[0] - a[0], b[1] - a[1]); k.inclina((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, zf, atan2(b[1] - a[1], b[0] - a[0]), () => O.box(mat, 0, -0.06, 0.02, l + 0.03, 0.12, 0.12, { bevel: 0.035, skip: 'n' })); }
}
// Letras romanas en relieve: trazos en una caja de 1 × 1.
const LETRAS = { M: [1, [[0, 0, 0.06, 1], [0.06, 1, 0.5, 0.18], [0.5, 0.18, 0.94, 1], [0.94, 1, 1, 0]]], C: [0.8, [[1, 0.8, 0.7, 1], [0.7, 1, 0.3, 1], [0.3, 1, 0, 0.7], [0, 0.7, 0, 0.3], [0, 0.3, 0.3, 0], [0.3, 0, 0.7, 0], [0.7, 0, 1, 0.2]]], V: [0.85, [[0, 1, 0.5, 0], [0.5, 0, 1, 1]]], I: [0.12, [[0.5, 0, 0.5, 1]]] };
function inscripcion(O, k, texto, x, y, alto, z, mat = 'hierro') {
  const gs = [...texto].map((c) => LETRAS[c]), sep = alto * 0.22, ancho = (g) => g[0] * alto * 0.82, total = gs.reduce((s, g) => s + ancho(g) + sep, -sep); let u = x - total / 2;
  for (const g of gs) { const w = ancho(g); for (const [a, b, c, d] of g[1]) { const ax = u + a * w, ay = y + b * alto, bx = u + c * w, by = y + d * alto, l = hypot(bx - ax, by - ay); k.inclina((ax + bx) / 2, (ay + by) / 2, z, atan2(by - ay, bx - ax), () => O.box(mat, 0, -0.04, 0.02, l + 0.05, 0.08, 0.05, { skip: 'n' })); }
    if (g !== LETRAS.C) for (const [a, b, c, d] of g[1]) for (const [p, q] of [[a, b], [c, d]]) if (q === 0 || q === 1) O.box(mat, u + p * w, y + q * alto - 0.02, z + 0.02, 0.15, 0.04, 0.045, { skip: 'n' }); u += w + sep; }
}
function frontis({ O, k }, techo) {
  const zf = -0.08, zb = -1.42, zm = (zf + zb) / 2, d = zf - zb, y0 = alt.centro.cornisa[1], y1 = 17.3;
  // Base: queda en pie al quitar los tejados
  O.box('marmolB', 0, y0, zm, 5.9, 0.42, d + 0.14, { bevel: 0.05 }); O.box('marmolS', 0, y0 + 0.42, zm, 5.66, 0.95, d, { bevel: 0.02 }); O.box('marmolB', 0, y0 + 1.37, zm, 5.96, y1 - y0 - 1.37, d + 0.22, { bevel: 0.06, skip: '' });
  for (const [z, s] of [[zf, 0], [zb, PI]]) O.at(0, 0, z, s, () => {
    O.box('marmolB', 0, y0 + 0.44, 0.04, 2.95, 0.9, 0.08, { bevel: 0.03, skip: 'n' }); recuadro(O, 0, y0 + 0.44, y0 + 1.34, 3.1, 0.06, 0.08, 0.07);
    for (const e of [-1, 1]) { O.box('marmolB', e * 2.15, y0 + 0.42, 0.07, 0.86, 0.95, 0.14, { bevel: 0.04, skip: 'n' }); k.diamante(e * 2.15, y0 + 0.92, 0.14, 0.2); }
  });
  inscripcion(O, k, 'MCMVII', 0, y0 + 0.66, 0.5, zf + 0.09);
  for (const e of [-1, 1]) { voluta(O, k, e * 2.95, e, y0, 1.32, 1.9, zf + 0.06, zb + 0.08); }
  // Edículo
  const T = techo.O, K = techo.k, y2 = 20.35, w = 5.0;
  T.box('marmolS', 0, y1, zm, w, y2 - y1, d - 0.2, { skip: 'b' });
  for (const [z, s] of [[zf - 0.1, 0], [zb + 0.1, PI]]) T.at(0, 0, z, s, () => {
    for (const e of [-1, 1]) for (const x of [2.22, 1.5]) K.pilastra(e * x, y1, y2, 0.46, x > 2 ? 0.14 : 0.22);
    T.box('marmolB', 0, y1, 0.08, 2.5, 0.2, 0.16, { bevel: 0.04, skip: 'n' }); recuadro(T, 0, y1 + 0.2, y2 - 0.12, 2.42, 0, 0.14, 0.12);
    if (!s) K.poner('pf_escudo', 0, y1 + 0.3, 0.04, 0, 1.08); else { recuadro(T, 0, y1 + 0.55, y2 - 0.45, 1.7, 0, 0.09, 0.06); K.poner('p_cartela', 0, y1 + 1.2, 0.03, 0, 1); }
  });
  for (const e of [-1, 1]) { voluta(T, K, e * (w / 2), e, y1, 0.62, 1.5, zf - 0.3, zb + 0.3); T.at(e * w / 2, 0, zm, e * H, () => recuadro(T, 0, y1 + 1.7, y2 - 0.2, d - 0.5, 0, 0.08, 0.05)); }
  // Entablamento y frontón
  const c = linePath([[-w / 2, zb + 0.1], [-w / 2, zf - 0.1], [w / 2, zf - 0.1], [w / 2, zb + 0.1], [-w / 2, zb + 0.1]]);
  T.sweep('marmolB', c, y2, [[0, 0, 0.8], [0.14, 0.04], [0.14, 0.2], [0.1, 0.24], [0.1, 0.46, 0.8], [0.22, 0.52, 0.6], [0.26, 0.64], [0.5, 0.68, 0.7], [0.5, 0.82], [0.57, 0.9], [0.57, 0.96], [-0.3, 0.96]]);
  T.box('marmolB', 0, y2 + 0.9, zm, w, 0.08, d - 0.2, { skip: 'bnsew' });
  const b = y2 + 0.96, sube = 1.12, m = 2.55, ang = atan2(sube, m), L = hypot(m, sube);
  for (const [z, s] of [[zf - 0.1, 0], [zb + 0.1, PI]]) T.at(0, 0, z, s, () => { K.tri('marmolS', [-m, b, 0], [m, b, 0], [0, b + sube, 0], 1, 0.75); K.poner('p_guirnalda', 0, b + 0.5, 0.02, 0, 0.9); O_disco(T, K, 0, b + 0.55, 0, 0.2); });
  for (const e of [-1, 1]) K.inclina(e * m / 2, b + sube / 2, zm, -e * ang, () => { T.box('marmolB', 0, -0.03, 0, L + 0.1, 0.11, d + 0.3, { bevel: 0.02, skip: '' }); T.box('marmolB', 0, 0.08, 0, L + 0.26, 0.14, d + 0.62, { bevel: 0.045, skip: '' }); });
  for (const e of [-1, 1]) for (const z of [zf - 0.2, zb + 0.2]) { T.box('marmolB', e * 2.66, b - 0.04, z, 0.42, 0.34, 0.42, { bevel: 0.04 }); K.poner('pf_urna', e * 2.66, b + 0.3, z, 0, 0.72); }
  T.box('marmolB', 0, b + sube + 0.1, zm, 0.5, 0.26, d + 0.2, { bevel: 0.05 }); K.poner('pf_urna', 0, b + sube + 0.34, zm, 0, 0.7);
}
const O_disco = (O, k, x, y, z, r) => k.inclina(x, y, z, H, () => O.lathe('marmolB', 0, 0, 0, [[r, 0], [r, 0.05], [r * 0.7, 0.09], [r * 0.45, 0.07], [0, 0.13]], 16), 'X');

// --- Pórtico, escalinata y puertas -------------------------------------------------------------
function puertas(ctx) {
  const { O, k, fino } = ctx, { pano, hueco, marco, pilastra } = k, y0 = alt.bajo, y1 = 4.6, w = 2.2, cortes = [-6.35, -1.8, 1.8, 6.35];
  portico.puertas.forEach((x, i) => {
    const centro = !x, a = cortes[i], b = cortes[i + 1];
    hueco('marmolS', a, b, y0, alt.imposta[0] + 0.3, { x, w, a: y0, b: y1, fondo: centro ? 1.0 : 0.45 }); pano('rosada', a, x - w / 2, alt.zocalo - 0.1, y0); pano('rosada', x + w / 2, b, alt.zocalo - 0.1, y0);
    marco(x, w, y0, y1, { e: 0.26, s: 0.14, pie: false }); cornisilla(O, x, y1 + 0.34, 3.0, 0.3, 0.26); k.poner('p_clave', x, y1 - 0.05, 0.15, 0, 0.85);
    O.box('marmolB', x, y0 - 0.02, centro ? -0.5 : -0.22, w, 0.04, centro ? 1.0 : 0.45, { skip: 'b' });
    // Hoja de caoba con cristal encendido y herrajes, en su plano (mira a +Z)
    const hoja = (u, ancho, alto, z) => {
      O.box('caoba', u, y0, z, ancho - 0.02, alto, 0.07, { bevel: 0.015 });
      for (const s of [1, -1]) O.at(u, 0, z + s * 0.036, s > 0 ? 0 : PI, () => {
        const g = ancho - 0.34; O.quad('cristal', [-g / 2, y0 + 1.2, 0.004], [g / 2, y0 + 1.2, 0.004], [g / 2, y0 + alto - 0.22, 0.004], [-g / 2, y0 + alto - 0.22, 0.004], 0.8);
        recuadro(O, 0, y0 + 1.12, y0 + alto - 0.14, g + 0.16, 0, 0.08, 0.035, 'caoba'); recuadro(O, 0, y0 + 0.16, y0 + 0.98, g + 0.16, 0, 0.08, 0.04, 'caoba'); O.box('caoba', 0, y0 + 0.34, 0.015, g - 0.14, 0.46, 0.03, { bevel: 0.012, skip: 'n' });
        if (fino) { O.box('hierro', 0, y0 + 1.2, 0.02, 0.025, alto - 1.42, 0.015, { skip: 'n' }); for (const v of [1.55, alto - 0.6]) O.box('hierro', 0, y0 + v, 0.02, g, 0.025, 0.015, { skip: 'n' }); for (const q of [1.9, alto - 0.95]) k.aro(0, y0 + q, 0.022, g * 0.32, 0.025); }
      });
      O.box('laton', u, y0 + 1.02, z + 0.07, 0.07, 0.07, 0.07, { bevel: 0.025, skip: '' });
    };
    if (centro) for (const e of [-1, 1]) O.at(e * (w / 2 - 0.06), 0, -0.52, -e * H, () => hoja(0, 0.94, y1 - y0 - 0.04, 0));
    else { const z = -0.38, yt = 3.75; for (const e of [-1, 1]) hoja(x + (e * w) / 4, w / 2, yt - y0, z);
      O.box('caoba', x, yt, z, w, 0.14, 0.12, { skip: 'n' }); k.vidrio(x, w, yt + 0.14, y1, { z: z - 0.01, hojas: 3, tramos: 2, travesano: 0, mat: 'nogal', luz: 0.75 }); }
  });
  for (const x of portico.columnas) pilastra(x, y0, portico.entabla[0], 0.46, 0.14, { capitel: false });
}
function porticoObra(ctx) {
  const { O, k, fino } = ctx, { poner, balaustrada, columna, pano } = k, X = portico.x, Z = portico.z, y0 = alt.bajo, [e0, e1] = portico.entabla, zc = portico.zc, { n, alto } = portico.escalones;
  // Podio y suelo de losas
  O.quad('marmolB', [-X, y0, Z], [X, y0, Z], [X, y0, 0], [-X, y0, 0], 0.98, 0.85);
  k.losas('marmolO', -5.2, 5.2, 0.25, 3.85, y0 + 0.006, 0.9, 0.9, { trabada: false, a: 0.95, b: 1.06 });
  O.quad('marmolB', [-X, 0, Z], [X, 0, Z], [X, y0, Z], [-X, y0, Z], 0.9, [0.6, 0.6, 1, 1]);
  for (const e of [-1, 1]) O.at(e * X, 0, Z / 2, e * H, () => { pano('rosada', -Z / 2, Z / 2, 0, y0 - 0.14); O.box('marmolB', 0, y0 - 0.14, 0.02, Z + 0.06, 0.14, 0.12, { bevel: 0.035 }); O.box('rosada', 0, 0, 0.04, Z + 0.08, 0.2, 0.1, { bevel: 0.03 }); });
  // Escalinata con costados en voluta
  const huella = 0.43, ancho = 11.3;
  for (let i = 1; i < n; i++) { const y = y0 - i * alto, z = Z + (i - 0.5) * huella; O.box('marmolB', 0, 0, z, ancho, y - 0.045, huella, { skip: 'bn' }); O.box('marmolB', 0, y - 0.045, z + 0.02, ancho + 0.02, 0.045, huella + 0.04, { bevel: 0.015, skip: 'n' }); }
  for (const e of [-1, 1]) { const x = e * 5.94; O.box('marmolB', x, 0, Z + 0.1, 0.62, y0, 0.3, { bevel: 0.04 }); poner('p_voluta', x, 0, Z + 0.06, 0, 1.15, 0.95, 1.02); }
  // Pilares almohadillados de los extremos, delanteros y adosados
  for (const e of [-1, 1]) for (const [z, d, s] of [[zc, 0.82, 1], [0.14, 0.28, 0]]) {
    const x = e * 5.75; O.box('granito', x, y0, z, 0.86, e0 - y0 - 0.3, d, { skip: 'b' });
    for (let j = 0; j < 8; j++) { const h = (e0 - y0 - 0.66) / 8; O.box('granitoL', x, y0 + 0.36 + j * h, z, 0.98, h - 0.055, d + 0.12, { bevel: 0.045, skip: s ? '' : 'n' }); }
    O.box('granitoL', x, y0, z, 1.1, 0.36, d + 0.22, { bevel: 0.05 }); O.box('marmolB', x, e0 - 0.3, z, 1.02, 0.14, d + 0.14, { bevel: 0.03, skip: s ? '' : 'n' }); O.box('marmolB', x, e0 - 0.16, z, 1.14, 0.16, d + 0.24, { bevel: 0.035, skip: s ? '' : 'n' });
  }
  for (const x of portico.columnas) columna(x, zc, y0, e0 - y0, 0.48, { capitel: false, liso: true });
  // Entablamento por los tres lados, con cara interior
  const zf = 3.68, camino = linePath([[-6.25, 0], [-6.25, zf], [6.25, zf], [6.25, 0]]), h = e1 - e0;
  O.sweep('marmolB', camino, e0, [[-0.68, 0, 0.55], [0, 0, 0.85], [0, 0.16], [0.04, 0.18], [0.04, 0.32], [0.1, 0.38], [0.1, 0.43, 0.7], [0.01, 0.45], [0.01, 0.82, 0.8], [0.08, 0.86], [0.14, 0.96, 0.55], [0.14, 1.02, 0.5], [0.36, 1.04, 0.7], [0.36, 1.19], [0.43, 1.28], [0.43, h], [-0.5, h]]);
  const zi = zf - 0.68, xi = 6.25 - 0.68, yt = 6.05;
  O.quad('marmolS', [xi, e0, zi], [-xi, e0, zi], [-xi, yt, zi], [xi, yt, zi], 0.95, 0.75); for (const e of [-1, 1]) { const q = [[e * xi, e0, 0], [e * xi, e0, zi], [e * xi, yt, zi], [e * xi, yt, 0]]; O.quad('marmolS', ...(e > 0 ? q.reverse() : q), 0.95, 0.75); }
  if (fino) { for (let x = -5.9; x <= 5.91; x += 0.295) O.box('marmolB', x, e0 + 0.87, zf + 0.09, 0.13, 0.09, 0.14, { skip: 'tn' }); for (const e of [-1, 1]) for (let z = 0.35; z < zf; z += 0.295) O.box('marmolB', e * (6.25 + 0.09), e0 + 0.87, z, 0.14, 0.09, 0.13, { skip: 't' }); }
  for (const x of [-5.75, ...portico.columnas, 5.75]) { O.box('marmolB', x, e0 + 0.46, zf + 0.03, 0.42, 0.36, 0.08, { bevel: 0.025, skip: 'n' }); if (fino) for (const s of [-1, 0, 1]) O.box('marmolB', x + s * 0.11, e0 + 0.48, zf + 0.085, 0.055, 0.32, 0.03, { skip: 'n' }); }
  for (const x of [-3.65, 0, 3.65]) poner('p_guirnalda', x, e0 + 0.8, zf + 0.03, 0, 0.9, 0.75, 0.6);
  // Techo de casetones
  O.quad('pintado', [-xi, yt, 0], [xi, yt, 0], [xi, yt, zi], [-xi, yt, zi], 0.9, 0.8);
  const vigas = [-xi + 0.08, ...portico.columnas, xi - 0.08];
  for (const x of vigas) O.box('marmolB', x, yt - 0.3, zi / 2, 0.24, 0.3, zi, { bevel: 0.03, skip: 't' });
  for (const z of [0.12, zi / 2, zi - 0.1]) O.box('marmolB', 0, yt - 0.298, z, 2 * xi, 0.298, 0.22, { bevel: 0.03, skip: 't' });
  for (let i = 0; i + 1 < vigas.length; i++) { const a = vigas[i] + 0.12, b = vigas[i + 1] - 0.12; if (b - a < 0.4) continue; for (const [za, zb] of [[0.23, zi / 2 - 0.11], [zi / 2 + 0.11, zi - 0.21]]) { const x = (a + b) / 2, z = (za + zb) / 2; for (const s of [-1, 1]) { O.box('marmolB', x, yt - 0.08, z + s * ((zb - za) / 2 - 0.09), b - a - 0.06, 0.08, 0.07, { skip: 't' }); O.box('marmolB', x + s * ((b - a) / 2 - 0.09), yt - 0.08, z, 0.07, 0.08, zb - za - 0.2, { skip: 't' }); } k.inclina(x, yt, z, PI, () => O.lathe('marmolB', 0, 0, 0, [[0.17, 0], [0.13, 0.05], [0.07, 0.04], [0, 0.11]], 10), 'X'); } }
  // Balcón: suelo, pedestales y balaustrada hasta 7,65 por los tres lados
  O.quad('marmolB', [-6.25, e1, zf + 0.2], [6.25, e1, zf + 0.2], [6.25, e1, 0], [-6.25, e1, 0], 0.95, 0.9);
  const bh = portico.baranda - e1, zb = zf + 0.14, dados = [-6.12, -4.75, -2.05, 2.05, 4.75, 6.12];
  for (const x of dados) { O.box('marmolB', x, e1, zb, 0.4, bh - 0.1, 0.36, { bevel: 0.03 }); O.box('marmolB', x, e1 + bh - 0.12, zb, 0.52, 0.14, 0.46, { bevel: 0.04, skip: '' }); recuadro(O, x, e1 + 0.18, e1 + bh - 0.2, 0.28, zb + 0.18, 0.04, 0.025); }
  for (let i = 0; i + 1 < dados.length; i++) { const a = dados[i] + 0.2, b = dados[i + 1] - 0.2; balaustrada((a + b) / 2, e1, zb, b - a, bh, { dados: false, paso: 0.22 }); }
  for (const e of [-1, 1]) O.at(e * 6.12, 0, (zb - 0.18) / 2 + 0.03, e * H, () => balaustrada(0, e1, 0, zb - 0.22, bh, { paso: 0.22 }));
  // Farol colgante de latón con globo
  const fx = 0, fz = 1.55, fy = 4.55;
  O.lathe('laton', fx, yt - 0.42, fz, [[0.02, 0], [0.16, 0.05], [0.2, 0.12], [0, 0.14]], 12); O.box('laton', fx, fy + 0.55, fz, 0.03, yt - 0.42 - fy - 0.55, 0.03, {});
  O.lathe('globo', fx, fy, fz, [[0, -0.24], [0.13, -0.2], [0.22, -0.09], [0.24, 0.03], [0.18, 0.17], [0.1, 0.23]], 16);
  O.lathe('laton', fx, fy, fz, [[0.1, 0.22], [0.2, 0.25], [0.22, 0.29], [0.12, 0.34], [0.07, 0.46], [0.03, 0.58], [0, 0.6]], 14); O.lathe('laton', fx, fy, fz, [[0, -0.38], [0.035, -0.33], [0.02, -0.28], [0.07, -0.245], [0.02, -0.22]], 10);
  for (let i = 0; i < 4; i++) O.at(fx, fy, fz, i * H + 0.4, () => { for (let j = 0; j < 5; j++) { const a = -1.15 + j * 0.5, b = a + 0.5; k.inclina(0, 0.02 - 0.0, 0, 0, () => O.quad('laton', [-0.012, 0.255 * sin(a), 0.255 * cos(a)], [0.012, 0.255 * sin(a), 0.255 * cos(a)], [0.012, 0.255 * sin(b), 0.255 * cos(b)], [-0.012, 0.255 * sin(b), 0.255 * cos(b)])); } });
}

export function construir(ctx) {
  const { O, k, techo, REPETIDAS, grupo } = ctx;
  // Las tallas ajenas que uso, por si nadie las ha registrado todavía
  for (const [n, r] of Object.entries({ capitel: [0.7, [9, 32]], p_capitelp: [0.7, [14, 40]], p_clave: [0.5, [14, 40]], p_cartela: [1, [16, 45]], p_concha: [1.3, [18, 50]], p_ojo: [1.2, [18, 50]], p_escudo: [1.6, [22, 55]], p_consola: [0.8, [15, 40]], p_voluta: [1.3, [18, 50]], p_hojas: [0.8, [14, 40]], p_guirnalda: [0.9, [15, 42]] })) REPETIDAS[n] ||= ['tallaMarmol', r[1], { radio: r[0] }];
  // Alias con distancias de detalle propias: las compartidas pierden las estrías y las tallas a 16 m.
  const lejos = ctx.det > 0.5;
  for (const [n, de, mat, lim, radio] of [['pf_fuste', 'p_fuste', 'marmolB', [48, 90], 4], ['pf_urna', 'p_urna', 'marmolB', [48], 1.2], ['pf_capitel', 'capitel', 'tallaMarmol', [42], 0.7], ['pf_ojo', 'p_ojo', 'tallaMarmol', [46], 1.2], ['pf_escudo', 'p_escudo', 'tallaMarmol', [55], 1.6]]) {
    const g = ctx.tallas.get(de); if (!g) continue; ctx.tallas.set(n, g); REPETIDAS[n] = [mat, lejos ? lim.slice(0, g.length - 1) : [16, 60].slice(0, g.length - 1), { radio }];
  }
  // Tramos de esquina de las alas de la plaza y cierre de los paños que quedan junto a ellos
  const c = caras.alaIzq.x, d = caras.alaDer.x, [i0, i1] = alt.imposta, j1 = alt.imposta2[1];
  const relleno = (x0, x1) => { for (const [m, a, b] of [['granito', alt.zocalo, 3.8], ['marmolS', 3.8, i0], ['marmolS', i1, 11.2], ['marmolS', 11.2, j1], ['marmolS', j1, alt.cornisa[0] + 0.05]]) k.pano(m, x0, x1, a, b); };
  O.at(c, 0, caras.alaIzq.z, 0, () => { finDeAla(ctx, -24 - c, 5.5); relleno(planta.punta.x - c, -26.75 - c); relleno(-11.05 - c, -CX - c); });
  O.at(d, 0, caras.alaDer.z, 0, () => { finDeAla(ctx, 24 - d, 5.5); relleno(26.75 - d, planta.esquinas[0][0] - d); relleno(CX - d, 11.05 - d); });
  cuerpo(ctx); frontis(ctx, techo); puertas(ctx); porticoObra(ctx);
  // Azotea del cuerpo central, que se levanta con los tejados
  techo.O.quad('zincL', [-CX + 0.3, 15.45, 0], [CX - 0.3, 15.45, 0], [CX - 0.3, 15.45, ZF], [-CX + 0.3, 15.45, ZF], 1.15, 0.95);
  void grupo;
}
