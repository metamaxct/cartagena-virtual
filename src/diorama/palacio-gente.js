// La gente del Palacio Consistorial un atardecer de 1908: paseantes, guardia, ujier, farolero, coche, escalera y despacho.
import * as T from '../../vendor/three.module.js';
import { painted } from './pintura.js';
import { dice } from './obra.js';
import { Camino, PELO } from './reparto.js';
import { portico } from './palacio-datos.js';
import { ZONAS, carrera, faroles, puestos, quietos, recado, rutaTotal, rutas, vueltas } from './palacio-paseos.js';
import { creaAuto, creaCoche, rutaCoche } from './palacio-plaza.js';
import { puestosDespacho } from './palacio-despacho.js';
import { alcanza, PLUMILLA } from './manos.js';
import { DESPACHO, PLUMA, VALS } from './palacio-sonido.js';
const { sin, cos, max, min, abs, atan2, exp, floor, PI } = Math, osc = (t, v, f = 0) => sin(t * v + f), dif = (a, b) => atan2(sin(a - b), cos(a - b));
const punta = new T.Vector3(), PAPEL = 0.78 + 0.0095; // tablero más carta
const suave = (x) => { x = max(0, min(1, x)); return x * x * (3 - 2 * x); }, pulso = (u, a, b, r) => suave((u - a) / r) * suave((b - u) / r);

// tela: levita o vestido; manto: pantalón de ellos, sombrero de las damas o falda de las mujeres; orla: corbata, cinta o faja
const SENOR = [{ tela: 0x2a2730, manto: 0x77716c, orla: 0x7a1c26 }, { tela: 0x33271f, manto: 0x8a7a60, orla: 0x2a4068 }, { tela: 0x26303c, manto: 0x5c5a60, orla: 0xb08a3c }, { tela: 0x4a4038, manto: 0x4a4038, orla: 0x5a1c30 }];
const DAMA = [{ tela: 0xf0dfba, manto: 0x8a2232, orla: 0xb8577a }, { tela: 0xc99fbd, manto: 0xe8d7b0, orla: 0x6a3a6e }, { tela: 0x8fa9bf, manto: 0x2f4a72, orla: 0xe8d7b0 }, { tela: 0xe3b98a, manto: 0x5a2a24, orla: 0x7a1c2a }, { tela: 0xa9b792, manto: 0xe8d7b0, orla: 0x4d5a34 }];
const PALETAS = {
  v_senor: SENOR, v_bombin: SENOR, v_canotier: [{ tela: 0xe4d6b4, manto: 0xe4d6b4, orla: 0x8a2030 }, { tela: 0xb9aa92, manto: 0xd8ccb0, orla: 0x2a4068 }],
  v_obrero: [{ tela: 0x5a7088, manto: 0x5a4a3a, orla: 0x8a2626 }, { tela: 0x8a7a62, manto: 0x46382c, orla: 0x3a4a60 }], v_dama: DAMA, v_dama2: DAMA,
  v_mujer: [{ tela: 0x9a4a3a, manto: 0x5a4038, orla: 0xe8d8b8 }, { tela: 0x5a6a80, manto: 0x4a3a34, orla: 0xe8d8b8 }], v_nino: [{ tela: 0xeee6d2, manto: 0x2f4a72, orla: 0x2f4a72 }], v_marino: [{ tela: 0x24304e, manto: 0x24304e, orla: 0xeee6d2 }],
};
const PIELES = [0xeec3a0, 0xe3b48e, 0xe8bc98, 0xd9a27a];

export function construir(ctx) {
  const { E, tallas, densidad, reloj, soltar, grupos, dato, grupo } = ctx, rnd = dice(1916), hay = (n) => tallas.has(n), uno = (l) => l[Math.floor(rnd() * l.length * 0.9999)];
  const color = (i, c = {}) => ({ piel: PIELES[i % 4], pelo: PELO[i % 5], cinto: 0x5a2a1c, ...c });
  const entra = (n, i, c, gesto, sitio) => (hay(n) ? E.entra(n, color(i, { mujer: /dama|florista|secretaria/.test(n) ? 1 : 0, ...c }), gesto, sitio) : null);
  const respira = (a, t, f = 0, k = 1) => { a.anda(0, 0); a.gira('torso', 0.012 * osc(t, 1.4, f), 0.05 * k * osc(t, 0.33, f), 0); a.gira('cabeza', 0.04 * osc(t, 0.5, f), 0.35 * k * osc(t, 0.41, f * 2), 0); };
  const dentro = {}; const solo = (parte, a) => { if (a) (dentro[parte] ||= []).push(a.g); };

  // ---- multitud ----
  for (const [n, x, z, [mx, mz]] of quietos) if (hay(n)) E.pon(n, x, 0, z, atan2(mx - x, mz - z) + rnd(-0.2, 0.2), { mira: [mx, mz] });
  const paseantes = Math.round(34 * densidad), clases = ['v_senor', 'v_dama', 'v_bombin', 'v_dama2', 'v_canotier', 'v_mujer', 'v_senor', 'v_dama', 'v_obrero', 'v_marino', 'v_dama2', 'v_bombin'];
  ZONAS.forEach(([zona, parte], j) => vueltas(Math.round(paseantes * parte), rnd, zona).forEach((r, i) => {
    const n = clases[(i * 5 + j * 3) % clases.length], c = new Camino(r.map(([x, z]) => [x, 0, z]), true), s = rnd(0, c.largo); if (hay(n)) E.anda(n, c, /dama|mujer/.test(n) ? rnd(0.55, 0.68) : rnd(0.62, 0.82), s);
  }));
  if (Object.keys(E.quietos).length || Object.keys(E.andantes).length) E.reparte((k) => ({ piel: uno(PIELES), ...uno(PALETAS[k] || SENOR) }));

  // ---- parejas del brazo: ella a la derecha de él ----
  const pareja = (r, s0, i) => {
    const c = new Camino(r.map(([x, z]) => [x, 0, z]), true), v = 0.62, p = new T.Vector3(); let g = null, t0 = 0, cuadro = -1;
    const sigue = (t) => { if (t === cuadro) return; cuadro = t; const u = c.en(s0 + t * v, p); g = g === null ? u : g + dif(u, g) * (1 - exp(-max(0, t - t0) * 2.6)); t0 = t; };
    const uno2 = (n, lado, col) => { const f = entra(n, i + (lado > 0 ? 1 : 0), col, (a, t) => { sigue(t); a.g.position.set(p.x + cos(g) * lado, 0, p.z - sin(g) * lado); a.g.rotation.y = g; const k = (t * v + s0) * 4.4; a.anda(k, 0.75, lado > 0 ? 1 : 0.5); a.gira('torso', 0.02, 0.03 * sin(k), 0); a.gira('cabeza', 0.03 * osc(t, 0.8, i), 0.12 * osc(t, 0.3, i) + (lado > 0 ? -1 : 1) * 0.42 * pulso((t + i * 5) % 13, 3, 9, 1.2), 0); }); if (f && lado < 0) f.g.scale.setScalar(0.95); };
    uno2('v_senor_brazo', 0.25, SENOR[i % 4]); uno2('v_dama_brazo', -0.25, DAMA[(i * 2 + 1) % 5]);
  };
  pareja(rutas.pareja, 24, 0); pareja(rutas.pareja2, 40, 1);
  const cam = (r) => new Camino(r.map(([x, z]) => [x, 0, z]), true), plano = cam(rutas.sombrilla), corre = cam(rutas.nino);
  if (hay('v_dama_sombrilla')) E.caminar('v_dama_sombrilla', color(2, { mujer: 1, ...DAMA[0] }), plano, 0.58, 3, { brazos: 0, falda: 0.45 });
  if (hay('v_nino')) E.caminar('v_nino', color(1, PALETAS.v_nino[0]), corre, 1.35, 3.4, { brazos: 1.6, falda: 1.3, escala: 1 });
  if (hay('v_perro')) E.caminar('v_perro', color(3, { tela: 0xc9a070, piel: 0xc9a070 }), corre, 1.35, 5.1, { animal: true, escala: 0.6 });

  // ---- oficios de la plaza ----
  const P = puestos, [gx, gz, gg] = P.guardia;
  entra('v_guardia', 0, { tela: 0x1f2a48, manto: 0x1f2a48, orla: 0xb08a3c }, (a, t) => { respira(a, t, 0, 0.7); const u = pulso(t % 17, 5, 8.4, 0.5); a.gira('brazoD', -0.9 * u, 0, -0.55 * u); a.gira('antebrazoD', -1.75 * u, 0, 0.75 * u); a.gira('cabeza', 0, 0.3 * osc(t, 0.37) * (1 - u), 0); }, [gx, portico.escalones.n * portico.escalones.alto, gz, gg]);
  entra('v_florista', 3, { tela: 0xa8443a, manto: 0x46506a, orla: 0xe8d8b8 }, (a, t) => { respira(a, t, 1, 0.8); const u = pulso(t % 8, 2, 5.6, 0.8); a.gira('brazoD', -0.3 * u, 0.12 * u, 0); a.gira('antebrazoD', -0.22 * u, 0, 0); a.gira('torso', 0.05 * u, 0.1 * osc(t, 0.4), 0); }, [P.florista[0], 0, P.florista[1], P.florista[2]]);
  entra('v_vendedor_periodicos', 1, { tela: 0x7a6248, manto: 0x4a3c30, orla: 0x8a2626 }, (a, t) => { a.anda(0, 0); a.gira('torso', 0, 0.35 * osc(t, 0.5), 0.02 * osc(t, 1.7)); a.gira('cabeza', -0.08, 0.3 * osc(t, 0.62), 0); a.gira('brazoD', 0.09 * osc(t, 3.4), 0, 0.16 * osc(t, 3.4)); }, [P.prensa[0], 0, P.prensa[1], P.prensa[2]]);
  entra('v_acordeon', 2, { tela: 0x6a3a2a, manto: 0x3a3430, orla: 0x8a2030 }, (a, t) => { const w = (t * PI) / VALS; a.anda(0, 0); a.gira('torso', 0.05 + 0.03 * sin(w * 2), 0.12 * sin(w), 0.05 * sin(w)); a.gira('cabeza', 0.12 + 0.05 * sin(w * 2), -0.2 + 0.2 * osc(t, 0.3), 0.08 * sin(w)); a.raiz.rotation.z = 0.02 * sin(w); }, [P.acordeon[0], 0, P.acordeon[1], P.acordeon[2]]);
  { const va = recado(faroles, 0.75, 9); let g = 0, t0 = 0;
    entra('v_farolero', 0, { tela: 0x4a5668, manto: 0x3c342e, orla: 0x8a2626 }, (a, t) => { const q = va(t + 4), quiere = q.espera >= 0 ? PI : q.giro; g += dif(quiere, g) * (1 - exp(-max(0, t - t0) * 3.5)); t0 = t; a.g.position.set(q.x, 0, q.z); a.g.rotation.y = g; if (q.espera >= 0) { const u = pulso(q.espera * 9, 1.4, 7.6, 1); a.anda(0, 0); a.gira('cabeza', -0.5 * u, 0, 0); a.gira('torso', -0.06 * u, 0, 0); a.gira('brazoD', -0.28 * u, 0, 0); a.gira('brazoI', -0.24 * u, 0, 0); } else { const k = t * 0.75 * 4.4; a.anda(k, 0.7); a.gira('torso', 0.04, 0.04 * sin(k), 0); a.gira('cabeza', 0.03, 0.2 * osc(t, 0.4), 0); } }); }

  // ---- coche de caballos y automóvil ----
  const via = new Camino(rutaCoche, true), L = via.largo, ande = carrera(L), pa = new T.Vector3(), pb = new T.Vector3(), sitio = { ...ctx, grupo: grupos.plaza || grupo };
  if (grupos.plaza) {
    const coche = creaCoche(sitio), auto = creaAuto(sitio); grupo.add(coche.grupo, auto.grupo);
    const gira = (veh, d) => { for (const r of veh.ruedas) r.rotation.x = d / (r.userData.radio || 0.6); };
    const ac = coche.asientoCochero, cochero = entra('v_cochero_s', 1, { tela: 0x2c3444, manto: 0x4a4038, orla: 0xb08a3c }, (a, t) => { a.anda(0, 0); a.gira('torso', 0.02 * osc(t, 3) * dato.trote, 0.04 * osc(t, 0.4), 0); a.gira('cabeza', 0, 0.35 * osc(t, 0.35), 0); });
    const chofer = entra('v_cochero_s', 2, { tela: 0x8a7a60, manto: 0x5a4a38, orla: 0x5a2a1c }, (a, t) => { a.anda(0, 0); a.gira('torso', 0, 0, 0.008 * osc(t, 22)); a.gira('cabeza', 0, 0.25 * osc(t, 0.5), 0); });
    if (cochero) { coche.grupo.add(cochero.g); cochero.g.position.set(ac[0], ac[1], ac[2]); }
    if (chofer) { const q = auto.asientoCochero; auto.grupo.add(chofer.g); chofer.g.position.set(q[0], q[1], q[2]); }
    const caballo = entra('v_caballo', 0, { tela: 0x5a3420, piel: 0x5a3420, pelo: 0x1d1410, manto: 0x5a3420, orla: 0xb08a3c }, (a, t) => {
      const { v } = ande(t + 6), k = v / 2.6, w = (t * PI) / 0.45, s = sin(w), c = cos(w), A = 0.42 * k; // trote: patas en diagonal, a compás con los cascos
      a.gira('brazoI', -A * s); a.gira('musloD', -A * s); a.gira('brazoD', A * s); a.gira('musloI', A * s); a.gira('antebrazoI', 1.0 * A * max(0, c)); a.gira('antebrazoD', 1.0 * A * max(0, -c)); a.gira('piernaD', 1.1 * A * max(0, c)); a.gira('piernaI', 1.1 * A * max(0, -c));
      a.raiz.position.y = a.base.y + 0.03 * k * abs(c); a.gira('cabeza', 0.04 * k * sin(2 * w) + (1 - k) * (0.12 + 0.16 * pulso(t % 6, 1, 4, 0.9)), 0.1 * osc(t, 0.5) * (1 - k), 0);
    });
    if (caballo) { coche.grupo.add(caballo.g); caballo.g.position.set(...coche.tiro); }
    const recorrido = (t) => {
      const { s, v } = ande(t + 6); via.en(s - 1.0, pa); via.en(s + 2.6, pb); const g = atan2(pb.x - pa.x, pb.z - pa.z), l = Math.hypot(pb.x - pa.x, pb.z - pa.z); coche.grupo.position.set(pa.x + ((pb.x - pa.x) / l), pa.y + 0.012 * abs(sin(t * 7)) * (v / 2.6), pa.z + ((pb.z - pa.z) / l)); coche.grupo.rotation.y = g; gira(coche, s);
      dato.coche[0] = pb.x; dato.coche[2] = pb.z; dato.trote = min(1, v / 1.3);
      const d = (L * (t + 6)) / ande.T + L * 0.55; via.en(d - 1, pa); via.en(d + 1.1, pb); auto.grupo.position.set((pa.x + pb.x) / 2, pa.y + 0.004 * sin(t * 52), (pa.z + pb.z) / 2); auto.grupo.rotation.y = atan2(pb.x - pa.x, pb.z - pa.z); gira(auto, d); dato.auto[0] = pa.x; dato.auto[2] = pa.z;
    };
    reloj.push(recorrido); recorrido(0);
  }

  // ---- escalera y vestíbulo ----
  // Todos en el mismo sentido y al mismo paso: suben por un lado, cruzan la galería y bajan por el otro.
  const vuelta = new Camino(rutaTotal, true), suben = [['v_senor', 0, SENOR[0]], ['v_dama', 1, DAMA[0]], ['v_bombin', 2, SENOR[2]], ['v_dama_sombrilla', 3, DAMA[3]]].filter(([n]) => hay(n));
  suben.forEach(([n, i, c], q) => { const mujer = /dama/.test(n); solo('escalera', E.caminar(n, color(i, { mujer: mujer ? 1 : 0, ...c }), vuelta, 0.45, 12.6 + (vuelta.largo * q) / suben.length, { brazos: /sombrilla/.test(n) ? 0 : 0.2, falda: mujer ? 0.4 : 1.15 })); });
  solo('escalera', entra('v_ujier', 2, { tela: 0x2a2028, manto: 0x2a2028, orla: 0xb08a3c }, (a, t) => { respira(a, t, 3, 0.6); const u = pulso(t % 15, 4, 7.5, 0.9); a.gira('torso', 0.24 * u, 0, 0); a.gira('cabeza', 0.16 * u, 0.3 * osc(t, 0.3) * (1 - u), 0); }, [-2.5, 0.9, -10.6, 0.45]));
  solo('escalera', entra('v_guardia', 3, { tela: 0x1f2a48, manto: 0x1f2a48, orla: 0xb08a3c }, (a, t) => respira(a, t, 5, 0.6), [5.2, 0.9, -2.6, PI + 0.5]));

  // ---- despacho ----
  const D = puestosDespacho, en = ([x, y, z, g]) => [x, y, z, g];
  if (hay('v_alcalde_s')) { const [x, y, z, g, s] = D.alcalde;
    solo('despacho', entra('v_alcalde_s', 4, { tela: 0x24222b, manto: 0x3a3638, orla: 0x8a2030, pelo: 0xb8b2a6 }, (a, t) => { const u = t % DESPACHO; let w = 0; for (const [i, d] of PLUMA) w = max(w, pulso(u, i - 0.15, i + d + 0.15, 0.15)); a.anda(0, 0); a.gira('torso', 0.12 + 0.03 * w, 0, 0); a.gira('cabeza', 0.1 + 0.2 * w, 0.3 * (1 - w), 0); const q = u * 0.4, r = floor(q); alcanza(a, 'D', punta.set(x - 0.07 + 0.17 * (q - r) + 0.003 * w * sin(t * 17), y + PAPEL + 0.03 * (1 - w) + 0.002 * w * (1 + sin(t * 23)), -7.27 + 0.018 * r), PLUMILLA); alcanza(a, 'I', punta.set(x - 0.15, y + PAPEL + 0.052, -7.24)); }, [x, y + s, z, g])); }
  solo('despacho', entra('v_secretaria', 1, { tela: 0xeadcc0, manto: 0x4a3a44, orla: 0x6a2a3a }, (a, t) => { respira(a, t, 2, 0.4); a.gira('cabeza', 0.22 - 0.25 * pulso(t % 9, 3, 6, 0.6), 0.1 * osc(t, 0.7), 0); }, en(D.secretaria)));
  solo('despacho', entra('v_guardia', 0, { tela: 0x1f2a48, manto: 0x1f2a48, orla: 0xb08a3c }, (a, t) => respira(a, t, 7, 0.5), en(D.guardia)));
  solo('despacho', entra('v_senor', 5, SENOR[1], (a, t) => { respira(a, t, 4, 1); a.gira('torso', 0.02, 0.12 * osc(t, 0.5), 0); }, en(D.senor)));
  reloj.push(() => { for (const [p, l] of Object.entries(dentro)) { const v = !grupos[p] || grupos[p].visible; for (const g of l) g.visible = v; } });

  // ---- gaviotas: baten las alas en la tarjeta gráfica ----
  if (hay('gaviota')) {
    const n = Math.round(14 * densidad), m = painted({ strokes: 1.4, tone: 0.2, rough: 0.8, env: 0.9, key: 'gaviota' }), antes = m.onBeforeCompile, clave = m.customProgramCacheKey();
    m.customProgramCacheKey = () => clave + 'ala'; m.onBeforeCompile = (s, r) => { antes(s, r); s.uniforms.uAla = ctx.uT; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform float uAla;').replace('#include <begin_vertex>', '#include <begin_vertex>\n{ float f=instanceMatrix[3].x*.11+instanceMatrix[0].y*3., b=smoothstep(-.35,.5,sin(uAla*.55+f)); float x=max(0.,abs(transformed.x)-.06); transformed.y+=x*(sin(uAla*8.5+f*4.)*.62*b+.06)-x*x*.25; }'); };
    soltar.push(m); const vuelos = Array.from({ length: n }, (_, i) => (i < n * 0.55 ? { x: rnd(-40, -22), z: rnd(-44, -24), r: rnd(5, 13), y: rnd(5, 15), v: rnd(0.3, 0.5), f: rnd(0, 6) } : { x: rnd(-24, 4), z: rnd(-16, 4), r: rnd(12, 22), y: rnd(29, 36), v: rnd(0.2, 0.3), f: rnd(0, 6) }));
    const M = vuelos.map(() => new T.Matrix4()), q = new T.Quaternion(), e = new T.Euler(0, 0, 0, 'YXZ'), p = new T.Vector3(), esc = new T.Vector3(1.15, 1.15, 1.15);
    const vuela = (t) => vuelos.forEach((o, i) => { const s = i % 2 ? 1 : -1, a = o.f + s * t * o.v; p.set(o.x + o.r * cos(a), o.y + 1.2 * sin(t * 0.4 + o.f), o.z + o.r * 0.7 * sin(a)); e.set(0.06 * cos(t * 0.4 + o.f), atan2(-sin(a) * s, 0.7 * cos(a) * s), -0.32 * s); M[i].compose(p, q.setFromEuler(e), esc); });
    vuela(0); reloj.push(vuela); E.repetir('gaviota', M, m, [20], { radio: 1, movil: true });
  }
}
