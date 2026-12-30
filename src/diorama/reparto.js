// Vida del diorama: bandada de piezas repetidas con niveles de detalle y figuras con esqueleto.
import * as T from '../../vendor/three.module.js';
import { painted } from './pintura.js';

const pos = new T.Vector3();
// Reparte cada pieza en la malla de detalle que pide su distancia a la cámara.
// Postura de aplauso: giro del brazo en el hombro y orientación final del antebrazo, con las palmas enfrentadas.
export function aplauso(j) {
  const V = (a) => new T.Vector3(...a), hombro = [], codo = [], giroA = [], giroB = [], marco = (d, palma) => { const y = d.clone().normalize(), z = palma.clone().addScaledVector(y, -palma.dot(y)).normalize(); return new T.Matrix4().makeBasis(y.clone().cross(z), y, z); };
  for (const [s, k] of [[1, 'I'], [-1, 'D']]) {
    const S = V(j['brazo' + k]), E = V(j['antebrazo' + k]), W = V(j['mano' + k]), brazo = E.clone().sub(S), ante = W.clone().sub(E);
    const alto = V([s * 0.12, -0.8, 0.5]).normalize().multiplyScalar(brazo.length()), x = s * 0.028 - S.x - alto.x, r = Math.sqrt(Math.max(0.01, ante.lengthSq() - x * x)), bajo = V([x, r * 0.72, r * 0.69]);
    const qa = new T.Quaternion().setFromUnitVectors(brazo.clone().normalize(), alto.clone().normalize());
    const qb = new T.Quaternion().setFromRotationMatrix(marco(bajo, V([-s, 0, 0])).multiply(marco(ante, V(j['palma' + k] || [-s, 0, 0])).transpose()));
    for (const q of [qa, qb]) if (q.w < 0) q.set(-q.x, -q.y, -q.z, -q.w);
    hombro.push(S); codo.push(E); giroA.push(qa); giroB.push(qb);
  }
  const u = (value) => ({ value }), v4 = (l) => l.map((q) => new T.Vector4(q.x, q.y, q.z, q.w));
  return { uHombro: u(hombro), uCodo: u(codo), uGiroA: u(v4(giroA)), uGiroB: u(v4(giroB)) };
}
// Pesos resumidos para la multitud: tronco, cabeza y brazos izquierdo y derecho.
export function paraMultitud(lods) {
  for (const g of lods) if (!g.attributes.aHueso) {
    const I = g.attributes.skinIndex.array, W = g.attributes.skinWeight.array, o = new Uint8Array(I.length);
    for (let i = 0; i < I.length; i += 4) { let t = 0, c = 0, l = 0, r = 0; for (let q = 0; q < 4; q++) { const b = I[i + q], w = W[i + q]; if (b >= 1 && b <= 6) t += w; if (b === 2) c += w; if (b === 3) l += w / 2; if (b === 4) l += w; if (b === 5) r += w / 2; if (b === 6) r += w; } o.set([Math.min(255, t), c, l, r], i); }
    g.setAttribute('aHueso', new T.BufferAttribute(o, 4, true));
  }
}
export function materialMultitud(j, { uT, uAplauso = { value: 0 }, mujer = 0, andante = false, uPaso = { value: new T.Vector4(1, 1, 1, 1) }, pueblo = false, seda, metal, vivo = false, raso = false, uCarga }) {
  return painted({ strokes: 1.7, tone: 0.42, bump: 0.9, rough: 0.8, env: 0.9, instanced: true, seda, defines: { ...(andante ? { ANDANTE: '' } : {}), ...(pueblo ? { PUEBLO: '' } : {}), ...(metal ? { METALES: '' } : {}), ...(vivo ? { VIVO: '' } : {}), ...(raso ? { RASO: +raso } : {}), ...(uCarga ? { CARGA: '' } : {}) }, figure: { uCara: { value: new T.Vector4(...j.cara, 1) }, uRostro: { value: new T.Vector2(0.5, mujer ? 1 : 0) }, uCinto: { value: new T.Color(0x7a4a22) } }, uniforms: { uT, uAplauso, ...(andante ? { uPaso } : {}), ...(uCarga ? { uCarga } : {}), ...aplauso(j), uCuello: { value: new T.Vector3(...j.cabeza) }, uTorso: { value: new T.Vector3(...j.cadera) } } });
}
export class Bandada {
  constructor(lods, material, matrices, limites, { extra = {}, sombra = true, radio = 1, movil = false, alto = 0 } = {}) {
    this.movil = movil; this.alto = alto; // alto: del suelo al centro de la pieza
    this.items = matrices; this.limites = limites; this.extra = extra; this.nivel = new Int8Array(matrices.length).fill(-1); this.radio = radio;
    this.centros = matrices.map((m) => { const c = new T.Vector3().setFromMatrixPosition(m); c.y += alto; return c; });
    this.mallas = lods.map((g0) => {
      const g = new T.BufferGeometry(); for (const [k, a] of Object.entries(g0.attributes)) g.setAttribute(k, a); g.setIndex(g0.index);
      for (const [k, { size }] of Object.entries(extra)) { const a = new T.InstancedBufferAttribute(new Float32Array(matrices.length * size), size); a.setUsage(T.DynamicDrawUsage); g.setAttribute(k, a); }
      const m = new T.InstancedMesh(g, material, matrices.length); m.instanceMatrix.setUsage(T.DynamicDrawUsage); m.frustumCulled = false; m.castShadow = sombra; m.receiveShadow = true; m.count = 0; if (material.userData.sombra) m.customDepthMaterial = material.userData.sombra; return m;
    });
  }
  get tris() { return this.mallas.reduce((s, m) => s + (m.count * m.geometry.index.count) / 3, 0); }
  actualiza(camara, factor = 1, frustum) {
    let cambia = this.movil; const n = this.items.length; // los que caminan se recolocan en cada cuadro
    if (this.movil) for (let i = 0; i < n; i++) this.centros[i].setFromMatrixPosition(this.items[i]).y += this.alto;
    for (let i = 0; i < n; i++) {
      const d = this.centros[i].distanceTo(camara) / factor; let l = 0; while (l < this.limites.length && d > this.limites[l]) l++;
      l = Math.min(l, this.mallas.length - 1);
      if (l === 0 && frustum && !frustum.intersectsSphere({ center: this.centros[i], radius: this.radio })) l = Math.min(1, this.mallas.length - 1);
      if (l !== this.nivel[i]) { this.nivel[i] = l; cambia = true; }
    }
    if (!cambia) return false;
    this.mallas.forEach((m, l) => {
      let c = 0;
      for (let i = 0; i < n; i++) if (this.nivel[i] === l) { m.setMatrixAt(c, this.items[i]); for (const [k, { size, data }] of Object.entries(this.extra)) { const a = m.geometry.attributes[k].array; for (let j = 0; j < size; j++) a[c * size + j] = data[i * size + j]; } c++; }
      m.count = c; m.instanceMatrix.needsUpdate = true; for (const k of Object.keys(this.extra)) m.geometry.attributes[k].needsUpdate = true;
    });
    return true;
  }
  dispose() { for (const m of this.mallas) { m.dispose(); m.geometry.dispose(); } }
}

export const PIEL = [0xd9a27a, 0xcf946a, 0xc28459, 0xe2b18c, 0xa86e47, 0xb97a50], PELO = [0x2a1a12, 0x3b2416, 0x1d1410, 0x59361f, 0x6e4a2a, 0x8d877e];
export const TELAS = {
  proedria: [[0xf1e6cf, 0xf4ead6, 0x8c1f3b], [0xf0e2c6, 0x7c1f45, 0xd9a441], [0xf3e8d2, 0xf0e2c8, 0x7a1a3a], [0xefe0c2, 0x8a2323, 0xd9a441]],
  ima: [[0xf0e2c6, 0xefe2c8, 0x8c1f3b], [0xe9d6b0, 0x9b2d27, 0xd9a441], [0xf1e6cf, 0x2f4a72, 0xd9a441], [0xe3c892, 0x6a2a52, 0xe0c080], [0xf0e2c6, 0xa8642c, 0x5a2a1c], [0xe9d6b0, 0x5e6e3f, 0xe0c080]],
  media: [[0xe6cda0, 0xa65a2c, 0x5a2a1c], [0xd9b986, 0x4d6470, 0xd8c69c], [0xe9d6b0, 0x8c3b2c, 0xd8b070], [0xcfa873, 0x6d6a3c, 0xd8c69c], [0xe8d8b8, 0xc99a52, 0x7a3020], [0xd8c4a0, 0x5b3a55, 0xd8b070]],
  summa: [[0xb99468, 0x6d5138, 0x4a3524], [0xa98560, 0x4c4a42, 0x8a6a48], [0xc7a679, 0x7a5a3a, 0x5a4030], [0x9a7a58, 0x5d3a2a, 0x8a6a48], [0xb79a70, 0x56604a, 0x8a6a48]],
};
export function materialFigura(j, { piel = PIEL[0], pelo = PELO[0], tela = 0xf0e2c6, manto = 0x9b2d27, orla = 0xd9a441, cinto = 0x7a4a22, mujer = 0, opciones = {} } = {}) {
  const c = (h) => ({ value: new T.Color(h) });
  return painted({ strokes: 1.7, tone: 0.42, bump: 0.9, rough: 0.78, env: 0.9, ...opciones, figure: { uPiel: c(piel), uPelo: c(pelo), uTela: c(tela), uManto: c(manto), uOrla: c(orla), uCinto: c(cinto), uCara: { value: new T.Vector4(...j.cara, j.escala) }, uRostro: { value: new T.Vector2(0.5, mujer) } } });
}

const HUESOS = [['raiz', null, 'cadera'], ['torso', 0, 'torso'], ['cabeza', 1, 'cabeza'], ['brazoI', 1, 'brazoI'], ['antebrazoI', 3, 'antebrazoI'], ['brazoD', 1, 'brazoD'], ['antebrazoD', 5, 'antebrazoD'], ['musloI', 0, 'musloI'], ['piernaI', 7, 'piernaI'], ['musloD', 0, 'musloD'], ['piernaD', 9, 'piernaD']];
// Figura con esqueleto: cada hueso gira sobre su articulación con ejes del mundo.
export class Actor {
  constructor(lods, colores, gesto) {
    const j = lods[0].userData.joints; this.g = new T.Group(); this.h = {}; this.gesto = gesto; this.fase = Math.random() * 10;
    const huesos = HUESOS.map(([n, padre, art]) => { const b = new T.Bone(), p = j[art], q = padre === null ? [0, 0, 0] : j[HUESOS[padre][2]]; b.position.set(p[0] - q[0], p[1] - q[1], p[2] - q[2]); b.name = n; this.h[n] = b; return b; });
    HUESOS.forEach(([, padre], i) => { if (padre !== null) huesos[padre].add(huesos[i]); });
    this.raiz = huesos[0]; this.base = huesos[0].position.clone(); this.g.add(huesos[0]); this.g.updateMatrixWorld(true);
    const esq = new T.Skeleton(huesos); this.material = materialFigura(j, colores);
    this.mallas = lods.map((geo) => { const m = new T.SkinnedMesh(geo, this.material); m.bind(esq, new T.Matrix4()); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; this.g.add(m); return m; });
    this.esqueleto = esq; this.detalle(0);
  }
  detalle(l) { this.mallas.forEach((m, i) => (m.visible = i === Math.min(l, this.mallas.length - 1))); }
  gira(n, x = 0, y = 0, z = 0) { this.h[n].rotation.set(x, y, z, 'YXZ'); }
  // Paso: k es la fase, a la amplitud (0 quieto).
  anda(k, a, faldon = 1) {
    const s = Math.sin(k), c = Math.cos(k); this.gira('musloI', -0.42 * a * s * faldon); this.gira('musloD', 0.42 * a * s * faldon); this.gira('piernaI', 0.55 * a * Math.max(0, c) * faldon); this.gira('piernaD', 0.55 * a * Math.max(0, -c) * faldon);
    this.raiz.position.set(this.base.x + 0.012 * a * s, this.base.y + 0.02 * a * Math.abs(c) - 0.012 * a, this.base.z); this.raiz.rotation.set(0, 0.06 * a * s, 0.015 * a * c);
  }
  dispose() { this.material.dispose(); this.esqueleto.dispose(); }
}

// Camino recorrido a velocidad constante, con altura propia en cada punto.
export class Camino {
  constructor(pts, cerrado = false) { this.p = cerrado ? [...pts, pts[0]] : pts; this.cerrado = cerrado; this.l = [0]; for (let i = 1; i < this.p.length; i++) { const a = this.p[i - 1], b = this.p[i]; this.l.push(this.l[i - 1] + Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2])); } this.largo = this.l.at(-1); this.carril = 0; } // carril: cuánto se aparta a su derecha quien va y vuelve
  en(s, out = pos) {
    const L = this.largo; let u, dir = 1; if (this.cerrado) u = ((s % L) + L) % L; else { u = ((s % (2 * L)) + 2 * L) % (2 * L); if (u > L) { u = 2 * L - u; dir = -1; } }
    let i = 1; while (i < this.l.length - 1 && this.l[i] < u) i++;
    const a = this.p[i - 1], b = this.p[i], t = (u - this.l[i - 1]) / (this.l[i] - this.l[i - 1] || 1); out.set(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t);
    const g = Math.atan2((b[0] - a[0]) * dir, (b[2] - a[2]) * dir); if (this.carril) { const k = this.carril * Math.min(1, u / 0.9, (L - u) / 0.9); out.x -= Math.cos(g) * k; out.z += Math.sin(g) * k; if (this.alto) out.y = this.alto(out.x, out.z); } return g;
  }
}
