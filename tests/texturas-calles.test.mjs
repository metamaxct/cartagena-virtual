import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as THREE from '../vendor/three.module.js';
import { addStreetDetail, detailAt, detailSegments, prepareStreetDetail } from '../src/texturas-calles.js';

const map = JSON.parse(readFileSync(new URL('../data/cartagena.json', import.meta.url), 'utf8'));
const src = (file) => readFileSync(new URL('../src/' + file, import.meta.url), 'utf8');

test('texturas de calle: la máscara cubre las cuatro calles, el casco histórico y el frente portuario', () => {
  const segments = detailSegments(map);
  const names = new Set(map.roads.filter((r) => segments.some((s) => r.p.some(([x, z]) => x === s[0] && z === s[1]))).map((r) => r.n));
  for (const name of ['Paseo de Alfonso XIII', 'Alameda de San Antón', 'Avenida Reina Victoria Eugenia', 'Calle Real']) {
    assert.ok(names.has(name), name);
  }
  const mask = prepareStreetDetail(map);
  // Cada punto de las cuatro calles queda dentro del efecto pleno.
  for (const [x0, z0, x1, z1] of segments) {
    assert.ok(detailAt(mask, (x0 + x1) / 2, (z0 + z1) / 2) > 0.95);
  }
  // Las otras calles Real (barrios) quedan fuera del trazado.
  assert.ok(segments.every(([x, z]) => x > -1000 && x < 1000 && z > -1700 && z < 250));
  assert.equal(detailAt(mask, -20, -150), 1);
  assert.equal(detailAt(mask, 600, 255), 1);
  assert.equal(detailAt(mask, 930, 390), 1);
  assert.equal(detailAt(mask, -1500, -150), 0);
  assert.equal(detailAt(mask, 600, 400), 0);
  assert.ok(mask.nx * mask.nz < 400_000, String(mask.nx * mask.nz));
});

test('texturas de calle: el parche del sombreador encaja en el de Lambert y no recorre tramos', () => {
  const material = addStreetDetail(new THREE.MeshLambertMaterial({ vertexColors: true }), { wall: 0.8, floor: 0.6 });
  const shader = {
    uniforms: {},
    vertexShader: THREE.ShaderLib.lambert.vertexShader,
    fragmentShader: THREE.ShaderLib.lambert.fragmentShader,
  };
  material.onBeforeCompile(shader);
  assert.match(shader.vertexShader, /vDetailPos = /);
  assert.match(shader.fragmentShader, /diffuseColor\.rgb \*= streetDetail\(0\.80, 0\.60\)/);
  assert.doesNotMatch(shader.vertexShader, /for \(int/);
  for (const key of ['uDetailMap', 'uDetailMask', 'uDetailArea']) assert.ok(shader.uniforms[key], key);
  assert.ok(shader.uniforms.uDetailMask.value?.isDataTexture);
  assert.match(material.customProgramCacheKey(), /detalle-calles-0\.8-0\.6/);
  // Los materiales que lo llevan: fachadas por barrios, volúmenes genéricos, relieve, asfalto, pavimento y
  // edificios nuevos.
  assert.match(src('visual.js'), /addStreetDetail\(/);
  assert.equal((src('city.js').match(/addStreetDetail\(/g) ?? []).length, 4);
  assert.match(src('street-paving.js'), /addStreetDetail\(/);
  assert.match(src('educacion-policia.js'), /addStreetDetail\(/);
  assert.match(src('main.js'), /prepareStreetDetail\(world\.data\)/);
});
