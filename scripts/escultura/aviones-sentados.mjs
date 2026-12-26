// Posturas sentadas de la Cueva de los Aviones, medidas sobre el asiento: x = lado, y = altura desde el asiento, z = hacia delante.
// Los antebrazos van siempre por encima de los muslos o, al moler, por dentro de las rodillas abiertas. Lo vigila tests/diorama-aviones-brazos.test.mjs.
const { sin, cos } = Math, HOMBRO = { h: [0.183, 1.385, -0.012], m: [0.15, 1.385, -0.012] };
const lado = (s, [x, y, z]) => [s * x, y, z];
export const pierna = (k = 1, a = 1, dz = 0, y = 0.19) => [1, -1].map((s) => ({ h: [s * 0.09, 0.09, 0], k: [s * 0.2 * k, 0.3, 0.33], a: [s * 0.14 * a, 0.085 - y, 0.55 + s * 0.03 + dz] }));
const rodilla = { E: [0.3, 0.28, 0.04], W: [0.205, 0.418, 0.235], d: [-0.02, -0.42, 1], p: [0, -1, -0.3] };
// L y R: codo (E), muñeca (W), hacia dónde apuntan los dedos (d) y la palma (p); la x crece hacia fuera
export const posturas = {
  muele: { lean: 0.6, piernas: pierna(1.45, 2.1, -0.03), L: { E: [0.155, 0.2, 0.41], W: [0.085, -0.035, 0.42], d: [-0.2, -0.85, 0.5], p: [0, -0.6, -0.8] }, R: { E: [0.155, 0.2, 0.41], W: [0.075, -0.03, 0.44], d: [-0.2, -0.85, 0.5], p: [0, -0.6, -0.8] } },
  pintada: { lean: 0, mujer: 1, piernas: pierna(), L: rodilla, R: rodilla },
  bolsa: { lean: 0.2, piernas: pierna(), L: { E: [0.295, 0.29, 0.1], W: [0.1, 0.44, 0.29], d: [-0.4, 0, 0.8], p: [-0.4, 0.8, 0] }, R: { E: [0.295, 0.29, 0.1], W: [0.085, 0.45, 0.3], d: [-0.4, 0, 0.8], p: [-0.4, 0.8, 0] } },
  talla: { lean: 0.26, piernas: pierna(), L: { E: [0.3, 0.29, 0.1], W: [0.115, 0.42, 0.28], d: [-0.4, -0.05, 0.8], p: [0, 0.9, 0] }, R: { E: [0.32, 0.33, 0.01], W: [0.16, 0.52, 0.22], d: [-0.35, 0.05, 0.9], p: [-0.5, -0.6, 0] } },
  lumbre: { lean: 0.18, mujer: 1, piernas: pierna(), L: rodilla, R: { E: [0.305, 0.3, 0.1], W: [0.17, 0.445, 0.33], d: [-0.1, -0.2, 0.9], p: [-0.8, 0, 0] } },
  come: { lean: 0.06, piernas: pierna(), L: { E: [0.3, 0.29, 0.06], W: [0.165, 0.425, 0.26], d: [-0.2, 0, 0.9], p: [0, 1, 0] }, R: { E: [0.29, 0.35, 0.18], W: [0.07, 0.52, 0.27], d: [-0.4, 0.5, 0.4], p: [-0.3, 0.2, -0.8] } },
};
export const hombro = (q, s) => { const [x, y, z] = HOMBRO[q.mujer ? 'm' : 'h'], a = y - 0.95; return [s * x, 0.1 + a * cos(q.lean) - z * sin(q.lean), a * sin(q.lean) + z * cos(q.lean)]; };
// El taller describe los brazos de pie: se deshacen el asiento y la inclinación
export function sentado(n) {
  const q = posturas[n], c = cos(q.lean), s = sin(q.lean), punto = ([x, y, z]) => [x, 0.95 + (y - 0.1) * c + z * s, -(y - 0.1) * s + z * c], rumbo = ([x, y, z]) => [x, y * c + z * s, -y * s + z * c], b = (k, l) => [punto(lado(l, q[k].E)), punto(lado(l, q[k].W))];
  return { sit: 1, lean: q.lean, piernas: q.piernas, armL: b('L', 1), armR: b('R', -1), dir: [rumbo(lado(1, q.L.d)), rumbo(lado(-1, q.R.d))], palm: [rumbo(lado(1, q.L.p)), rumbo(lado(-1, q.R.p))] };
}
