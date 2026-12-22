// Sonidos del Palacio Consistorial hacia 1908, al anochecer. Todo sintetizado; nada es una grabación ni reconstruye un sonido conocido.
// De la campana grande hay peso y boca (927 kg, 1,17 m); su nota (prima ≈ 390 Hz), la campana de cuartos, el modo de dar las
// horas, el vals y el resto del paisaje sonoro son interpretación.
import { pista, nivela, sopla, golpea, ruido, murmullo, azar } from './sonido.js';
import { brisa } from './teatro-sonido.js';
import { HORA } from './palacio-datos.js';
const { sin, exp, max, min, floor, round, PI } = Math, TAU = 2 * PI, mod = (a, n) => ((a % n) + n) % n;

// Compases para acompasar gestos (segundos). Las capas con «compas» van enganchadas al reloj de la obra.
export const VALS = 1.2, VALS_COMPASES = 32; // un compás del vals (tres tiempos) y los de una vuelta
export const PASO = 0.45, ZANCADA = 2 * PASO; // trote corto: un apoyo en diagonal cada PASO
export const TICTAC = 0.5, DESPACHO = 12, PLUMA = [[0.7, 2.1], [3.6, 1.4], [6.1, 2.6], [9.8, 1.3]]; // cuándo rasguea la pluma [inicio, duración] dentro de cada DESPACHO
export const PISADA = 0.6, TEMBLOR = 1 / 12; // pasos en la escalera; una explosión del motor

// ---------- reloj: un minuto de reloj por segundo de animación ----------
export const GOLPE_HORA = 3, RETARDO = 5, GOLPE_CUARTO = 1.1; // entre campanadas; de «en punto» a la primera hora (antes caben los cuatro cuartos)
const EN_PUNTO = mod(60 - HORA[1], 60), PRIMERO = EN_PUNTO + RETARDO;
// hora: campanadas de la última hora en punto; dentro: se está dando; inicio: instante de la primera.
export function golpesEn(t) {
  const s = mod(t - EN_PUNTO, 60), h = floor((HORA[0] * 60 + HORA[1] + t) / 60), hora = mod(h, 12) || 12;
  return { hora, dentro: s < RETARDO + hora * GOLPE_HORA, inicio: t - s + RETARDO };
}
let ahora = 0;
export const ponTiempo = (t) => { ahora = t; }; // el montaje lo llama en cada cuadro, antes de Sonido.actualiza
// La puerta se abre y se cierra en los silencios de la pista, para que no se oiga media campanada.
export const puertaHoras = (t = ahora) => { const s = mod(t - EN_PUNTO, 60), { hora } = golpesEn(t); return s >= RETARDO - 0.5 && s < RETARDO + hora * GOLPE_HORA - 0.6 ? 1 : 0; };

// Parciales de campana afinada: [razón sobre la prima, fuerza, caída en s⁻¹]
const PARCIALES = [[0.5, 0.45, 0.9], [1, 0.8, 1.5], [1.2, 0.7, 1.8], [1.5, 0.3, 2.4], [2, 1, 2.6], [2.5, 0.35, 4], [3, 0.28, 5], [4.1, 0.18, 8]];
function campanada(p, t, prima, { vol = 1, dura = 2.4, rnd }) {
  const { sr, datos } = p, o = round(t * sr), n = floor(dura * sr);
  for (const [r, a, k] of PARCIALES) for (const [df, v] of [[0, 0.72], [0.6 + 0.5 * r, 0.28]]) { // cada parcial doble: el batido del bronce
    const w = (TAU * (prima * r + df)) / sr, fase = rnd() * 0.3;
    for (let i = 0; i < n; i++) { const s = i / sr; datos[(o + i) % datos.length] += vol * a * v * sin(w * i + fase) * exp(-k * s) * min(1, s / 0.004) * min(1, (dura - s) / 0.45); }
  }
  for (let i = 0, a = 0; i < 0.03 * sr; i++) { a += 0.5 * (rnd() * 2 - 1 - a); datos[(o + i) % datos.length] += vol * a * exp(-i / (0.006 * sr)) * min(1, i / 20); } // badajo
}
export function campanaHora() { const p = pista(GOLPE_HORA, 32000); campanada(p, mod(PRIMERO, GOLPE_HORA), 390, { rnd: azar(71) }); return nivela(p, 0.15); }
// Cuartos en la campana aguda: en «y cuarto» uno, «y media» dos, «menos cuarto» tres y en punto los cuatro, antes de la hora.
export function cuartos() {
  const p = pista(60, 16000), rnd = azar(73);
  for (let q = 1; q <= 4; q++) for (let i = 0; i < q; i++) campanada(p, mod(EN_PUNTO + 15 * q, 60) + i * GOLPE_CUARTO, 587, { dura: 2, rnd });
  return nivela(p, 0.05, 0.6);
}

// ---------- calle ----------
function cascabel(p, t, vol, rnd) {
  const { sr, datos } = p, o = round(t * sr), n = floor(0.16 * sr);
  for (const f of [2650, 3420, 4380, 5300]) { const w = (TAU * f * (0.97 + 0.06 * rnd())) / sr; for (let i = 0; i < n; i++) datos[(o + i) % datos.length] += vol * sin(w * i) * exp(-i / (0.028 * sr)) * min(1, i / 30) * min(1, (n - i) / 200); }
}
// Coche de caballos: llantas de hierro sobre los adoquines, cascos al trote corto y cascabeles.
export function cascos() {
  const p = pista(ZANCADA * 16, 22050), rnd = azar(75);
  ruido(p, { grave: 70, agudo: 480, vol: 1, onda: (u) => 0.7 + 0.3 * sin(TAU * 32 * u), rnd }); nivela(p, 0.022);
  for (let i = 0; i < 70; i++) golpea(p, rnd() * ZANCADA * 16, 150 + 250 * rnd(), { vol: 0.04 + 0.09 * rnd(), dura: 0.04, baja: 0.2, piel: 1, rnd }); // traqueteo
  for (let i = 0; i < 32; i++) {
    const t = i * PASO + 0.02, f = i % 2 ? 640 : 540; // pata delantera y la trasera contraria, casi a la vez
    golpea(p, t, f, { vol: 0.34 + 0.08 * rnd(), dura: 0.07, baja: 0.3, piel: 0.9, rnd }); golpea(p, t + 0.028, f * 0.86, { vol: 0.24 + 0.06 * rnd(), dura: 0.06, baja: 0.3, piel: 0.9, rnd });
    for (let k = 0; k < 3; k++) cascabel(p, t + 0.015 + 0.04 * k + 0.02 * rnd(), (0.022 - 0.005 * k) * (0.6 + 0.6 * rnd()), rnd);
  }
  return nivela(p, 0.05);
}
// Automóvil de 1908 al ralentí: explosiones lentas, sordas y desiguales, con algún fallo.
export function motor() {
  const p = pista(6, 16000), rnd = azar(77), n = round(6 / TEMBLOR);
  ruido(p, { grave: 40, agudo: 220, vol: 1, rnd }); nivela(p, 0.012);
  for (let i = 0; i < n; i++) if (i % 29 !== 17) golpea(p, i * TEMBLOR + 0.006 * rnd(), [64, 57, 70, 55][i % 4] * (0.97 + 0.06 * rnd()), { vol: (i % 4 ? 0.3 : 0.44) * (0.8 + 0.3 * rnd()), dura: 0.09, baja: 0.6, piel: 0.45, rnd });
  return nivela(p, 0.07);
}

// ---------- puerto ----------
// Crujido de maroma: tirones que se hacen más seguidos y excitan dos resonancias de la fibra y la madera.
function cruje(p, t, dur, f, vol, rnd) {
  const { sr, datos } = p, o = round(t * sr), n = floor(dur * sr), r = exp((-PI * 70) / sr), c = 2 * r * Math.cos((TAU * f) / sr); let a = 0, b = 0, fase = 0;
  for (let i = 0; i < n; i++) { const u = i / n; fase += (22 + 45 * sin(PI * u) + 8 * rnd()) / sr; let x = 0; if (fase >= 1) { fase -= 1; x = 0.6 + 0.4 * rnd(); } const y = x + c * a - r * r * b; b = a; a = y; datos[(o + i) % datos.length] += y * vol * sin(PI * u) ** 2; }
}
export function mar() {
  const p = pista(16, 22050), rnd = azar(79), ola = (u, n, f) => max(0, sin(TAU * (n * u + f))) ** 3;
  ruido(p, { grave: 60, agudo: 380, vol: 1, onda: (u) => 0.3 + 0.7 * ola(u, 3, 0) + 0.3 * ola(u, 5, 0.4), rnd });
  ruido(p, { grave: 600, agudo: 2600, vol: 0.45, onda: (u) => 0.04 + ola(u, 3, -0.07) ** 3 + 0.5 * ola(u, 5, 0.33) ** 4, rnd }); // rompiente contra la piedra
  for (let i = 0; i < 40; i++) sopla(p, rnd() * 16, 0.03 + 0.05 * rnd(), 240 + 600 * rnd(), { tono: [1], vol: 0.01 + 0.025 * rnd(), ataque: 0.006, cae: 0.06, vibra: 0, desde: 0.72 });
  nivela(p, 0.055); cruje(p, 2.3, 1.1, 430, 0.022, rnd); cruje(p, 3.6, 0.6, 560, 0.015, rnd); cruje(p, 9.4, 1.4, 350, 0.022, rnd); cruje(p, 13.1, 0.8, 610, 0.012, rnd);
  return nivela(p, 0.06);
}
export function gaviotas() {
  const p = pista(23, 22050), { sr, datos } = p, rnd = azar(81);
  const grito = (t, dur, f, vol) => { const o = round(t * sr), n = floor(dur * sr); let fase = 0; for (let i = 0; i < n; i++) { const u = i / n; fase += (TAU * f * (0.78 + 0.34 * sin(PI * u ** 0.55))) / sr; datos[(o + i) % datos.length] += vol * (sin(fase) + 0.65 * sin(2 * fase) + 0.4 * sin(3 * fase) + 0.18 * sin(4 * fase)) * sin(PI * u ** 0.6) * (0.85 + 0.15 * sin((TAU * 38 * i) / sr)); } };
  for (const [t, f, v] of [[1.4, 1150, 1], [11.8, 1320, 0.55], [17.2, 1040, 0.75]]) { grito(t, 0.5, f, 0.3 * v); for (let k = 0; k < 4; k++) grito(t + 0.66 + k * (0.26 - 0.012 * k), 0.17 + 0.02 * rnd(), f * (1.04 - 0.035 * k), 0.22 * v); }
  return nivela(p, 0.035, 0.7);
}
// Sirena de un vapor fondeado lejos: un toque largo y otro corto cada minuto y medio.
export function vapor() {
  const p = pista(90, 11025), rnd = azar(83);
  for (const [t, d] of [[34, 3.2], [38.4, 1.1]]) for (const [f, v] of [[138.6, 0.5], [139.4, 0.3], [174.6, 0.34]]) sopla(p, t, d, f, { tono: [1, 0.6, 0.4, 0.22, 0.12, 0.07], vol: v, ataque: 0.35, cae: 0.7, vibra: 0.002, hz: 4, aire: 0.05, desde: 0.985, rnd });
  return nivela(p, 0.05, 0.4);
}

// ---------- acordeón ----------
// Vals propio en re menor, compuesto para esta maqueta: 32 compases en 3/4, AA'BA''.
//   A  (1-8):   i · i · iv · iv · V7 · V7 · i · i
//   A' (9-16):  i · i · iv · iv · V7/III · V7/III · III · V7
//   B  (17-24): III · III · V7/III · V7/III · VI · iv · V7 · V7 (en fa mayor, y vuelta)
//   A''(25-32): i · i · iv · iv · iiø · V7 · i · i
// Cada compás: [nota MIDI, tiempos]; null = silencio.
const A = [[[69, 1.5], [77, 0.5], [76, 1]], [[74, 2], [69, 1]], [[70, 1], [74, 0.5], [72, 0.5], [70, 1]], [[79, 2], [77, 1]]];
export const MELODIA = [
  ...A, [[76, 1.5], [73, 0.5], [69, 1]], [[70, 1], [69, 1], [67, 1]], [[65, 1], [69, 1], [74, 1]], [[69, 2], [null, 1]],
  ...A, [[79, 1], [76, 0.5], [70, 0.5], [72, 1]], [[76, 1.5], [74, 0.5], [72, 1]], [[77, 2], [72, 1]], [[73, 1], [76, 1], [79, 1]],
  [[81, 1], [79, 0.5], [81, 0.5], [77, 1]], [[72, 2], [77, 1]], [[76, 1], [79, 1], [82, 1]], [[81, 1.5], [79, 1.5]], [[77, 1], [74, 0.5], [77, 0.5], [82, 1]], [[79, 2], [74, 1]], [[73, 1], [74, 0.5], [76, 0.5], [77, 1]], [[76, 2], [null, 1]],
  ...A, [[79, 1], [77, 0.5], [76, 0.5], [74, 1]], [[73, 1.5], [76, 0.5], [69, 1]], [[74, 1], [65, 0.5], [69, 0.5], [74, 1]], [[74, 2], [null, 1]],
];
const Dm = [38, 57, 62, 65], Gm = [43, 58, 62, 67], La7 = [45, 55, 61, 64], Do7 = [36, 58, 64, 67], Fa = [41, 57, 60, 65], Sib = [46, 58, 62, 65], Mi = [40, 55, 58, 62];
const ACORDES = [Dm, Dm, Gm, Gm, La7, La7, Dm, Dm, Dm, Dm, Gm, Gm, Do7, Do7, Fa, La7, Fa, Fa, Do7, Do7, Sib, Gm, La7, La7, Dm, Dm, Gm, Gm, Mi, La7, Dm, Dm];
export function acordeon() {
  const p = pista(VALS * VALS_COMPASES, 22050), rnd = azar(85), t1 = VALS / 3, hz = (m) => 440 * 2 ** ((m - 69) / 12), lengua = [0.8, 0.55, 0.5, 0.3, 0.25, 0.14, 0.1];
  MELODIA.forEach((compas, i) => {
    let t = i * VALS + 0.03;
    for (const [m, d] of compas) { if (m !== null) for (const [k, v] of [[0.997, 0.27], [1.004, 0.23]]) sopla(p, t, d * t1 * 0.9, hz(m) * k, { tono: lengua, vol: v, ataque: 0.03, cae: 0.07, vibra: 0, aire: 0.03, rnd }); t += d * t1; } // dos lengüetas algo desafinadas
    const [bajo, ...voces] = ACORDES[i], o = i * VALS + 0.03;
    sopla(p, o, t1 * 0.75, hz(bajo), { tono: [0.9, 0.7, 0.4, 0.25, 0.12], vol: 0.3, ataque: 0.025, cae: 0.08, vibra: 0, rnd });
    for (let b = 1; b < 3; b++) for (const m of voces) sopla(p, o + b * t1, t1 * 0.45, hz(m), { tono: [0.8, 0.45, 0.35, 0.18, 0.1], vol: b === 1 ? 0.085 : 0.07, ataque: 0.02, cae: 0.06, vibra: 0, rnd });
  });
  return nivela(p, 0.1);
}

// ---------- dentro ----------
// Despacho: reloj de sobremesa, pluma sobre papel y el rumor apagado de la sala.
export function despacho() {
  const p = pista(DESPACHO, 22050), rnd = azar(87), rumor = murmullo(DESPACHO, { voces: 3, semilla: 89 }).datos;
  for (let i = 0; i < p.datos.length; i++) p.datos[i] = 0.07 * rumor[i];
  for (let i = 0; i < DESPACHO / TICTAC; i++) golpea(p, i * TICTAC + 0.01, i % 2 ? 1750 : 2300, { vol: i % 2 ? 0.11 : 0.14, dura: 0.03, baja: 0.1, piel: 0.5, rnd });
  for (const [t0, d] of PLUMA) for (let t = t0; t < t0 + d - 0.12; t += 0.09 + 0.13 * rnd()) { // un trazo cada vez
    const largo = 0.05 + 0.08 * rnd(), o = round(t * p.sr), n = floor(largo * p.sr), v = 0.04 + 0.04 * rnd(); let a = 0, b = 0;
    for (let i = 0; i < n; i++) { const x = rnd() * 2 - 1; a += 0.75 * (x - a); b += 0.3 * (a - b); p.datos[o + i] += (a - b) * v * sin((PI * i) / n) * (0.6 + 0.4 * sin(i * 0.02)); }
  }
  return nivela(p, 0.035);
}
// Caja de escalera: dos personas que suben y bajan sobre el mármol, y voces que se quedan arriba.
export function escalera() {
  const p = pista(PISADA * 24, 22050), rnd = azar(91), voces = murmullo(PISADA * 24, { voces: 6, semilla: 93 }).datos;
  for (let i = 0; i < p.datos.length; i++) p.datos[i] = 0.22 * voces[i];
  for (const [desde, pasos, f, v, cada] of [[0.1, 12, 820, 0.34, PISADA], [8.3, 9, 610, 0.24, PISADA * 1.15]]) for (let i = 0; i < pasos; i++) { const t = desde + i * cada + 0.015 * rnd(); golpea(p, t, f * (0.94 + 0.12 * rnd()), { vol: v * (0.7 + 0.3 * rnd()), dura: 0.05, baja: 0.5, piel: 1.4, rnd }); golpea(p, t + 0.07, f * 0.5, { vol: v * 0.35, dura: 0.06, baja: 0.2, piel: 0.9, rnd }); }
  return nivela(p, 0.04);
}

// El coche y el automóvil se mueven: el montaje muta sus arrays en cada cuadro.
export const sonidos = ({ coche = [-12, 1, 17], auto = [14, 1, 19], ...d } = {}, trote = () => d.trote ?? 1) => [
  { id: 'campana', crea: campanaHora, pos: [-27.9, 22, -7.9], cerca: 60, vol: 0.85, eco: 0.5, compas: true, nivel: puertaHoras },
  { id: 'cuartos', crea: cuartos, pos: [-27.9, 23, -7.9], cerca: 48, vol: 0.6, eco: 0.45, compas: true },
  { id: 'gentío', crea: () => murmullo(12, { voces: 24, semilla: 71 }), pos: [-8, 1.6, 11], cerca: 30, vol: 0.45, eco: 0.2 },
  { id: 'cascos', crea: cascos, pos: coche, cerca: 8, vol: 0.85, eco: 0.2, compas: true, nivel: trote },
  { id: 'motor', crea: motor, pos: auto, cerca: 7, vol: 0.6, eco: 0.12 },
  { id: 'mar', crea: mar, pos: [-30, -1, -38], cerca: 24, vol: 0.85, eco: 0.1 },
  { id: 'gaviotas', crea: gaviotas, pos: [-34, 13, -30], cerca: 34, vol: 0.55, eco: 0.3 },
  { id: 'vapor', crea: vapor, pos: [-50, 3, -52], cerca: 60, vol: 0.4, eco: 0.7 },
  { id: 'acordeón', crea: acordeon, pos: [-27.5, 1.4, 17.6], cerca: 18, vol: 0.65, eco: 0.3, compas: true },
  { id: 'despacho', crea: despacho, pos: [-26, 7.5, -7.8], cerca: 3.5, vol: 0.9, eco: 0.2, compas: true },
  { id: 'escalera', crea: escalera, pos: [0, 4, -14], cerca: 7, vol: 0.8, eco: 0.9 },
  { id: 'brisa', crea: brisa, pos: [0, 24, 0], cerca: 110, vol: 0.4 },
];
