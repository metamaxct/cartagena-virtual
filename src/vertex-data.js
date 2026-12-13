import * as THREE from '../vendor/three.module.js';

// Bloques Float32 en lugar de ampliar y copiar varias veces grandes arrays
// de números JS. El atributo final no retiene la capacidad sobrante.
export function vertexData(size) {
  const full = [];
  let buffer = new Float32Array(96 * size), offset = 0, length = 0;
  function push(x,y,z) {
    if (offset === buffer.length) {
      full.push(buffer);
      buffer = new Float32Array(Math.min(buffer.length * 2, 12288 * size));
      offset = 0;
    }
    buffer[offset++] = x;
    buffer[offset++] = y;
    if (size === 3) buffer[offset++] = z;
    length += size;
  }
  function attribute() {
    const data = new Float32Array(length);
    let at = 0;
    for (const block of full) {
      data.set(block,at);
      at += block.length;
    }
    data.set(buffer.subarray(0,offset),at);
    return new THREE.BufferAttribute(data,size);
  }
  return {push,attribute,get length(){return length;}};
}
