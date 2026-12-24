// Anatomía para las imágenes de cuerpo descubierto: tronco, brazos, piernas y pies definidos por sus articulaciones.
// Todo son distancias con signo que se funden entre sí. Es escultura propia: sale de proporciones generales, no de ninguna talla.
import { capsule, along, ellipsoid, sphere, smin, smax, clamp, smooth, mix, noise } from './taller.mjs';
import { add, sub, uni, cruz, dot, lerp, pliegue } from './imagenes.mjs';
const { sin, cos, abs, min, max, hypot, atan2, PI, exp } = Math;
const campana = (v, s) => exp(-((v / s) ** 2));
// Tronco de pie en sus propias coordenadas: pelvis en y 0,90, base del cuello en y 1,43, pecho hacia +z. eje(y) = [x, z] curva la espalda; tenso marca costillas y vientre
export function tronco({ eje = () => [0, 0], tenso = 1, brazoAlto = 1 } = {}) {
  return (P) => {
    const [ex, ez] = eje(P[1]), xs = P[0] - ex, x = abs(xs), y = P[1], z = P[2] - ez, p = [x, y, z], t = tenso;
    if (hypot(x, (y - 1.15) * 0.6, z) > 0.42) return hypot(x, (y - 1.15) * 0.6, z) - 0.24;
    // Caja: más ancha a la altura de la sexta costilla, plana por delante
    let d = ellipsoid(p, [0, 1.245, -0.004], [0.143, 0.2, 0.101]); d = smin(d, ellipsoid(p, [0.045, 1.2, 0.012], [0.094, 0.15, 0.09]), 0.03); d = smin(d, ellipsoid(p, [0, 1.372, -0.012], [0.142, 0.064, 0.064]), 0.04);
    d = smin(d, ellipsoid(p, [0, 1.015, -0.006], [0.105 - 0.005 * t, 0.17, 0.074 - 0.006 * t]), 0.06); d = smin(d, ellipsoid(p, [0, 0.89, -0.008], [0.142, 0.092, 0.092]), 0.06); d = smin(d, ellipsoid(p, [0.066, 0.862, -0.05], [0.075, 0.082, 0.066]), 0.03); // glúteo
    d = smin(d, capsule(p, [0.148, 1.335, -0.028], [0.112, 1.07, -0.022], 0.036, 0.016), 0.045); // dorsal
    d = smin(d, capsule(p, [0.026, 1.4, -0.075], [0.028, 0.98, -0.062], 0.024, 0.026), 0.03); d = smax(d, -capsule(p, [0, 1.42, -0.112], [0, 0.95, -0.098], 0.007), 0.022); // paravertebrales y surco
    d = smin(d, ellipsoid(p, [0.085, 1.33, -0.078], [0.052, 0.072, 0.022]), 0.026); // omóplato
    // Vientre hundido bajo el arco de las costillas
    d = smax(d, -ellipsoid(p, [0, 1.075, 0.142], [0.074 + 0.012 * t, 0.112, 0.054 + 0.012 * t]), 0.034);
    { const a = [0.009, 1.197, 0.102], b = [0.044, 1.146, 0.0985], c = [0.081, 1.085, 0.078], e = [0.109, 1.038, 0.042]; d = smin(d, min(capsule(p, a, b, 0.0045, 0.0055), capsule(p, b, c, 0.0055, 0.005), capsule(p, c, e, 0.005, 0.002)), 0.026); }
    // Costillas: bajan hacia delante en el costado y se marcan más bajo el pecho y en la axila
    if (d < 0.03 && d > -0.03) { const la = smooth(0.035, 0.085, x), u = y + 0.62 * max(0, z + 0.02) - 0.22 * x, zona = la * smooth(1.03, 1.09, y) * smooth(1.33, 1.235, y) * smooth(-0.085, -0.03, z) + 0.35 * smooth(0.05, 0.02, x) * smooth(1.2, 1.25, y) * smooth(1.42, 1.36, y) * (z > 0 ? 1 : 0); const o = sin((u / 0.0345) * 2 * PI); d -= 0.0021 * t * zona * (o + 0.35 * (1 - o * o)) + 0.0006 * zona * noise(P[0] * 40, y * 40, z * 40); }
    // Pectoral: con el brazo alto se estira hacia la axila
    d = smin(d, ellipsoid(p, [0.074, 1.309, 0.0755], [0.078, 0.05, 0.0225]), 0.024); d = smin(d, capsule(p, [0.062, 1.302, 0.077], [0.158, 1.33 + 0.034 * brazoAlto, 0.03], 0.0235, 0.0235), 0.03); d = smax(d, -capsule(p, [0, 1.38, 0.104], [0, 1.225, 0.118], 0.0036), 0.013);
    d = smax(d, -capsule(p, [0.03, 1.256, 0.1195], [0.108, 1.268, 0.0985], 0.0025), 0.013); // pliegue bajo el pecho
    { const n = [0.081, 1.286, 0.0985]; d = smin(d, ellipsoid(p, n, [0.0088, 0.0088, 0.005]), 0.004); d = smin(d, sphere(p, add(n, [0.0008, 0, 0.0045]), 0.0024), 0.002); }
    for (let i = 0; i < 4; i++) d = smin(d, ellipsoid(p, [0.1295 - 0.005 * i, 1.243 - 0.036 * i, 0.048 - 0.007 * i], [0.0125, 0.0165, 0.02]), 0.0125); // serrato
    // Recto del abdomen: dos columnas con tres cortes, línea alba y ombligo
    for (const [yy, w, h] of [[1.128, 0.024, 0.024], [1.076, 0.027, 0.026], [1.022, 0.028, 0.028], [0.955, 0.027, 0.042]]) d = smin(d, ellipsoid(p, [0.0285, yy, 0.0635 + 0.004 * campana(yy - 1.0, 0.07) + 0.003 * campana(yy - 1.13, 0.03)], [w, h, 0.0098]), 0.017);
    d = smax(d, -capsule(p, [0, 1.17, 0.093], [0, 0.99, 0.0865], 0.0026), 0.009); d = smax(d, -ellipsoid(p, [0, 0.984, 0.083], [0.0052, 0.0068, 0.014]), 0.006);
    d = smin(d, capsule(p, [0.092, 1.03, 0.03], [0.108, 0.965, 0.03], 0.024, 0.022), 0.026); // oblicuo
    d = smin(d, capsule(p, [0.1, 0.94, 0.058], [0.132, 0.956, -0.005], 0.0105, 0.012), 0.02); d = smax(d, -capsule(p, [0.092, 0.918, 0.092], [0.03, 0.845, 0.1], 0.004), 0.018); // cresta ilíaca e ingle
    // Clavículas y hueco del cuello
    d = smin(d, capsule(p, [0.017, 1.4075, 0.058], [0.075, 1.418, 0.047], 0.0082, 0.0072), 0.012); d = smin(d, capsule(p, [0.075, 1.418, 0.047], [0.148, 1.424 + 0.01 * brazoAlto, 0.004], 0.0072, 0.0085), 0.014); d = smax(d, -ellipsoid(p, [0.078, 1.44, 0.032], [0.036, 0.013, 0.02]), 0.014); d = smax(d, -sphere(p, [0, 1.424, 0.072], 0.0095), 0.013);
    d = smin(d, capsule(p, [0.02, 1.47, -0.035], [0.13, 1.41, -0.028], 0.03, 0.03), 0.035); // trapecio
    return d;
  };
}
// Cuello en tensión entre la base (coordenadas del mundo de la imagen) y la cabeza C
export function cuelloTenso(C, base, delante) { const n = C.W([0, -0.062, -0.022]), g = C.W([0, -0.125, 0.022]), h = lerp(base, delante, 0.6); return (p) => { let d = capsule(p, n, base, 0.05, 0.0585); for (const s of [-1, 1]) { const m = C.W([s * 0.062, -0.028, -0.03]), k = add(delante, [s * 0.014, 0, 0]); d = smin(d, capsule(p, m, k, 0.0135, 0.0092), 0.02); d = smin(d, capsule(p, m, add(delante, [s * 0.056, 0.004, -0.014]), 0.0105, 0.005), 0.024); } d = smin(d, sphere(p, lerp(g, h, 0.32), 0.0105), 0.014); return smin(d, capsule(p, g, h, 0.0125, 0.012), 0.016); }; }
// Brazo desnudo: S hombro, E codo, W muñeca; arriba: hacia dónde mira el bíceps
export function brazo(S, E, W, arriba, { pecho } = {}) {
  const a = uni(sub(E, S)), b = uni(sub(W, E)), Z = uni(add(arriba, a, -dot(arriba, a))), X = cruz(a, Z), Z2 = uni(add(arriba, b, -dot(arriba, b))), X2 = cruz(b, Z2), en = (t, u, v) => add(add(lerp(S, E, t), X, u), Z, v), fo = (t, u, v) => add(add(lerp(E, W, t), X2, u), Z2, v);
  return (p) => { let d = capsule(p, S, E, 0.0415, 0.031); d = smin(d, capsule(p, E, W, 0.031, 0.0215), 0.02);
    d = smin(d, chain3(p, en(0.12, 0, 0.016), en(0.5, 0.002, 0.0215), en(0.88, 0, 0.012), 0.017, 0.0262, 0.009), 0.012); // bíceps
    d = smin(d, chain3(p, en(0.1, 0.004, -0.02), en(0.42, 0.003, -0.0225), en(0.9, 0, -0.012), 0.022, 0.0245, 0.0105), 0.016); // tríceps
    for (const s of [-1, 1]) d = smax(d, -capsule(p, en(0.22, s * 0.0405, 0.0005), en(0.85, s * 0.0375, 0.001), 0.0018), 0.012);
    d = smin(d, chain3(p, add(S, pecho || Z, 0.022), en(0.12, 0.0, 0.004), en(0.46, 0.014, -0.004), 0.036, 0.043, 0.014), 0.026); d = smin(d, chain3(p, add(S, Z, -0.03), en(0.16, -0.004, -0.01), en(0.42, 0.012, -0.006), 0.026, 0.034, 0.012), 0.022); // deltoides
    d = smin(d, chain3(p, en(0.86, 0.017, 0.006), fo(0.22, 0.0155, 0.0065), fo(0.68, 0.007, 0.004), 0.013, 0.0215, 0.0125), 0.013); d = smin(d, chain3(p, en(0.95, -0.017, 0.002), fo(0.24, -0.0135, 0.004), fo(0.66, -0.006, 0.002), 0.012, 0.0205, 0.012), 0.013); // antebrazo
    d = smin(d, sphere(p, add(add(E, Z, -0.021), a, 0.004), 0.0125), 0.012); for (const [u, v] of [[-0.005, 0.0185], [0.004, 0.0185]]) d = smin(d, capsule(p, fo(0.55, u * 1.5, 0.017), fo(1, u, v), 0.003, 0.0028), 0.006); // codo y tendones
    { const v = [fo(0.12, 0.012, 0.027), fo(0.35, 0.002, 0.0285), fo(0.6, 0.009, 0.0215), fo(0.9, 0.006, 0.019)], w = [en(0.8, 0.014, 0.034), v[0]]; for (const l of [v, w]) for (let i = 1; i < l.length; i++) d = smin(d, capsule(p, l[i - 1], l[i], 0.0016), 0.004); } // venas
    return smin(d, capsule(p, fo(0.93, -0.011, 0), add(fo(1, -0.011, 0), b, 0.02), 0.0165, 0.017), 0.012); };
}
const chain3 = (p, a, b, c, ra, rb, rc) => smin(capsule(p, a, b, ra, rb), capsule(p, b, c, rb, rc), 0.008);
// Pierna: H cadera, K rodilla, A tobillo; delante: hacia dónde mira la rótula; m = 1 si el lado de dentro queda en +X local (se da con dentro)
export function pierna(H, K, A, delante, dentro) {
  const a = uni(sub(K, H)), b = uni(sub(A, K)), Z = uni(add(delante, a, -dot(delante, a))), X = uni(add(add(dentro, a, -dot(dentro, a)), Z, -dot(dentro, Z))), Z2 = uni(add(delante, b, -dot(delante, b))), X2 = uni(add(add(dentro, b, -dot(dentro, b)), Z2, -dot(dentro, Z2))), en = (t, u, v) => add(add(lerp(H, K, t), X, u), Z, v), fo = (t, u, v) => add(add(lerp(K, A, t), X2, u), Z2, v), RO = add(add(K, uni(add(Z, Z2)), 0.0375), a, 0.0);
  return (p) => { let d = capsule(p, H, K, 0.073, 0.0455); d = smin(d, capsule(p, K, A, 0.041, 0.0275), 0.016);
    d = smin(d, chain3(p, en(0.08, -0.005, 0.03), en(0.45, -0.004, 0.032), en(0.86, 0, 0.018), 0.046, 0.0465, 0.022), 0.02); // recto
    d = smin(d, chain3(p, en(0.15, -0.035, 0.012), en(0.52, -0.034, 0.015), en(0.88, -0.022, 0.014), 0.042, 0.0415, 0.017), 0.016); d = smin(d, chain3(p, en(0.5, 0.03, 0.012), en(0.78, 0.029, 0.0165), en(0.95, 0.02, 0.0165), 0.032, 0.0305, 0.0165), 0.014); // vastos
    d = smin(d, chain3(p, en(0.1, 0.03, -0.025), en(0.5, 0.015, -0.026), en(0.97, 0.022, -0.016), 0.05, 0.043, 0.014), 0.022); d = smin(d, chain3(p, en(0.2, -0.02, -0.03), en(0.55, -0.018, -0.03), en(1, -0.024, -0.014), 0.042, 0.036, 0.0125), 0.02);
    d = smax(d, -capsule(p, en(0.35, 0.021, 0.0715), en(0.8, 0.016, 0.0555), 0.0014), 0.016); d = smax(d, -capsule(p, en(0.4, -0.023, 0.0705), en(0.82, -0.018, 0.0555), 0.0014), 0.016);
    d = smin(d, ellipsoid(p, RO, [0.022, 0.024, 0.0205]), 0.016); d = smin(d, capsule(p, RO, fo(0.13, 0, 0.0345), 0.0105, 0.0095), 0.014); for (const s of [-1, 1]) { d = smin(d, sphere(p, add(add(add(K, X2, s * 0.024), Z2, 0.008), b, 0.012), 0.0215), 0.024); d = smax(d, -sphere(p, add(add(RO, X2, s * 0.025), b, 0.018), 0.003), 0.015); } // rótula y cóndilos
    d = smin(d, capsule(p, fo(0.14, 0.004, 0.0295), fo(0.92, 0.004, 0.0165), 0.0088, 0.0082), 0.012); d = smin(d, chain3(p, fo(0.1, -0.014, 0.008), fo(0.35, -0.0175, 0.012), fo(0.85, -0.005, 0.012), 0.0165, 0.021, 0.0085), 0.022); // tibia
    d = smin(d, chain3(p, fo(0.02, 0.014, -0.016), fo(0.31, 0.0185, -0.0315), fo(0.6, 0.0085, -0.0205), 0.0215, 0.033, 0.014), 0.022); d = smin(d, chain3(p, fo(0.02, -0.014, -0.016), fo(0.27, -0.0165, -0.029), fo(0.54, -0.0075, -0.0195), 0.0215, 0.0305, 0.0135), 0.022); d = smin(d, capsule(p, fo(0.55, 0, -0.021), fo(1.02, 0, -0.03), 0.013, 0.0085), 0.012); // gemelos y Aquiles
    d = smin(d, ellipsoid(p, fo(0.985, 0.0285, 0.003), [0.0115, 0.0135, 0.0125]), 0.01); d = smin(d, ellipsoid(p, fo(1.02, -0.028, -0.004), [0.0105, 0.0135, 0.011]), 0.01); // maléolos
    { const v = [fo(0.3, 0.026, 0.0165), fo(0.55, 0.0215, 0.014), fo(0.8, 0.02, 0.0185), fo(1, 0.018, 0.0225)]; for (let i = 1; i < v.length; i++) d = smin(d, capsule(p, v[i - 1], v[i], 0.0017), 0.0045); } return d; };
}
// Pie: A tobillo; punta: hacia los dedos; dorso: hacia el empeine; dentro: lado del pulgar. Devuelve distancia y paso a mundo
export function pie(A, punta, dorso, dentro, { dobla = 0.25, s = 1 } = {}) {
  const Y = uni(punta), Z = uni(add(dorso, Y, -dot(dorso, Y))), X = uni(add(add(dentro, Y, -dot(dentro, Y)), Z, -dot(dentro, Z))), L = (P) => { const v = sub(P, A); return [dot(v, X) / s, dot(v, Y) / s, dot(v, Z) / s]; }, W = (q) => add(add(add(A, X, q[0] * s), Y, q[1] * s), Z, q[2] * s);
  // Suela en z −0,066; el pulgar en x +0,03
  const dedos = [[0.0285, 0.128, 0.0125, [0.024, 0.024]], [0.0085, 0.132, 0.0088, [0.021, 0.013, 0.012]], [-0.0075, 0.127, 0.0083, [0.0185, 0.012, 0.011]], [-0.0215, 0.118, 0.008, [0.0155, 0.0105, 0.01]], [-0.034, 0.105, 0.008, [0.0125, 0.0085, 0.009]]].map(([x, y, r, l], i) => { let q = [x, y, -0.052 + 0.002 * (i < 1)], a = 0.12; const pts = [q], lat = [0.1, 0.02, -0.03, -0.08, -0.13][i]; l.forEach((v, j) => { q = add(q, uni([sin(-lat) * (i ? 1 : 1), cos(lat) * cos(a), sin(a)]), v); pts.push(q); a -= i ? dobla * (j ? 1.6 : 2.2) : dobla * 0.6; }); return { pts, r, i }; });
  const f = (P) => { const p = L(P); if (hypot(p[0], p[1] - 0.05, p[2] + 0.03) > 0.2) return (hypot(p[0], p[1] - 0.05, p[2] + 0.03) - 0.17) * s;
    let d = ellipsoid(p, [-0.002, -0.034, -0.042], [0.029, 0.032, 0.027]); d = smin(d, capsule(p, [0, -0.028, -0.01], [-0.002, -0.036, -0.045], 0.0185, 0.024), 0.02); d = smin(d, capsule(p, [0, 0, 0.004], [0.002, 0.01, -0.018], 0.0295, 0.031), 0.02);
    d = smin(d, capsule(p, [0.008, 0.012, -0.02], [0.02, 0.118, -0.051], 0.029, 0.0145), 0.02); d = smin(d, capsule(p, [-0.006, 0.01, -0.028], [-0.02, 0.1, -0.053], 0.028, 0.0115), 0.02); d = smin(d, capsule(p, [-0.017, -0.02, -0.053], [-0.0305, 0.095, -0.055], 0.0145, 0.0115), 0.016);
    d = smin(d, ellipsoid(p, [0.0265, 0.114, -0.052], [0.0175, 0.02, 0.0145]), 0.012); d = smax(d, -ellipsoid(p, [0.036, 0.04, -0.066], [0.024, 0.045, 0.018]), 0.02); d = smax(d, -0.066 - p[2], 0.01);
    for (const { pts, r, i } of dedos) { let e = 9; for (let j = 1; j < pts.length; j++) e = smin(e, capsule(p, pts[j - 1], pts[j], r * (j === 1 ? 0.92 : 0.9), r * (j === pts.length - 1 ? 0.93 : 0.94)), 0.003); d = smin(d, e, 0.0052); d = smin(d, capsule(p, [mix(0.004, pts[0][0], 0.25), 0.03, -0.0005 - 0.002 * i], add(pts[0], [0, 0, r * 0.82]), 0.0017, 0.0024), 0.008); // tendón
      const q = pts[pts.length - 1], w = pts[pts.length - 2], y = uni(sub(q, w)), n = cruz([1, 0, 0], y), c = add(lerp(w, q, 0.72), n, r * 0.86), v = sub(p, c), k = i ? 1 : 1.75; d = smin(d, max(hypot(max(0, abs(v[0]) - 0.0024 * k), max(0, abs(dot(v, y)) - 0.0026 * k)) - 0.0016, abs(dot(v, n) + 14 * v[0] * v[0] / k) - 0.0011), 0.0004); }
    d = smin(d, capsule(p, [0.016, 0.0, 0.016], [0.012, 0.075, -0.0175], 0.0016), 0.005); return d * s; };
  return { f, L, W };
}
export { campana, chain3 };
