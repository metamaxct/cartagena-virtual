// Lee el paquete de tallas (scripts/escultura) y lo convierte en geometrías.
import * as T from '../../vendor/three.module.js';

export function unpack(buffer) {
  const size = new DataView(buffer).getUint32(0, true), base = 4 + size;
  const items = JSON.parse(new TextDecoder().decode(new Uint8Array(buffer, 4, size))), out = new Map();
  for (const it of items) {
    const g = new T.BufferGeometry(), n = it.n, q = new Uint16Array(buffer, base + it.pos, n * 4), pos = new Float32Array(n * 3), k = it.size / 65535;
    for (let i = 0; i < n; i++) for (let a = 0; a < 3; a++) pos[i * 3 + a] = q[i * 4 + a] * k + it.lo[a];
    g.setAttribute('position', new T.BufferAttribute(pos, 3));
    const nor = new Int8Array(buffer, base + it.nor, n * 4), nn = new Int8Array(n * 3);
    for (let i = 0; i < n; i++) for (let a = 0; a < 3; a++) nn[i * 3 + a] = nor[i * 4 + a];
    g.setAttribute('normal', new T.BufferAttribute(nn, 3, true));
    g.setAttribute('aDet', new T.BufferAttribute(new Uint8Array(buffer, base + it.col, n * 4), 4, true));
    if (it.tint !== undefined) g.setAttribute('aTint', new T.BufferAttribute(new Uint8Array(buffer, base + it.tint, n * 4), 4, true));
    if (it.uv !== undefined) g.setAttribute('aUv', new T.BufferAttribute(new Uint16Array(buffer, base + it.uv, n * 2), 2, true));
    if (it.band !== undefined) g.setAttribute('aBanda', new T.BufferAttribute(new Uint8Array(buffer, base + it.band, n * 4), 4, true));
    if (it.bone !== undefined) {
      g.setAttribute('skinIndex', new T.BufferAttribute(new Uint8Array(buffer, base + it.bone, n * 4), 4));
      g.setAttribute('skinWeight', new T.BufferAttribute(new Uint8Array(buffer, base + it.weight, n * 4), 4, true));
    }
    const Index = n < 65536 ? Uint16Array : Uint32Array;
    g.setIndex(new T.BufferAttribute(new Index(buffer, base + it.idx, it.m), 1));
    g.userData = { joints: it.joints };
    if (!out.has(it.name)) out.set(it.name, []);
    out.get(it.name)[it.lod] = g;
  }
  return out;
}
