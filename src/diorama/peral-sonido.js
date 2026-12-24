// Sonidos del submarino, sintetizados: motores eléctricos, hélices, aparato de profundidades, bomba, aire, órdenes en voz baja y el mar por arriba.
import { pista, nivela, golpea, ruido, murmullo, azar } from './sonido.js';
import { mar, gaviotas } from './palacio-sonido.js';
import { burbuja } from './agua-sonido.js';
import { EJE, MOTOR, HELICE, APARATO, BOMBA, PURIFICA, LANCHA, VERTICALES, RUEDA } from './peral-datos.js';
const { sin, exp, min, PI, floor } = Math, TAU = 2 * PI;
// Zumbido con varios armónicos que baten despacio: cada frecuencia da vueltas enteras en la pista
const zumba = (seg, tonos, batido, rms, semilla, aire) => () => { const p = pista(seg, 22050), { sr, datos: d } = p; ruido(p, { grave: aire[0], agudo: aire[1], vol: aire[2], rnd: azar(semilla) }); for (const [f0, v] of tonos) { const f = Math.round(f0 * seg) / seg; for (let i = 0; i < d.length; i++) { const t = i / sr; d[i] += v * sin(TAU * f * t) * (0.8 + 0.2 * sin((TAU * batido * t) / seg + f)); } } return nivela(p, rms); };
export const motores = zumba(10, [[52, 0.5], [104, 0.3], [156.2, 0.16], [312.4, 0.07], [624, 0.025]], 3, 0.05, 4201, [90, 700, 0.35]);
export const verticales = zumba(8, [[88, 0.4], [176, 0.2], [352, 0.08]], 5, 0.035, 4207, [200, 1100, 0.3]);
export const helices = () => { const p = pista(10, 22050); ruido(p, { grave: 60, agudo: 380, vol: 0.9, onda: (u) => 0.45 + 0.55 * sin(PI * 32 * u) ** 2, rnd: azar(4211) }); return nivela(p, 0.05); };
export const aparato = () => { const p = pista(9, 32000), r = azar(4217); for (let i = 0; i < 22; i++) { const t = 0.15 + i * 0.4 + 0.05 * r(); golpea(p, t, 1300 + 300 * r(), { vol: 0.2, dura: 0.025, baja: 0.7, piel: 0.8, rnd: r }); if (i % 5 === 0) golpea(p, t + 0.12, 240, { vol: 0.3, dura: 0.07, baja: 0.6, piel: 0.5, rnd: r }); } ruido(p, { grave: 120, agudo: 900, vol: 0.05, rnd: r }); return nivela(p, 0.028); };
export const bomba = () => { const p = pista(8, 22050), r = azar(4219); for (let i = 0; i < 16; i++) { golpea(p, 0.05 + i * 0.5, 120, { vol: 0.5, dura: 0.12, baja: 0.6, piel: 0.5, rnd: r }); golpea(p, 0.28 + i * 0.5, 210, { vol: 0.25, dura: 0.07, baja: 0.6, piel: 0.6, rnd: r }); } ruido(p, { grave: 180, agudo: 1300, vol: 0.35, onda: (u) => 0.3 + 0.7 * sin(PI * 16 * u) ** 2, rnd: r }); return nivela(p, 0.045); };
export const aire = () => { const p = pista(10, 22050), r = azar(4229); ruido(p, { grave: 900, agudo: 4200, vol: 0.5, onda: (u) => 0.12 + 0.88 * sin(PI * 4 * u) ** 6, rnd: r }); for (let i = 0; i < 26; i++) burbuja(p, 0.2 + r() * 9.4, 0.0016 + 0.003 * r(), 0.25 + 0.3 * r()); return nivela(p, 0.026); };
// Fondo de mar sordo, con burbujas que suben y algún crujido del casco
export const hondo = () => { const p = pista(16, 22050), { sr, datos: d } = p, r = azar(4231); ruido(p, { grave: 40, agudo: 240, vol: 0.8, onda: (u) => 0.7 + 0.3 * sin(TAU * 2 * u), rnd: r }); for (let i = 0; i < 40; i++) burbuja(p, 0.2 + r() * 15.4, 0.002 + 0.006 * r(), 0.1 + 0.25 * r() ** 2); for (const t0 of [4.2, 11.6]) { const o = floor(t0 * sr), n = floor(0.8 * sr); let a = 0; for (let i = 0; i < n; i++) { const u = i / n; a += (TAU * (130 - 45 * u)) / sr; d[o + i] += 0.12 * (sin(a) + 0.5 * sin(2.02 * a)) * sin(PI * u) ** 2 * (0.6 + 0.4 * sin(TAU * 23 * (i / sr))); } } return nivela(p, 0.04); };
export const maquina = () => { const p = pista(8, 22050), r = azar(4241); for (let i = 0; i < 24; i++) golpea(p, 0.04 + i / 3, 90 + 20 * (i % 2), { vol: 0.5, dura: 0.14, baja: 0.7, piel: 0.7, rnd: r }); ruido(p, { grave: 300, agudo: 1800, vol: 0.4, onda: (u) => exp(-4 * ((u * 24) % 1)) * min(1, ((u * 24) % 1) * 12), rnd: r }); return nivela(p, 0.04); };
export const voces = () => nivela(murmullo(11, { voces: 3, semilla: 4243 }), 0.024);
const Y = EJE;
export const sonidos = (dato = { proa: 0, popa: 0, bomba: 0 }) => [
  { id: 'motores', crea: motores, pos: [MOTOR.x, Y, 0], cerca: 4, vol: 0.5 }, { id: 'hélices', crea: helices, pos: [HELICE, Y, 0], cerca: 5, vol: 0.5 },
  { id: 'hélice de proa', crea: verticales, pos: [VERTICALES[0], Y - 1, 0], cerca: 3, vol: 0.45, nivel: () => min(1, dato.proa) }, { id: 'hélice de popa', crea: verticales, pos: [VERTICALES[1], Y - 1, 0], cerca: 3, vol: 0.45, nivel: () => min(1, dato.popa) },
  { id: 'aparato', crea: aparato, pos: [APARATO.x, Y + 0.3, APARATO.z], cerca: 2.4, vol: 0.45 }, { id: 'bomba', crea: bomba, pos: [BOMBA.x, Y - 0.3, 0], cerca: 3, vol: 0.45, nivel: () => dato.bomba }, { id: 'aire', crea: aire, pos: [PURIFICA.x, Y, PURIFICA.z], cerca: 2.6, vol: 0.5 },
  { id: 'órdenes', crea: voces, pos: [RUEDA.x - 1, Y + 0.6, 0], cerca: 4, vol: 0.4 }, { id: 'fondo', crea: hondo, pos: [0, Y, 3], cerca: 20, vol: 0.5 },
  { id: 'lancha', crea: maquina, pos: [LANCHA.x, 1, LANCHA.z], cerca: 6, vol: 0.45 }, { id: 'mar', crea: mar, pos: [-6, 0, -3], cerca: 8, vol: 0.4 }, { id: 'gaviotas', crea: gaviotas, pos: [-4, 9, -6], cerca: 9, vol: 0.2 },
];
