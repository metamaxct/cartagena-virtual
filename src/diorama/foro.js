// Montaje del Foro y el Augusteum: arquitectura, gentío, mercado, ceremonia y curia en sesión.
import * as T from '../../vendor/three.module.js';
import { unpack } from './piezas.js';
import { dice } from './obra.js';
import { Bandada, Actor, Camino, materialFigura, PIEL, PELO, TELAS, paraMultitud, materialMultitud } from './reparto.js';
import { Humo } from './humo.js';
import { sonidos } from './foro-sonido.js';
import { construir, materiales } from './foro-obra.js';
import { medidas as M, contorno, macizo, piso, salas, vistas, ficha, paseos, libre } from './foro-datos.js';

const { sin, cos, PI, max, min, atan2 } = Math, H = PI / 2, suave = T.MathUtils.smoothstep, mezcla = T.MathUtils.lerp;
export const recursos = './assets/dioramas/foro.bin.gz';
const TALLADAS = { capitel: ['tallaCapitel', [8, 30]], roleo: ['tallaCapitel', [9, 30], { sombra: false }], guirnalda: ['tallaMarmol', [9, 30], { sombra: false }], antefija: ['tallaBarro', [5, 22], { sombra: false }], antefija2: ['tallaBarro', [5, 22], { sombra: false }], victoria: ['tallaDorada', [9, 36]], ecuestre: ['tallaBronce', [12, 42], { radio: 2.4 }], cipres: ['tallaCipres', [18, 62], { radio: 4 }], laurel: ['tallaLaurel', [16, 50], { radio: 3 }], olivo: ['tallaOlivo', [18, 62], { radio: 4 }], mata: ['tallaMata', [18, 62], { radio: 2 }] };

export async function crear({ nivel, leer, avisar }) {
  const uT = { value: 0 }, escena = new T.Group(), soltar = [], rnd = dice(715), bandadas = [], actores = [], lod = { alta: 1, media: 0.62, ligera: 0.36 }[nivel], abierta = Object.fromEntries(Object.entries(salas).map(([k, s]) => [k, { ...s, abierta: false }]));
  avisar('Desembalando las figuras…'); const tallas = unpack(await leer(recursos)); await respiro();
  avisar('Levantando el foro…'); const mats = materiales(uT), { piezas, puestos, cubiertas, fuera } = construir(mats, escena, { nivel }); soltar.push(...fuera); for (const g of Object.values(cubiertas)) escena.add(g); await respiro();

  // Piezas talladas: relieves, bronces, árboles y estatuas de mármol
  const repetir = (clave, lista, mat, lim, op) => { if (!lista?.length) return; const b = new Bandada(tallas.get(clave), mat, lista, lim, op); bandadas.push(b); escena.add(...b.mallas); return b; };
  for (const [k, l] of Object.entries(piezas)) {
    if (TALLADAS[k]) { const [m, lim, op] = TALLADAS[k]; repetir(k === 'laurel' ? 'cipres' : k, l, mats[m], lim, op || {}); continue; }
    const j = tallas.get(k)[0].userData.joints, c = k[0] === 'm' ? 0xe6d9c0 : 0xdccdb1, m = materialFigura(j, { piel: c, pelo: c, tela: c, manto: c, orla: 0xd6c6a8, cinto: 0xd6c6a8, opciones: { strokes: 1.1, tone: 0.42, veins: 0.3, grime: 0.55, rough: 0.5, key: 'piedra', fragmentColor: 'base=vPiel*(.8+.2*vDet.r);' } });
    m.userData.uniforms.uRostro.value.set(0, 0); m.userData.uniforms.uCara.value.w = 0.0001; repetir(k, l, m, [9, 40], {}); soltar.push(m);
  }

  // ---------- gentío ----------
  avisar('Llenando la plaza…'); await respiro();
  const grupos = {}, pon = (talla, x, y, z, giro, op = {}) => (grupos[talla] ||= []).push({ x, y, z, giro, ...op });
  const HOMBRES = ['p_palio', 'p_obrero', 'p_palio', 'p_viejo', 'e_togado'], MUJERES = ['p_senora', 'p_senora', 'p_cantaro'], uno = (l) => l[Math.floor(rnd() * l.length * 0.9999)], alguien = () => (rnd() < 0.6 ? uno(HOMBRES) : uno(MUJERES)), densidad = { alta: 1, media: 0.7, ligera: 0.42 }[nivel];
  const corro = (x, z, n, r = 0.72, tallasDe) => { const a0 = rnd(0, 6); for (let i = 0; i < n; i++) { const a = a0 + (i * 2 * PI) / n + rnd(-0.2, 0.2), X = x + r * sin(a), Z = z + r * cos(a); pon(tallasDe ? tallasDe[i % tallasDe.length] : alguien(), X, piso(X, Z), Z, a + PI + rnd(-0.25, 0.25)); } };
  for (const [x, z, n] of [[-11.5, 34, 3], [4.6, 37.5, 2], [-3.8, 44.5, 4], [11.7, 44, 3], [6.2, 52.5, 2], [-6.8, 53.8, 3], [-12, 66, 2], [5.4, 62.6, 3], [-3.4, 66.2, 2], [12.4, 65.4, 3], [2.2, 74.6, 2], [-1.8, 32.2, 2], [-21.4, 40, 2], [-21, 57, 3], [21.4, 46, 2], [21.2, 66, 3], [-10.6, 18.5, 3], [10.4, 20, 2], [-5.2, -3.4, 2], [4.6, -4.4, 3], [-8.4, -7.6, 2], [46.4, 88.2, 2], [51.8, 95.8, 3], [41.6, 98, 2], [57, 91, 2], [35.7, 114, 3], [35.4, 119, 2]]) if (rnd() < densidad + 0.15) corro(x, z, n);
  // Público de la ceremonia: abajo, en semicírculo ante el monumento
  for (let f = 0; f < 3; f++) { const n = Math.round((9 + f * 3) * densidad); for (let i = 0; i < n; i++) { const a = -1.05 + (2.1 * (i + 0.5)) / n + rnd(-0.05, 0.05), r = 6.6 + f * 1.05 + rnd(-0.15, 0.2), x = r * sin(a) * 1.25, z = 8.4 + r * cos(a); if (Math.abs(x - 3.6) < 1.5 && z < 14.6) continue; pon(f ? alguien() : uno(['e_togado', 'p_palio', 'p_senora']), x, piso(x, z), z, atan2(-x, 8.4 - z)); } }
  // Compradores delante de cada puesto y clientes en las tabernas
  const delante = (p, dx, dz) => [p.x + dx * cos(p.yaw) + dz * sin(p.yaw), p.z - dx * sin(p.yaw) + dz * cos(p.yaw)];
  for (const p of puestos) for (let i = 0; i < 3; i++) { if (rnd() > densidad + 0.1) continue; const [x, z] = delante(p, -0.9 + i * 0.9 + rnd(-0.15, 0.15), 1.25 + rnd(0, 0.5)); pon(alguien(), x, 0, z, p.yaw + PI + rnd(-0.4, 0.4)); }
  for (let i = 0; i < 7; i++) if (i !== 3) { const x = -(-17.78 + (i + 0.5) * 5.08); if (rnd() < densidad + 0.2) pon(alguien(), x + 0.8 + rnd(-0.6, 0.6), 0, 82.9, rnd(-0.4, 0.4)); if (rnd() < 0.7) pon('p_obrero', x + 0.6, 0.12, 85.3, PI + rnd(-0.3, 0.3)); }
  // Decuriones sentados y de pie en la curia
  const C = M.curia, zc = (C.n + C.s) / 2; for (const s of [-1, 1]) for (const f of [0, 1]) for (let i = 0; i < 6; i++) { if (rnd() > 0.92) continue; const x = C.aula[0] + 6 - 2.05 + i * 0.82; pon(uno(['c_togado', 'c_togado', 'c_anciano', 'c_manto']), x, C.y + 0.49, zc + s * ((C.s - C.n) / 2 - 0.55 - f * 0.95), s > 0 ? PI : 0, { clase: 'proedria', mira: [29.5, zc] }); }
  // Los que van de un lado a otro: el paso lo mueve la tarjeta gráfica y el camino, cada cuadro
  const andantes = {}, anda = (talla, camino, v, s0) => (andantes[talla] ||= []).push({ camino, v, s0, giro: 0, x: 0, y: 0, z: 0 });
  for (const r of paseos(dice(88), Math.round(64 * densidad))) anda(alguien(), new Camino(r, true), rnd(0.62, 1.05), rnd(0, 90));
  const E = M.escaleras, xe = (E.x0 + E.x1) / 2, sube = (s, x, op) => [[s * 12.3, 0, 29], [s * 12.3, M.media.y, 25.5], [s * xe, M.media.y, 1], [s * xe, M.media.y, 0.1], [s * xe, M.alta.y, -E.pasos * E.huella], [s * x, M.alta.y, op]];
  for (const s of [-1, 1]) for (let i = 0; i < Math.round(5 * densidad); i++) anda(alguien(), new Camino([[s * (4 + 2 * i), 0, 31 + i], ...sube(s, 9.5, -11 - i * 1.2)]), rnd(0.55, 0.85), rnd(0, 90));
  for (const s of [-1, 1]) for (let i = 0; i < Math.round(6 * densidad); i++) { const x = s * (19.6 + 0.62 * i); anda(alguien(), new Camino([[x, 0.185, 30.5 + rnd(0, 3)], [x, 0.185, 81 - rnd(0, 3)]]), rnd(0.6, 0.95), rnd(0, 90)); }
  { const A = M.augusteum, g = 7.4; for (let i = 0; i < Math.round(6 * densidad); i++) { const k = g + 0.28 * (i % 3) - 0.3; anda(alguien(), new Camino([[A.x - k, 0.12, 110], [A.x - k, 0.12, 82], [A.x + k, 0.12, 82], [A.x + k, 0.12, 110]]), rnd(0.55, 0.85), rnd(0, 90)); } }
  const reloj = [], qu = new T.Quaternion(), eu = new T.Euler(), v3 = new T.Vector3(), e3 = new T.Vector3();
  for (const [lista0, mueve] of [[grupos, false], [andantes, true]]) for (const [k, lista] of Object.entries(lista0)) {
    const lods = tallas.get(k), j = lods[0].userData.joints, n = lista.length, mujer = k === 'p_senora' || k === 'p_cantaro'; paraMultitud(lods);
    const F = (s) => new Float32Array(n * s), piel = F(4), pelo = F(3), tela = F(4), manto = F(4), orla = F(4), c = new T.Color(), escalas = [];
    const matrices = lista.map((a, i) => {
      const clase = a.clase || (k === 'e_togado' || k === 'c_togado' ? 'proedria' : k === 'p_obrero' || k === 'p_cantaro' ? uno(['media', 'summa']) : uno(['ima', 'ima', 'media'])), t = uno(TELAS[clase]), v = () => rnd(0.88, 1.1);
      c.set(PIEL[Math.floor(rnd() * 5.99)]).multiplyScalar(rnd(0.94, 1.06) * (mujer ? 1.06 : 1)).toArray(piel, i * 4); c.set(k.endsWith('viejo') || k.endsWith('anciano') ? 0xb8b2a6 : PELO[Math.floor(rnd() * 5.2)]).toArray(pelo, i * 3); c.set(k === 'p_obrero' ? uno([0xb5623a, 0xc99b5b, 0x6d7a5a, 0x5d7480, 0xd8c4a0, 0xa8492b]) : t[0]).multiplyScalar(v()).toArray(tela, i * 4); c.set(k.endsWith('togado') && rnd() < 0.75 ? 0xf3e8d2 : t[1]).multiplyScalar(v()).toArray(manto, i * 4); c.set(t[2]).toArray(orla, i * 4);
      const mira = a.mira ? atan2(sin(atan2(a.mira[0] - a.x, a.mira[1] - a.z) - a.giro), cos(atan2(a.mira[0] - a.x, a.mira[1] - a.z) - a.giro)) : rnd(-0.25, 0.25); piel[i * 4 + 3] = rnd(); orla[i * 4 + 3] = max(-0.6, min(0.6, mira * 0.7));
      const s = rnd(0.95, 1.05) * (mujer ? 0.95 : 1); escalas.push(s); if (mueve) { tela[i * 4 + 3] = a.v; manto[i * 4 + 3] = a.s0 * 4.4; }
      return new T.Matrix4().compose(v3.set(a.x, a.y, a.z), qu.setFromEuler(eu.set(0, a.giro + (a.mira ? mira * 0.25 : 0), 0)), e3.set(s, s, s));
    });
    const m = materialMultitud(j, { uT, mujer, andante: true }); soltar.push(m);
    const b = repetir(k, matrices, m, [6.5, 24], { radio: 1.05, alto: k[0] === 'c' ? 0.35 : 0.9, movil: mueve, extra: { iPiel: { size: 4, data: piel }, iPelo: { size: 3, data: pelo }, iTela: { size: 4, data: tela }, iManto: { size: 4, data: manto }, iOrla: { size: 4, data: orla } } });
    if (mueve) reloj.push((t) => lista.forEach((a, i) => { const g = a.camino.en(a.s0 + t * a.v, v3); let d = g - (a.rumbo ?? g); d = atan2(sin(d), cos(d)); a.rumbo = (a.rumbo ?? g) + d * (a.t0 === undefined ? 1 : 1 - Math.exp(-max(0, t - a.t0) * 5)); a.t0 = t; matrices[i].compose(v3, qu.setFromEuler(eu.set(0, a.rumbo, 0)), e3.setScalar(escalas[i])); }));
  }

  // ---------- personajes principales ----------
  avisar('Empieza la ceremonia…'); await respiro();
  const entra = (nombre, colores, gesto, sitio, escala = 1) => { const a = new Actor(tallas.get(nombre), colores, gesto); if (sitio) { a.g.position.set(sitio[0], sitio[1], sitio[2]); a.g.rotation.y = sitio[3] || 0; } a.g.scale.setScalar(escala); actores.push(a); escena.add(a.g); return a; };
  const osc = (t, w, f = 0) => sin(t * w + f), pulso = (t, a, b, r = 0.8) => suave(t, a, a + r) - suave(t, b - r, b), CICLO = 40, yp = M.media.y + M.pi.h;
  const alma = (a, t, f, k = 1) => { a.gira('torso', 0.02 * osc(t, 0.8, f), 0.07 * k * osc(t, 0.37, f), 0.015 * osc(t, 0.5, f)); a.gira('cabeza', 0.05 * osc(t, 0.9, f), 0.25 * k * osc(t, 0.31, f), 0.03 * osc(t, 0.6, f)); a.anda(0, 0); };
  // Libación: alza la pátera, la inclina sobre el fuego y vuelve a orar.
  entra('sacerdote', { pelo: 0x8d877e, tela: 0xf3e8d2, manto: 0xf4ead6, orla: 0x8c1f3b }, (a, t) => { const u = t % CICLO, vierte = pulso(u, 6, 13, 1.6) + pulso(u, 26, 33, 1.6), ora = pulso(u, 15, 24, 1.6); alma(a, t, 0, 0.4); a.gira('brazoD', -0.45 * vierte - 0.75 * ora, 0, 0.12 * ora); a.gira('antebrazoD', 0.18 * vierte - 0.35 * ora, 0, 0.75 * vierte); a.gira('brazoI', -0.5 * ora, 0, -0.1 * ora); a.gira('torso', 0.12 * vierte - 0.06 * ora, 0.05 * osc(t, 0.4), 0); a.gira('cabeza', 0.22 * vierte - 0.28 * ora, 0.06 * osc(t, 0.5), 0); }, [-0.98, yp, 8.0, 0.95], 1.02);
  entra('camilo', { pelo: PELO[1], tela: 0xf4ead6, orla: 0x8c1f3b, cinto: 0xd9a441 }, (a, t) => { alma(a, t, 1, 0.5); a.gira('brazoD', -0.1 * pulso(t % CICLO, 3, 8, 1.2)); a.gira('brazoI', -0.1 * pulso(t % CICLO, 3, 8, 1.2)); }, [1.12, yp, 8.1, -1.05], 0.84);
  entra('flautista', { pelo: PELO[3], tela: 0xd9a24c, orla: 0x8c2f22, cinto: 0x8c2f22 }, (a, t) => { a.gira('torso', 0.05 * osc(t, 1.2), 0.12 * osc(t, 0.6), 0.03 * osc(t, 1.2)); a.gira('cabeza', 0.05 * osc(t, 2.4), 0, 0); a.gira('antebrazoD', 0.03 * osc(t, 9)); a.gira('antebrazoI', 0.03 * osc(t, 8, 1)); a.anda(t * 1.2, 0.14, 0.5); }, [-2.2, yp, 7.3, 0.6]);
  for (const s of [-1, 1]) entra('augustal', { pelo: PELO[s > 0 ? 0 : 5], tela: 0xf1e6cf, manto: s > 0 ? 0xf3e8d2 : 0x7c1f45, orla: 0xd9a441 }, (a, t) => alma(a, t, s * 2, 0.6), [s > 0 ? 2.5 : -3.3, yp, s > 0 ? 7.2 : 6.7, -s * 0.5]);
  const bestia = (a, t, k, v = 0) => { const s = sin(k), c2 = cos(k), A = v ? 0.38 : 0; a.gira('brazoI', -A * s); a.gira('brazoD', A * s); a.gira('musloI', A * s); a.gira('musloD', -A * s); a.gira('antebrazoI', 0.5 * A * max(0, c2) * 2); a.gira('antebrazoD', 0.5 * A * max(0, -c2) * 2); a.gira('piernaI', 0.6 * A * max(0, -c2)); a.gira('piernaD', 0.6 * A * max(0, c2)); };
  entra('toro', { }, (a, t) => { bestia(a, t, 0); a.gira('cabeza', 0.16 * osc(t, 0.5) + 0.12 * pulso(t % 11, 3, 6), 0.18 * osc(t, 0.33), 0.04 * osc(t, 0.9)); }, [4.15, M.media.y, 12.9, -1.35]);
  entra('vendedor', { pelo: PELO[0], tela: 0x9b2d27, cinto: 0xe8d8b0 }, (a, t) => alma(a, t, 4, 0.7), [2.45, M.media.y, 13.9, 0.9]);
  // Mercado: vendedores que pregonan y ofrecen
  puestos.forEach((p, i) => { if (nivel === 'ligera' && i % 2) return; const [x, z] = delante(p, i % 2 ? 0.35 : -0.3, -0.78), mujer = i % 3 === 1; entra(mujer ? 'mercadera' : 'mercader', { pelo: PELO[i % 5], piel: PIEL[(i * 2) % 6], tela: [0xc99b5b, 0x4d7470, 0xb5552c, 0xe2cfa4, 0x7a5a78, 0x8c9a5a][i % 6], cinto: 0x6a3a22, orla: 0xe0c080, mujer }, (a, t) => { const u = (t + i * 3.7) % 14, llama = pulso(u, 1, 6, 0.7), of = pulso(u, 7.5, 12, 0.9); alma(a, t, i, 1); a.gira('brazoD', -0.75 * llama - 0.15 * of + 0.12 * llama * osc(t, 4), 0, -0.3 * llama); a.gira('antebrazoD', -0.45 * llama + 0.15 * of * osc(t, 2.2), 0.1 * osc(t, 1.4) * of, 0); a.gira('brazoI', -0.25 * of, 0, 0.12 * of * osc(t, 1.7)); a.gira('torso', 0.07 * of, 0.25 * osc(t, 0.5, i), 0); a.gira('cabeza', -0.1 * llama, 0.4 * osc(t, 0.45, i), 0.04 * osc(t, 1.9)); }, [x, 0, z, p.yaw]); });
  const caminar = (nombre, colores, camino, v, s0, { brazos = 1, falda = 0.55, escala = 1, animal } = {}) => entra(nombre, colores, (a, t) => { const g = camino.en(s0 + t * v, a.g.position), d = g - (a.r ?? g); a.r = (a.r ?? g) + atan2(sin(d), cos(d)) * (a.t0 === undefined ? 1 : 1 - Math.exp(-max(0, t - a.t0) * 4)); a.t0 = t; a.g.rotation.y = a.r; const k = ((t * v + s0) * 4.4) / escala; if (animal) { bestia(a, t, k, v); a.gira('cabeza', 0.05 * sin(2 * k), 0.12 * osc(t, 0.5, s0), 0); return; } a.anda(k, 0.75, falda); if (brazos) { a.gira('brazoD', 0.4 * sin(k) * brazos); a.gira('brazoI', -0.06 * sin(k)); } a.gira('torso', 0.03, 0.06 * sin(k), 0); a.gira('cabeza', 0.03 * osc(t, 0.9, s0), 0.3 * osc(t, 0.4, s0), 0); }, null, escala);
  // El duunviro con sus dos lictores
  const ronda = new Camino([[-4.5, 0, 34.5], [-4.6, 0, 50], [-4.2, 0, 60.5], [0, 0, 63.6], [4.2, 0, 60.4], [4.5, 0, 50], [4.4, 0, 34.5]], true); caminar('lictor', { pelo: PELO[0], tela: 0xe8d8b8, manto: 0x8c2323, orla: 0xd9a441 }, ronda, 0.72, 14.4, { brazos: 0.4, falda: 0.8 }); caminar('lictor', { pelo: PELO[3], piel: PIEL[2], tela: 0xe8d8b8, manto: 0x8c2323, orla: 0xd9a441 }, ronda, 0.72, 12.9, { brazos: 0.4, falda: 0.8 }); caminar('orador', { pelo: PELO[5], tela: 0xf4ead6, manto: 0xf4ead6, orla: 0x7a1a3a }, ronda, 0.72, 11.1, { brazos: 0 });
  // Acarreo: asno con su arriero, porteadores, aguador, un perro y dos niños
  const asno = [0, 0.4, 0], recua = new Camino([[-15.2, 0, 32.5], [-15.2, 0, 74.4], [0.6, 0, 76.3], [15.2, 0, 74.6], [15.2, 0, 32.5]]); { const b = caminar('burro', {}, recua, 0.62, 47, { animal: 1 }); reloj.push(() => { asno[0] = b.g.position.x; asno[2] = b.g.position.z; }); } caminar('aguador', { pelo: PELO[4], piel: PIEL[4], tela: 0xc8a06a }, recua, 0.62, 48.9, { brazos: 0, falda: 1 });
  caminar('porteador', { pelo: PELO[0], piel: PIEL[4], tela: 0xa9673c, cinto: 0x4a3020 }, new Camino([[-1.6, 0, 82.2], [-1.6, 0, 70], [-7.4, 0, 66.6], [-13.5, 0, 70.5], [-15, 0, 82]], true), 0.8, 4, { brazos: 0, falda: 1 }); caminar('porteador', { pelo: PELO[2], tela: 0x6d7a5a, cinto: 0x4a3020 }, new Camino([[3.1, 0, 82], [3.2, 0, 69.5], [10.4, 0, 67.6], [15.6, 0, 72], [15.6, 0, 82]], true), 0.78, 20, { brazos: 0, falda: 1 });
  caminar('perro', {}, new Camino([[-2.4, 0, 76.2], [-9, 0, 75.4], [-6.4, 0, 69.2], [1.4, 0, 68.6], [4.4, 0, 75.2]], true), 1.15, 3, { animal: 1, escala: 1 });
  const bola = new T.Mesh(new T.SphereGeometry(0.085, 14, 10), new T.MeshStandardMaterial({ color: 0x9b2f22, roughness: 0.8 })); soltar.push(bola.material); bola.castShadow = true; escena.add(bola); { const A = [-9.9, 48.2], B = [-6.7, 49.6], g = atan2(B[0] - A[0], B[1] - A[1]); for (const [q, P, f] of [[0, A, g], [1, B, g + PI]]) entra('p_chico', { pelo: PELO[q + 1], tela: q ? 0x5d7480 : 0xc7762f, cinto: 0x6a3a22 }, (a, t) => { const u = ((t / 1.7 + q) % 2) , lanza = pulso(u, 0, 0.55, 0.22), espera = pulso(u, 0.7, 1.9, 0.3); a.gira('brazoD', -1.2 * lanza - 0.9 * espera); a.gira('brazoI', -0.5 * lanza - 0.95 * espera); a.gira('antebrazoD', -0.3 * espera); a.gira('torso', 0.18 * lanza, 0, 0); a.gira('cabeza', -0.12, 0, 0); a.anda(t * 5, 0.25); a.g.position.y = 0.09 * max(0, sin(u * PI * 2)) * espera; }, [P[0], 0, P[1], f], 0.72);
    reloj.push((t) => { const u = (t / 1.7) % 2, s = u < 1 ? u : 2 - u, w = u % 1; bola.position.set(mezcla(A[0] + 0.35, B[0] - 0.35, s), 0.95 + 1.35 * 4 * w * (1 - w) * 0.8, mezcla(A[1] + 0.15, B[1] - 0.15, s)); }); }
  // Curia: un orador ante la asamblea y el escriba que toma nota
  entra('orador', { pelo: 0x6e4a2a, tela: 0xf4ead6, manto: 0xf3e8d2, orla: 0x7a1a3a }, (a, t) => { const u = t % 26, habla = pulso(u, 1, 11, 1) + pulso(u, 14, 24, 1), alza = pulso(u, 4, 8, 1) + pulso(u, 17, 21, 1); a.gira('brazoD', -0.4 * alza + 0.15 * habla * osc(t, 2.1), 0.2 * osc(t, 0.9) * habla, 0.35 * (1 - habla)); a.gira('antebrazoD', -0.25 * alza + 0.18 * habla * osc(t, 2.7, 1)); a.gira('torso', 0.03, 0.35 * osc(t, 0.42), 0); a.gira('cabeza', 0.05 * osc(t, 2.4) * habla, 0.35 * osc(t, 0.42, 0.4), 0); a.anda(t * 2, 0.14 * habla, 0.4); }, [30.1, C.y, zc, -H + 0.5]);
  entra('escriba', { pelo: PELO[1], tela: 0xd6b27a, orla: 0x31507c, cinto: 0x31507c }, (a, t) => { alma(a, t, 3, 0.3); a.gira('antebrazoD', 0.05 * osc(t, 7), 0.12 * osc(t, 5.2), 0); a.gira('cabeza', 0.3 + 0.12 * osc(t, 0.6), 0.1 * osc(t, 0.4), 0); }, [32.6, C.y, zc + 1.6, -H - 0.5]); entra('lictor', { pelo: PELO[2], tela: 0xe8d8b8, manto: 0x8c2323, orla: 0xd9a441 }, (a, t) => alma(a, t, 5, 0.7), [26.4, C.y, zc - 1.75, 0.4]);
  // Augusteum: los augustales conversan bajo la estatua
  const A = M.augusteum, X = A.x; [['augustal', -0.95, 119.0, 1.0, 0xf3e8d2, 0x7a1a3a, 5], ['augustal', 0.55, 119.7, -1.4, 0x7c1f45, 0xd9a441, 1], ['orador', -0.45, 120.6, 2.75, 0xf4ead6, 0x8c1f3b, 0]].forEach(([k, x, z, g, manto, orla, p], i) => entra(k, { pelo: PELO[p], piel: PIEL[i], tela: 0xf1e6cf, manto, orla }, (a, t) => { const u = (t + i * 6) % 18, h = pulso(u, 1, 6, 0.8); alma(a, t, i * 2, 0.6); a.gira('brazoD', -0.3 * h + 0.14 * h * osc(t, 2.2, i), 0, 0.3 * (1 - h)); a.gira('antebrazoD', -0.2 * h + 0.16 * h * osc(t, 2.9, i)); }, [X + x, A.y + 0.006, z, g]));
  entra('camilo', { pelo: PELO[2], tela: 0xf4ead6, orla: 0x31507c, cinto: 0xd9a441 }, (a, t) => { const u = pulso(t % 9, 2, 6, 1); alma(a, t, 6, 0.4); a.gira('brazoD', -0.25 * u); a.gira('antebrazoD', 0.25 * u); a.gira('cabeza', 0.25 * u, 0, 0); }, [X - 2.05, A.y + 0.2, 122.85, 0.75], 0.86); caminar('dama', { pelo: PELO[3], tela: 0xefe0c0, manto: 0x31507c, orla: 0xe0a83c, mujer: 1 }, new Camino([[X + 1.6, A.y, 111.4], [X + 1.4, A.y, 117.4], [X + 1.7, A.y, 121.6]]), 0.42, 3); caminar('paseante', { pelo: PELO[1], tela: 0xe9d6b0, manto: 0x5e6e3f, orla: 0xe0c080 }, new Camino([[X - 1.7, A.y, 121.4], [X - 1.6, A.y, 111.4]]), 0.4, 2);
  entra('aguador', { pelo: PELO[0], piel: PIEL[2], tela: 0xb5623a }, (a, t) => alma(a, t, 7, 0.6), [X - 6.75, 0.12, 111.0, -0.55]);

  // ---------- palomas, humo y luz ----------
  { const n = Math.round(46 * densidad), sitio = []; for (let i = 0; i < n; i++) { const g = i % 3, [x, z] = [[-2.4, 48.4], [9.2, 56.6], [-9.6, 58.4]][g]; sitio.push({ x: x + rnd(-1.7, 1.7), z: z + rnd(-1.5, 1.5), a: rnd(0, 6), f: rnd(0, 20), v: rnd(0.5, 1) }); }
    const ms = sitio.map(() => new T.Matrix4()), b = repetir('paloma', ms, mats.tallaBarro, [9, 26], { movil: true, radio: 0.3 }); void b;
    reloj.push((t) => sitio.forEach((s, i) => { const u = t * s.v + s.f, pica = max(0, sin(u * 2.3)) ** 6; ms[i].compose(v3.set(s.x + 0.45 * sin(u * 0.21), piso(s.x, s.z), s.z + 0.45 * cos(u * 0.17)), qu.setFromEuler(eu.set(0.75 * pica, s.a + 0.9 * sin(u * 0.3), 0, 'YXZ')), e3.setScalar(1)); })); }
  const humo = new Humo(uT, [{ p: [0, yp + 1.03, 8.6], fuego: 1, h: 6.5, r: 0.25 }, ...[-1, 1].flatMap((s) => [{ p: [s * 8.5, yp + 1.5, 9.73], fuego: 0.7, h: 3, r: 0.2 }, { p: [s * 5.77, M.alta.y + 3.75, -12], fuego: 1, h: 4, r: 0.26 }]), { p: [X, 1.75, 98.5], fuego: 0.4, h: 3.4, r: 0.14 }, { p: [X - 1.55, A.y + 1.45, 123.4], fuego: 0.5, h: 3.6, r: 0.17 }, { p: [23.3, C.y + 0.98, C.n + 1.45], fuego: 0.6, h: 1.9, r: 0.17 }, { p: [23.3, C.y + 0.98, C.s - 1.45], fuego: 0.6, h: 1.9, r: 0.17 }], { alta: 1, media: 0.7, ligera: 0.45 }[nivel]); escena.add(humo.malla);
  // Haces de sol que entran por las ventanas altas del Augusteum
  const haz = new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide, uniforms: { uT, uFuerza: { value: 0 } }, vertexShader: 'varying vec2 vU; void main(){ vU=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: 'uniform float uT,uFuerza; varying vec2 vU; void main(){ float k=smoothstep(0.,.25,vU.x)*smoothstep(1.,.75,vU.x)*pow(1.-vU.y,1.4); k*=.8+.2*sin(vU.x*17.+uT*.2)*sin(vU.x*41.-uT*.13); gl_FragColor=vec4(vec3(1.,.76,.44)*k*uFuerza,1.); }' });
  { const p = [], u = [], ix = [], d = new T.Vector3(58, -74, -52).normalize().multiplyScalar(8.4), x = X - A.ancho + 0.05; for (const z of [117.7, 120.1, 122.5]) for (let c = 0; c < 5; c++) { const o = p.length / 3, dz = -0.6 + c * 0.3, y0 = A.y + 5.0, y1 = A.y + 7.4; p.push(x, y0, z + dz, x, y1, z + dz, x + d.x, y1 + d.y, z + dz + d.z, x + d.x, y0 + d.y, z + dz + d.z); u.push(0, 0, 1, 0, 1, 1, 0, 1); ix.push(o, o + 1, o + 2, o, o + 2, o + 3); } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(u, 2)); g.setIndex(ix); const m = new T.Mesh(g, haz); m.renderOrder = 4; m.frustumCulled = false; escena.add(m); soltar.push(haz); escena.userData.haces = m; }

  const frustum = new T.Frustum(), mv = new T.Matrix4();
  return {
    sonidos: sonidos(asno), get tiempo() { return uT.value; }, escena, vistas, ficha, actores, bandadas, cubiertas, puestos, andantes, libre,
    macizo: (x, z) => macizo(x, z, x > 40 ? abierta.augusteum.abierta : abierta.curia.abierta),
    salas: abierta, boton: { texto: 'Quitar tejados', quita: true }, limites: { x: [-31, 61], y: [0.3, 24], z: [-40, 129], borde: [-32, 62, -41, 131], lejos: 235 }, radio: 108, silueta: contorno.flatMap(([x, z]) => [[x, -4, z], [x, 9, z]]), centro: new T.Vector3(15, 2, 45),
    cubre() { for (const [k, g] of Object.entries(cubiertas)) g.visible = !abierta[k].abierta; haz.uniforms.uFuerza.value = abierta.augusteum.abierta ? 0 : 0.17; },
    actualiza(dt, camara) {
      const t = (uT.value += dt); for (const f of reloj) f(t); mv.multiplyMatrices(camara.projectionMatrix, camara.matrixWorldInverse); frustum.setFromProjectionMatrix(mv); const zoom = lod * min(1.6, 40 / camara.fov);
      for (const b of bandadas) b.actualiza(camara.position, zoom, frustum); for (const a of actores) { a.gesto(a, t); a.detalle(a.g.position.distanceTo(camara.position) > 17 * zoom ? 1 : 0); } humo.actualiza(camara);
    },
    dispose() {
      for (const b of bandadas) b.dispose(); for (const a of actores) a.dispose(); humo.dispose(); for (const x of soltar) x.dispose?.();
      escena.traverse((o) => { if (o.isMesh && !o.isInstancedMesh) o.geometry.dispose(); }); for (const l of tallas.values()) for (const g of l) g.dispose(); for (const m of Object.values(mats)) m.dispose();
    },
  };
}
const respiro = () => new Promise((r) => setTimeout(r, 0));
