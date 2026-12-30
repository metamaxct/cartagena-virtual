// Gente de «La procesión de los niños» (Domingo de Ramos, hoy): hebreos con palma u olivo, romanos y personajes bíblicos, todos niños, y los nazarenos californios que los cuidan.
// Trajes según la web de la cofradía: túnica, manto y pañuelo hebreo, fajín de tisú de oro y sandalias doradas. Canales: tela = túnica, manto = manto y pañuelo. El dibujo es propio.
import { capsule, ellipsoid, sphere, smin, smax, clamp, smooth, mix, noise } from './taller.mjs';
import { obra, carve, chain, loft, manos, mangas, pz, agarre } from './palacio-figuras.mjs';
import { cabeza, pies, pelos, vara, fajin, capuz, abajoL, conHachote, oro, blanco, plata } from './encuentro.mjs';
import { carveBeast } from './foro.mjs';
import { romano, tunicaRaso, capaRaso } from './resucitado.mjs';
const { sin, cos, abs, min, max, hypot, atan2, PI } = Math, TELA = 2, MANTO = 3, RAW = 4, uno = [1, 1, 1], TAU = 2 * PI, palma = [0.8, 0.72, 0.42], rama = [0.3, 0.24, 0.15], tisu = [0.86, 0.62, 0.22];
const pleat = (u) => { const t = abs((((u % 1) + 1) % 1) * 2 - 1); return 1 - 1.7 * t * t * t - 0.25; };
// Pañuelo hebreo: ciñe la frente con un cordón y cae por detrás y a los lados hasta los hombros
function panuelo(B, { t = MANTO, c = uno, cordon = tisu, bajo = 1.36 } = {}) {
  const S = B.o.seed, C = [0, 1.632, -0.008], F = loft([[bajo - 0.04, 0.176, 0.112, -0.062], [1.42, 0.158, 0.116, -0.048], [1.5, 0.122, 0.116, -0.032], [1.57, 0.112, 0.124, -0.016], [1.64, 0.107, 0.13, -0.008], [1.7, 0.094, 0.116, -0.01]]);
  const f = (p) => { const a = atan2(p[0], p[2] + 0.02), k = clamp((1.62 - p[1]) / 0.26); return smin(F(p), ellipsoid(p, [C[0], C[1] + 0.012, C[2]], [0.108, 0.128, 0.13]), 0.02) - (0.002 + 0.012 * k) * pleat((a / TAU) * 13 + 0.8 * noise(cos(a) * 2 + S, p[1] * 3, sin(a) * 2)); };
  const cara = (p) => { const x = abs(p[0]), y = p[1]; return smax(smax(x - mix(0.084, 0.073, smooth(1.6, 1.5, y)), y - 1.682 + 0.9 * x * x * 10 * 0.1, 0.02), 0.012 - p[2], 0.012); }; // hueco del rostro
  B.put({ name: 'panuelo', head: 1, t, c, sdf: (p) => max(smax(abs(f(p)) - 0.0052, -cara(p), 0.006), bajo + 0.012 * sin(atan2(p[0], p[2]) * 6 + S) - p[1]), nsdf: f, box: [[-0.2, bajo - 0.03, -0.2], [0.2, 1.79, 0.15]], cell: 0.0052, tris: 1300, bone: 'head', aoMin: 0.55 });
  pz(B, 'cordon', cordon, (p) => { const q = f(p); return max(hypot(q - 0.006, p[1] - 1.702 - 0.12 * (p[2] + 0.01)) - 0.0085 - 0.0016 * sin(atan2(p[0], p[2]) * 40), -9); }, [[-0.15, 1.66, -0.17], [0.15, 1.75, 0.16]], { head: 1, tris: 260, cell: 0.0046, bone: 'head' });
}
const faja = (B, c) => { fajin(B, { t: RAW, c, caidas: 0 }); };
function hebreo(spec, { pano = 1, manto = 1, faja: fj = tisu, pelo, barba = 0, zap = tisu } = {}, props) {
  const B = obra({ s: 0.7, hs: 1.3, nino: 1, smile: 0.35, ...spec }); cabeza(B, { hair: pano ? 'corto' : 'corto', seed: spec.seed, smile: B.o.smile, earrings: 0, beard: barba, mustache: barba, old: 0 }); if (pelo) pelos[pelo](B);
  tunicaRaso(B, { hem: 0.11, libre: spec.seed % 2 ? 1 : -1, paso: spec.paso ?? 0.04 }); pies(B, zap); mangas(B, { t: TELA, r: [0.072, 0.066, 0.056] }); manos(B, { curl: spec.curl, dir: spec.dir, palm: spec.palm, glove: spec.guante });
  faja(B, fj); if (manto) capaRaso(B, { hem: 0.24, abre: [1.25, 1.35], vuelo: 0.02 }); if (pano) panuelo(B); props?.(B); return B;
}
const bajoI = { armL: abajoL }, dobladoI = { armL: [[0.25, 1.12, 0.02], [0.12, 1.08, 0.2]] };
// Palma en la derecha: aquí solo el tallo que se empuña; las hojas las pone la maqueta. TALLO: x, z y altura donde empieza la hoja
export const TALLO = { x: -0.235, z: 0.27, y: 1.42 }, OLIVO = { x: -0.115, z: 0.285, y: 1.3 }, PALO = { y: 2.86 };
const conPalma = (iz) => ({ ...conHachote, ...iz, dir: [iz === dobladoI ? [-0.75, 0, 0.5] : null, conHachote.dir[1]], palm: [iz === dobladoI ? [0, -0.3, -1] : [-1, 0, 0], conHachote.palm[1]], curl: [0.45, 0.95] }), tallo = (B) => vara(B, 1, 0.92, TALLO.y + 0.02, 0.0135, palma, [TALLO.x, TALLO.z]);
const conRama = { armL: abajoL, armR: [[-0.258, 1.125, 0.015], [-0.135, 1.175, 0.215]], dir: [null, [0.12, 0.12, 1]], palm: [[-1, 0, 0], [1, 0, 0.1]], curl: [0.4, 0.95] }, ramita = (B) => vara(B, 1, 1.06, OLIVO.y + 0.02, 0.0105, rama, [OLIVO.x, OLIVO.z]);
const barbaBlanca = (B, c = [0.86, 0.85, 0.82], bajo = 1.3) => pz(B, 'barbaza', c, (p) => { const y = clamp((1.56 - p[1]) / (1.56 - bajo)), w = mix(0.07, 0.026, y ** 1.3); return max(ellipsoid(p, [0, 1.47, 0.07 + 0.03 * y], [w + 0.006, 0.17, 0.052]) - 0.004 * sin(p[0] * 190 + 4 * sin(p[1] * 40)), p[1] - 1.553 - 0.25 * max(0, abs(p[0]) - 0.03), bajo - p[1]); }, [[-0.1, bajo - 0.02, 0.0], [0.1, 1.58, 0.17]], { head: 1, bone: 'head', tris: 460, cell: 0.0046 });
// Tablas de la ley, sujetas con las dos manos contra el pecho
const tablas = (B) => pz(B, 'tablas', [0.72, 0.68, 0.6], (p) => { const x = abs(p[0]) - 0.088, y = p[1] - 1.17, z = p[2] - 0.255 + 0.12 * y; let d = max(abs(x) - 0.083, abs(z) - 0.013, -y - 0.17, hypot(x, max(0, y - 0.12)) - 0.083 - (y < 0.12 ? 9 : 0)); if (z > 0) d += 0.005 * smooth(0.55, 0.9, sin(y * 105)) * smooth(0.066, 0.056, abs(x)); return d; }, [[-0.19, 0.98, 0.2], [0.19, 1.4, 0.32]], { tris: 520, cell: 0.0046, bone: 'chest' });
const abraza = { armL: [[0.262, 1.12, 0.05], [0.172, 1.07, 0.255]], armR: [[-0.262, 1.12, 0.05], [-0.172, 1.07, 0.255]], dir: [[-0.3, 0.8, 0.5], [0.3, 0.8, 0.5]], palm: [[-1, 0, -0.3], [1, 0, -0.3]], curl: [0.55, 0.55] };
const corona = (B, r = 0.112) => pz(B, 'coronaR', oro, (p) => { const a = atan2(p[0], p[2] + 0.006), R = (hypot(p[0] / r, (p[2] + 0.006) / (r + 0.018)) - 1) * r, y = p[1] - 1.71; return max(abs(R) - 0.0052 - 0.003 * smooth(0.02, 0.012, y), -y, y - 0.03 - 0.045 * max(0, cos(a * 7)) ** 1.3); }, [[-0.16, 1.7, -0.17], [0.16, 1.8, 0.17]], { head: 1, bone: 'head', tris: 460, cell: 0.0042, band: 0.3 });
// Lira de madera dorada contra el costado izquierdo
const lira = (B) => { pz(B, 'lira', oro, (p) => { const q = [p[0] - 0.15, p[1] - 1.2, p[2] - 0.225]; let d = chain([[-0.045, -0.13, 0], [-0.095, -0.02, 0], [-0.075, 0.1, 0], [-0.1, 0.18, 0]], [0.016, 0.013, 0.011, 0.009])(q); d = min(d, chain([[0.045, -0.13, 0], [0.095, -0.02, 0], [0.075, 0.1, 0], [0.1, 0.18, 0]], [0.016, 0.013, 0.011, 0.009])(q)); d = min(d, capsule(q, [-0.095, 0.15, 0], [0.095, 0.15, 0], 0.009)); return smin(d, ellipsoid(q, [0, -0.14, 0], [0.072, 0.034, 0.024]), 0.012); }, [[0.02, 1.0, 0.18], [0.28, 1.42, 0.27]], { tris: 620, cell: 0.0044, bone: 'chest' }); pz(B, 'cuerdas', [0.9, 0.86, 0.74], (p) => { let d = 9; for (let i = -2; i <= 2; i++) d = min(d, capsule(p, [0.15 + i * 0.016, 1.07, 0.225], [0.15 + i * 0.024, 1.35, 0.225], 0.0028)); return d; }, [[0.08, 1.05, 0.21], [0.22, 1.37, 0.24]], { tris: 160, far: 0, cell: 0.0036, bone: 'chest' }); };
const toca = (B) => { pz(B, 'mitra', [0.9, 0.87, 0.8], (p) => { const y = p[1] - 1.69, r = (hypot(p[0] / 0.118, (p[2] + 0.01) / 0.138) - 1) * 0.125; return max(r + 0.02 * smooth(0.03, 0.1, y) - 0.004 * sin(p[1] * 130 + 3 * atan2(p[0], p[2])), -y, y - 0.105 + 1.6 * p[0] * p[0]); }, [[-0.15, 1.68, -0.17], [0.15, 1.81, 0.15]], { head: 1, bone: 'head', tris: 420, cell: 0.0046 }); pz(B, 'lamina', oro, (p) => max(abs((hypot(p[0] / 0.126, (p[2] + 0.01) / 0.146) - 1) * 0.13) - 0.005, abs(p[1] - 1.722) - 0.013, 0.05 - p[2]), [[-0.12, 1.7, 0.04], [0.12, 1.75, 0.16]], { head: 1, bone: 'head', tris: 90, cell: 0.004 }); pz(B, 'pectoral', oro, (p) => { const q = [p[0], p[1] - 1.24, p[2] - 0.137 + 0.3 * abs(p[0]) ** 1.5]; return max(abs(q[0]) - 0.072, abs(q[1]) - 0.076, abs(q[2]) - 0.011) - 0.004 * smooth(0.012, 0.004, hypot(((q[0] + 0.072) % 0.048) - 0.024, ((q[1] + 0.076) % 0.038) - 0.019)); }, [[-0.09, 1.15, 0.09], [0.09, 1.33, 0.17]], { tris: 380, cell: 0.0042, bone: 'torso' }); };
// Nazareno californio: túnica de terciopelo rojo, cíngulo blanco y mocho, con vara dorada rematada en cruz
function nazareno(spec, { alto = 0 } = {}) {
  const B = obra({ ...conHachote, armL: abajoL, smile: 0, ...spec }); tunicaRaso(B, { hem: 0.07, libre: 1 }); pies(B); mangas(B, { t: TELA, r: [0.07, 0.066, 0.058] }); manos(B, { glove: blanco, curl: [0.4, 0.95], dir: [null, conHachote.dir[1]], palm: [[-1, 0, 0], conHachote.palm[1]] }); capuz(B, { t: TELA, ribete: null, alto, pico: 0.09 }); fajin(B, { t: RAW, c: [0.86, 0.85, 0.82], caidas: 0 });
  vara(B, 1, 0.03, 1.78, 0.013, oro, [-0.235, 0.27]); pz(B, 'remate', oro, (p) => { const q = [p[0] + 0.235, p[1] - 1.86, p[2] - 0.27]; return min(sphere(q, [0, -0.07, 0], 0.028), max(abs(q[0]) - 0.011, abs(q[1]) - 0.085, abs(q[2]) - 0.008), max(abs(q[0]) - 0.052, abs(q[1] - 0.024) - 0.011, abs(q[2]) - 0.008)); }, [[-0.3, 1.74, 0.23], [-0.17, 1.97, 0.31]], { tris: 260, cell: 0.004, bone: 'foreR', arm: 1 });
  for (const q of B.pieces) if (/^(vara|remate)$/.test(q.name)) q.bone = 'hips'; return B;
}
const defs = {
  ra_palma: () => hebreo({ seed: 301, ...conPalma(bajoI) }, {}, tallo), ra_palma2: () => hebreo({ seed: 304, woman: 1, ...conPalma(dobladoI) }, { pelo: 'melena' }, tallo),
  ra_olivo: () => hebreo({ seed: 307, ...conRama }, {}, ramita), ra_olivo2: () => hebreo({ seed: 310, woman: 1, ...conRama, paso: 0.02 }, { pelo: 'melena', manto: 0 }, ramita),
  ra_asta: () => hebreo({ seed: 313, s: 0.78, hs: 1.22, ...conPalma(dobladoI) }, {}, (B) => vara(B, 1, 0.5, PALO.y, 0.0145, oro, [TALLO.x, TALLO.z])),
  ra_romano: () => romano({ seed: 317, s: 0.7, hs: 1.28, nino: 1, smile: 0.3 }), ra_romano2: () => romano({ seed: 321, s: 0.68, hs: 1.3, nino: 1, woman: 1, smile: 0.3 }),
  ra_moises: () => hebreo({ seed: 325, s: 0.76, hs: 1.24, smile: 0, ...abraza }, { faja: [0.4, 0.3, 0.2], zap: [0.36, 0.22, 0.12] }, (B) => { barbaBlanca(B); tablas(B); }),
  ra_david: () => hebreo({ seed: 329, s: 0.74, hs: 1.26, armL: [[0.262, 1.12, 0.05], [0.24, 1.2, 0.235]], armR: [[-0.258, 1.125, 0.02], [-0.02, 1.13, 0.245]], dir: [[0, 0.8, 0.5], [0.8, 0.3, 0.3]], palm: [[-1, 0, 0], [0.2, 0, -1]], curl: [0.85, 0.4] }, { pano: 0 }, (B) => { corona(B); lira(B); }),
  ra_sacerdote: () => hebreo({ seed: 333, s: 0.76, hs: 1.24, smile: 0, armL: [[0.262, 1.12, 0.04], [0.13, 1.0, 0.2]], armR: [[-0.262, 1.12, 0.04], [-0.13, 1.02, 0.2]], dir: [[-0.8, 0.1, 0.4], [0.8, 0.1, 0.4]], palm: [[0, -0.2, -1], [0, -0.2, -1]], curl: [0.4, 0.4] }, { pano: 0 }, (B) => { barbaBlanca(B, [0.27, 0.18, 0.11], 1.38); toca(B); }),
  ra_nazareno: () => nazareno({ seed: 337 }), ra_nazareno2: () => nazareno({ seed: 341, armL: [[0.25, 1.12, 0.03], [0.125, 1.075, 0.2]] }),
};
void plata; void agarre;
export const trabajos = Object.fromEntries(Object.entries(defs).map(([n, f]) => [n, () => carve(f(), /asta|nazareno/.test(n) ? 9600 : 8800, [2000, 400, 120])]));
// Pollino gris que va suelto junto a la burra del trono
trabajos.ra_pollino = () => carveBeast('burro', { h: 0.86, w: 0.128, l: 0.74, neck: [0.24, 0.24], head: 0.092, thick: 1.16, muzzle: [-0.19, 0.19], snout: 0.6, ear: [0.95, 3.2, 0.5], bone: 0.036, mane: 1, maneColor: [0.16, 0.14, 0.13], coat: [0.37, 0.34, 0.32], pale: [0.6, 0.57, 0.53], nose: [0.66, 0.62, 0.57] }, 0.0075);
{ const talla = trabajos.ra_pollino; trabajos.ra_pollino = () => { const r = talla(); for (const l of r.lods) for (let i = 0; i < l.band.length; i += 4) l.band[i] = 1; return r; }; } // sin esto el pelo gris brillaría como el metal
