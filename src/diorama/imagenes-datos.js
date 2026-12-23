// Lo que comparten el taller que talla las imágenes (scripts/escultura/imagenes.mjs), sus materiales y los tronos.
// La cruz, en metros de la imagen: p, apoyo en el hombro; f, hacia la cabeza de la cruz; d, a lo largo del travesaño; g, medio grueso
export const CRUZ = (() => { const m = (v) => { const l = Math.hypot(...v); return v.map((x) => x / l); }, f = m([0.42, 0.66, 0.62]), d0 = [-0.2, 0.72, -0.63], k = d0.reduce((a, v, i) => a + v * f[i], 0); return { p: [0.2, 1.515, 0.03], f, d: m(d0.map((v, i) => v - f[i] * k)), arriba: 0.74, abajo: 1.72, brazo: 0.6, cruce: 0, g: 0.05 }; })();
export const PALMA = [0.262, 1.14, 0.35]; // el puño de San Juan
// Colores de cada imagen. carne: mejilla, ojera, boca abierta (m) y sombra de barba; ojos: párpado de arriba, de abajo y pena de la ceja (los mismos de la talla)
export const COLOR = {
  jesus: { piel: 0xb8835c, pelo: 0x4a2a17, tela: 0x32104f, manto: 0x32104f, iris: 0x4a2a14, carne: [0.4, 0.55, 0.0062, 0.35], ojos: [0.003, 0.0034, 0.55, 0] },
  dolorosa: { piel: 0xdcb493, pelo: 0x35200f, tela: 0x4d0b1c, manto: 0x101c4c, iris: 0x4a2c16, carne: [0.55, 0.5, 0.0026, 0], ojos: [0.0062, 0.0036, 1, 0] },
  sanjuan: { piel: 0xd0a077, pelo: 0x4a2c18, tela: 0xe9e2d2, manto: 0x5a0a18, panel: 0x4d0815, iris: 0x4a2a14, carne: [0.42, 0.42, 0.0016, 0], ojos: [0.0058, 0.0044, 1, 0] },
};
