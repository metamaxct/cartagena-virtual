// Lo que comparten el taller que talla las imágenes (scripts/escultura/imagenes.mjs), sus materiales y los tronos.
// La cruz, en metros de la imagen: p, apoyo en el hombro; f, hacia la cabeza de la cruz; d, a lo largo del travesaño; g, medio grueso
export const CRUZ = (() => { const m = (v) => { const l = Math.hypot(...v); return v.map((x) => x / l); }, f = m([0.03, 0.61, 0.79]), d0 = [0.01, 0.79, -0.61], k = d0.reduce((a, v, i) => a + v * f[i], 0); return { p: [0.212, 1.545, 0.07], f, d: m(d0.map((v, i) => v - f[i] * k)), arriba: 0.62, abajo: 1.72, brazo: 0.75, cruce: 0, g: 0.055 }; })();
export const PALMA = [0.234, 1.085, 0.272]; // el puño de San Juan
// Las cabezas se generaron aparte, de frente; aquí, dónde se asientan y cuánto giran, como en tripo-nazareno.py, tripo-dolorosa.py y tripo-sanjuan.py
export const CABEZA = { sitio: [-0.031, 1.45, -0.012], eje: [0, 0.115, -0.03], giro: -0.74, alza: -0.23, ladea: 0.06 };
export const CABEZA_DOLOROSA = { sitio: [0, 1.222, 0.086], eje: [0, 0.23, 0], giro: -0.2, alza: -0.08, ladea: 0.05 };
export const CABEZA_JUAN = { sitio: [0, 1.398, -0.112], eje: [0, 0.1, -0.02], giro: -0.14, alza: 0.13, ladea: 0.05 };
export const enCabeza = ([x, y, z], { sitio, eje, giro, alza, ladea } = CABEZA) => { const { sin, cos } = Math; x -= eje[0]; y -= eje[1]; z -= eje[2]; [x, y] = [x * cos(ladea) - y * sin(ladea), x * sin(ladea) + y * cos(ladea)]; [y, z] = [y * cos(alza) - z * sin(alza), y * sin(alza) + z * cos(alza)]; [x, z] = [x * cos(giro) + z * sin(giro), z * cos(giro) - x * sin(giro)]; return [x + eje[0] + sitio[0], y + eje[1] + sitio[1], z + eje[2] + sitio[2]]; };
// Dónde brilla el cristal de los ojos: centro, altura, fondo y media separación
export const ojosDe = ([x0, x1, y, z], c) => { const [a, b] = [x0, x1].map((x) => enCabeza([x, y, z], c)); return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, Math.min(a[2], b[2]) - 0.02, Math.abs(a[0] - b[0]) / 2]; };
export const OJOS_NAZARENO = ojosDe([-0.035, 0.035, 0.226, 0.095]), OJOS_DOLOROSA = ojosDe([-0.041, 0.027, 0.393, 0.115], CABEZA_DOLOROSA), OJOS_JUAN = ojosDe([-0.036, 0.0355, 0.246, 0.08], CABEZA_JUAN);
// Corona de espinas: contorno del cráneo a la altura de la frente, algo caída por detrás
export const CORONA = { rx: 0.106, rz: 0.114, z: 0.008, y: 0.279, cae: 0.012 };
