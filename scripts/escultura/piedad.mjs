// Gente de «La procesión de las promesas» (Lunes Santo, hoy): tercio de la Piedad, portapasos y quienes van detrás del trono con una vela.
// Colores del tercio según la web de la agrupación: túnica azul eléctrico; capuz, capa y fajín gris perla; zapato negro con hebilla de plata y lazo azul.
// Canales: tela = túnica, manto = capuz, capa y fajín. El dibujo de bordados y varas es propio.
import { capsule, ellipsoid, sphere, clamp, smooth } from './taller.mjs';
import { carve, pz, agarre } from './palacio-figuras.mjs';
import { persona, bolso, vara, abajoL, abajoR, vaquero, plata, oro, negro, BANDERIN } from './encuentro.mjs';
import { porta, capirote } from './resucitado.mjs';
const { sin, cos, abs, min, max, hypot, atan2, PI } = Math, TELA = 2, MANTO = 3, RAW = 4, uno = [1, 1, 1];
const hebillas = (B) => { for (const [i, k] of [[0, [0.088, 0.035]], [1, [-0.088, -0.03]]]) { const z = k[1] + 0.178, y = 0.058; pz(B, 'lazo' + i, [0.1, 0.2, 0.62], (p) => ellipsoid([abs(p[0] - k[0]), p[1], p[2]], [0.024, y + 0.006, z - 0.012], [0.024, 0.014, 0.012]), [[k[0] - 0.06, 0.03, z - 0.04], [k[0] + 0.06, 0.1, z + 0.03]], { tris: 70, far: 0, bone: 'skirt' }); pz(B, 'hebilla' + i, plata, (p) => max(abs(max(abs(p[0] - k[0]) - 0.017, abs(p[1] - y - 0.004) - 0.012)) - 0.004, abs(p[2] - z - 0.004) - 0.006), [[k[0] - 0.03, 0.03, z - 0.02], [k[0] + 0.03, 0.1, z + 0.03]], { tris: 80, far: 0, bone: 'skirt' }); } };
const piedad = (op) => { const B = capirote({ cap: MANTO, zap: negro, ...op }); hebillas(B); return B; };
const izq2 = { izq: [[0.25, 1.12, 0.03], [0.125, 1.075, 0.2]], dirI: [-0.75, -0.05, 0.5], palmI: [0, -0.3, -1], curlI: 0.55 };
const horizontal = (B) => { const { y, z } = BANDERIN; pz(B, 'asta', plata, (p) => { const x = abs(p[0]); let d = max(hypot(p[1] - y, p[2] - z) - 0.011 - 0.002 * sin(x * 90), x - 0.6); for (const [e, r] of [[0.56, 0.017], [0.6, 0.024], [0.632, 0.016], [0.655, 0.022]]) d = min(d, ellipsoid([x, p[1], p[2]], [e, y, z], [0.012, r, r])); return min(d, capsule([x, p[1], p[2]], [0.66, y, z], [0.7, y, z], 0.013, 0.002)); }, [[-0.71, y, z], [0.71, y, z]], { tris: 460, m: 0.04 });
    pz(B, 'borlas', oro, (p) => { const q = [abs(p[0]) - 0.575, p[1], p[2] - z], r = hypot(q[0], q[2]), a = atan2(q[0], q[2]); return min(capsule(q, [0, y, 0], [0, y - 0.2, 0], 0.0055), sphere(q, [0, y - 0.21, 0], 0.017), max(r - 0.013 - 0.05 * (y - 0.21 - p[1]) - 0.002 * sin(a * 10), p[1] - y + 0.215, y - 0.33 - p[1])); }, [[-0.62, y - 0.35, z - 0.04], [0.62, y + 0.01, z + 0.04]], { tris: 260, cell: 0.005 }); };
// Vela de promesa: cirio fino con un vaso de papel que recoge la cera. La llama va aparte
export const VELA = { x: -0.115, z: 0.285, y: 1.475 };
const vela = (B) => { const { x, z, y } = VELA; vara(B, 1, 1.09, y, 0.0115, [0.93, 0.88, 0.74], [x, z]); pz(B, 'vaso', [0.9, 0.87, 0.8], (p) => { const r = hypot(p[0] - x, p[2] - z), k = clamp((p[1] - 1.29) / 0.11); return max(abs(r - 0.017 - 0.027 * k) - 0.0035, 1.29 - p[1], p[1] - 1.4); }, [[x - 0.06, 1.28, z - 0.06], [x + 0.06, 1.41, z + 0.06]], { tris: 220, bone: 'foreR', arm: 1, cell: 0.004 }); };
const conVela = { armR: [[-0.258, 1.125, 0.015], [-0.135, 1.175, 0.215]], dir: [null, [0.12, 0.12, 1]], palm: [[-1, 0, 0], [1, 0, 0.1]], curl: [0.4, 0.95] }, dosManos = { ...conVela, armL: [[0.25, 1.12, 0.02], [0.02, 1.09, 0.225]], dir: [[-0.9, 0.12, 0.3], [0.12, 0.12, 1]], palm: [[-0.1, 0.3, -1], [1, 0, 0.1]], curl: [0.5, 0.95] };
// Ramo en los brazos: solo el papel y los tallos; las flores las pone la maqueta
export const RAMO = [0, 1.2, 0.3];
const ramo = (B) => pz(B, 'papel', [0.86, 0.85, 0.78], (p) => { const k = clamp((p[1] - 0.94) / 0.26), a = atan2(p[0], p[2] - 0.29), r = hypot(p[0], p[2] - 0.29); return max(abs(r - 0.028 - 0.1 * k ** 0.9 - 0.004 * cos(a * 9) * k) - 0.0045, 0.94 - p[1], p[1] - 1.2 - 0.012 * cos(a * 9)); }, [[-0.16, 0.92, 0.12], [0.16, 1.23, 0.46]], { tris: 620, cell: 0.0056, bone: 'chest' });
const conRamo = { armL: [[0.258, 1.115, 0.03], [0.1, 1.035, 0.235]], armR: [[-0.258, 1.115, 0.03], [-0.1, 1.06, 0.235]], dir: [[-0.62, 0.1, 0.75], [0.62, 0.1, 0.75]], palm: [[-0.7, 0.2, -0.5], [0.7, 0.2, -0.5]], curl: [0.5, 0.5] };
const defs = {
  pi_capirote: () => piedad({ seed: 5, libre: 1, paso: 0.05, giro: 0.06, cae: 0.02, punta: [0.012, -0.05], izq: abajoL, abre: [0.95, 1.12], vuelo: 0.0 }),
  pi_capirote2: () => piedad({ seed: 13, libre: -1, paso: 0.03, giro: -0.1, cae: -0.02, punta: [-0.018, -0.035], ...izq2, abre: [1.2, 1.05], vuelo: 0.03 }),
  // Quien lleva el estandarte o la cruz: un asta alta en el puño derecho; el paño o la cruz los pone la maqueta
  pi_asta: () => piedad({ seed: 9, libre: 1, paso: 0.02, giro: 0, cae: 0, punta: [0.005, -0.05], ...izq2, abre: [1.0, 1.1], vuelo: 0.01, lleva: (B) => vara(B, 1, 0.55, 2.95, 0.0155, plata, [-0.235, 0.27]) }),
  pi_banderin: () => piedad({ seed: 6, libre: 1, paso: 0.03, giro: 0, cae: 0, punta: [0.005, -0.05], izq: [[0.27, 1.13, 0.05], [0.24, 1.05, 0.25]], abre: [1.35, 1.35], vuelo: 0.01, pose: { armR: [[-0.27, 1.13, 0.05], [-0.24, 1.05, 0.25]], dir: [[-0.1, -0.05, 1], [0.1, -0.05, 1]], palm: [[0, 1, 0], [0, 1, 0]], curl: [0.95, 0.95] }, lleva: horizontal }),
  pi_portaI: () => porta(1, 1, { seed: 121, hair: 'corto', beard: 1, mustache: 0.8 }, 1), pi_portaI2: () => porta(1, 0, { seed: 128, hair: 'gris', old: 1 }, 1), pi_portaI3: () => porta(1, 1, { seed: 134, hair: 'corto' }, 1),
  pi_portaD: () => porta(-1, 1, { seed: 125, hair: 'corto' }, 1), pi_portaD2: () => porta(-1, 0, { seed: 131, hair: 'corto', beard: 0.7, mustache: 0.7 }, 1), pi_portaD3: () => porta(-1, 1, { seed: 139, hair: 'gris', mustache: 1 }, 1),
  pi_vela_senora: () => persona({ woman: 1, armL: abajoL, ...conVela, seed: 151, smile: 0 }, { ropa: { hem: 0.55, bulto: 0.022, cremallera: null }, manga: [0.06, 0.05, 0.04], pant: [RAW, [0.12, 0.11, 0.13]], pelo: 'melena', bufanda: [TELA, uno] }, (B) => { bolso(B); vela(B); }),
  pi_vela_abuela: () => persona({ woman: 1, ...dosManos, seed: 153, hair: 'gris', old: 1, smile: 0, s: 0.93 }, { ropa: { hem: 0.52, bulto: 0.034, cremallera: null }, manga: [0.064, 0.054, 0.044], pant: [RAW, [0.16, 0.14, 0.15]], zap: negro }, vela),
  pi_vela_joven: () => persona({ woman: 1, ...dosManos, seed: 157, smile: 0 }, { ropa: { hem: 0.72, bulto: 0.026 }, manga: [0.062, 0.05, 0.041], pant: [RAW, vaquero], pelo: 'coleta', zap: [0.5, 0.48, 0.45] }, vela),
  pi_vela_hombre: () => persona({ armL: abajoL, ...conVela, seed: 163, beard: 1, mustache: 0.8, smile: 0 }, { ropa: { hem: 0.82, bulto: 0.034, capucha: 0 }, manga: [0.074, 0.06, 0.048], pant: [RAW, [0.16, 0.17, 0.2]] }, vela),
  pi_vela_viejo: () => persona({ ...dosManos, seed: 167, hair: 'gris', old: 1, mustache: 1, smile: 0 }, { ropa: { hem: 0.8, bulto: 0.03, abierto: 1 }, interior: [0.72, 0.7, 0.66], manga: [0.07, 0.057, 0.046], pant: [RAW, [0.2, 0.18, 0.16]] }, vela),
  pi_ramo_ella: () => persona({ woman: 1, ...conRamo, seed: 171, smile: 0.05 }, { ropa: { t: RAW, c: [0.07, 0.065, 0.08], hem: 0.6, bulto: 0.018, cremallera: null }, manga: [0.058, 0.048, 0.039], pant: [RAW, [0.07, 0.065, 0.08]], pelo: 'melena', zap: negro }, ramo),
  pi_ramo_el: () => persona({ ...conRamo, seed: 173, hair: 'gris', smile: 0 }, { ropa: { t: RAW, c: [0.07, 0.075, 0.1], hem: 0.82, bulto: 0.016, abierto: 1 }, interior: [0.85, 0.84, 0.8], manga: [0.068, 0.055, 0.045], pant: [RAW, [0.07, 0.075, 0.1]], zap: negro }, ramo),
};
void sphere; void smooth; void abajoR; void MANTO; void agarre; void oro;
export const trabajos = Object.fromEntries(Object.entries(defs).map(([n, f]) => [n, () => carve(f(), /porta/.test(n) ? 9000 : /capir|asta|banderin/.test(n) ? 10500 : 8600, [2000, 400, 120])]));
