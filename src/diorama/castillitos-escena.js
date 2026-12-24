// Lo que se mueve en Castillitos: el proyectil desde el pañol hasta la recámara, la pieza, los motores y los artilleros.
import * as T from '../../vendor/three.module.js';
import { suave, uno, vuelta } from './foto-maqueta.js';
import { Obra } from './obra.js';
import { tubo } from './puerto-barcos.js';
import { lin } from './batel-barcos.js';
import { C, bala, saco, vagon, volante, base, carapacho, canon, cuna, cierre, carroGrua, garra, bandeja, lejania } from './castillitos-obra.js';
import { ciclo, EXP, PIEZA as P, PROYECTIL as B, TUBO, RUMBO, RIEL, VIA, VIA2, PILA, FACH, PENA, X0, CICLO } from './castillitos-datos.js';
const { sin, cos, max, min, PI, round } = Math, H = PI / 2, osc = (t, w, f = 0) => sin(t * w + f);
const PIEL = [0xc68a60, 0xb97f56, 0xd19a70, 0xa9714a, 0xd9a27a], PELO = [0x1c1614, 0x2a1c14, 0x18130f, 0x4a3424];

export async function construir(X) {
  const { A, E, mats, escena, uT, nivel, rnd, soltar, avisar, respiro, focos, ligera, dato } = X, V = new T.Vector3(), Q = new T.Quaternion(), Y = new T.Vector3(0, 1, 0), vivo = nivel !== 'ligera';
  // Monos de faena y uniforme de instrucción sin insignias
  const viste = (k) => (/maquin|engrasa/.test(k) ? { tela: 0x2f4a66, manto: 0x2f4a66, orla: 0x8a8a80 } : /oficial|jefe|mira/.test(k) ? { tela: 0x6d6a45, manto: 0x6d6a45, orla: 0x3a2c1c } : { tela: uno(rnd, [0x5f6640, 0x59603c, 0x666c48]), manto: uno(rnd, [0x59603c, 0x616843]), orla: 0x2e2a20 });
  let nT = 0; const tono = (k) => { const c = viste(k), i = nT++; return { piel: PIEL[(i * 3) % 5], pelo: PELO[i % 4], ...c, opciones: { seda: 0.05 } }; };
  const grupo = (fn, donde = escena) => { const O = new Obra(), g = new T.Group(); fn(O); O.meshes(mats, g); donde.add(g); return g; };

  // ---------- la pieza ----------
  avisar('Montando el cañón…'); await respiro();
  const fino = !ligera, pz = new T.Group(), alza = new T.Group(); escena.add(pz); pz.position.set(P.x, EXP, P.z); grupo((O) => base(O, fino), pz); alza.position.y = TUBO.munon; pz.add(alza); grupo((O) => cuna(O), alza); const tubo1 = grupo((O) => canon(O, fino), alza), tapa = grupo((O) => cierre(O), tubo1); tapa.position.set(0.86, 0, -TUBO.atras); tapa.scale.x = -1;
  const capz = new T.Group(); A.capa.g.add(capz); capz.position.copy(pz.position); grupo((O) => carapacho(O, fino), capz);
  // Atacador hidráulico: empuja el proyectil y las cargas desde detrás de la teja
  const ataca = grupo((O) => { tubo(O, 'acero', [[0, 0, -2.6], [0, 0, 0]], 0.05, 8, C.pulido); tubo(O, 'acero', [[0, 0, -0.05], [0, 0, 0.05]], 0.15, 14, C.laton); }, pz); grupo((O) => { tubo(O, 'pintado', [[0, TUBO.munon - 0.02, -5.5], [0, TUBO.munon - 0.02, -5.05]], 0.2, 12, C.pieza); }, pz);

  // ---------- munición, grúa, vagonetas, motores ----------
  const giraT = (fn) => (O) => { const m = new T.Matrix4().makeRotationZ(-H); O.stack.push(m); O.normals.push(new T.Matrix3().getNormalMatrix(m)); fn(O, 'libre', 18); O.stack.pop(); O.normals.pop(); };
  const proy = grupo(giraT(bala)), carga = grupo(giraT(saco)), carro = grupo(vagon), carro2 = grupo(vagon), grua = grupo((O) => carroGrua(O)), pinza = grupo((O) => garra(O)); carro.position.z = VIA; carro2.position.z = VIA2; grua.position.x = PILA[0]; pinza.position.x = PILA[0]; const quietaG = grupo((O) => { carroGrua(O); O.at(0, 2.55, 0, 0, () => garra(O)); tubo(O, 'acero', [[0, 3.1, 0], [0, 3.42, 0]], 0.012, 5, C.acero); }); quietaG.position.set(RIEL[1], 0, -8.6);
  const cable = new T.Mesh(new T.CylinderGeometry(0.014, 0.014, 1, 6), mats.acero); escena.add(cable);
  // Bandejas: acompañan la carga en cada vuelco y vuelven a su sitio
  const bands = [['bala', B.r + 0.02, 30.2, 33.8, 36, 39.5], ['bala', B.r + 0.02, 43.2, 48.6, 52.4, 57], ['saco', 0.2, 30.6, 33.8, 36.5, 40], ['saco', 0.2, 46.2, 53, 56.4, 60]].map(([q, r, a, b, c, d]) => ({ q, a, b, c, d, g: grupo((O) => bandeja(O, r)) }));
  const ruedas = A.volantes.map(([x, y, z, s]) => { const g = grupo((O) => volante(O)); g.position.set(x, y, z); g.scale.setScalar(s); return g; });

  // ---------- la gente ----------
  avisar('Los artilleros ocupan sus puestos…'); await respiro();
  const suave1 = (f, k = 1) => (a, t) => { a.anda(0, 0); a.gira('torso', 0.02 + 0.015 * osc(t, 1.3, f), 0.05 * k * osc(t, 0.33, f), 0); a.gira('cabeza', 0.05 + 0.04 * osc(t, 0.5, f), 0.22 * k * osc(t, 0.31, f * 2), 0); }; let nF = 0;
  const pon = (k, x, y, z, g, o = {}) => (o.fn || vivo ? E.entra(k, tono(k), o.fn || suave1(nF++ * 1.7, o.k ?? 1), [x, y, z, g], o.s ?? 1) : E.pon(k, x, y, z, g, { fijo: 0.2 }));
  // Máquinas
  pon('w_c_engrasa', -29.2, 0.02, 2.05, PI - 0.15, { fn: (a, t) => { a.anda(0, 0); a.gira('torso', 0.1 + 0.05 * osc(t, 0.6), 0.1 * osc(t, 0.4), 0); a.gira('brazoD', 0.12 * osc(t, 0.6), 0, 0); a.gira('cabeza', 0.12, 0.08 * osc(t, 0.5), 0); } }); pon('w_c_maquinista', -24.2, 0.02, -6.2, PI); pon('w_c_maquinista', -31.4, 0.02, -2.2, 1.9);
  // Pañol: gruista con la botonera y dos que guían el proyectil
  pon('w_c_boton', -10.0, 0.02, 0.2, -1.9, { fn: (a, t) => { const b = ciclo(t); a.anda(0, 0); a.gira('torso', 0, 0.12 * osc(t, 0.3), 0); a.gira('cabeza', -0.1 + 0.2 * (1 - b.grua.y / 3), 0.1 + 0.25 * suave(-6, 1, b.grua.z), 0); a.gira('antebrazoD', 0.05 * osc(t, 2), 0, 0); } });
  const guia = pon('w_c_guia', -9.9, 0.02, -4, -H, { fn: () => {} });
  pon('w_c_mozo', -8.6, 0.02, 0.35, 0.6);
  // Pólvoras
  const lleva = pon('w_c_empuja', -9.9, 0.02, VIA2, H, { fn: () => {} }); pon('w_c_saca', -12.25, 0.02, 7.2, -H, { fn: (a, t) => { a.anda(0, 0); a.gira('torso', 0.08 + 0.1 * osc(t, 0.8), 0.12 * osc(t, 0.4), 0); a.gira('brazoI', 0.15 * osc(t, 0.8), 0, 0); a.gira('brazoD', 0.15 * osc(t, 0.8), 0, 0); } }); pon('w_c_mozo', -7.7, 0.02, 9.4, H + 0.3); pon('w_c_abraza', -8.2, 0.02, 4.6, 0.2);
  // Carga
  const empuja = pon('w_c_empuja', -13.6, 0.02, VIA, H, { fn: () => {} }); pon('w_c_palanca', 2.9, 0.02, -1.28, PI, { fn: (a, t) => { const b = ciclo(t), k = b.t > 31 && b.t < 47 ? 1 : 0; a.anda(0, 0); a.gira('torso', 0.05 + 0.06 * k * osc(t, 1.7), 0, 0); a.gira('brazoD', 0.2 * k * osc(t, 1.7), 0, 0); a.gira('cabeza', 0.1, -0.25 * k, 0); } }); pon('w_c_telefono', -1.1, 0.02, -2.3, -0.2); pon('w_c_mozo', 0.4, 0.02, -0.7, 1.2);
  // En la pieza: van en su grupo y giran con ella
  const sirve = [], enPieza = (k, x, y, z, g, fn) => { const a = E.entra(k, tono(k), fn || suave1(nF++ * 1.7, 0.7), [0, 0, 0, 0]); sirve.push([a, new T.Vector3(x, y, z), g]); return a; };
  for (const s of [-1, 1]) enPieza('w_c_punteria', s * 1.75, 0.61, 0.86, 0, (a, t) => { const b = ciclo(t), k = b.t > 59 && b.t < 79 ? 1 : 0.15; a.gira('torso', 0.06, 0, 0); a.gira('brazoI', 0.14 * k * osc(t, 3.2, s), 0, 0); a.gira('brazoD', -0.14 * k * osc(t, 3.2, s), 0, 0); a.gira('cabeza', 0.05, 0.06 * osc(t, 0.4, s), 0); });
  enPieza('w_c_cierre', 1.95, 0.06, -3.1, -0.5, (a, t) => { const b = ciclo(t); a.anda(0, 0); a.gira('torso', 0.08 + 0.1 * (1 - b.cierre), 0.25 * b.cierre, 0); a.gira('brazoD', -0.2 + 0.3 * b.cierre, 0, 0); a.gira('cabeza', 0.05, -0.2, 0); });
  enPieza('w_c_mozo', 1.2, 0.06, -4.7, -H, (a, t) => { const b = ciclo(t), k = b.t > 43 && b.t < 57 ? 1 : 0; a.anda(0, 0); a.gira('torso', 0.05 + 0.2 * k, 0, 0); a.gira('brazoI', -0.6 * k, 0, 0); a.gira('brazoD', -0.6 * k, 0, 0); a.gira('cabeza', 0.15, 0, 0); }); enPieza('w_c_jefe', -2.2, 0.06, -3.9, 1.0); enPieza('w_c_saca', -1.0, 0.06, -4.9, H - 0.5);
  // Explanada, peñasco, puerta y patio
  const tel = (a, t) => { const b = ciclo(t); a.anda(0, 0); a.gira('torso', 0, 0.1 * osc(t, 0.4), 0); a.gira('cabeza', 0, 0.2 * osc(t, 0.3) + 0.2 * b.telefono, 0); };
  pon('w_c_telefono', -4.5, EXP + 0.01, -7.1, 0.2, { fn: tel }); pon('w_c_oficial', -5.9, EXP + 0.01, -5.2, 1.2); pon('w_c_oidos', -3, EXP + 0.01, -9.2, 0.9); pon('w_c_oidos', -5.4, EXP + 0.01, -8.6, 1.1);
  const c7 = cos(0.75), s7 = sin(0.75), pena = (x, z) => [PENA.x + x * c7 + z * s7, PENA.alto - 0.0, PENA.z - x * s7 + z * c7]; for (const [k, x, z, g] of [['w_c_mira', -1.1, 1.0, 0.6], ['w_c_telefono', 1.2, 0.5, 0.5]]) { const q = pena(x, z); pon(k, q[0], PENA.alto - 0.28 + 1.35 - 1.0, q[2], g); }
  pon('w_c_oficial', FACH.x - 5.4, 0.01, -10.6, -1.2); pon('w_c_mozo', FACH.x - 6.6, 0.01, -9.8, 1.6); pon('w_c_guardia', FACH.x - 1.6, 0.01, 2.9, -H);
  const ronda = vuelta([[FACH.x - 4, 8], [FACH.x - 4, -30], [FACH.x - 6.2, -30], [FACH.x - 6.2, 8]], 1); for (let i = 0; i < (ligera ? 2 : 4); i++) E.anda(['w_c_mozo', 'w_c_maquinista', 'w_c_mozo', 'w_c_jefe'][i], { L: ronda.L, en: (s, d) => { const g = ronda.en(s, d); d.y = 0.01; return g; } }, 0.95, (i * ronda.L) / 4 + i * 2);
  E.reparte((k, a) => a.c || viste(k));

  // ---------- luces, disparo y lejanía ----------
  for (const [x, y, z] of A.lamparas) focos.pon(0xffd9a0, 20, x, y - 0.35, z, 11); focos.pon(0xffe2b8, 16, P.x, EXP + 3.2, P.z + 0.3, 8); focos.pon(0xffd9a0, 18, P.x - 0.6, 5.4, P.z + 2.2, 9);
  const tiro = new Disparo(ligera ? 0.45 : 1); escena.add(tiro.malla); soltar.push(tiro); const lejos = lejania(A, escena, mats, uT); soltar.push(lejos);
  A.cartel('DIRECCIÓN DE TIRO', 7.2, 0.6, FACH.x - 0.06, FACH.muro - 1.0, FACH.z - 12.2, -H, { tinta: '#2c2620', k: 0.7, peso: 600, fuente: '"Gill Sans", "Trebuchet MS", sans-serif' });

  // ---------- el tiempo ----------
  const boca = new T.Vector3(), rumbo = new T.Vector3(), eu = new T.Euler(0, 0, 0, 'YZX');
  const mueve = (t) => {
    const b = ciclo(t); pz.rotation.y = RUMBO + b.giro; capz.rotation.y = pz.rotation.y; alza.rotation.x = -b.alza; tubo1.position.z = -1.05 * b.retroceso; tapa.rotation.y = -2.05 * b.cierre;
    for (const [o, g] of [[b.bala, proy], [b.saco, carga]]) { g.visible = o.ve; g.position.set(o.x, o.y, o.z); g.rotation.set(0, 0, o.pica); }
    for (const w of bands) { const k = w.a > 40, r = b.t < w.a ? w.a : b.t < w.b ? b.t : b.t < w.c ? w.b : b.t < w.d ? w.b - (w.b - w.a) * suave(w.c, w.d, b.t) : w.a, o = ciclo(r)[w.q]; w.g.position.set(o.x, o.y - (k ? 0 : 0.0), o.z); w.g.rotation.set(0, 0, o.pica); w.g.visible = b.t > w.a - 0.3 && b.t < w.d; void k; }
    carro.position.x = b.carro; carro2.position.x = b.carro2; grua.position.z = b.grua.z; pinza.position.set(PILA[0], b.grua.y + (b.t > 19 && b.t < 82 ? 0.05 : 0), b.grua.z); { const y0 = pinza.position.y + 0.6, l = 3.42 - y0; cable.position.set(PILA[0], y0 + l / 2, b.grua.z); cable.scale.y = l; }
    { const u = b.t < 49 ? 0 : b.t < 52 ? suave(49, 52, b.t) : b.t < 53 ? 1 - suave(52, 53, b.t) : b.t < 54 ? 0 : b.t < 56 ? suave(54, 56, b.t) * 0.72 : (1 - suave(56, 57.4, b.t)) * 0.72; ataca.position.set(0, TUBO.munon - 0.13 * (1 - u), -4.92 + 3.45 * u); }
    ruedas.forEach((g, i) => { g.rotation.x = t * (i ? 9.5 : 7.3); });
    // Los que empujan van con su vagoneta
    { const v = b.t > 19 && b.t < 30 ? 1 : b.t > 36 && b.t < 52 ? -1 : 0; empuja.g.position.set(b.carro - 1.65, 0.02, VIA); empuja.g.rotation.y = H; empuja.anda(b.carro * 1.0, v ? 0.75 : 0); empuja.gira('torso', v ? 0.12 : 0, 0, 0); empuja.gira('cabeza', -0.1, 0.1 * osc(t, 0.5), 0); const w = b.t > 9 && b.t < 27 ? 1 : b.t > 36 && b.t < 54 ? -1 : 0; lleva.g.position.set(b.carro2 - 1.65, 0.02, VIA2); lleva.g.rotation.y = H; lleva.anda(b.carro2 * 1.0, w ? 0.75 : 0); lleva.gira('torso', w ? 0.12 : 0, 0, 0); lleva.gira('cabeza', -0.1, -0.1 * osc(t, 0.5), 0); }
    { const z = min(b.grua.z, 0.6), an = b.t > 6 && b.t < 14 || b.t > 20 && b.t < 29; guia.g.position.set(PILA[0] + 1.45, 0.02, min(z + 0.2, -0.05)); guia.g.position.x = PILA[0] + 2.2; guia.g.rotation.y = an ? (b.t < 15 ? -0.5 : PI + 0.5) : -H; guia.anda(b.grua.z * 1.2, an ? 0.7 : 0); guia.gira('torso', 0.05, 0, 0); guia.gira('cabeza', 0.05, 0, 0); }
    pz.updateMatrixWorld(true); for (const [a, v, g] of sirve) { a.g.position.copy(v).applyMatrix4(pz.matrixWorld); a.g.quaternion.copy(pz.quaternion).multiply(Q.setFromAxisAngle(Y, g)); }
    alza.updateMatrixWorld(true); boca.set(0, 0, TUBO.L - TUBO.atras + 0.1).applyMatrix4(alza.matrixWorld); rumbo.set(0, 0, 1).transformDirection(alza.matrixWorld); tiro.actualiza(b.desde, boca, rumbo, b.luz);
    dato.bala = [b.bala.ve ? b.bala.x : 6, b.bala.ve ? b.bala.y : EXP + 2, b.bala.ve ? b.bala.z : P.z]; dato.t = b.t; dato.motor = 1;
  }; void eu; void max; void round; void V; void X0; void CICLO; void lin; mueve(6);
  return { actualiza(t, c) { mueve(t); lejos.ve(c.position); }, pieza: pz, alza, tubo: tubo1, tapa };
}
// Humo y llama de la boca: soplos que salen con la velocidad del disparo y se frenan. s: segundos desde el tiro
export class Disparo {
  constructor(cant) {
    const n = round(150 * cant), q = []; let s = 13; const r = () => (s = (s * 16807) % 2147483647) / 2147483647; for (let i = 0; i < n; i++) q.push(r(), r(), r(), i < n * 0.16 ? 1 : 0);
    const g = new T.InstancedBufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]); g.setAttribute('aQ', new T.InstancedBufferAttribute(new Float32Array(q), 4)); g.instanceCount = n;
    this.u = { uS: { value: -1 }, uP: { value: new T.Vector3() }, uD: { value: new T.Vector3(1, 0, 0) }, uK: { value: 0 } };
    const m = new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor, uniforms: this.u, vertexShader: /* glsl */ `
      uniform float uS, uK; uniform vec3 uP, uD; attribute vec4 aQ; varying vec2 vP; varying vec4 vC; varying float vR;
      void main(){ float a=aQ.x*6.283, fl=aQ.w, fr=1.-exp(-uS*(2.2+1.5*aQ.y)); vec3 l=normalize(cross(uD,vec3(0.,1.,0.))), v=cross(l,uD); float av=(1.5+13.*aQ.z)*mix(1.,.5,fl), ab=(.4+3.4*aQ.y)*(.35+.65*aQ.z)*mix(1.,.35,fl);
        vec3 p=uP+uD*av*fr+(l*cos(a)+v*sin(a))*ab*fr; p+=vec3(.55,.32+.3*aQ.y,-.35)*uS*(1.-fl); float t=mix((.5+2.6*fr*(.5+aQ.y)+.34*uS),(.7+1.5*aQ.y)*(.5+fr),fl);
        float vivo=mix(smoothstep(0.,.08,uS)*pow(max(0.,1.-uS/(9.+5.*aQ.y)),1.6),uK,fl); vec4 mv=modelViewMatrix*vec4(p,1.); float g=a+uS*.2*(aQ.y-.5); mv.xy+=mat2(cos(g),sin(g),-sin(g),cos(g))*position.xy*t; gl_Position=(uS<0.||vivo<.004)?vec4(2.,2.,2.,1.):projectionMatrix*mv; vP=position.xy; vR=aQ.y*9.;
        vC=mix(vec4(mix(vec3(.62,.53,.42),vec3(.80,.78,.74),smoothstep(0.,2.5,uS))*(.75+.4*aQ.z),.25*vivo),vec4(vec3(2.6,1.15,.32),.5*vivo),fl); }`, fragmentShader: /* glsl */ `
      varying vec2 vP; varying vec4 vC; varying float vR; float h(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); } float n(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1.,0.)),f.x),mix(h(i+vec2(0.,1.)),h(i+vec2(1.,1.)),f.x),f.y); }
      void main(){ float d=dot(vP,vP); if(d>1.) discard; float r=n(vP*2.2+vR)*.6+n(vP*5.+vR*2.)*.4, a=smoothstep(1.,.1,d+.7*(r-.45))*vC.w; gl_FragColor=vec4(vC.rgb*(.75+.5*r)*(1.+.25*vP.y)*a,a); }` });
    this.malla = new T.Mesh(g, m); this.malla.frustumCulled = false; this.malla.renderOrder = 6; this.malla.visible = false;
  }
  actualiza(s, p, d, k) { this.malla.visible = s >= 0 && s < 15; if (!this.malla.visible) { this.fijo = null; return; } if (!this.fijo) { this.fijo = true; this.u.uP.value.copy(p); this.u.uD.value.copy(d); } this.u.uS.value = s; this.u.uK.value = k; }
  dispose() { this.malla.geometry.dispose(); this.malla.material.dispose(); }
}
