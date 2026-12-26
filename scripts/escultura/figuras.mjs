// Figuras del diorama: anatomía, rostro, peinado y paños modelados como campos de distancia. Metros; mira hacia +Z y su
// izquierda es +X. De pie, el suelo es y = 0; sentada, y = 0 es el asiento.
import { capsule, along, ellipsoid, sphere, roundBox, smin, smax, clamp, smooth, mix, noise, cells, fold } from './taller.mjs';
const { sin, cos, abs, min, max, sqrt, atan2, exp, PI } = Math;
const add = (a, b, s = 1) => [a[0] + b[0] * s, a[1] + b[1] * s, a[2] + b[2] * s];
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const norm = (a) => { const l = Math.hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const BONES = ['raiz', 'torso', 'cabeza', 'brazoI', 'antebrazoI', 'brazoD', 'antebrazoD', 'musloI', 'piernaI', 'musloD', 'piernaD'];
export const SKIN = 0, HAIR = 1, TUNIC = 2, MANTLE = 3, RAW = 4;

// ---------- cabeza (origen en su centro) ----------
export function face(q, o) {
  const k1 = noise((o.seed || 1) * 7.3, 2, 5) - 0.5, k2 = noise(4, (o.seed || 1) * 3.7, 1) - 0.5, wide = 1 + 0.1 * k1 + (o.woman ? 0.03 : -0.02);
  const x = abs(q[0]) * wide, y = q[1], z = q[2], f = (o.woman ? 0.9 : 1.05) + 0.12 * k2;
  const p = [x, y, z];
  let d = ellipsoid(p, [0, 0.036, -0.012], [0.073, 0.083, 0.094]);
  d = smin(d, ellipsoid(p, [0, -0.03, 0.03], [0.057, 0.083, 0.06]), 0.035);
  d = smin(d, ellipsoid(p, [0, -0.07, 0.036], [0.047 * f, 0.036, 0.046]), 0.03);
  d = smin(d, sphere(p, [0, -0.095, 0.072], 0.013), 0.026);
  d = smin(d, ellipsoid(p, [0.037, -0.022, 0.059], [0.021, 0.018, 0.02]), 0.022);
  d = smin(d, capsule(p, [0.012, 0.019, 0.087], [0.046, 0.021, 0.066], 0.0075, 0.007), 0.014);
  d = smax(d, -sphere(p, [0.03, 0, 0.099], 0.0155), 0.014);
  d = smin(d, capsule(p, [0, 0.014, 0.087], [0, -0.026 + 0.008 * k2, 0.106 + 0.012 * k1 + (o.woman ? -0.002 : 0.002)], 0.006, 0.0088), 0.011);
  d = smin(d, sphere(p, [0.0088, -0.03, 0.097], 0.0068), 0.006);
  const smile = (o.smile ?? 0.3) * x * 0.35;
  d = smin(d, ellipsoid([x, y - smile, z], [0, -0.0515, 0.0865], [0.02, 0.005, 0.0085]), 0.005);
  d = smin(d, ellipsoid([x, y - smile, z], [0, -0.0622, 0.0855], [0.0165, 0.006, 0.0088]), 0.005);
  if (o.talk) d = smax(d, -ellipsoid(p, [0, -0.058, 0.098], [0.013, 0.0075, 0.014]), 0.003);
  // Ojo con sus párpados
  const eye = sphere(p, [0.0305, 0.001, 0.0715], 0.0135);
  const lid = max(sphere(p, [0.0305, 0.001, 0.0712], 0.0156), -ellipsoid(p, [0.0305, 0, 0.09], [0.0142, 0.0056, 0.024]));
  d = min(smin(d, lid, 0.004), eye);
  // Oreja
  const ear = smax(ellipsoid(p, [0.077, -0.006, -0.006], [0.0085, 0.031, 0.019]), -ellipsoid(p, [0.086, -0.003, 0.002], [0.006, 0.02, 0.01]), 0.005);
  d = smin(d, ear, 0.006);
  if (o.old) d += 0.0014 * sin(y * 420 + x * 60) * smooth(0.045, 0.07, y) + 0.002 * smooth(0.012, 0, abs(x - 0.03 - (y + 0.03) * -0.4)) * smooth(0.02, 0.05, z) * smooth(0, -0.02, y);
  return smin(d, capsule(p, [0, -0.07, -0.014], [0, -0.2, -0.026], o.woman ? 0.043 : 0.052, o.woman ? 0.047 : 0.058), 0.02);
}
const hairlineW = (z) => (z > -0.01 ? mix(-0.03, 0.066, smooth(-0.01, 0.078, z)) : mix(-0.03, -0.075, smooth(-0.01, -0.05, z)));
const hairline = (z) => (z > 0.02 ? mix(-0.012, 0.07, smooth(0.02, 0.066, z)) : mix(-0.012, -0.082, smooth(0.02, -0.055, z)));
function hair(q, o) {
  const [x0, y, z] = q, x = abs(x0), p = [x, y, z];
  const type = o.hair;
  if (type === 'ninguno') return 9;
  let d = ellipsoid(p, [0, 0.038, -0.015], [0.083, 0.09, 0.104]);
  if (d > 0.09) return d - 0.03;
  let line = hairline(z);
  if (type === 'calvo') line = max(line, 0) + (z > -0.02 ? 0.02 : 0), d = max(d, y - 0.045);
  if (type === 'bucles' || type === 'corto' || type === 'calvo') {
    const s = type === 'bucles' ? 48 : 62, a = type === 'bucles' ? 0.017 : 0.0105;
    d += -a * (1 - 1.35 * cells(x0 * s + 5, y * s, z * s)) - 0.002;
    d = smax(d, line - y + 0.012 * noise(x0 * 60, 3, z * 60), 0.012);
  } else {
    // Recogido: ondas peinadas desde la raya
    line = hairlineW(z);
    const strand = sin((y * 0.8 - z * 0.5) * 230 + 5 * noise(x0 * 22, y * 18, z * 18) + x * 90);
    d -= 0.0035 * strand + 0.003 + 0.011 * smooth(0.01, 0.05, x) * smooth(0.085, 0.03, abs(y - 0.02)) - 0.007 * exp(-((x0 / 0.005) ** 2)) * smooth(-0.02, 0.03, z);
    d = smax(d, line + 0.01 - y - 0.012 * smooth(0.01, 0.06, x), 0.01);
    const b = [x0, y - 0.03, z + 0.125], r = sqrt(b[0] * b[0] + b[1] * b[1] + b[2] * b[2]);
    const twist = 0.004 * sin(atan2(b[1], b[0]) * 4 + r * 260);
    d = smin(d, r - 0.043 - twist, 0.018);
    if (type === 'trenza') { const h = y - 0.098 + (z + 0.02) * -0.35, t = Math.hypot(Math.hypot(x0, (z + 0.028) * 0.86) - 0.062, h); d = smin(d, t - 0.013 - 0.0025 * sin(atan2(x0, z) * 14 + h * 150), 0.005); }
  }
  return d;
}
function beard(q, o) {
  const [x0, y, z] = q, x = abs(x0);
  let d = ellipsoid([x, y, z], [0, -0.066, 0.036], [0.062, 0.062 + (o.beardLong || 0), 0.06]);
  if (d > 0.05) return d;
  d -= 0.012 * (1 - 1.3 * cells(x0 * 70, y * 55, z * 70));
  d = smax(d, y + 0.034 - 0.75 * max(0, x - 0.028), 0.01);
  return smax(d, -ellipsoid([x, y, z], [0, -0.057, 0.1], [0.021, 0.0105, 0.03]), 0.006);
}
// Máscara escénica: rostro rígido de boca abierta, cejas altas y peluca con tirabuzones.
function mask(q, o) {
  const x = abs(q[0]), y = q[1], z = q[2], p = [x, y, z], sad = o.mask === 'tragica';
  let d = ellipsoid(p, [0, -0.012, 0.018], [0.086, 0.128, 0.096]);
  const shell = max(d, -(d + 0.012));
  d = max(shell, -z + 0.012);
  d = smin(d, ellipsoid(p, [0.044, -0.03, 0.08], [0.026, 0.022, 0.02]), 0.02);
  d = smin(d, capsule(p, [0, 0.022, 0.102], [0, -0.03, 0.126], 0.009, 0.0145), 0.014);
  const by = sad ? 0.056 : 0.04, bo = sad ? 0.028 : 0.05;
  d = smin(d, capsule(p, [0.012, by, 0.104], [0.056, bo, 0.078], 0.0095, 0.007), 0.01);
  d = smax(d, -ellipsoid(p, [0.036, 0.013, 0.1], [0.0175, 0.0115, 0.05]), 0.005);
  const m = sad ? y + 0.074 + x * x * 9 : y + 0.074 - x * x * 9;
  d = smax(d, -ellipsoid([x, m, z], [0, 0, 0.1], [0.034, sad ? 0.022 : 0.016, 0.06]), 0.006);
  d = smin(d, abs(ellipsoid([x, m, z], [0, 0, 0.094], [0.04, 0.028, 0.05])) + max(0, 0.082 - z) + max(0, abs(z - 0.1) - 0.012) - 0.0035, 0.006);
  return d;
}
function wig(q, o) {
  const [x0, y, z] = q, x = abs(x0), high = o.onkos ?? 0.05;
  let d = ellipsoid([x, y, z], [0, 0.045 + high * 0.35, -0.008 + high * 0.2], [0.104, 0.092 + high * 0.62, 0.114]);
  if (d < 0.05) d -= 0.018 * (1 - 1.3 * cells(x0 * 38, y * 38, z * 38));
  d = smax(d, (z > 0.03 ? mix(-0.02, 0.066, smooth(0.03, 0.08, z)) : -0.09) - y, 0.012);
  for (let i = 0; i < 3; i++) {
    const a = 0.35 + i * 0.62, cx = 0.094 * cos(a * 0.7), cz = 0.052 - i * 0.055, L = 0.13 + 0.02 * i;
    const t = clamp((0.02 - y) / L), u = y * 190 + i;
    d = smin(d, Math.hypot(x - cx - 0.004 * sin(u), z - cz - 0.004 * cos(u), y - (0.02 - t * L)) - 0.0145, 0.008);
  }
  return d;
}

// ---------- manos ----------
export function handFrame(wrist, dir, palm) {
  const y = norm(dir), z = norm(sub(palm, y.map((v) => v * dot(palm, y)))), x = cross(y, z);
  return { o: wrist, x, y, z };
}
export function hand(p, f, side, curl, spread = 0.12) {
  const r = sub(p, f.o), q = [dot(r, f.x) * side, dot(r, f.y), dot(r, f.z)]; // q.y hacia los dedos, q.z hacia la palma
  if (q[0] * q[0] + q[1] * q[1] + q[2] * q[2] > 0.07) return sqrt(q[0] * q[0] + q[1] * q[1] + q[2] * q[2]) - 0.2;
  let d = roundBox(q, [0, 0.05, 0], [0.036, 0.043, 0.0125], 0.012);
  d = smin(d, capsule(q, [0, -0.02, 0], [0, 0.02, 0], 0.025, 0.024), 0.02);
  for (let i = 0; i < 4; i++) {
    const bx = -0.0275 + i * 0.0183, L = [0.036, 0.041, 0.038, 0.029][i], c = clamp(curl + i * 0.05, 0, 1) * 1.55, s = (i - 1.5) * spread;
    const a = [bx, 0.088 - abs(i - 1.2) * 0.003, 0], b = [bx + s * L, a[1] + L * cos(c), L * sin(c)], e = [b[0] + s * L * 0.6, b[1] + L * 0.85 * cos(c * 2.05), b[2] + L * 0.85 * sin(c * 2.05)];
    d = smin(d, min(capsule(q, a, b, 0.0094, 0.0084), capsule(q, b, e, 0.0084, 0.0068)), 0.005);
  }
  const t = clamp(curl) * 0.9, a = [-0.03, 0.024, 0.006], b = [-0.056 + t * 0.02, 0.056, 0.014 + t * 0.018], e = [-0.062 + t * 0.045, 0.086, 0.018 + t * 0.03];
  return smin(d, min(capsule(q, a, b, 0.0125, 0.0098), capsule(q, b, e, 0.0098, 0.0075)), 0.009);
}

// Pliegue limpio y largo, sin grumos: cresta ancha, valle en V.
const pleat = (u, amp) => { const t = abs((((u % 1) + 1) % 1) * 2 - 1); return amp * (1 - 1.7 * t * t * t) - 0.25; };

// ---------- figura completa ----------
// o: { sit, woman, lean, armL:[codo,muñeca], armR, palmL, palmR, curlL, curlR, tunic:{hem,sleeve}, mantle, hood, hair, beard, mask, props }
export function figure(o) {
  const sit = !!o.sit, off = sit ? 0.85 : 0, lean = o.lean || 0, w = o.woman;
  const W = w ? 0.147 : 0.174, hipY = 0.95 - off, cl = cos(lean), sl = sin(lean);
  // paso de coordenadas del torso (Y de pie) al mundo, girando en la cadera
  const world = ([x, y, z]) => { const dy = y - 0.95; return [x, hipY + dy * cl - z * sl, dy * sl + z * cl]; };
  const trunk = (p) => { const y = p[1] - hipY, z = p[2]; return [p[0], 0.95 + y * cl + z * sl, -y * sl + z * cl]; };
  const SL = world([W, 1.384, -0.005]), SR = world([-W, 1.384, -0.005]), head = add(world([0, 1.6, 0.012]), [0, 0, 0.004]);
  const [EL, WL] = o.armL, [ER, WR] = o.armR, T = o.legs || {};
  const spread = T.spread ?? (sit ? (w ? 0.1 : 0.15) : 0.095);
  const leg = (s) => sit
    ? { h: [s * 0.085, 0.1, 0.02], k: [s * spread, 0.115, 0.47], a: [s * spread * 0.95, -0.325, 0.5 + s * (T.shift || 0.02)] }
    : { h: [s * 0.085, 0.93, 0], k: [s * spread, 0.5, 0.015 + s * (T.step || 0) * 0.5], a: [s * spread, 0.085, -0.01 + s * (T.step || 0)] };
  const L = leg(1), R = leg(-1), foot = (a, s) => [[a[0], a[1] - 0.045, a[2] - 0.025], [a[0] + s * 0.03, a[1] - 0.052, a[2] + 0.13]];
  const [hl0, hl1] = foot(L.a, 1), [hr0, hr1] = foot(R.a, -1);
  const tunic = { hem: sit ? -0.29 : 0.12, sleeve: 0.62, belt: true, ...o.tunic };
  const m = o.mantle, scale = o.mask ? 1.1 : 1;

  const bust = (t) => {
    let d = ellipsoid(t, [0, 1.27, 0], [w ? 0.14 : 0.168, 0.2, w ? 0.1 : 0.118]);
    d = smin(d, ellipsoid(t, [0, 1.07, 0.002], [w ? 0.118 : 0.146, 0.17, w ? 0.095 : 0.112]), 0.08);
    d = smin(d, ellipsoid(t, [0, 0.94, -0.012], [0.168, 0.14, 0.125]), 0.07);
    d = smin(d, capsule(t, [-W + 0.03, 1.39, -0.008], [W - 0.03, 1.39, -0.008], 0.048), 0.05);
    d = smin(d, capsule(t, [0, 1.4, -0.01], [0, 1.5, 0], 0.062, 0.045), 0.05);
    if (w) d = smin(d, ellipsoid([abs(t[0]), t[1], t[2]], [0.066, 1.275, 0.078], [0.052, 0.056, 0.05]), 0.03);
    return d;
  };
  const legs = (p, g, k) => {
    const a = min(capsule(p, L.h, L.k, 0.088 + g, 0.058 + g), capsule(p, L.k, L.a, 0.056 + g, 0.04 + g));
    const b = min(capsule(p, R.h, R.k, 0.088 + g, 0.058 + g), capsule(p, R.k, R.a, 0.056 + g, 0.04 + g));
    return smin(a, b, k);
  };
  // Falda: envuelve las piernas y cae con vuelo.
  const skirtCore = (p) => {
    let d = legs(p, sit ? 0.017 : 0.026, sit ? 0.06 : 0.2);
    if (!sit) {
      const t = clamp((0.95 - p[1]) / 0.85), rx = mix(0.165, 0.2, t), rz = mix(0.125, 0.17, t);
      const e = (Math.hypot(p[0] / rx, (p[2] + 0.005) / rz) - 1) * min(rx, rz);
      d = smin(d, max(e, p[1] - 1.0), 0.05);
    } else {
      // la tela puentea las rodillas y cuelga delante
      const c = roundBox(p, [0, 0.085, 0.24], [spread * 0.8, 0.045, 0.22], 0.045);
      const g = roundBox(p, [0, -0.1, 0.455], [spread * 0.8, 0.2, 0.032], 0.03);
      d = smin(d, smin(c, g, 0.05), 0.035);
    }
    return d;
  };
  const skirtFold = (p) => {
    if (sit) {
      const front = smooth(0.36, 0.5, p[2]) * smooth(0.14, 0.06, p[1]);
      const lap = pleat(p[2] * 11 + 16 * p[0] * p[0] * 5 + noise(p[0] * 6, p[2] * 6, o.seed || 1), 0.5 + 0.9 * noise(p[0] * 9, p[2] * 9, 3)), drop = pleat(p[0] * 17 + 0.7 * noise(p[0] * 8, p[1] * 4, o.seed || 1), 0.5 + 0.9 * noise(p[0] * 14, p[1] * 3, 5));
      return mix(0.011 * lap, 0.017 * drop, front);
    }
    const a = atan2(p[0], p[2]), t = clamp((1 - p[1]) / 0.85), k = 1.2 * noise(cos(a) * 2.4 + 5, p[1] * 1.2, sin(a) * 2.4 + (o.seed || 1));
    return mix(0.006, 0.023, t) * pleat((a / (2 * PI)) * 17 + k, 0.55 + 0.9 * noise(cos(a) * 5, p[1] * 1.6, sin(a) * 5 + 3));
  };
  const trunkFold = (t) => {
    const u = t[0] * 17 + 0.9 * (t[1] - 1.1) * t[0] * 12;
    // Arriba la tela cuelga en U de los hombros; abajo cae recta hacia el cinto.
    const down = 0.0125 * pleat(u * 0.75 + 0.35 * noise(t[0] * 5, t[1] * 3, (o.seed || 1) + (t[2] > 0 ? 4 : 9)), 0.75 + 0.4 * noise(t[0] * 12, 1, 3));
    const swag = 0.011 * pleat(t[1] * 13 - 42 * t[0] * t[0], 0.9) * smooth(0.2, 0.1, abs(t[0]));
    const f = mix(down, swag, smooth(1.17, 1.33, t[1]) * smooth(0, 0.06, t[2]));
    return f;
  };
  const belt = 1.09;
  // Bañistas (o.bare): torso y hombros en una sola piel; de cintura abajo, siempre un paño ceñido.
  function torso(p, t) {
    const x = abs(t[0]); let d = bust(t) + 0.004;
    d = smin(d, ellipsoid([x, t[1], t[2]], [0.07, 1.285, 0.088], [0.066, 0.046, 0.03]), 0.028);
    d = smin(d, ellipsoid([x, t[1], t[2]], [0.082, 1.3, -0.092], [0.052, 0.08, 0.026]), 0.03);
    d += 0.006 * exp(-((x / 0.011) ** 2)) * smooth(0.02, 0.07, abs(t[2])) + 0.003 * exp(-(((t[1] - 1.185) / 0.012) ** 2)) * smooth(0.04, 0.08, t[2]) * smooth(0.1, 0.06, x);
    for (const [S, E] of [[SL, EL], [SR, ER]]) { d = smin(d, sphere(p, add(S, [0, -0.012, 0]), 0.058), 0.03); d = smin(d, capsule(p, S, add(S, sub(E, S), 0.6), 0.05, 0.041), 0.03); }
    return smax(d, 0.93 - t[1], 0.01);
  }
  function towel(p, t) {
    let d = smin(bust(t) - 0.015, skirtCore(p) - 0.008 - skirtFold(p) * 0.8, 0.035); const top = 1.005 + 0.02 * t[0], h = t[1] - (sit ? 0.3 * smooth(0.06, 0.2, p[2]) * smooth(0.33, 0.23, p[1]) : 0); // sentados, los muslos no son cintura
    d += 0.034 * smooth(top - 0.13, top - 0.015, h); // ceñida a la cintura
    d -= 0.011 * exp(-(((h - top + 0.02) / 0.016) ** 2)) + 0.006 * exp(-(((h - top + 0.055) / 0.01) ** 2)) * (0.6 + 0.4 * sin(t[0] * 50));
    d = smin(d, max(ellipsoid(t, [0.09, 0.9, 0.125], [0.034, 0.13, 0.02]) - 0.004 * sin(t[0] * 160), 0.0), 0.012); // el pico remetido
    d = smax(d, h - top, 0.008); return smax(d, tunic.hem - p[1] + 0.05 * p[0] * (sit ? 0 : 1), 0.006);
  }
  function dress(p, t) {
    const gather = tunic.belt ? 0.016 * exp(-(((t[1] - belt) / 0.02) ** 2)) - 0.016 * exp(-(((t[1] - belt - 0.055) / 0.04) ** 2)) : 0;
    let d = bust(t) - 0.014 - trunkFold(t) + gather;
    d = smax(d, t[1] - 1.468 + 0.004 * smooth(0.02, 0.1, abs(t[0])) + 0.22 * max(0, t[2]) * 0.3, 0.008);
    const s = skirtCore(p) - 0.006 - skirtFold(p);
    d = smin(d, s, 0.035);
    d = smax(d, tunic.hem - p[1] + 0.006 * sin(p[0] * 40) , 0.006);
    if (tunic.sleeve) for (const [S, E, V] of [[SL, EL, WL], [SR, ER, WR]]) {
      const k = min(tunic.sleeve, 1), end = add(S, sub(E, S), k), a = along(p, S, E);
      let c = capsule(p, add(S, [0, -0.004, 0]), tunic.sleeve > 1 ? E : end, 0.061, 0.064 + 0.014 * k);
      if (c < 0.06) c -= 0.009 * pleat(atan2(p[2] - S[2], p[0] - S[0]) * 2.2 + a * 1.5, 0.8) * smooth(0.1, 0.5, a);
      c = smax(c, (a - k) * 0.27, 0.006);
      if (tunic.sleeve > 1) c = smin(c, smax(capsule(p, E, V, 0.06, 0.066) - 0.007 * fold(along(p, E, V) * 6, p[0] * 9, 3), (along(p, E, V) - 0.86) * 0.25, 0.006), 0.03);
      d = smin(d, c, 0.035);
    }
    return d;
  }
  // Manto: abanico de pliegues que nace del hombro izquierdo, con el borde enrollado sobre el pecho.
  const edge = (x, back) => (m === 'capa' ? 1.5 : mix(back ? 1.2 : 1.03, 1.5, smooth(-0.2, 0.12, x)));
  // Altura sobre el borde superior del manto. Sentados, el manto cubre también los muslos.
  const over = (p, t) => t[1] - edge(t[0], t[2] < 0) - (sit ? 0.3 * smooth(0.1, 0.24, p[2]) : 0);
  function cloak(p, t) {
    if (!m) return 9;
    const long = o.mantleHem ?? (sit ? -0.2 : 0.3);
    let core = smin(bust(t) - 0.02, skirtCore(p) - 0.018, 0.05);
    const cover = o.mantleArm ?? 0.95, aL = along(p, EL, WL);
    const arm = smin(capsule(p, SL, EL, 0.066, 0.064), smax(capsule(p, EL, WL, 0.062, 0.058), (aL - cover) * 0.24, 0.01), 0.03);
    core = smin(core, arm, 0.05);
    if (m === 'capa') core = smin(core, smin(capsule(p, SR, ER, 0.068, 0.066), smax(capsule(p, ER, WR, 0.064, 0.06), (along(p, ER, WR) - 0.8) * 0.24, 0.01), 0.03), 0.05);
    if (core > 0.12) return core - 0.05;
    const qx = t[0] - 0.16, qy = t[1] - 1.47, r = sqrt(qx * qx + qy * qy), a = atan2(-qx, -qy + 0.02);
    const fan = pleat(a * 5.2 + r * 1.1 + 0.5 * noise(r * 3, a * 1.5, (o.seed || 1) + (t[2] > 0 ? 0 : 5)), 0.65 + 0.7 * noise(a * 3, r * 4, 2));
    const low = sit ? smooth(0.12, 0.02, p[1] - 0.12) * smooth(0.12, 0.25, p[2]) : 0;
    let f = mix(0.019 * fan * smooth(0.02, 0.22, r), sit ? skirtFold(p) * 1.25 : 0, low);
    if (!sit) f = mix(f, 0.024 * pleat(a * 6 + p[1] * 2.6 + 0.6 * noise(p[0] * 3, p[1] * 3, 4), 0.7 + 0.6 * noise(p[0] * 5, p[1] * 4, 8)), smooth(0.95, 0.6, t[1]) * 0.65);
    let d = smin(core - 0.01 - f, dress(p, t) - 0.009 - max(f, 0) * 0.6, 0.02);
    const e = over(p, t);
    if (m !== 'capa') {
      d -= 0.026 * exp(-(((e + 0.035) / 0.03) ** 2)) * (1 + 0.25 * sin(t[0] * 60 + t[1] * 40));
      d = smax(d, e * 0.86, 0.012);
    } else d = smax(d, t[1] - 1.49, 0.01);
    return smax(d, long + 0.14 * p[0] * (sit ? 0 : 1) - p[1], 0.008);
  }
  // Caída de tela bajo el antebrazo izquierdo.
  const fallLen = o.fall ?? 0;
  function fallen(p) {
    if (!fallLen) return 9;
    const a = add(EL, sub(WL, EL), 0.1), b = add(EL, sub(WL, EL), 0.8), t = clamp(along(p, a, b)), y = mix(a[1], b[1], t);
    const drop = clamp(y - p[1], 0, fallLen), q = [p[0], p[1] + drop, p[2]];
    const d = capsule(q, a, b, 0.05, 0.046);
    return d > 0.08 ? d - 0.03 : d + 0.014 * smooth(0, 0.2, drop) - 0.013 * fold(t * 3.6 + p[0] * 6, p[1] * 2, 6) * smooth(0, 0.1, drop);
  }
  function veil(p) {
    if (!o.hood) return 9;
    const q = sub(p, head);
    const g = o.hood === 'amplio' ? 0.018 : 0; // velo holgado: no asoma la coronilla
    let d = ellipsoid(q, [0, 0.03 + g * 0.6, -0.022], [0.108 + g * 0.5, 0.112 + g, 0.128 + g * 0.6]);
    d = smin(d, capsule(q, [0, -0.03, -0.05], [0, -0.21, -0.03], 0.098, 0.15), 0.07);
    if (d > 0.08) return d;
    d = smax(d, -ellipsoid(q, [0, -0.02, 0.1], [0.079, 0.115, 0.125]), 0.014);
    d = max(d, -(d + 0.02) * 0 + d);
    const f = fold(atan2(abs(q[0]), q[1] + 0.25) * 9 + q[2] * 12, q[1] * 5, 8);
    return smax(d - 0.008 * f * smooth(0.09, -0.02, q[1]), -0.235 - q[1], 0.01);
  }
  const headLocal = (p) => { const q = sub(p, head); return [q[0] / scale, q[1] / scale, q[2] / scale]; };

  const parts = [];
  const part = (name, tint, bones, c, r, sdf, extra = {}) => parts.push({ name, tint, bones, c, r, sdf, ...extra });
  const mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], dist = (a, b) => Math.hypot(...sub(a, b));
  part('cara', SKIN, 'head', head, 0.24, (p) => { const q = headLocal(p), d = face(q, o); return (o.mask ? smax(d + 0.006, max(q[2] - 0.055, -0.075 - q[1] - 9 * (q[2] < 0.01 ? 1 : 0)), 0.01) : d) * scale; }, { fine: true });
  if (o.mask) {
    part('mascara', RAW, 'head', head, 0.19, (p) => mask(headLocal(p), o) * scale, { fine: true });
    part('peluca', HAIR, 'head', head, 0.27, (p) => wig(headLocal(p), o) * scale, { fine: true });
  } else if (o.hair !== 'ninguno') part('pelo', HAIR, 'head', head, 0.23, (p) => hair(headLocal(p), o), { fine: true });
  if (o.beard) part('barba', HAIR, 'head', head, 0.2, (p) => beard(headLocal(p), o), { fine: true });
  if (w && !o.mask && o.hair !== 'ninguno') part('joyas', RAW, 'head', head, 0.17, (p) => {
    const q = headLocal(p), x = abs(q[0]); // pendientes y cinta del pelo
    const e = min(sphere([x, q[1], q[2]], [0.081, -0.044, 0], 0.0055), sphere([x, q[1], q[2]], [0.081, -0.057, 0], 0.0075));
    const band = Math.hypot(ellipsoid(q, [0, 0.038, -0.015], [0.0985, 0.099, 0.113]), q[1] - 0.074 + (q[2] - 0.05) * 0.5) - 0.0056;
    return min(e, max(band, -0.005 - q[2]));
  }, { fine: true, color: [0.88, 0.62, 0.2] });
  if (o.wreath) part('corona', RAW, 'head', head, 0.17, (p) => {
    const q = headLocal(p), a = atan2(q[0], q[2] + 0.015), r = Math.hypot(q[0] / 0.09, (q[2] + 0.015) / 0.108);
    const y = q[1] - 0.062 - 0.012 * cos(a), leaf = abs(sin(a * 13));
    return Math.hypot((r - 1) * 0.095, y * (0.55 + 0.4 * leaf)) - 0.005 - 0.007 * leaf;
  }, { fine: true, color: o.wreath });
  for (const [s, S, E, V] of [[1, SL, EL, WL], [-1, SR, ER, WR]]) part('brazo' + s, SKIN, s > 0 ? 'armL' : 'armR', E, dist(S, E) + 0.08, (p) => {
    const f = along(p, E, V), thin = sit ? 0.02 * smooth(0.62, 0.4, along(p, S, E)) : 0; // fino bajo la manga
    return smin(capsule(p, S, E, 0.044, 0.038) + thin, capsule(p, E, V, 0.04, 0.026) - 0.005 * smooth(0.5, 0.2, abs(f - 0.28)), 0.02);
  });
  for (const [s, E, V, palm, curl, dir] of [[1, EL, WL, o.palmL, o.curlL, o.dirL], [-1, ER, WR, o.palmR, o.curlR, o.dirR]]) {
    const f = handFrame(V, dir || sub(V, E), palm || [-s, 0, 0]);
    part('mano' + s, SKIN, s > 0 ? 'armL' : 'armR', add(V, f.y, 0.08), 0.15, (p) => hand(p, f, s, curl ?? 0.35), { fine: true, hand: s });
  }
  part('piernas', SKIN, 'legs', mid(L.k, R.k), sit ? 0.62 : 0.6, (p) => {
    const d = legs(p, 0, 0.001), c = min(capsule(p, add(L.k, [0, -0.13, -0.022]), add(L.k, [0, -0.2, -0.02]), 0.046), capsule(p, add(R.k, [0, -0.13, -0.022]), add(R.k, [0, -0.2, -0.02]), 0.046));
    return smin(d, c, 0.03);
  });
  part('pies', o.barefoot ? SKIN : RAW, 'legs', mid(hl1, hr1), 0.4, (p) => {
    const f = (a, b, s) => { let d = smin(capsule(p, a, b, 0.036, 0.034), sphere(p, a, 0.038), 0.02); d = smax(d, p[1] - a[1] - 0.03 - 0.5 * max(0, -(p[2] - a[2] - 0.05)), 0.02); return smax(d, a[1] - 0.036 - p[1], 0.006); };
    return min(f(hl0, hl1), f(hr0, hr1));
  }, { color: o.barefoot ? [1, 1, 1] : o.shoes || [0.42, 0.25, 0.14] });
  if (o.bare) part('torso', SKIN, 'body', world([0, 1.25, 0]), 0.5, (p) => torso(p, trunk(p)));
  part('tunica', TUNIC, 'body', [0, sit ? 0.28 : 0.85, sit ? 0.2 : 0], sit ? 0.85 : 0.98, (p) => (o.bare ? towel : dress)(p, trunk(p)));
  if (m) part('manto', MANTLE, 'mantle', [0, sit ? 0.28 : 0.85, sit ? 0.2 : 0], sit ? 0.85 : 0.98, (p) => cloak(p, trunk(p)));
  if (fallLen) part('caida', MANTLE, 'armL', add(mid(EL, WL), [0, -fallLen / 2, 0]), fallLen / 2 + 0.3, fallen);
  if (o.hood) part('velo', o.hood === 'capucha' ? MANTLE : MANTLE, 'veil', add(head, [0, -0.06, -0.02]), 0.33, veil);
  const J = { hip: [0, hipY, 0], waist: world([0, 1.1, 0]), neck: world([0, 1.47, 0]), head, SL, SR, EL, ER, WL, WR, L, R, world };
  for (const x of o.props?.(J) || []) part(x.name, x.tint ?? RAW, x.bones, x.c, x.r, x.sdf, x);

  const near = [];
  function field(p) {
    let best = 9;
    for (const q of parts) {
      const b = Math.hypot(p[0] - q.c[0], p[1] - q.c[1], p[2] - q.c[2]) - q.r;
      if (b > best) continue;
      const d = max(q.sdf(p), b - 0.02);
      if (d < best) best = d;
    }
    return best;
  }
  function owner(p) {
    let best = 9, who = parts[0];
    for (const q of parts) { if (Math.hypot(p[0] - q.c[0], p[1] - q.c[1], p[2] - q.c[2]) - q.r > 0.02) continue; const d = q.sdf(p); if (d < best) { best = d; who = q; } }
    return who;
  }
  // Reparto de pesos por zonas.
  function weights(q, p) {
    const t = trunk(p), out = new Float32Array(11), up = smooth(0.98, 1.2, t[1]);
    const armW = (S, E, V, a, b, shoulder) => { const s = along(p, S, E), f = smooth(-0.12, 0.14, along(p, E, V)) * (dist(p, E) < 0.1 || along(p, E, V) > 0 ? 1 : 0), k = shoulder * smooth(-0.15, 0.3, s); out[1] += 1 - k; out[a] += k * (1 - f); out[b] += k * f; };
    const legW = (k0) => {
      const side = smooth(-0.05, 0.05, p[0]);
      for (const [g, a, b, s] of [[L, 7, 8, side], [R, 9, 10, 1 - side]]) { const k = clamp(along(p, g.h, g.k) * 1.3) * k0, f = smooth(-0.12, 0.15, along(p, g.k, g.a)) * (along(p, g.h, g.k) > 0.8 ? 1 : 0); out[0] += s * (1 - k); out[a] += s * k * (1 - f); out[b] += s * k * f; }
    };
    if (q.fijo) out[q.fijo] = 1; // herramienta rígida: sigue entera a un solo hueso
    else if (q.bones === 'head') { const k = smooth(-0.17, -0.09, p[1] - head[1]); out[2] = k; out[1] = 1 - k; }
    else if (q.bones === 'veil') { const k = smooth(-0.2, -0.04, p[1] - head[1]); out[2] = k; out[1] = 1 - k; }
    else if (q.bones === 'armL') armW(SL, EL, WL, 3, 4, 1);
    else if (q.bones === 'armR') armW(SR, ER, WR, 5, 6, 1);
    else if (q.bones === 'legs') legW(1);
    else if (q.bones === 'root') out[0] = 1;
    else {
      if (t[1] < 0.98) legW(sit ? 0 : 0.85);
      else { out[0] = 1 - up; out[1] = up; }
      const near = (S, E, V, a, b) => {
        const c = min(capsule(p, S, E, 0.075, 0.07), capsule(p, E, V, 0.07, 0.065)), body = bust(t), k = smooth(0.03, -0.01, c) * smooth(-0.02, 0.05, body) * smooth(-0.1, 0.35, max(along(p, S, E), along(p, E, V) > 0 ? 1 : 0));
        if (k > 0) { for (let i = 0; i < 11; i++) out[i] *= 1 - k; const f = smooth(-0.12, 0.14, along(p, E, V)) * (dist(p, E) < 0.12 || along(p, E, V) > 0 ? 1 : 0); out[a] += k * (1 - f); out[b] += k * f; }
      };
      if (!sit) { near(SL, EL, WL, 3, 4); near(SR, ER, WR, 5, 6); }
      else if (q.name === 'torso') for (const [S, E, a] of [[SL, EL, 3], [SR, ER, 5]]) { const k = smooth(-0.1, 0.45, along(p, S, E)) * smooth(0.03, -0.004, capsule(p, S, E, 0.05, 0.045)) * smooth(-0.03, 0.03, bust(t)); for (let i = 0; i < 11; i++) out[i] *= 1 - k; out[a] += k; }
      else if (q.tint === TUNIC) for (const [S, E, a] of [[SL, EL, 3], [SR, ER, 5]]) {
        // Sentados solo acompaña la manga: el manto y el regazo se quedan quietos y el brazo asoma de ellos.
        const k = smooth(0.05, 0.6, along(p, S, E)) * smooth(0.035, 0, capsule(p, S, E, 0.062, 0.075)) * smooth(-0.02, 0.04, bust(t)) * smooth(0.04, 0.09, skirtCore(p));
        for (let i = 0; i < 11; i++) out[i] *= 1 - k; out[a] += k;
      }
    }
    return out;
  }
  // Color de cada punto: tinte de paleta más matiz pintado.
  function paint(q, p, n) {
    const t = trunk(p), c = [1, 1, 1], tint = [0, 0, 0, 0];
    let kind = q.tint, band = 9, sash = 9;
    const lit = clamp(0.93 + 0.1 * noise(p[0] * 30, p[1] * 30, p[2] * 30) + 0.05 * n[1], 0, 1);
    if (q.color) { const k = q.color; c[0] = k[0]; c[1] = k[1]; c[2] = k[2]; }
    if (q.name === 'mascara') { const h = headLocal(p); const k = o.maskColor || [0.93, 0.82, 0.66]; for (let i = 0; i < 3; i++) c[i] = k[i]; if (ellipsoid([abs(h[0]), h[1], h[2]], [0.036, 0.013, 0.1], [0.0195, 0.0135, 0.05]) < 0 || ellipsoid([abs(h[0]), h[1], h[2]], [0, -0.012, 0.018], [0.086, 0.128, 0.096]) < -0.007) c.fill(0.12); }
    if (q.name === 'cara' && o.mask) c.fill(0.35);
    if (q.name === 'tunica') {
      band = min(o.trim ? abs(p[1] - tunic.hem - 0.036) / 0.016 : 9, o.clavus && t[2] > -0.05 ? max(abs(abs(t[0]) - 0.07) / 0.017, smooth(1.0, 0.9, t[1]) * 9) : 9);
      sash = tunic.belt && !o.bare && abs(t[2]) < 0.17 ? abs(t[1] - belt - (o.sash ? 0.02 : 0)) / (o.sash ? 0.04 : 0.013) : 9;
    }
    if ((q.name === 'manto' || q.name === 'caida') && o.border) {
      const e = over(p, t), l = p[1] - (o.mantleHem ?? (sit ? -0.2 : 0.3)) - 0.14 * p[0] * (sit ? 0 : 1);
      band = min(m !== 'capa' && q.name === 'manto' ? abs(e + 0.04) / 0.018 : 9, abs(l - 0.05) / 0.021);
    }
    if (kind < 4) tint[kind] = 1;
    for (let i = 0; i < 3; i++) c[i] *= lit;
    return { c, tint, kind, band: clamp(band / 4), sash: clamp(sash / 4) };
  }
  const box = [-0.62, sit ? -0.42 : -0.02, sit ? -0.3 : -0.42, 0.62, sit ? 0.76 : 1.62, sit ? 0.82 : 0.62];
  return { field, owner, weights, paint, parts, joints: J, box: o.box || box, sit };
}

// Funde un barrido de tubo para accesorios.
export const tube = (pts, r) => (p) => { let d = 9; for (let i = 0; i + 1 < pts.length; i++) d = min(d, capsule(p, pts[i], pts[i + 1], Array.isArray(r) ? r[i] : r, Array.isArray(r) ? r[i + 1] : r)); return d; };
export const V = { add, sub, norm, cross, dot };
