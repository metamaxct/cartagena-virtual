// La mano de un personaje busca un punto de la maqueta: hombro y codo se resuelven como un compás.
import * as T from '../../vendor/three.module.js';
const { max, min, abs, sqrt } = Math;
export function manos(tallas) {
  const v = Array.from({ length: 8 }, () => new T.Vector3()), q1 = new T.Quaternion(), q2 = new T.Quaternion(), M = new T.Matrix4(), M2 = new T.Matrix4();
  // lado: 'I' o 'D'; punto en coordenadas del mundo
  return (a, talla, lado, punto) => {
    const j = tallas.get(talla)[0].userData.joints, [S, C, W, d, u, w, p, codo] = v; S.fromArray(j['brazo' + lado]); C.fromArray(j['antebrazo' + lado]); W.fromArray(j['mano' + lado]); W.addScaledVector(d.copy(W).sub(C).normalize(), 0.075);
    a.g.updateWorldMatrix(true, false); a.raiz.updateMatrix(); a.h.torso.updateMatrix(); M.multiplyMatrices(M2.multiplyMatrices(a.g.matrixWorld, a.raiz.matrix), a.h.torso.matrix).invert(); p.copy(punto).applyMatrix4(M); p.x += j.torso[0]; p.y += j.torso[1]; p.z += j.torso[2];
    const l1 = S.distanceTo(C), l2 = C.distanceTo(W); d.copy(p).sub(S); const D = max(abs(l1 - l2) + 0.02, min(l1 + l2 - 0.004, d.length())); d.normalize(); const c = max(-1, min(1, (l1 * l1 + D * D - l2 * l2) / (2 * l1 * D))); u.set(lado === 'I' ? 0.45 : -0.45, -1, -0.15); u.addScaledVector(d, -u.dot(d)).normalize(); codo.copy(d).multiplyScalar(l1 * c).addScaledVector(u, l1 * sqrt(1 - c * c));
    q1.setFromUnitVectors(w.copy(C).sub(S).normalize(), u.copy(codo).normalize()); q2.setFromUnitVectors(w.copy(W).sub(C).normalize(), u.copy(d).multiplyScalar(D).sub(codo).normalize()); a.h['brazo' + lado].quaternion.copy(q1); a.h['antebrazo' + lado].quaternion.copy(q1).invert().multiply(q2);
  };
}
