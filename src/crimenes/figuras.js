// Figuras recortadas en papel, sin rostro: ninguna es un retrato. Miden 1 de alto con el origen entre los pies.
const PIEL = ['#c99b78', '#b98a68', '#d3a986'];
function cabeza(p, o, y = 0.905) {
  const pelo = o.pelo || '#2b211c', piel = o.piel || PIEL[0], r = 0.056;
  if (!o.espalda) { p.caja(-0.021, y - 0.09, 0.042, 0.06, '#a87c5e', 0.004); p.disco(0, y, r * 0.86, r * 1.12, piel, 0.006); p.rec([['M', -r * 0.92, y - 0.005], ['C', -r * 1.1, y + 0.075, r * 1.1, y + 0.075, r * 0.92, y - 0.005], ['C', r * 0.55, y + 0.045, -r * 0.4, y + 0.05, -r * 0.92, y - 0.005], ['Z']], pelo, 0.003); if (o.bigote) p.rec([['M', -0.026, y - 0.03], ['Q', 0, y - 0.012, 0.026, y - 0.03], ['Q', 0, y - 0.024, -0.026, y - 0.03], ['Z']], pelo, 0); if (o.barba) p.rec([['M', -r * 0.8, y - 0.01], ['Q', -r * 0.7, y - 0.085, 0, y - 0.09], ['Q', r * 0.7, y - 0.085, r * 0.8, y - 0.01], ['Q', 0, y - 0.045, -r * 0.8, y - 0.01], ['Z']], pelo, 0.003); }
  else { p.caja(-0.021, y - 0.09, 0.042, 0.06, '#a87c5e', 0.004); p.disco(0, y + 0.004, r * 0.95, r * 1.15, pelo, 0.006); }
  if (o.mono) p.disco(o.espalda ? 0 : 0.012, y + 0.06, 0.03, 0.026, pelo, 0.005);
  if (o.gorra) { p.rec([['M', -r * 1.12, y + 0.028], ['C', -r * 1.2, y + 0.095, r * 1.2, y + 0.1, r * 1.12, y + 0.028], ['Z']], o.gorra, 0.006); if (!o.espalda) p.rec([['M', -r * 1.0, y + 0.03], ['Q', 0, y + 0.01, r * 1.05, y + 0.03], ['Q', 0, y + 0.035, -r, y + 0.03], ['Z']], '#15110f', 0.004); }
  if (o.bombin) { p.rec([['M', -r * 1.0, y + 0.035], ['C', -r * 1.0, y + 0.12, r * 1.0, y + 0.12, r * 1.0, y + 0.035], ['Z']], o.bombin, 0.006); p.rec([['M', -r * 1.5, y + 0.04], ['Q', 0, y + 0.012, r * 1.5, y + 0.04], ['Q', 0, y + 0.036, -r * 1.5, y + 0.04], ['Z']], o.bombin, 0.006); }
  if (o.chistera) { p.rec([[-r * 0.92, y + 0.035], [-r * 1.0, y + 0.145], [r * 1.0, y + 0.145], [r * 0.92, y + 0.035]], o.chistera, 0.006); p.rec([['M', -r * 1.45, y + 0.04], ['Q', 0, y + 0.014, r * 1.45, y + 0.04], ['Q', 0, y + 0.04, -r * 1.45, y + 0.04], ['Z']], o.chistera, 0.006); }
  if (o.birrete) { p.rec([[-r * 0.95, y + 0.028], [-r * 1.15, y + 0.09], [r * 1.15, y + 0.09], [r * 0.95, y + 0.028]], '#17141a', 0.006); p.disco(0, y + 0.096, 0.013, 0.013, o.birrete, 0.003); }
  if (o.panuelo) { p.rec([['M', -r * 1.15, y - 0.045], ['C', -r * 1.35, y + 0.1, r * 1.35, y + 0.1, r * 1.15, y - 0.045], ...(o.espalda ? [['Q', 0, y - 0.12, -r * 1.15, y - 0.045]] : [['C', r * 0.8, y + 0.05, -r * 0.8, y + 0.05, -r * 1.15, y - 0.045]]), ['Z']], o.panuelo, 0.006); }
  if (o.tricornio) p.rec([['M', -r * 1.6, y + 0.03], ['Q', -r, y + 0.1, 0, y + 0.085], ['Q', r, y + 0.1, r * 1.6, y + 0.03], ['Q', 0, y + 0.03, -r * 1.6, y + 0.03], ['Z']], '#14110f', 0.006);
}
// brazo con el codo marcado: del hombro (sx) al codo y a la mano; la mano mide lo que un puño
function brazo(p, lado, codo, mano, color, piel = PIEL[0]) {
  const h = [lado * 0.085, 0.775], g = [0.029, 0.026, 0.02], n = (a, b, w) => { const d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [-(b[1] - a[1]) / d * w, (b[0] - a[0]) / d * w]; }, a = n(h, codo, g[0]), c = n(codo, mano, g[2]);
  p.disco(mano[0] + (mano[0] - codo[0]) * 0.1, mano[1] + (mano[1] - codo[1]) * 0.1, 0.017, 0.019, piel, 0.003);
  p.rec([['M', h[0] + a[0], h[1] + a[1]], ['Q', codo[0] + (a[0] + c[0]) * 0.62, codo[1] + (a[1] + c[1]) * 0.62, mano[0] + c[0], mano[1] + c[1]], ['L', mano[0] - c[0], mano[1] - c[1]], ['Q', codo[0] - (a[0] + c[0]) * 0.62, codo[1] - (a[1] + c[1]) * 0.62, h[0] - a[0], h[1] - a[1]], ['Z']], color, 0.007);
}
export function mujer(p, o = {}) {
  const f = o.falda || '#3d3448', b = o.blusa || '#5b4a55', v = o.vuelo || 0.17;
  p.rec([['M', -0.055, 0.6], ['C', -0.1, 0.42, -v, 0.2, -v * 1.03, 0.012], ['Q', 0, -0.012, v * 1.03, 0.012], ['C', v, 0.2, 0.1, 0.42, 0.055, 0.6], ['Z']], f, 0.01);
  for (const k of [-0.6, -0.2, 0.25, 0.65]) p.raya([[k * 0.07, 0.56], [k * v * 0.85, 0.24], [k * v, 0.03]], 'rgba(0,0,0,.22)', 0.006);
  if (o.delantal && !o.espalda) p.rec([['M', -0.045, 0.59], ['Q', -0.1, 0.35, -0.1, 0.14], ['Q', 0, 0.11, 0.1, 0.14], ['Q', 0.1, 0.35, 0.045, 0.59], ['Z']], o.delantal, 0.007);
  p.rec([['M', -0.052, 0.585], ['C', -0.075, 0.68, -0.085, 0.74, -0.09, 0.79], ['Q', 0, 0.85, 0.09, 0.79], ['C', 0.085, 0.74, 0.075, 0.68, 0.052, 0.585], ['Z']], b, 0.008);
  const B = o.brazos || [[[-0.135, 0.65], [-0.05, 0.59]], [[0.135, 0.65], [0.05, 0.59]]]; if (B[0]) brazo(p, -1, ...B[0], b, o.piel); if (B[1]) brazo(p, 1, ...B[1], b, o.piel);
  if (o.manton) { p.rec([['M', -0.03, 0.835], ['Q', -0.12, 0.8, -0.125, 0.69], ['Q', -0.06, 0.66, 0, 0.55], ['Q', 0.06, 0.66, 0.125, 0.69], ['Q', 0.12, 0.8, 0.03, 0.835], ['Q', 0, 0.78, -0.03, 0.835], ['Z']], o.manton, 0.009); for (let i = 0; i <= 10; i++) { const t = i / 10, x = -0.125 + 0.25 * t, y = 0.69 - 0.14 * (1 - Math.abs(2 * t - 1)); p.raya([[x, y], [x, y - 0.022]], o.manton, 0.004); } }
  cabeza(p, { mono: !o.panuelo, ...o });
  if (o.cesta) p.en(o.cesta[0], o.cesta[1], 1, (q) => { q.rec([['M', -0.07, 0.05], ['Q', -0.06, -0.03, 0, -0.03], ['Q', 0.06, -0.03, 0.07, 0.05], ['Z']], '#8a6338', 0.007); for (const [x, y, r] of [[-0.035, 0.055, 0.026], [0.02, 0.06, 0.03]]) q.disco(x, y, r * 1.3, r * 0.8, '#d3a45c', 0.004); for (let i = -2; i < 3; i++) q.raya([[i * 0.022, 0.045], [i * 0.017, -0.02]], 'rgba(40,20,0,.35)', 0.003); });
}
export function hombre(p, o = {}) {
  const t = o.traje || '#34383f', l = o.pantalon || '#262a30', D = o.paso || 0.045;
  for (const s of [-1, 1]) { p.rec([['M', s * 0.006, 0.5], ['L', s * (D - 0.024), 0.03], ['L', s * (D + 0.026), 0.03], ['L', s * 0.082, 0.5], ['Z']], l, 0.006); p.rec([['M', s * (D - 0.026), 0.035], ['L', s * (D + 0.028), 0.035], ['Q', s * (D + 0.06), 0.012, s * (D + 0.052), 0], ['L', s * (D - 0.026), 0], ['Z']], '#16110e', 0.004); }
  const f = o.levita ? 0.3 : 0.44;
  p.rec([['M', -0.08, f], ['C', -0.082, 0.58, -0.075, 0.66, -0.108, 0.775], ['Q', -0.06, 0.82, 0, 0.825], ['Q', 0.06, 0.82, 0.108, 0.775], ['C', 0.075, 0.66, 0.082, 0.58, 0.088, f], ['Q', 0, f - 0.018, -0.08, f], ['Z']], t, 0.01);
  if (!o.espalda) { p.rec([[-0.03, 0.82], [0, 0.66], [0.03, 0.82]], o.camisa || '#d8ccb4', 0.004); if (o.corbata) p.rec([[-0.008, 0.81], [0.008, 0.81], [0.005, 0.7], [-0.005, 0.7]], o.corbata, 0.002); p.rec([[-0.034, 0.822], [-0.055, 0.76], [-0.002, 0.65]], t, 0.004); p.rec([[0.034, 0.822], [0.055, 0.76], [0.002, 0.65]], t, 0.004); p.raya([[0.0, 0.65], [0.004, f]], 'rgba(0,0,0,.4)', 0.005); if (o.faja) p.rec([[-0.078, 0.55], [0.08, 0.55], [0.082, 0.5], [-0.08, 0.5]], o.faja, 0.004); } else p.raya([[0, 0.8], [0, f]], 'rgba(0,0,0,.3)', 0.005);
  const B = o.brazos || [[[-0.135, 0.63], [-0.1, 0.47]], [[0.135, 0.63], [0.1, 0.47]]]; if (B[0]) brazo(p, -1, ...B[0], t, o.piel); if (B[1]) brazo(p, 1, ...B[1], t, o.piel);
  cabeza(p, o);
}
export function juez(p, o = {}) { // toga con puñetas: medio cuerpo detrás de la mesa
  p.rec([['M', -0.15, 0.4], ['C', -0.15, 0.6, -0.14, 0.72, -0.1, 0.785], ['Q', 0, 0.85, 0.1, 0.785], ['C', 0.14, 0.72, 0.15, 0.6, 0.15, 0.4], ['Z']], '#1b181f', 0.01);
  p.rec([[-0.022, 0.822], [0.022, 0.822], [0.012, 0.66], [-0.012, 0.66]], '#e6dcc8', 0.004); if (o.collar) p.raya([[-0.07, 0.79], [-0.03, 0.68], [0, 0.65], [0.03, 0.68], [0.07, 0.79]], '#c79a45', 0.009);
  for (const s of [-1, 1]) { p.rec([['M', s * 0.12, 0.7], ['Q', s * 0.17, 0.56, s * 0.06, 0.5], ['L', s * 0.05, 0.54], ['Q', s * 0.11, 0.58, s * 0.08, 0.7], ['Z']], '#26222b', 0.007); p.rec([[s * 0.065, 0.5], [s * 0.055, 0.545], [s * 0.035, 0.535], [s * 0.045, 0.495]], '#e6dcc8', 0.003); p.disco(s * 0.032, 0.514, 0.016, 0.015, PIEL[1], 0.003); }
  cabeza(p, { birrete: '#8c2b2b', barba: o.barba, bigote: o.bigote, pelo: o.pelo || '#6e665e' });
}
export function guardia(p, o = {}) { hombre(p, { traje: '#2c3447', pantalon: '#242b3a', bigote: true, tricornio: true, camisa: '#2c3447', ...o }); p.raya([[-0.09, 0.79], [0.07, 0.5]], '#d2b45c', 0.014); }
/** Una fila de gente vista de espaldas o de frente, hombro con hombro */
export function gentio(p, x0, x1, y, alto, paso, espalda = true) {
  const T = ['#4a3f4d', '#39424d', '#5a4637', '#2f3440', '#614b46', '#46503f', '#6b5a43'], r = p.az;
  for (let x = x0; x <= x1; x += paso * (0.85 + r() * 0.3)) { const k = alto * (0.9 + r() * 0.16), c = T[Math.floor(r() * T.length)], d = T[Math.floor(r() * T.length)], q = r(); p.en(x, y, k, (g) => (q < 0.42 ? mujer(g, { espalda, falda: c, blusa: d, manton: r() < 0.6 ? T[Math.floor(r() * T.length)] : 0, panuelo: r() < 0.6 ? d : 0 }) : hombre(g, { espalda, traje: c, gorra: q < 0.7 ? '#2a2522' : 0, bombin: q >= 0.7 && q < 0.9 ? '#1d1a1a' : 0, bigote: r() < 0.6 }))); }
}
