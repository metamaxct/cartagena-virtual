// Montaje de la Muralla púnica: guarnición, obra, adobera, honderos, recua, elefante, fuego y capas que se levantan.
import * as T from '../../vendor/three.module.js';
import { unpack } from './piezas.js';
import { Obra, dice } from './obra.js';
import { Camino, materialFigura, PIEL, PELO } from './reparto.js';
import { elenco } from './elenco.js';
import { Humo } from './humo.js';
import { muros, materiales } from './muralla-obra.js';
import { escenario } from './muralla-escena.js';
import { sonidos, MAZA, HONDA, CUERNO, BARRITO, AFILA } from './muralla-sonido.js';
import { medidas as M, tramos, celdas, torre as TO, contorno, macizo, suelo, salas, descubre, vistas, ficha, luz, libre, hoguera, grua as G, blancos, honderos, elefante as EL, fila, rutas, rondas, vuelta } from './muralla-datos.js';

export { luz };
const { sin, cos, PI, max, min, atan2, hypot, exp, floor, round } = Math, H = PI / 2, suave = T.MathUtils.smoothstep, mezcla = T.MathUtils.lerp;
export const recursos = './assets/dioramas/muralla.bin.gz';
const TALLADAS = { u_roca: ['tallaRoca', [16, 60], { radio: 2.4 }], u_roca2: ['tallaRoca', [16, 60], { radio: 2.4 }], u_palmito: ['tallaVerde', [10, 44], { radio: 1 }], u_esparto: ['tallaEsparto', [10, 44], { radio: 0.9 }], z_jarra: ['tallaJarra', [4, 14], { radio: 0.4 }], cipres: ['tallaCipres', [18, 62], { radio: 4 }], olivo: ['tallaOlivo', [18, 62], { radio: 4 }], mata: ['tallaMata', [12, 50], { radio: 1.5 }] };
const LINOS = [0xf1e8d4, 0xe6d3ac, 0xd8b98a, 0xc98a5a, 0xe9d9c4, 0xb9a06e], TINTES = [0xf0e6d0, 0xb0452e, 0xd9a441, 0xe9dcc0, 0x6a2a3e, 0xf0e6d0], respiro = () => new Promise((r) => setTimeout(r, 0));

// El elefante lleva esqueleto propio: cuatro tramos de trompa, orejas y cola.
class Elefante {
  constructor(lods, sitio) {
    const j = lods[0].userData.joints; this.g = new T.Group(); this.h = {}; const hs = j.huesos.map(([n, padre, p]) => { const b = new T.Bone(), q = padre < 0 ? [0, 0, 0] : j.huesos[padre][2]; b.position.set(p[0] - q[0], p[1] - q[1], p[2] - q[2]); b.name = n; this.h[n] = b; return b; }); j.huesos.forEach(([, p], i) => { if (p >= 0) hs[p].add(hs[i]); });
    this.base = hs[0].position.clone(); this.g.add(hs[0]); this.g.updateMatrixWorld(true); this.esqueleto = new T.Skeleton(hs); this.material = materialFigura(j, { opciones: { strokes: 1.1, tone: 0.45, bump: 1.4, rough: 0.9 } });
    this.mallas = lods.map((geo) => { const m = new T.SkinnedMesh(geo, this.material); m.bind(this.esqueleto, new T.Matrix4()); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; this.g.add(m); return m; }); this.sitio = sitio; this.nivel = 0;
  }
  detalle(l) { this.nivel = min(l, 1); this.mallas.forEach((m, i) => (m.visible = i === this.nivel)); }
  gira(n, x = 0, y = 0, z = 0) { this.h[n].rotation.set(x, y, z, 'YXZ'); }
  gesto(a, t) {
    a.sitio(a, t); const k = t * 3.5, A = 0.3, pasos = [0, PI, PI * 1.5, PI * 0.5]; pasos.forEach((f, i) => { const s = sin(k + f), c = cos(k + f); a.gira('alto' + i, -A * s); a.gira('bajo' + i, (i > 1 ? 0.5 : 0.55) * max(0, c) * A * 2.2); }); a.h.raiz.position.set(a.base.x + 0.025 * sin(k), a.base.y + 0.018 * Math.abs(cos(k)), a.base.z); a.h.raiz.rotation.set(0, 0, 0.018 * sin(k));
    const u = t % BARRITO, alza = suave(u, 1.3, 2.3) - suave(u, 4.2, 5.4), v = t * 0.9; a.gira('torso', 0, 0.02 * sin(k)); a.gira('cabeza', 0.04 * sin(k * 2) * 0.6 - 0.2 * alza, 0.1 * sin(t * 0.37) * (1 - alza), 0);
    a.gira('trompa0', -0.1 * sin(v) - 0.75 * alza, 0.05 * sin(t * 0.8), 0.07 * sin(t * 0.7)); a.gira('trompa1', 0.1 * sin(v - 0.6) - 0.65 * alza, 0, 0.1 * sin(t * 0.7 - 0.5)); a.gira('trompa2', 0.14 * sin(v - 1.2) - 0.6 * alza, 0, 0.13 * sin(t * 0.7 - 1)); a.gira('trompa3', -0.25 + 0.3 * sin(v - 1.9) - 0.5 * alza, 0, 0.14 * sin(t * 0.7 - 1.5));
    const o = 0.22 * max(0, sin(t * 1.3)) * (0.6 + 0.4 * sin(t * 0.31)) + 0.35 * alza; a.gira('orejaI', 0, -o); a.gira('orejaD', 0, o); a.gira('cola', 0.08, 0, 0.3 * sin(t * 1.1));
  }
  dispose() { this.material.dispose(); this.esqueleto.dispose(); }
}

export async function crear({ nivel, leer, avisar }) {
  const uT = { value: 6 }, escena = new T.Group(), soltar = [], rnd = dice(210), lod = { alta: 1, media: 0.62, ligera: 0.36 }[nivel], densidad = { alta: 1, media: 0.75, ligera: 0.5 }[nivel], abierta = Object.fromEntries(Object.entries(salas).map(([k, s]) => [k, { ...s, abierta: false }]));
  avisar('Desembalando las figuras…'); const tallas = unpack(await leer(recursos)); await respiro();
  avisar('Levantando la muralla…'); const mats = materiales(uT); let A; Obra.sencilla = nivel === 'ligera'; try { A = muros(mats, escena, { nivel }); await respiro(); escenario(A); } finally { Obra.sencilla = false; }
  soltar.push(...A.fuera); A.O.meshes(mats, escena); const capas = Object.fromEntries(Object.entries(A.capas).map(([t, l]) => [t, l.map((c) => { c.R.meshes(mats, c.g); escena.add(c.g); return c; })])); await respiro();
  const reparto = (donde) => elenco({ tallas, escena: donde, uT, lod, rnd }), E = reparto(escena), EC = Object.fromEntries(Object.entries(capas).map(([t, l]) => [t, l.map((c) => reparto(c.g))])), todos = [E, ...Object.values(EC).flat()], { uno, reloj, entra, caminar } = E;
  for (const [k, [m, lim, op]] of Object.entries(TALLADAS)) E.repetir(k, A.piezas[k], mats[m], nivel === 'ligera' ? lim.map((v) => v * 0.8) : lim, op);

  // ---------- gente en grupo ----------
  avisar('Forma la guarnición…'); await respiro();
  const si = (k = 0) => rnd() < densidad + k, y0 = suelo, pon = (k, x, z, giro, op) => E.pon(k, x, y0(x, z), z, giro, op), C = Object.fromEntries(['a', 'b', 'c'].map((t) => [t, celdas(tramos[t])]));
  fila.forEach(([x, z], i) => { if (nivel !== 'ligera' || i < 5) pon('u_lancero', x, z, 0.02); });
  // Rancho: sentados en los troncos
  const [hx, hz] = hoguera; for (const [k, dx, dz] of [['u_banco', -1.75, -0.05], ['u_banco2', -1.75, 0.85], ['u_banco', -0.4, 1.85], ['u_banco2', 0.35, 1.85], ['u_banco', 0.95, 1.85], ['u_banco2', 1.8, 0.1]]) E.pon(k, hx + dx, y0(hx, hz) + 0.42, hz + dz, atan2(-dx, -dz));
  pon('u_ibero', hx - 2.3, hz + 2.2, 2.3, { mira: hoguera }); pon('p_viejo', hx + 2.6, hz + 1.3, -2, { mira: hoguera }); if (si()) pon('u_peon', hx + 1.7, hz - 2.4, -0.7, { mira: hoguera });
  // Mirones de los honderos, del elefante y de la grúa
  for (const [k, x, z, m] of [['u_ibero', -6.6, 10.4, honderos[0]], ['u_lancero', -5.7, 13.9, honderos[1]], ['p_obrero', -6.2, 17.2, honderos[1]], ['u_ibero', 16.4, 9.2, [EL.x, EL.z]], ['p_palio', 15.4, 11.6, [EL.x, EL.z]], ['p_senora', 14.7, 12.4, [EL.x, EL.z]], ['p_obrero', 15.2, 15.2, [EL.x, EL.z]], ['p_viejo', 25.6, 20.2, [EL.x, EL.z]], ['u_peon', -29.6, 6.8, [G.x, 4]], ['u_peon', -36.2, 6.4, [G.x, 4]]]) if (si(0.25)) pon(k, x, z, atan2(m[0] - x, m[1] - z), { mira: m });
  // Puerta: guardias y corrillos de la calle
  for (const s of [-1, 1]) { pon('u_lancero', 8.5 + s * 2.9, 7.1, 0.05 * s); pon('u_lancero', 8.5 + s * 2.9, -5.5, PI); }
  const corro = (x, z, l) => { const a0 = rnd(0, 6); l.forEach((g, i) => { const a = a0 + (i * 2 * PI) / l.length, X = x + 0.68 * sin(a), Z = z + 0.68 * cos(a); pon(g, X, Z, a + PI, { mira: [x, z] }); }); }; corro(-2.4, -8.6, ['u_ibero', 'u_lancero', 'p_obrero']); corro(15.6, -9.2, ['p_palio', 'mercader', 'u_ibero']); if (si()) corro(20.8, -14.8 + 4.6, ['p_senora', 'p_cantaro']); corro(-17.6, -9.4, ['u_peon', 'p_obrero']); if (si()) corro(3.2, 8.4, ['u_ibero', 'u_ibero', 'u_lancero']);
  // Obra: arriba de la cara escalonada y en los andamios
  for (const [x, y, z, g] of [[-29.9, 9.0, 3.3, -2.2], [-32.1, 6.6, 3.3, 0.4], [-30.1, 7.26, 1.8, 0.2], [-32.6, 4.66, 1.8, 0.4], [-34.7, 2.16, 1.8, 0.2]]) E.pon('u_peon', x, y, z, g, { mira: [G.x, G.carga] });
  // Dentro
  const den = (EE, t, n, k, x, z, giro, y = 0, op) => EE.pon(k, x, tramos[t].y + (n ? M.piso1 : 0) + y, z, giro, op), [a0, a1, a2] = C.a, [b0, b1, b2] = C.b, [c0, c1, c2] = C.c;
  den(E, 'a', 0, 'p_obrero', a0.x1 - 1.4, -0.4, 0.3); den(E, 'a', 0, 'u_ibero', a2.xc - 0.2, -1.2, 0.1); den(E, 'a', 0, 'u_lancero', a2.xc + 1.4, -1.6, -1.2);
  den(E, 'b', 0, 'u_banco', b1.xc - 1.0, 2.2, PI - 0.3, 0.45); den(E, 'b', 0, 'u_banco2', b1.xc - 0.2, 2.2, PI + 0.1, 0.45); den(E, 'b', 0, 'u_banco', b1.x0 + 0.45, 0.8, H, 0.45); den(E, 'b', 0, 'u_ibero', b1.xc + 0.9, 0.6, -H, 0, { mira: [b1.xc - 0.4, 0.9] });
  den(E, 'b', 0, 'u_banco2', b2.xc - 0.55, 1.35, PI, 0.45); den(E, 'b', 0, 'u_banco', b2.xc + 0.5, -0.55, -0.1, 0.45); den(E, 'b', 0, 'u_lancero', b2.xc + 1.5, -1.5, -0.6, 0, { mira: [b2.xc, 0.4] }); den(E, 'b', 0, 'u_ibero', b0.xc + 0.4, -1.7, 0.4);
  den(EC.a[0], 'a', 1, 'u_banco', a0.x0 + 2.3, -1.2, -0.5, 0.45); den(EC.a[0], 'a', 1, 'u_banco2', a0.x0 + 3.1, -1.2, -0.7, 0.45); den(EC.a[0], 'a', 1, 'u_lancero', a0.x0 + 1.9, 0.3, -1.7);
  den(EC.c[0], 'c', 1, 'u_banco2', c1.xc - 0.9, 1.72, PI, 0.45); den(EC.c[0], 'c', 1, 'u_banco', c1.xc - 0.4, -0.5, 0.05, 0.45); den(EC.c[0], 'c', 1, 'u_ibero', c0.xc + 0.7, 0.1, 2.2); den(EC.c[0], 'c', 1, 'u_banco', c0.xc - 0.6, -1.3, 0.2, 0.45); den(EC.c[0], 'c', 1, 'u_lancero', c2.xc - 1.3, 0.1, 2.4);
  // Ronda: vigías en los huecos de las almenas
  const vano = (t, i) => { const V = tramos[t], p = M.almenas.w + M.almenas.hueco, n = floor((V.x1 - V.x0 + M.almenas.hueco * 0.4) / p); return V.x0 + (V.x1 - V.x0 - n * p) / 2 + (i + 1) * p; };
  for (const [t, l] of [['a', [1, 3, 5]], ['b', [0, 2, 5]], ['c', [1, 4, 6]]]) l.forEach((i, q) => EC[t][1].pon(q % 2 ? 'u_ibero' : 'u_lancero', vano(t, i), tramos[t].y + M.ronda, 2.05, rnd(-0.3, 0.3)));
  // Quien va y viene
  const anda = (k, r, v, s, dx = 0) => E.anda(k, new Camino(r.map(([x, z]) => [x + dx, y0(x + dx, z), z])), v, s), via = (r) => { const out = []; for (let i = 1; i < r.length; i++) { const n = max(1, round(hypot(r[i][0] - r[i - 1][0], r[i][1] - r[i - 1][1]) / 1.5)); for (let q = 0; q < n; q++) out.push([mezcla(r[i - 1][0], r[i][0], q / n), mezcla(r[i - 1][1], r[i][1], q / n)]); } out.push(r.at(-1)); return out; };
  const P = Object.fromEntries(Object.entries(rutas).map(([k, r]) => [k, via(r)]));
  for (let i = 0; i < round(5 * densidad); i++) anda(uno(['p_obrero', 'u_ibero', 'p_palio', 'p_senora']), P.calle, rnd(0.7, 1.05), i * 17); for (let i = 0; i < round(6 * densidad); i++) anda(uno(['p_obrero', 'u_ibero', 'p_viejo', 'p_senora', 'p_cantaro']), P.camino, rnd(0.65, 1), i * 14, 0.3 * (i % 2)); for (let i = 0; i < round(4 * densidad); i++) anda(uno(['u_lancero', 'u_ibero']), P.fuera, 0.95, i * 1.5 + 6); anda('p_cantaro', P.aguadora, 0.7, 0); if (si()) anda('p_cantaro', P.aguadora, 0.62, 9);
  E.reparte((k) => (k[0] === 'u' ? { tela: uno(k === 'u_peon' ? LINOS : TINTES), orla: uno([0x9b2d27, 0x6a1a3a]) } : null)); for (const e of todos.slice(1)) e.reparte((k) => (k[0] === 'u' ? { tela: uno(TINTES), orla: 0x9b2d27 } : null));

  // ---------- personajes ----------
  avisar('Suben la piedra…'); await respiro();
  const osc = (t, w, f = 0) => sin(t * w + f), pulso = (t, a, b, r = 0.8) => suave(t, a, a + r) - suave(t, b - r, b), alma = (a, t, f, k = 1) => { a.gira('torso', 0.02 * osc(t, 0.8, f), 0.07 * k * osc(t, 0.37, f), 0.015 * osc(t, 0.5, f)); a.gira('cabeza', 0.05 * osc(t, 0.9, f), 0.25 * k * osc(t, 0.31, f), 0.03 * osc(t, 0.6, f)); a.anda(0, 0); };
  const en = (x, z, g, dy = 0) => [x, y0(x, z) + dy, z, g], cuero = 0x5a3320;
  // Grúa: la piedra sube y baja al ritmo del cabrestante
  const alto = (t) => { const u = ((t % G.ciclo) + G.ciclo) % G.ciclo; return G.sube * (suave(u, 0, 10) - suave(u, 13, 22)); }, giroT = (t) => alto(t) * 1.3, [tx, tz] = G.torno, yb = y0(G.x, G.carga);
  const suelta = (fn) => { const o = new Obra(), g = new T.Group(); fn(o); o.meshes(mats, g); escena.add(g); return g; };
  const bloque = suelta((o) => { o.box('piedraViva', 0, -0.6, 0, M.bloque, 0.6, 0.75, { bevel: 0.035, skip: '' }); for (const s of [-0.34, 0.34]) { o.box('cuerda', s, -0.62, 0, 0.05, 0.64, 0.8, { skip: '' }); for (const q of [0, 1]) for (const f of [-1, 1]) { const w = 0.022, e = (u, y, z, d) => (q ? [u, y, z + d] : [u + d, y, z]); o.quad('cuerda', e(s, 0.02, f * 0.3, -w), e(s, 0.02, f * 0.3, w), e(0, 0.6, 0, w), e(0, 0.6, 0, -w), 0.8); o.quad('cuerda', e(s, 0.02, f * 0.3, w), e(s, 0.02, f * 0.3, -w), e(0, 0.6, 0, -w), e(0, 0.6, 0, w), 0.8); } } o.lathe('hierro', 0, 0.56, 0, [[0.05, 0], [0.07, 0.06], [0.04, 0.14], [0, 0.15]], 8); });
  const cabo = suelta((o) => o.lathe('cuerda', 0, 0, 0, [[0.024, 0], [0.024, 1]], 6)), torno = suelta((o) => { o.lathe('viga', 0, 0.2, 0, [[0.2, 0], [0.2, 0.25], [0.16, 0.3], [0.16, 0.62], [0.24, 0.7], [0.24, 1.15], [0, 1.18]], 12); for (let i = 0; i < 9; i++) o.lathe('cuerda', 0, 0.52 + i * 0.034, 0, [[0.165, 0], [0.19, 0.017], [0.165, 0.034]], 14); for (let i = 0; i < 2; i++) o.box('madera', 0, 1.08, 0, 0.09, 0.09, 4.2, { yaw: i * H, bevel: 0.015, skip: '' }); }); torno.position.set(tx, y0(tx, tz), tz); cabo.position.set(G.x, 0, G.carga);
  reloj.push((t) => { const y = yb + 0.62 + alto(t); bloque.position.set(G.x, y, G.carga); bloque.rotation.set(0.02 * osc(t, 1.1), 0.05 * osc(t, 0.5), 0.02 * osc(t, 1.3)); cabo.position.y = y + 0.66; cabo.scale.y = G.punta - 0.6 - y - 0.66; torno.rotation.y = giroT(t); });
  for (let i = 0; i < 4; i++) entra('u_tira', { pelo: PELO[i], piel: PIEL[[2, 4, 1, 5][i]], tela: LINOS[i], orla: 0x9b2d27 }, (a, t) => { const g = giroT(t) + i * H, r = 1.62, v = (alto(t + 0.05) - alto(t - 0.05)) * 10, k = giroT(t) * r * 4.4; const q = g - 0.36, x = tx + r * sin(q), z = tz + r * cos(q); a.g.position.set(x, y0(tx, tz), z); a.g.rotation.y = q + H; a.anda(k, min(1, Math.abs(v) * 1.6), 0.75); a.gira('torso', 0.05 + 0.05 * osc(t, 2, i), 0.05 * sin(k), 0); a.gira('cabeza', -0.15 + 0.05 * osc(t, 0.8, i), 0.2 * osc(t, 0.4, i), 0); });
  // Canteros: la maza baja al compás del sonido
  [[-37.6, 11.3, 1.45], [-37.7, 13.4, -1.75 + PI], [-35.9, 17.2, 0.2]].forEach(([x, z, g], i) => entra('u_cantero', { pelo: PELO[i], piel: PIEL[i + 1], tela: LINOS[i + 1] }, (a, t) => { const u = ((t + i * MAZA * 0.5) % MAZA) / MAZA, s = u < 0.8 ? suave(u, 0, 0.75) : 1 - suave(u, 0.8, 1); a.anda(0, 0); a.gira('brazoD', 0.75 - 1.05 * s, 0, 0); a.gira('antebrazoD', 0.5 - 0.65 * s, 0, 0); a.gira('torso', 0.1 - 0.12 * s, -0.12 * s, 0); a.gira('cabeza', 0.22, 0.1 * osc(t, 0.4, i), 0); }, en(x, z, g)));
  entra('u_oficial', { pelo: PELO[0], tela: 0xf1e6cf, manto: 0x5a1236, orla: 0xd9a441, cinto: 0xb8862f }, (a, t) => { const u = pulso(t % 13, 2, 7.5, 1.2); alma(a, t, 1, 0.8); a.gira('brazoD', 0.75 * (1 - u) + 0.05 * u * osc(t, 1.7), 0, 0.3 * (1 - u)); a.gira('antebrazoD', 0.35 * (1 - u) + 0.08 * u * osc(t, 1.9)); a.gira('cabeza', -0.14 * u, 0.3 * osc(t, 0.4), 0); }, en(-30.9, 7.9, -1.05));
  entra('escriba', { pelo: PELO[2], tela: 0xd6b27a, orla: 0x6a1a3a, cinto: cuero }, (a, t) => { alma(a, t, 3, 0.5); a.gira('antebrazoD', 0.05 * osc(t, 7), 0.1 * osc(t, 5.2), 0); }, en(-30.0, 8.5, -1.2));
  // Instrucción de los lanceros
  entra('u_oficial', { pelo: PELO[3], piel: PIEL[3], tela: 0xb0452e, manto: 0xd9b98c, orla: 0x9b2d27, cinto: cuero }, (a, t) => { const u = pulso(t % 9, 1, 4.6, 0.7); alma(a, t, 6, 1); a.gira('brazoD', 0.6 * (1 - u), 0, 0.3 * (1 - u)); a.gira('antebrazoD', 0.3 * (1 - u) + 0.12 * u * osc(t, 4)); a.gira('cabeza', 0, 0.5 * osc(t, 0.5), 0); }, en(28, -6.9, PI));
  // Adobera
  [[-30.6, -10.9, PI, 0], [-26.3, -11.0, PI - 0.1, 2.4]].forEach(([x, z, g, f], i) => entra('u_adobero', { pelo: PELO[i + 1], piel: PIEL[i + 2], tela: LINOS[i], cinto: cuero }, (a, t) => { const u = (t + f) % 6, sube = pulso(u, 0.6, 3.4, 0.9), asienta = pulso(u, 3.6, 5.6, 0.5); a.anda(0, 0); a.gira('torso', -0.42 * sube + 0.03 * asienta * osc(t, 9), 0.35 * sube, 0); a.gira('brazoI', 0.05 * asienta * osc(t, 9) - 0.25 * sube); a.gira('brazoD', 0.05 * asienta * osc(t, 9) - 0.25 * sube); a.gira('cabeza', 0.1 - 0.2 * sube, 0.2 * sube, 0); }, en(x, z, g)));
  entra('u_tira', { pelo: PELO[4], piel: PIEL[4], tela: 0xc98a5a }, (a, t) => { a.anda(t * 3.4, 0.8, 1); a.gira('brazoI', 0.75, 0, 0.35); a.gira('brazoD', 0.75, 0, -0.35); a.gira('torso', -0.18, 0.08 * osc(t, 3.4), 0); a.gira('cabeza', 0.2, 0.15 * osc(t, 0.5), 0); }, [-34.2 , y0(-34, -9) - 0.12, -9.1, 0.8]);
  const rc = P.carga.map(([x, z]) => [x, y0(x, z), z]); for (let i = 0; i < 2; i++) caminar('u_porta', { pelo: PELO[i], piel: PIEL[i + 3], tela: LINOS[i + 2], cinto: cuero }, new Camino(rc.map(([x, y, z]) => [x, y, z - i * 0.9])), 0.55, i * 5, { brazos: 0, falda: 0.9 });
  // Rancho
  entra('u_cocina', { piel: PIEL[1], tela: 0xe6d3ac, cinto: 0xe6d3ac }, (a, t) => { alma(a, t, 2, 0.5); a.gira('brazoD', 0.09 * osc(t, 2.2), 0.13 * osc(t, 2.2, 1.6), 0); a.gira('cabeza', 0.2, 0.15 * osc(t, 0.5), 0); }, en(hx + 0.15, hz - 0.72, 0));
  // Honderos: la honda gira sobre la cabeza y suelta el proyectil al compás
  honderos.forEach(([x, z], i) => { const y = y0(x, z), b = blancos[i], g = atan2(b[0] - x, b[1] - z), f = i * HONDA * 0.5, mano = new T.Vector3(), tira = suelta((o) => { for (const s of [-0.02, 0.02]) o.box('cuerda', s, -0.009, 0.4, 0.016, 0.018, 0.82, { skip: '' }); o.lathe('madera', 0, -0.03, 0.84, [[0, 0], [0.055, 0.02], [0.045, 0.05], [0, 0.055]], 8); }), bala = suelta((o) => o.lathe('gris', 0, 0, 0, [[0, -0.05], [0.045, -0.02], [0.045, 0.02], [0, 0.05]], 8, { color: 1.7 }));
    const a = entra('u_honda', { pelo: PELO[i], piel: PIEL[i + 2], tela: [0xd8b98a, 0xc98a5a][i], cinto: cuero }, (q, t) => { const u = (((t + f) % HONDA) + HONDA) % HONDA, lanza = suave(u, 2.6, 2.85) - suave(u, 3.6, 4.4), v = suave(u, 0.2, 0.7) * (1 - suave(u, 2.8, 2.9)); q.anda(0, 0); q.gira('torso', 0.22 * lanza - 0.06 * v, 0.55 * lanza - 0.25 * v, 0); q.gira('brazoD', 1.35 * lanza + 0.08 * v * osc(t, 12), 0, 0.12 * v * osc(t, 12, 1.5)); q.gira('antebrazoD', 0.5 * lanza); q.gira('brazoI', 0.4 * lanza, 0, 0); q.gira('musloI', -0.12 * v - 0.3 * lanza); q.gira('piernaI', 0.35 * lanza); q.gira('cabeza', 0, 0.25 * v - 0.45 * lanza, 0);
      q.g.updateMatrixWorld(true); mano.setFromMatrixPosition(q.h.antebrazoD.matrixWorld); const d = q.dir ||= new T.Vector3(), j = tallas.get('u_honda')[0].userData.joints; d.set(j.manoD[0] - j.antebrazoD[0], j.manoD[1] - j.antebrazoD[1] + 0.06, j.manoD[2] - j.antebrazoD[2]).applyQuaternion(q.h.antebrazoD.getWorldQuaternion(new T.Quaternion())); mano.add(d); tira.position.copy(mano);
      const s = max(0, u - 0.5), w = 2 * PI * (1.1 * s + 0.35 * s * s); if (u > 0.5 && u < 2.85) { tira.rotation.set(0.12, w, 0, 'YXZ'); } else { const c = suave(u, 2.85, 3.3); tira.rotation.set(mezcla(0.2, 1.45, c), g, 0, 'YXZ'); }
      const vuelo = (u - 2.8) / 0.52; if (vuelo > 0 && vuelo < 1) { bala.position.set(mezcla(x, b[0] + 0.3, vuelo), mezcla(y + 1.95, y0(...b) + 1.05, vuelo) + 1.1 * vuelo * (1 - vuelo), mezcla(z, b[1], vuelo)); bala.scale.setScalar(1.6); } else if (u >= 0.5 && u <= 2.8) { bala.position.set(0, 0.0, 0.84).applyQuaternion(tira.quaternion).add(mano); bala.scale.setScalar(1); } else { bala.position.set(b[0] + 0.35, y0(...b) + 0.06, b[1] + 0.1); bala.scale.setScalar(vuelo > 9 || u < 0.5 ? 0.001 : 1.3); } }, [x, y, z, g]); void a; });
  // Recua con provisiones, aguador, porteador, perro
  const r3 = (r, dx = 0) => new Camino(r.map(([x, z]) => [x + dx, y0(x + dx, z), z])), recua = r3(P.recua); for (let i = 0; i < 3; i++) caminar('burro', {}, recua, 0.62, 12 + i * 2.6, { animal: 1 }); caminar('aguador', { pelo: PELO[4], piel: PIEL[4], tela: 0xc8a06a }, r3(P.recua, 0.95), 0.62, 16.6, { brazos: 0, falda: 1 }); caminar('porteador', { pelo: PELO[0], piel: PIEL[2], tela: 0xa9673c, cinto: 0x4a3020 }, r3(P.recua, -0.8), 0.62, 9.4, { brazos: 0, falda: 1 });
  caminar('perro', {}, new Camino([[-15.4, -11.2], [-13.8, -7.6], [-8.6, -7.4], [-7.6, -10.6], [-10.6, -12.4]].map(([x, z]) => [x, y0(x, z), z]), true), 1.05, 3, { animal: 1 });
  caminar('u_ibero', { pelo: PELO[1], tela: 0xf0e6d0, orla: 0x6a1a3a, cinto: cuero }, r3(P.guardia), 0.8, 4, { brazos: 0, falda: 0.9 }); entra('vendedor', { pelo: PELO[1], tela: 0x9b2d27, cinto: 0xe8d8b0 }, (a, t) => { alma(a, t, 4, 0.8); a.gira('torso', 0, 0.3 * osc(t, 0.45), 0); }, en(5.6, -11.2, -0.5));
  // Vigilantes de la ronda: cada uno en su tramo
  for (const [t, a, b] of rondas) { const y = tramos[t].y + M.ronda, e = t === 'g' ? E : EC[t][1]; e.caminar('u_lancero', { pelo: PELO[2], piel: PIEL[round(b) & 3], tela: 0xb0452e, orla: 0xe8d3a0, cinto: cuero }, new Camino([[a, y, -1.5], [b, y, -1.5]]), 0.7, a * 3 + 90, { brazos: 0, falda: 0.95 }); }
  // Torre: el cuerno y dos vigías
  const yt = TO.y + TO.alto; entra('u_cuerno', { pelo: PELO[0], piel: PIEL[1], tela: 0xb0452e, orla: 0xe8d3a0, cinto: cuero }, (a, t) => { const u = t % CUERNO, s = pulso(u, 0.2, 6.6, 0.8); a.anda(0, 0); a.gira('torso', -0.1 * s + 0.015 * osc(t, 0.8), 0.12 * osc(t, 0.4) * (1 - s), 0); a.gira('brazoD', 0.75 * (1 - s), 0, 0); a.gira('brazoI', 0.75 * (1 - s), 0, 0); a.gira('cabeza', -0.06 * s, 0.4 * osc(t, 0.3) * (1 - s), 0); }, [TO.x0 + 3, yt, TO.z1 - 1.5, -0.15]);
  for (const [x, z, g] of [[TO.x0 + 1.4, TO.z1 - 1.3, -0.5], [TO.x1 - 1.4, TO.z1 - 1.3, 0.4], [TO.x1 - 1.5, TO.z0 + 4.4, 1.5]]) entra('u_lancero', { pelo: PELO[2], tela: 0xf0e6d0, orla: 0x9b2d27, cinto: cuero }, (a, t) => alma(a, t, x, 1), [x, yt, z, g]);
  // Interiores: dados, arma afilada y cuentas del almacén
  const zb = tramos.b.y; entra('u_dados', { pelo: PELO[1], piel: PIEL[3], tela: 0xd9a441, orla: 0x6a1a3a, cinto: cuero }, (a, t) => { const u = (t % 13 % 4.2), ag = pulso(u, 1, 2.1, 0.25), tir = pulso(u, 1.95, 2.9, 0.25); a.anda(0, 0); a.gira('brazoD', -0.35 * ag - 0.1 * tir, 0, 0.12 * ag * osc(t, 26)); a.gira('antebrazoD', -0.4 * ag + 0.25 * tir); a.gira('torso', 0.05 * tir + 0.02 * osc(t, 1), 0, 0); a.gira('cabeza', 0.1, 0.25 * osc(t, 0.6), 0); }, [b2.xc + 0.35, zb + 0.45, 1.35, PI]);
  EC.c[0].entra('u_afila', { pelo: PELO[0], piel: PIEL[2], tela: 0xf0e6d0, orla: 0x9b2d27, cinto: cuero }, (a, t) => { const u = (t % AFILA) / AFILA, s = u < 0.42 ? suave(u, 0, 0.42) : 1 - suave(u, 0.55, 0.86); a.anda(0, 0); a.gira('brazoD', -0.05, 0.28 * s - 0.12, 0); a.gira('torso', 0.02 * osc(t, 0.9), 0.05 * s, 0); a.gira('cabeza', 0.22, 0.06 * osc(t, 0.6), 0); }, [c2.xc, tramos.c.y + M.piso1 + 0.45, -1.4, 0.1]);
  entra('escriba', { pelo: PELO[0], piel: PIEL[0], tela: 0xf1e6cf, orla: 0x6a1a3a, cinto: cuero }, (a, t) => { alma(a, t, 5, 0.6); a.gira('antebrazoD', 0.05 * osc(t, 6.4), 0.1 * osc(t, 4.8), 0); }, [a1.x0 + 1.1, 0, -1.5, 0.1]); entra('porteador', { pelo: PELO[3], piel: PIEL[4], tela: 0xc98a5a, cinto: cuero }, (a, t) => { alma(a, t, 2, 0.5); }, [a1.x1 - 0.9, 0, -0.9, -0.9]);

  // ---------- elefante ----------
  { const camino = new Camino(vuelta(), true), r = { v: null }, el = new Elefante(tallas.get('u_elefante'), (a, t) => { const g = camino.en(4 + t * 0.62, a.g.position), d = atan2(sin(g - (r.v ?? g)), cos(g - (r.v ?? g))); r.v = (r.v ?? g) + d * (r.t === undefined ? 1 : 1 - exp(-max(0, t - r.t) * 1.6)); r.t = t; a.g.rotation.y = r.v + 0.06; }); el.g.scale.setScalar(1.02); escena.add(el.g); E.actores.push(el);
    const jinete = entra('u_cornaca', { pelo: PELO[2], piel: PIEL[4], tela: 0xf1e8d4, orla: 0x9b2d27, cinto: cuero }, (a, t) => { a.anda(0, 0); a.gira('torso', 0.03 * osc(t, 1.75), 0.08 * osc(t, 0.5), 0.03 * osc(t, 3.5)); a.gira('cabeza', 0.05, 0.3 * osc(t, 0.4), 0); a.gira('brazoD', 0.12 * osc(t, 0.8)); }, [0, 0, 0, 0]), dt = jinete.detalle.bind(jinete); jinete.detalle = () => dt(el.nivel || 0); el.h.torso.add(jinete.g); jinete.g.position.set(0, 0.66, 0.5);
    caminar('u_ibero', { pelo: PELO[4], piel: PIEL[4], tela: 0xd9a441, orla: 0x6a1a3a, cinto: cuero }, camino, 0.62, 8.0, { brazos: 0, falda: 0.9 }); }
  // Palomas en la calle
  { const n = round(12 * densidad), sitio = Array.from({ length: n }, () => ({ x: 1.5 + rnd(-1.6, 1.6), z: -6.4 + rnd(-1, 1), a: rnd(0, 6), f: rnd(0, 20), v: rnd(0.5, 1) })), ms = sitio.map(() => new T.Matrix4()), v3 = new T.Vector3(), qu = new T.Quaternion(), eu = new T.Euler(), e1 = new T.Vector3(1, 1, 1); E.repetir('paloma', ms, mats.tallaBarro, [9, 26], { movil: true, radio: 0.3 }); reloj.push((t) => sitio.forEach((s, i) => { const u = t * s.v + s.f, pica = max(0, sin(u * 2.3)) ** 6, x = s.x + 0.45 * sin(u * 0.21), z = s.z + 0.45 * cos(u * 0.17); ms[i].compose(v3.set(x, y0(x, z), z), qu.setFromEuler(eu.set(0.75 * pica, s.a + 0.9 * sin(u * 0.3), 0, 'YXZ')), e1); })); }
  // Estandartes de la torre
  { const cv = document.createElement('canvas'), c = cv.getContext('2d'), arco = (y, r) => { c.beginPath(); c.arc(230, y, r, 0, 2 * PI); c.fill(); }; cv.width = 512; cv.height = 292; c.fillStyle = '#4a1230'; c.fillRect(0, 0, 512, 292); c.fillStyle = '#f0dfb4'; arco(150, 92); c.fillStyle = '#4a1230'; arco(122, 80); c.fillRect(120, 0, 220, 118); c.fillStyle = '#f0dfb4'; arco(112, 38); c.fillStyle = '#c48a2e'; c.fillRect(462, 0, 50, 292); c.fillRect(0, 0, 512, 10); c.fillRect(0, 282, 512, 10);
    const tex = new T.CanvasTexture(cv); tex.colorSpace = T.SRGBColorSpace; tex.anisotropy = 4; const mat = new T.MeshStandardMaterial({ map: tex, roughness: 0.85, side: T.DoubleSide }); soltar.push(tex, mat);
    for (const [x, f] of [[TO.x0 + 0.5, 0], [TO.x1 - 0.5, 1.7]]) { const g = new T.PlaneGeometry(2.1, 1.2, 18, 4), p = g.attributes.position, o = Float32Array.from(p.array), m = new T.Mesh(g, mat); m.castShadow = true; m.position.set(x, yt + 4.45, TO.z1 - 0.95); escena.add(m); reloj.push((t) => { for (let i = 0; i < p.count; i++) { const u = (o[i * 3] + 1.05) / 2.1, s = sin(u * 6 - t * 5 + f) * 0.2 * u; p.setXYZ(i, u * 2.02, o[i * 3 + 1] * (1 - 0.35 * u) - 0.12 * u, s); } p.needsUpdate = true; g.computeVertexNormals(); }); } }

  // ---------- fuego y humo ----------
  const humo = new Humo(uT, [{ p: [hx, y0(hx, hz) + 0.1, hz], fuego: 0.7, h: 0, r: 0.24 }, { p: [hx, y0(hx, hz) + 0.9, hz], fuego: -0.7, h: 4.5, r: 0.22 }, { p: [TO.x1 - 1.6, yt + 1.2, TO.z0 + 1.7], fuego: 0.8, h: 5, r: 0.28 }, { p: [b1.xc - 0.4, zb + 0.08, 0.9], fuego: 0.55, h: 1.6, r: 0.17 }], { alta: 1, media: 0.7, ligera: 0.45 }[nivel]); escena.add(humo.malla);

  const frustum = new T.Frustum(), mv = new T.Matrix4(), estado = () => Object.fromEntries(Object.entries(abierta).map(([k, s]) => [k, s.abierta ? descubre[k] : 0]));
  return {
    sonidos: sonidos(), get tiempo() { return uT.value; }, escena, vistas, ficha, capas, actores: todos.flatMap((e) => e.actores), bandadas: todos.flatMap((e) => e.bandadas), andantes: E.andantes, quietos: E.quietos, libre,
    macizo: (x, z) => macizo(x, z, estado()), salas: abierta, boton: { texto: 'Abrir la muralla', quita: true }, limites: { x: [-39, 35], y: [0, 18], z: [-21, 23], borde: [-40.2, 36.2, -22.2, 24.2], lejos: 135 }, radio: 45, silueta: contorno.flatMap(([x, z]) => [[x, -4, z], [x, 13, z]]), centro: new T.Vector3(-2, 2, 1),
    // Al abrir un tramo se levantan la ronda y, si se mira la planta baja, también el piso alto con su gente.
    cubre() { const e = estado(); for (const t of ['a', 'b', 'c']) { capas[t][1].g.visible = e[t] < 1; capas[t][0].g.visible = e[t] < 2; } },
    actualiza(dt, camara) { const t = (uT.value += dt); mv.multiplyMatrices(camara.projectionMatrix, camara.matrixWorldInverse); frustum.setFromProjectionMatrix(mv); E.actualiza(t, camara, frustum); for (const [k, l] of Object.entries(EC)) l.forEach((e, n) => { if (capas[k][n].g.visible) e.actualiza(t, camara, frustum); }); },
    dispose() { for (const e of todos) e.dispose(); humo.dispose(); for (const x of soltar) x.dispose?.(); escena.traverse((o) => { if (o.isMesh && !o.isInstancedMesh) o.geometry.dispose(); }); for (const l of tallas.values()) for (const g of l) g.dispose(); for (const m of Object.values(mats)) m.dispose(); },
  };
}
