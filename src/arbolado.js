// Copas con hojas para los árboles que ya coloca props.js: mismos sitios, mismos tamaños y mismo viento.
// De cerca, un cuerpo oscuro y ramilletes de hojas recortadas; de lejos, solo el cuerpo, ya sin facetas.
import * as THREE from '../vendor/three.module.js';

const azar = (n) => { const v = Math.sin(n * 91.7 + 13.3) * 47453.5453; return v - Math.floor(v); };

/** Vértices sin repetir de la copa original, con normal suave. Cada masa de la copa se alisa por separado. */
export function suaviza(geometria) {
  const p = geometria.attributes.position, idx = geometria.index?.array ?? Array.from({ length: p.count }, (_, i) => i), llave = new Map(), puntos = [], caras = [];
  const de = (v) => { const k = [0, 1, 2].map((e) => Math.round(p.array[v * 3 + e] * 500)).join(); if (!llave.has(k)) { llave.set(k, puntos.length); puntos.push(new THREE.Vector3().fromBufferAttribute(p, v)); } return llave.get(k); };
  for (let i = 0; i < idx.length; i += 3) caras.push([de(idx[i]), de(idx[i + 1]), de(idx[i + 2])]);
  const normales = puntos.map(() => new THREE.Vector3()), a = new THREE.Vector3(), b = new THREE.Vector3();
  for (const [i, j, k] of caras) { a.subVectors(puntos[j], puntos[i]); b.subVectors(puntos[k], puntos[i]); a.cross(b); for (const v of [i, j, k]) normales[v].add(a); }
  for (const n of normales) n.normalize();
  return { puntos, normales, caras };
}

function geometria(D) {
  const g = new THREE.BufferGeometry(); g.setIndex(D.i);
  g.setAttribute('position', new THREE.Float32BufferAttribute(D.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(D.n, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(D.u, 2)); g.setAttribute('color', new THREE.Uint8BufferAttribute(D.c.map((v) => Math.max(0, Math.min(255, Math.round(v * 255)))), 3, true));
  return g;
}
// La textura lleva a la izquierda el ramillete recortado y a la derecha follaje macizo.
function cuerpo(D, { puntos, normales, caras }, escala, tono, caja) {
  const base = D.p.length / 3, alto = Math.max(0.01, caja.max.y - caja.min.y);
  puntos.forEach((v, k) => {
    const n = normales[k], h = (v.y - caja.min.y) / alto, q = escala * (0.97 + 0.07 * azar(k)), t = tono * (0.62 + 0.38 * h);
    D.p.push(v.x * q, v.y * q, v.z * q); D.n.push(n.x, n.y, n.z); D.c.push(t, t, t * 0.96);
    D.u.push(0.53 + 0.44 * (0.5 + Math.atan2(n.z, n.x) / (2 * Math.PI)), 0.05 + 0.9 * (0.5 + n.y / 2));
  });
  for (const c of caras) D.i.push(...c.map((v) => v + base));
}
export function copa(original) {
  const S = suaviza(original), caja = new THREE.Box3().setFromPoints(S.puntos), alto = Math.max(0.01, caja.max.y - caja.min.y), cerca = { p: [], n: [], u: [], c: [], i: [] }, lejos = { p: [], n: [], u: [], c: [], i: [] };
  cuerpo(cerca, S, 0.9, 0.62, caja); cuerpo(lejos, S, 1, 0.92, caja);
  const u = new THREE.Vector3(), v = new THREE.Vector3(), o = new THREE.Vector3(), n = new THREE.Vector3(), lado = new THREE.Vector3();
  // Tamaño del ramillete según lo separadas que están las caras.
  S.caras.forEach(([i, j, k], f) => {
    o.copy(S.puntos[i]).add(S.puntos[j]).add(S.puntos[k]).divideScalar(3); n.copy(S.normales[i]).add(S.normales[j]).add(S.normales[k]).normalize();
    const r = Math.min(1.15, 0.82 * S.puntos[i].distanceTo(S.puntos[j])) * (0.85 + 0.35 * azar(f)), giro = azar(f + 500) * 6.28, abre = 0.35 + 0.5 * azar(f + 900);
    u.set(-n.z, 0, n.x); if (u.lengthSq() < 0.02) u.set(1, 0, 0); u.normalize(); v.crossVectors(n, u);
    lado.copy(u).multiplyScalar(Math.cos(giro)).addScaledVector(v, Math.sin(giro)); v.crossVectors(n, lado).normalize().addScaledVector(n, abre * (azar(f + 40) < 0.5 ? 1 : -1)).normalize();
    const base = cerca.p.length / 3, h = (o.y - caja.min.y) / alto, t = (0.7 + 0.3 * h) * (0.86 + 0.24 * azar(f + 70));
    for (const [x, y] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
      const px = o.x + (lado.x * x + v.x * y) * r + n.x * 0.05, py = o.y + (lado.y * x + v.y * y) * r + n.y * 0.05, pz = o.z + (lado.z * x + v.z * y) * r + n.z * 0.05;
      // la luz sigue a la copa entera, no a cada ramillete
      cerca.p.push(px, py, pz); cerca.n.push(n.x, n.y, n.z); cerca.u.push(0.25 + x * 0.235, 0.5 + y * 0.47); cerca.c.push(t, t, t * 0.94);
    }
    cerca.i.push(base, base + 1, base + 2, base, base + 2, base + 3, base, base + 2, base + 1, base, base + 3, base + 2);
  });
  return { cerca: geometria(cerca), lejos: geometria(lejos) };
}

let hojas;
function textura() {
  if (hojas) return hojas;
  const W = 512, H = 256, c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d', { willReadFrequently: true });
  const hoja = (x, y, r, a, l) => { g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = `rgb(${l * 0.96},${l},${l * 0.82})`; g.beginPath(); g.moveTo(-r, 0); g.quadraticCurveTo(0, -r * 0.62, r, 0); g.quadraticCurveTo(0, r * 0.62, -r, 0); g.fill(); g.strokeStyle = `rgba(60,70,40,.35)`; g.lineWidth = 0.8; g.beginPath(); g.moveTo(-r, 0); g.lineTo(r, 0); g.stroke(); g.restore(); };
  g.fillStyle = 'rgb(150,160,128)'; g.fillRect(256, 0, 256, H); g.save(); g.beginPath(); g.rect(256, 0, 256, H); g.clip();
  for (let i = 0; i < 900; i++) hoja(256 + azar(i) * 256, azar(i + 2000) * H, 7 + 6 * azar(i + 3000), azar(i + 4000) * 6.28, 125 + 115 * azar(i + 5000)); g.restore();
  g.save(); g.beginPath(); g.rect(0, 0, 250, H); g.clip();
  for (let i = 0; i < 210; i++) { const a = azar(i + 100) * 6.28, d = Math.sqrt(azar(i + 200)) * 108; hoja(125 + Math.cos(a) * d, 128 + Math.sin(a) * d, 9 + 7 * azar(i + 300), a + azar(i + 400) * 2 - 1, 140 + 112 * azar(i + 600)); } g.restore();
  // El verde se extiende bajo lo transparente para que el recorte no saque un borde negro.
  const img = g.getImageData(0, 0, W, H), d = img.data; for (let i = 0; i < d.length; i += 4) if (d[i + 3] < 40) { d[i] = 165; d[i + 1] = 176; d[i + 2] = 138; }
  hojas = new THREE.DataTexture(new Uint8Array(d.buffer.slice(0)), W, H); hojas.colorSpace = THREE.SRGBColorSpace; hojas.generateMipmaps = true; hojas.minFilter = THREE.LinearMipmapLinearFilter; hojas.magFilter = THREE.LinearFilter; hojas.anisotropy = 4; hojas.needsUpdate = true;
  return hojas;
}

const hechas = new WeakMap();
/** Cambia la copa facetada de todos los árboles de hoja ancha que cuelgan de raiz. Las palmeras no se tocan. */
export function vistecopas(raiz) {
  let n = 0;
  raiz.traverse((mesh) => {
    const m = mesh.material;
    if (!mesh.isInstancedMesh || !m?.userData?.crown || m.side === THREE.DoubleSide || (!m.flatShading && !m.userData.hojas)) return;
    const origen = mesh.userData.detail?.near ?? mesh.geometry;
    if (!hechas.has(origen)) hechas.set(origen, copa(origen));
    const { cerca, lejos } = hechas.get(origen);
    mesh.userData.detail = { near: cerca, far: lejos }; mesh.geometry = lejos; n++;
    if (!m.userData.hojas) { m.userData.hojas = true; m.flatShading = false; m.map = textura(); m.alphaTest = 0.42; m.color.multiplyScalar(1.3).lerp(new THREE.Color(0.16, 0.17, 0.11), 0.22); m.needsUpdate = true; }
  });
  return n;
}
