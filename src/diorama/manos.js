// La mano de un personaje busca un punto de la maqueta: hombro y codo se resuelven como un compás.
import * as T from '../../vendor/three.module.js';
const { max, min, abs, sqrt } = Math;
const v = Array.from({ length: 8 }, () => new T.Vector3()), q1 = new T.Quaternion(), q2 = new T.Quaternion(), M = new T.Matrix4(), M2 = new T.Matrix4();
// lado: 'I' o 'D'; punto en coordenadas del mundo; punta: qué toca ese punto, en coordenadas de la talla (por defecto, el
// centro de la palma; vale la plumilla o el mango de una herramienta que lleve en la mano). El gesto del tronco va antes.
export function alcanza(a, lado, punto, punta) {
  const j = a.mallas[0].geometry.userData.joints, [S, C, W, d, u, w, p, codo] = v; S.fromArray(j['brazo' + lado]); C.fromArray(j['antebrazo' + lado]); if (punta) W.fromArray(punta); else { W.fromArray(j['mano' + lado]); W.addScaledVector(d.copy(W).sub(C).normalize(), 0.075); }
  a.g.updateWorldMatrix(true, false); a.raiz.updateMatrix(); a.h.torso.updateMatrix(); M.multiplyMatrices(M2.multiplyMatrices(a.g.matrixWorld, a.raiz.matrix), a.h.torso.matrix).invert(); p.copy(punto).applyMatrix4(M); p.x += j.torso[0]; p.y += j.torso[1]; p.z += j.torso[2];
  const l1 = S.distanceTo(C), l2 = C.distanceTo(W); d.copy(p).sub(S); const D = max(abs(l1 - l2) + 0.02, min(l1 + l2 - 0.004, d.length())); d.normalize(); const c = max(-1, min(1, (l1 * l1 + D * D - l2 * l2) / (2 * l1 * D))); u.set(lado === 'I' ? 0.45 : -0.45, -1, -0.15); u.addScaledVector(d, -u.dot(d)).normalize(); codo.copy(d).multiplyScalar(l1 * c).addScaledVector(u, l1 * sqrt(1 - c * c));
  q1.setFromUnitVectors(w.copy(C).sub(S).normalize(), u.copy(codo).normalize()); q2.setFromUnitVectors(w.copy(W).sub(C).normalize(), u.copy(d).multiplyScalar(D).sub(codo).normalize()); a.h['brazo' + lado].quaternion.copy(q1); a.h['antebrazo' + lado].quaternion.copy(q1).invert().multiply(q2);
}
const agarre = new T.Vector3();
// La mano cierra sobre un punto de otro objeto (remo, caña, manivela), dado en las coordenadas de ese objeto
export function coge(a, lado, o, x, y, z, sobre = 0.022) { o.updateWorldMatrix(true, false); o.localToWorld(agarre.set(x, y, z)); agarre.y += sobre; alcanza(a, lado, agarre); }
// Uno de los que dan a la manivela de una bomba: eje en (x, y, z), lado ±1 en x, extremo k ±1 del eje, w el giro.
// La barra va de 0,2 a 0,86 del eje; los dos que la comparten alternan las manos.
export function manivela(a, x, y, z, w, lado, k) {
  const dx = -Math.sin(w) * k, dy = Math.cos(w) * k; a.gira('torso', 0.14 - 0.36 * lado * dx - 0.12 * dy, 0.04 * dx, 0);
  const p = lado > 0 ? [0.27, 0.62] : [0.45, 0.8], [lejos, cerca] = lado * k > 0 ? [p[1], p[0]] : [p[0], p[1]]; for (const [m, q] of [['I', lejos], ['D', cerca]]) alcanza(a, m, agarre.set(x + 0.23 * dx, y + 0.23 * dy + 0.02, z + k * q));
}
// Punta de la pluma de v_alcalde_s, en coordenadas de la talla
export const PLUMILLA = [-0.063, 0.2058, 0.3885];
// Forma antigua, con el nombre de la talla
export const manos = () => (a, talla, lado, punto) => alcanza(a, lado, punto);
