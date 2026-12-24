// Lo que se mueve en el submarino Peral: once tripulantes en su puesto, hélices, rueda, aparato de profundidades, peces y la lancha que espera arriba. Nadie es un retrato.
import * as T from '../../vendor/three.module.js';
import { molde, afueras } from './foto-maqueta.js';
import { Obra, dice } from './obra.js';
import { Humo } from './humo.js';
import { tubo } from './puerto-barcos.js';
import { lin, piel } from './batel-barcos.js';
import { C, helice, rueda, lanchaVapor } from './peral-obra.js';
import { ciclo, giroDe, EJE, AGUA, X0, X1, Z0, Z1, RUEDA, APARATO as AP, VERTICALES, EJES, HELICE, RY, grueso, GENTE, LANCHA, TORRE as TR, fondo, suave } from './peral-datos.js';
const { sin, cos, max, min, abs, PI, atan2 } = Math, H = PI / 2, TAU = 2 * PI, osc = (t, w, f = 0) => sin(t * w + f);
const PIEL = [0xd2a07a, 0xc89470, 0xbe8660, 0xdcae8a, 0xb87f5a], PELO = [0x2a1c14, 0x1c1614, 0x4a3424, 0x5e4630, 0x18130f];
export const VUELTAS = 1.6; // vueltas por segundo de las hélices grandes, más lentas que las reales para que se vean
export const BANCOS = [{ n: 46, c: [-6.5, -5.4, -4.9], a: 7.2, b: 1.7, v: 0.13, s: 0.8, col: [0x8fa9b0, 0xa9bcc0] }, { n: 34, c: [7.6, -12.7, -4.7], a: 6, b: 1.4, v: -0.1, s: 0.95, col: [0x9a9a78, 0xb0a878] }, { n: 7, c: [-12.4, -13.0, 2.6], a: 2.6, b: 1.6, v: 0.16, s: 1.9, col: [0x6d5a44, 0x54483a] }];
export const enBanco = (b, i, t) => { const f = (i * 0.618) % 1, g = (i * 0.754) % 1, w = b.v * t + (i / b.n) * TAU * (b.n > 10 ? 0.24 : 1), a = b.a - 0.9 * f, q = b.b - 0.5 * g; return [b.c[0] + a * cos(w), b.c[1] + (g - 0.5) * (b.n > 10 ? 1.7 : 1) + 0.18 * sin(t * 0.7 + i), b.c[2] + q * sin(w), atan2(-a * sin(w) * b.v, q * cos(w) * b.v)]; };

export async function construir(X) {
  const { A, E, mats, escena, uT, U, nivel, soltar, avisar, respiro, focos, ligera, dato, tallas } = X, r0 = dice(77);
  const viste = (k) => (/torre|mesa|reloj|p_aparato|catalejo|senala/.test(k) ? { tela: 0x232c40, manto: 0x2a3040, orla: 0xb8904a } : /torpedo|cierre|timon|patron/.test(k) ? { tela: k === 'p_cierre' ? 0xd8d2c2 : 0x34445c, manto: 0x3a4456, orla: 0x20242c } : k === 'p_notas' ? { tela: 0x5a4c3e, manto: 0x4a4038, orla: 0x7a6a50 } : { tela: { p_cuadro: 0x55687a, p_aire: 0x6d6a5c, p_aceite: 0x4c5c6e }[k] || 0x55687a, manto: 0x4a4640, orla: 0x3a3430 });
  let nT = 0; const tono = (k) => { const i = nT++; return { piel: PIEL[(i * 3) % 5], pelo: PELO[(i * 2) % 5], ...viste(k), opciones: { seda: 0 } }; };
  const grupo = (fn, donde = escena) => { const O = new Obra(), g = new T.Group(); fn(O); O.meshes(mats, g); donde.add(g); return g; };
  const pon = (k, x, y, z, g, fn) => (tallas.has(k) ? E.entra(k, tono(k), fn, [x, y, z, g]) : { g: new T.Group(), gira() {}, anda() {} });

  // ---------- a bordo ----------
  avisar('Embarcando la dotación…'); await respiro();
  const pie = (a) => a.anda(0, 0), gestos = {
    mirillas: (a, t) => { pie(a); a.gira('torso', 0.02, 0.25 * osc(t, 0.22), 0); a.gira('cabeza', 0.02 * osc(t, 0.5), 0.5 * osc(t, 0.22, 0.5), 0); },
    mesa: (a, t) => { const m = suave(0.55, 0.95, osc(t, 0.19)); a.gira('torso', 0.02 + 0.03 * osc(t, 0.5), 0.05 * osc(t, 0.3), 0); a.gira('brazoD', 0.03 * osc(t, 1.4), 0.12 * osc(t, 0.45), 0); a.gira('cabeza', 0.22 - 0.35 * m, 0.1 * osc(t, 0.4), 0); },
    reloj: (a, t) => { const m = suave(0.2, 0.7, osc(t, 0.24)); pie(a); a.gira('torso', 0.02, -0.3 * m, 0); a.gira('cabeza', 0.24 - 0.2 * m, 0.12 - 0.5 * m, 0); },
    aparato: (a, t) => { const c = ciclo(t); pie(a); a.gira('torso', 0.04 + 0.02 * osc(t, 0.6), 0.16 * c.proa, 0); a.gira('brazoI', 0.12 * c.proa, 0, 0); a.gira('brazoD', -0.14 * c.proa, 0, 0); a.gira('cabeza', 0.05, 0.12 * osc(t, 0.35), 0); },
    torpedo: (a, t) => { pie(a); a.gira('torso', 0.03 * osc(t, 0.8), 0.14 * osc(t, 0.5), 0); a.gira('brazoI', 0.06 * osc(t, 1), 0.12 * osc(t, 0.5), 0); a.gira('brazoD', 0.06 * osc(t, 1, 1), 0.12 * osc(t, 0.5), 0); a.gira('cabeza', -0.1, 0.18 * osc(t, 0.4), 0); },
    cierre: (a, t) => { const m = suave(0.1, 0.8, osc(t, 0.33)); a.gira('torso', 0.03 * osc(t, 0.9), 0.06 * m, 0); a.gira('brazoI', -0.18 * m, 0, 0); a.gira('brazoD', 0.12 * m, 0, 0); a.gira('cabeza', 0.05, 0.1 * osc(t, 0.4), 0); },
    timon: (a, t) => { const w = timonel(t); pie(a); a.gira('torso', 0.03, 0.2 * w, 0); a.gira('brazoI', -0.35 * w, 0, 0); a.gira('brazoD', 0.35 * w, 0, 0); a.gira('cabeza', 0.03, 0.25 * osc(t, 0.27), 0); },
    notas: (a, t) => { const m = suave(0.6, 0.9, osc(t, 0.23, 1)); a.gira('torso', 0.02 * osc(t, 0.8), 0.05 * osc(t, 0.3), 0); a.gira('brazoD', 0.04 * osc(t, 4.4) * (1 - m), 0.05 * osc(t, 1.1) * (1 - m), 0); a.gira('cabeza', 0.18 - 0.28 * m, 0.4 * m, 0); },
    cuadro: (a, t) => { const m = suave(0.3, 0.8, osc(t, 0.29)); pie(a); a.gira('torso', 0.02, 0.1 * osc(t, 0.29), 0); a.gira('brazoD', 0.35 * m, 0.1 * osc(t, 0.5), 0); a.gira('cabeza', -0.02 + 0.12 * m, 0.22 * osc(t, 0.36), 0); },
    aire: (a, t) => { const w = 0.5 * osc(t, 1.6); a.gira('torso', 0.05 * w, 0.06 * w, 0); a.gira('brazoI', -0.2 * w, 0, 0); a.gira('brazoD', 0.2 * w, 0, 0); a.gira('cabeza', 0.08, 0.16 * osc(t, 0.3), 0); },
    bomba: (a, t) => { const c = ciclo(t); pie(a); a.gira('torso', 0.04 * osc(t, 0.7) + 0.05 * c.bomba, 0.12 * osc(t, 0.31), 0); a.gira('brazoD', 0.08 * osc(t, 0.7), 0.1 * osc(t, 0.6), 0); a.gira('cabeza', -0.12, 0.2 * osc(t, 0.4), 0); },
  };
  const timonel = (t) => 0.5 * sin(t * 0.41) + 0.35 * sin(t * 0.67 + 1), gente = {}; for (const p of GENTE) gente[p.k] = pon(p.k, p.x, EJE + p.y, p.z, p.g, gestos[p.que]);
  const volante = new T.Group(); volante.position.set(RUEDA.x + 0.04, EJE + 0.22, RUEDA.z); escena.add(volante); grupo((O) => { rueda(O, 0.31, 0.022, 8, C.madera, 0.1); }, volante);
  // Balancín del aparato de profundidades y la aguja de la presión
  const balancin = new T.Group(); balancin.position.set(AP.x + 0.18, EJE + 0.66, AP.z); escena.add(balancin); grupo((O) => { tubo(O, 'metal', [[-0.36, 0, 0], [0.32, 0, 0]], 0.02, 6, C.acero); for (const x of [-0.36, 0.32]) O.lathe('metal', x, -0.12, 0, [[0, 0], [0.05, 0.02], [0.05, 0.09], [0, 0.12]], 12, { color: C.bronce }); O.lathe('metal', 0, -0.03, 0, [[0, 0], [0.035, 0], [0.035, 0.06], [0, 0.06]], 12, { color: C.laton }); }, balancin);
  const esferaP = new T.Group(); esferaP.position.set(AP.x - 0.2, EJE + 0.3, AP.z + 0.13); esferaP.rotation.y = 0.35; escena.add(esferaP); const aguja = grupo((O) => O.box('mate', 0, -0.012, 0.062, 0.008, 0.08, 0.004, { color: C.negro, skip: '' }), esferaP);

  // ---------- hélices ----------
  const giran = []; for (const s of [-1, 1]) { const q = new T.Group(); q.position.set(HELICE, EJE, s * EJES); q.rotation.z = -H; escena.add(q); const h = grupo((O) => helice(O, 0.47, 4, 1, C.bronce), q); giran.push([h, s]); } // [H] cuatro palas
  const vert = VERTICALES.map((x) => { const q = new T.Group(); q.position.set(x, EJE - RY * grueso(x) - 0.24, 0); escena.add(q); return grupo((O) => helice(O, 0.27, 3, 1, C.bronce), q); });

  // ---------- el mar ----------
  avisar('Soltando los peces…'); await respiro();
  const pez = molde((O) => { const P = [[0, 0, 0.17], [0.02, 0.035, 0.12], [0.032, 0.058, 0.04], [0.026, 0.05, -0.05], [0.01, 0.02, -0.13], [0.004, 0.012, -0.15]], f = P.map(([w, h, z]) => Array.from({ length: 9 }, (_, i) => { const a = (i / 8) * TAU; return [w * sin(a), h * cos(a), z]; })); piel(O, 'x', f, lin(0x5c747a), { lado: 1 }); const c = lin(0x4c5c60); O.quad('x', [0, 0.008, -0.14], [0, -0.008, -0.14], [0, -0.062, -0.215], [0, 0, -0.18], c); O.quad('x', [0, 0.008, -0.14], [0, 0, -0.18], [0, 0.062, -0.215], [0, 0.03, -0.17], c); O.quad('x', [0, 0.05, 0.05], [0, 0.092, -0.01], [0, 0.066, -0.06], [0, 0.045, -0.06], c); }), col = new T.Color(), m4 = new T.Matrix4(), qq = new T.Quaternion(), eu = new T.Euler(), v3 = new T.Vector3(), s3 = new T.Vector3();
  const bancos = BANCOS.filter((_, i) => !ligera || i !== 1).map((b) => { const n = ligera ? Math.ceil(b.n * 0.55) : b.n, m = new T.InstancedMesh(pez, mats.pezP, n); for (let i = 0; i < n; i++) m.setColorAt(i, col.set(b.col[i % 2]).multiplyScalar(0.2 + 0.12 * r0())); m.frustumCulled = false; escena.add(m); return { b, m, n }; });
  // Partículas que derivan con la corriente
  const np = ligera ? 160 : 420, uP = { uT, uAlto: { value: 500 } }, gp = new T.BufferGeometry(), pp = [], pa = []; for (let i = 0; i < np; i++) { const x = r0(X0 + 0.5, X1 - 0.5), z = r0(Z0 + 0.4, Z1 - 0.4); pp.push(x, r0(fondo(x, z) + 0.6, z > AGUA ? -3.5 : -0.8), z); pa.push(r0(), r0()); } gp.setAttribute('position', new T.Float32BufferAttribute(pp, 3)); gp.setAttribute('aP', new T.Float32BufferAttribute(pa, 2));
  const mp = new T.ShaderMaterial({ uniforms: uP, transparent: true, depthWrite: false, blending: T.AdditiveBlending, vertexShader: 'attribute vec2 aP; uniform float uT, uAlto; varying float vK; void main(){ vec3 p=position; p.x+=.5*sin(uT*.11+aP.x*40.); p.y+=.28*sin(uT*.17+aP.y*50.); p.z+=.2*sin(uT*.13+aP.x*70.); vec4 q=modelViewMatrix*vec4(p,1.); gl_Position=projectionMatrix*q; float s=(.018+.022*aP.y)*projectionMatrix[1][1]*uAlto/-q.z; gl_PointSize=max(1.,s); vK=min(1.,s*s)*(.5+.5*aP.x); }', fragmentShader: 'varying float vK; void main(){ vec2 q=gl_PointCoord-.5; float d=smoothstep(.25,.0,dot(q,q)); gl_FragColor=vec4(vec3(.16,.27,.27)*d*vK*.6,1.); }' }), motas = new T.Points(gp, mp); motas.frustumCulled = false; motas.onBeforeRender = (r) => { const t = r.getRenderTarget(); uP.uAlto.value = (t ? t.height : r.domElement.height) * 0.5; }; escena.add(motas); soltar.push(mp);
  // Haz del reflector eléctrico, que se deshace a lo lejos
  const Lh = 5.4, gh = new T.CylinderGeometry(0.14, 1.15, Lh, 28, 1, true); gh.translate(0, -Lh / 2, 0); const mh = new T.ShaderMaterial({ uniforms: { uT }, transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending, vertexShader: 'varying float vL; varying vec3 vN, vV; void main(){ vL=-position.y; vec4 q=modelViewMatrix*vec4(position,1.); vN=normalize(normalMatrix*normal); vV=normalize(-q.xyz); gl_Position=projectionMatrix*q; }', fragmentShader: `varying float vL; varying vec3 vN, vV; void main(){ float u=vL/${Lh.toFixed(2)}, f=pow(abs(dot(normalize(vN),normalize(vV))),1.7); gl_FragColor=vec4(vec3(.95,.86,.6)*f*pow(1.-u,1.6)*.34,1.); }` }), haz = new T.Mesh(gh, mh); haz.position.set(TR.x - TR.a - 0.22, EJE + 1.72, 0); haz.rotation.z = -H - 0.1; haz.frustumCulled = false; haz.renderOrder = 4; escena.add(haz); soltar.push(mh);

  // ---------- arriba ----------
  avisar('Botando la lancha…'); await respiro();
  const W = new T.Group(); W.position.set(LANCHA.x, 0, LANCHA.z); W.rotation.y = LANCHA.yaw; escena.add(W); grupo((O) => lanchaVapor(O, A), W);
  const sube = (k, x, y, z, g, fn) => { const a = pon(k, x, y, z, g, fn); W.add(a.g); return a; }, S = A.lancha = { patron: sube('p_patron', 0, 0.52, -3.2, 0, (a, t) => { a.gira('torso', 0.02, 0.06 * osc(t, 0.3), 0); a.gira('cabeza', 0.02, 0.3 * osc(t, 0.25), 0); }), vigia: sube('p_catalejo', -0.12, 0.18, 3.15, 0.35, (a, t) => { pie(a); a.gira('torso', -0.02, 0.45 * osc(t, 0.16), 0); a.gira('cabeza', 0.03, 0.04 * osc(t, 0.3), 0); }), senala: sube('p_senala', -0.42, 0.18, 2.35, -0.8, (a, t) => { const m = suave(-0.2, 0.5, osc(t, 0.21)); pie(a); a.gira('torso', 0.02, 0.2 * osc(t, 0.21), 0); a.gira('brazoD', 0.7 * (1 - m), 0, 0); a.gira('cabeza', 0.04, 0.2 * osc(t, 0.3), 0); }) }; void S;
  const humo = new Humo(uT, [{ p: [LANCHA.x + 0.55 * sin(LANCHA.yaw), 2.35, LANCHA.z + 0.55 * cos(LANCHA.yaw)], fuego: 0, h: 4.5, r: 0.16 }], ligera ? 0.5 : 1); escena.add(humo.malla); soltar.push(humo);

  // ---------- luces ----------
  const lampara = [[-0.75, 1.85, 0.0, 9, 4.2], [-3.3, 0.98, -0.1, 11, 5], [3.1, 1.02, -0.05, 12, 5.2], [-5.9, 0.78, -0.05, 8, 4.4], [6.4, 0.72, 0, 10, 4.6], [1.1, 1.08, -0.1, 9, 4.2], [-8.0, 0.55, 0, 4, 3], [4.8, 0.9, -0.2, 7, 4]].map(([x, y, z, k, al]) => ({ i: focos.pon(0xffc98a, k * 0.75, x, EJE + y, z, al), x, y, z })); focos.pon(0xfff0c8, 5, TR.x - TR.a - 1.6, EJE + 1.6, 0, 4);
  grupo((O) => { for (const { x, y, z } of lampara) O.at(0, EJE, 0, 0, () => { O.lathe('luz', x, y + 0.03, z, [[0.02, 0], [0.045, 0.04], [0.045, 0.09], [0.025, 0.13]], 12); O.lathe('metal', x, y + 0.15, z, [[0.09, 0], [0.03, 0.05], [0.02, 0.1]], 12, { color: C.laton }); }); });

  // ---------- el mar de alrededor ----------
  const lejos = afueras(escena, (O, M, F) => { M.fondoM = F(0x1f6472, { rough: 0.25, tone: 0.3 }); const R = [[X1, 60], [60, 260], [260, 560]]; for (const [a, b] of R) for (let i = 0; i < 24; i++) { const u = (i / 24) * TAU, v = ((i + 1) / 24) * TAU, p = (w, r) => { const k = r === X1 ? 1 : 0, cx = cos(w), cz = sin(w), q = k ? min(X1 / max(1e-3, abs(cx)), (cz < 0 ? -Z0 : AGUA) / max(1e-3, abs(cz))) : r; return [q * cx, -0.12, q * cz]; }; O.quad('fondoM', p(v, a), p(u, a), p(u, b), p(v, b)); } }, mats, { borde: [X0, X1, Z0, AGUA], alto: 16, dentro: [6, 16], choca: (x, y) => suave(0.2, 1.4, y) }); soltar.push(lejos);

  const mueve = (t) => {
    const c = ciclo(t), w = timonel(t); dato.t = c.t; dato.proa = abs(c.proa); dato.popa = abs(c.popa); dato.bomba = c.bomba; dato.hondo = c.hondo;
    volante.rotation.x = 1.1 * w; balancin.rotation.z = 0.16 * c.proa + 0.02 * osc(t, 1.1); aguja.rotation.z = -1.9 + 0.9 * (c.hondo - 10) * 2; giran.forEach(([h, s]) => { h.rotation.y = s * t * VUELTAS * TAU; }); vert[0].rotation.y = giroDe(t, 'proa') * 5; vert[1].rotation.y = giroDe(t, 'popa') * 5;
    W.position.y = 0.05 * osc(t, 0.9); W.rotation.set(0.014 * osc(t, 0.8), LANCHA.yaw, 0.03 * osc(t, 0.7, 1));
    for (const { b, m, n } of bancos) { for (let i = 0; i < n; i++) { const [x, y, z, g] = enBanco(b, i, t); m4.compose(v3.set(x, y, z), qq.setFromEuler(eu.set(0, g + 0.16 * sin(t * 7 + i * 2), 0)), s3.setScalar(b.s * (0.8 + 0.4 * ((i * 0.37) % 1)))); m.setMatrixAt(i, m4); } m.instanceMatrix.needsUpdate = true; }
  }; mueve(6);
  return { lejos, gente, bancos, antesDeReflejar(q) { humo.malla.visible = motas.visible = haz.visible = !q; }, actualiza(t, c) { mueve(t); U.uTapa.value = lejos.ve(c.position) * 0.42; } };
}
