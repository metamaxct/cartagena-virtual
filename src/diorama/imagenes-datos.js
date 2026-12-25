// Lo que comparten el taller que talla las imágenes (scripts/escultura/imagenes.mjs), sus materiales y los tronos.
// La cruz, en metros de la imagen: p, apoyo en el hombro; f, hacia la cabeza de la cruz; d, a lo largo del travesaño; g, medio grueso
export const CRUZ = (() => { const m = (v) => { const l = Math.hypot(...v); return v.map((x) => x / l); }, f = m([0.03, 0.61, 0.79]), d0 = [0.01, 0.79, -0.61], k = d0.reduce((a, v, i) => a + v * f[i], 0); return { p: [0.212, 1.545, 0.07], f, d: m(d0.map((v, i) => v - f[i] * k)), arriba: 0.62, abajo: 1.72, brazo: 0.75, cruce: 0, g: 0.055 }; })();
export const PALMA = [0.262, 1.14, 0.35]; // el puño de San Juan
// Colores de cada imagen. carne: mejilla, ojera, boca abierta (m) y sombra de barba; ojos: párpado de arriba, de abajo y pena de la ceja (los mismos de la talla)
export const COLOR = {
  jesus: { piel: 0xb8835c, pelo: 0x4a2a17, tela: 0x32104f, manto: 0x32104f, iris: 0x4a2a14, carne: [0.4, 0.55, 0.0062, 0.35], ojos: [0.003, 0.0034, 0.55, 0] },
  dolorosa: { piel: 0xdcb493, pelo: 0x35200f, tela: 0x4d0b1c, manto: 0x101c4c, iris: 0x4a2c16, carne: [0.55, 0.5, 0.0026, 0], ojos: [0.0062, 0.0036, 1, 0] },
  sanjuan: { piel: 0xd0a077, pelo: 0x4a2c18, tela: 0xe9e2d2, manto: 0x5a0a18, panel: 0x4d0815, iris: 0x4a2a14, carne: [0.42, 0.42, 0.0016, 0], ojos: [0.0058, 0.0044, 1, 0] },
};
// Nazareno: la cabeza se generó aparte, de frente, y se gira hacia su derecha y arriba como en tripo-nazareno.py
export const CABEZA = { sitio: [-0.031, 1.45, -0.012], eje: [0, 0.115, -0.03], giro: -0.74, alza: -0.23, ladea: 0.06 };
export const enCabeza = ([x, y, z]) => { const { sitio, eje, giro, alza, ladea } = CABEZA, { sin, cos } = Math; x -= eje[0]; y -= eje[1]; z -= eje[2]; [x, y] = [x * cos(ladea) - y * sin(ladea), x * sin(ladea) + y * cos(ladea)]; [y, z] = [y * cos(alza) - z * sin(alza), y * sin(alza) + z * cos(alza)]; [x, z] = [x * cos(giro) + z * sin(giro), z * cos(giro) - x * sin(giro)]; return [x + eje[0] + sitio[0], y + eje[1] + sitio[1], z + eje[2] + sitio[2]]; };
export const OJOS_NAZARENO = (() => { const [a, b] = [-0.035, 0.035].map((x) => enCabeza([x, 0.226, 0.095])); return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, Math.min(a[2], b[2]) - 0.02, Math.abs(a[0] - b[0]) / 2]; })();
// Corona de espinas: contorno del cráneo a la altura de la frente, algo caída por detrás
export const CORONA = { rx: 0.106, rz: 0.114, z: 0.008, y: 0.279, cae: 0.012 };
