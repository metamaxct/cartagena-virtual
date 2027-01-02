// Gente y animales de la Cueva Victoria: hienas y fauna de hace 900.000 años, mineros de 1891 con candil y equipo de hoy con casco y frontal. Nadie es un retrato.
import { capsule, roundBox, smin } from './taller.mjs';
import { carve, pz, agarre, sombrero } from './palacio-figuras.mjs';
import { fig, manga } from './castillitos.mjs';
import { hombreV, mujerV, beis } from './verano.mjs';
import { vaquero } from './encuentro.mjs';
import { casco } from './s80.mjs';
import { tablero, brocha, pantalon, larga } from './excavacion.mjs';
import { add, lerp } from './escipion.mjs';
import { fieras } from './fieras.mjs';
const { abs, min, max, hypot, sin } = Math, TELA = 2, MANTO = 3, RAW = 4, uno = [1, 1, 1], hierro = [0.2, 0.19, 0.19], laton = [0.5, 0.36, 0.16], madera = [0.5, 0.35, 0.2], esparto = [0.72, 0.6, 0.38], hueso = [0.84, 0.77, 0.62], fieltro = [0.17, 0.14, 0.12];
const blusa = { ...manga, hem: 0.84, belt: null, faja: [TELA, [0.5, 0.36, 0.32], 1], legT: MANTO, legC: uno, legR: 0.014, shoes: { c: esparto } }, boina = (B) => sombrero(B, 'boina', { c: fieltro });
// Candil de aceite, de cazoleta abierta, colgado de un gancho
const candil = (B) => { const g = agarre(B, 1), c = add(g, [0, -0.2, 0.02]); pz(B, 'candil', hierro, (p) => { const x = p[0] - c[0], y = p[1] - c[1], z = p[2] - c[2], r = hypot(x, z - 0.02 * 0); let d = max(abs(hypot(r, max(0, -y) * 2) - 0.046 - 0.35 * max(0, z - 0.02) * (abs(x) < 0.02 ? 1 : 0)) - 0.005, abs(y) - 0.016); d = min(d, max(r - 0.045, abs(y + 0.014) - 0.004)); d = min(d, capsule(p, add(c, [0, -0.01, -0.047]), add(c, [0, 0.11, -0.05]), 0.005), capsule(p, add(c, [0, 0.11, -0.05]), add(g, [0, -0.01, 0]), 0.0045)); return d; }, [add(c, [-0.08, -0.04, -0.09]), add(g, [0.05, 0.03, 0.1])], { tris: 260, bone: 'foreR', arm: 1, cell: 0.0042 }); };
const frontal = (B) => B.put({ name: 'frontal', head: 1, t: RAW, c: (p) => (p[2] > 0.158 ? [1, 0.97, 0.82] : [0.08, 0.08, 0.09]), sdf: (p) => roundBox(p, [0, 1.71, 0.142], [0.022, 0.016, 0.016], 0.006), box: [[-0.04, 1.68, 0.11], [0.04, 1.74, 0.18]], cell: 0.004, tris: 90, bone: 'hat' });
const cc = (c) => (B) => { casco(c)(B); frontal(B); }, blanco = [0.86, 0.86, 0.84], rojo = [0.62, 0.1, 0.07], amarillo = [0.84, 0.62, 0.08];
const mazo = (B) => { const g = agarre(B, 1), a = add(g, [0.0, -0.06, -0.02]), b = add(g, [0, 0.14, 0.05]); pz(B, 'mango', madera, (p) => capsule(p, a, b, 0.012), [a, b], { m: 0.03, tris: 70, bone: 'foreR', arm: 1, cell: 0.005 }); pz(B, 'maza', hierro, (p) => roundBox(p, b, [0.019, 0.02, 0.046], 0.004), [add(b, [-0.04, -0.04, -0.07]), add(b, [0.04, 0.04, 0.07])], { tris: 60, bone: 'foreR', arm: 1, cell: 0.005 }); };
const cincel = (B) => { const g = agarre(B, 0), a = add(g, [0, -0.01, -0.06]), b = add(g, [0, 0.03, 0.14]); pz(B, 'cincel', [0.45, 0.46, 0.48], (p) => capsule(p, a, b, 0.008, 0.005), [a, b], { m: 0.02, tris: 60, bone: 'foreL', arm: 1, cell: 0.004 }); };
const bandeja = (B) => { const m = add(lerp(agarre(B, 0), agarre(B, 1), 0.5), [0, 0.0, 0.02]); pz(B, 'bandeja', (p) => (p[1] > m[1] - 0.012 && abs(p[0]) < 0.19 && abs(p[2] - m[2]) < 0.125 ? hueso : [0.16, 0.24, 0.36]), (p) => { const q = add(p, m, -1), x = abs(q[0]) - 0.21, z = abs(q[2]) - 0.145; let d = max(x, z, abs(q[1] + 0.02) - 0.006); d = min(d, max(max(abs(max(x, z)) - 0.006, abs(q[1]) - 0.03))); for (const [a, b, r] of [[[-0.15, -0.01, -0.07], [0.02, 0, -0.03], 0.013], [[0.05, -0.005, 0.06], [0.16, 0, -0.06], 0.011], [[-0.14, -0.005, 0.07], [-0.04, 0, 0.05], 0.014], [[-0.02, 0, 0.03], [0.03, 0.01, 0.09], 0.01]]) d = min(d, smin(capsule(q, a, b, r), capsule(q, a, add(a, [0.008, 0.004, 0.006]), r * 1.7), 0.01)); return d; }, [add(m, [-0.24, -0.06, -0.18]), add(m, [0.24, 0.06, 0.18])], { tris: 620, bone: 'chest', arm: 1, cell: 0.0062 }); };
const camisa = { cuello: 'redondo', bajo: 0.86, off: 0.022 }, oscuro = [0.16, 0.18, 0.22], caqui = [0.34, 0.31, 0.22];
const el = (spec, abajo, ...m) => larga(hombreV(spec, { arriba: camisa, abajo, manga: { largo: 1, vuelo: 0.008 }, extra: (B) => m.forEach((f) => f(B)) })), ella = (spec, abajo, ...m) => larga(mujerV(spec, { arriba: camisa, abajo, manga: { largo: 1, vuelo: 0.006 }, pelo: 'coleta', extra: (B) => m.forEach((f) => f(B)) }));
const arriba = { armL: [[0.24, 1.3, 0.2], [0.08, 1.38, 0.43]], armR: [[-0.3, 1.27, 0.1], [-0.18, 1.34, 0.31]], dir: [[-0.2, 0.2, 0.95], [0, 0.1, 1]], palm: [[-0.6, 0.6, 0], [1, 0, 0]], curl: [0.95, 0.95] }, lleva = { armL: [[0.26, 1.13, 0.08], [0.2, 1.08, 0.32]], armR: [[-0.26, 1.13, 0.08], [-0.2, 1.08, 0.32]], dir: [[-0.2, 0.05, 1], [0.2, 0.05, 1]], palm: [[-0.7, 0.6, 0], [0.7, 0.6, 0]], curl: [0.8, 0.8] };
const alza = { armR: [[-0.3, 1.3, 0.14], [-0.3, 1.48, 0.36]], dir: [null, [0.1, 0.5, 0.8]], palm: [null, [0.6, -0.4, 0]], curl: [0.4, 0.95] };
const defs = {
  w_vi_candil: () => fig({ seed: 3301, mustache: 0.9, ...alza }, blusa, boina, candil),
  w_vi_candil2: () => fig({ seed: 3302, s: 0.84, hs: 1.19, nino: 1, ...alza }, blusa, (B) => sombrero(B, 'gorra', { t: MANTO }), candil),
  w_vi_talla: () => el({ seed: 3311, beard: 0.9, mustache: 0.8, lean: 0.06, step: 0.1, ...arriba }, pantalon(oscuro), mazo, cincel, cc(blanco)),
  w_vi_pincel: () => ella({ seed: 3312, lean: 0.08, step: 0.08, armL: [[0.25, 1.24, 0.16], [0.13, 1.28, 0.38]], armR: [[-0.27, 1.26, 0.16], [-0.1, 1.36, 0.4]], dir: [[-0.2, 0.2, 0.9], [0.1, 0.1, 1]], palm: [[-0.3, 0, -0.9], [0.3, -0.9, 0]], curl: [0.25, 0.9] }, pantalon(vaquero), brocha, cc(rojo)),
  w_vi_bandeja: () => ella({ seed: 3313, step: 0.08, ...lleva }, pantalon(caqui), bandeja, cc(blanco)),
  w_vi_apunta: () => ella({ seed: 3314, lean: 0.05, armL: [[0.27, 1.14, 0.08], [0.2, 1.06, 0.3]], armR: [[-0.27, 1.14, 0.1], [-0.1, 1.12, 0.35]], dir: [[-0.2, 0, 1], [0.3, -0.2, 0.9]], palm: [[0, 1, 0], [0.3, -0.9, 0]], curl: [0.4, 0.8] }, pantalon(beis), tablero, cc(amarillo)),
  w_vi_explica: () => el({ seed: 3315, hair: 'gris', old: 0.5, beard: 0.7, mustache: 0.7, armR: [[-0.34, 1.32, 0.12], [-0.42, 1.48, 0.36]], dir: [null, [-0.15, 0.4, 1]], palm: [null, [0.2, -1, 0]], curl: [0.4, 0.2] }, pantalon(caqui), cc(rojo)),
  w_vi_visita: () => ella({ seed: 3316 }, pantalon(vaquero), cc(blanco)), w_vi_visita2: () => el({ seed: 3317, mustache: 0.2 }, pantalon(beis), cc(blanco)), w_vi_chico: () => el({ seed: 3318, nino: 1, s: 0.76, hs: 1.22, smile: 0.4 }, pantalon(vaquero), cc(amarillo)),
}; void min; void sin; void RAW; void laton;
export const trabajos = { ...fieras, ...Object.fromEntries(Object.entries(defs).map(([n, f]) => [n, () => carve(f(), 9000, [2200, 430, 130])])) };
