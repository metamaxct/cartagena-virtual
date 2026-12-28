import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as THREE from '../vendor/three.module.js';
import { applyHeights, createWorld, pointInRing } from '../src/world.js';
import { crearFiguras, persona, figuraFija, torsoGeo, cabezaGeo, piernaGeo, sentadoGeo, perroGeo } from '../src/figura.js';
import { copa, suaviza } from '../src/arbolado.js';
import { toldo, crearCeldas } from '../src/comercio.js';

const lee = (f) => readFileSync(new URL('../' + f, import.meta.url), 'utf8');
const sana = (g) => { for (const n of ['position', 'normal', 'color']) assert.ok([...g.attributes[n].array].every(Number.isFinite), n); assert.ok(Math.max(...g.index.array) < g.attributes.position.count); };

test('la figura tiene medidas humanas y poca geometría', () => {
  let caras = 0;
  for (const g of [torsoGeo(), cabezaGeo(), piernaGeo(), piernaGeo()]) { sana(g); caras += g.index.count / 3; }
  for (const g of [torsoGeo('sentado'), torsoGeo('delante'), torsoGeo('foto'), torsoGeo('caña'), sentadoGeo(), perroGeo()]) sana(g);
  assert.ok(caras < 2400, `${caras} triángulos`);
  const b = new THREE.Box3().setFromBufferAttribute(cabezaGeo().attributes.position); assert.ok(b.max.y > 1.7 && b.max.y < 1.8);
});
test('el sombreador de la gente cabe en los 16 atributos que garantiza WebGL', () => {
  const { torso } = crearFiguras(2), propios = ['uv', 'uv1', 'uv2'].length; // three declara además matriz (4), color de instancia, posición, normal y color
  const nuestros = Object.keys(torso.geometry.attributes).filter((n) => !['position', 'normal', 'color'].includes(n)).length;
  assert.ok(3 + 4 + 1 + propios + nuestros <= 16, `${nuestros} atributos añadidos`);
});
test('hay variedad: ropa, pelo, faldas y bultos, y cada número es siempre la misma persona', () => {
  const G = Array.from({ length: 400 }, (_, i) => persona(i)); assert.deepEqual(persona(7), persona(7));
  assert.ok(new Set(G.map((q) => q.camisa + q.pantalon + q.pelo + q.lleva)).size > 330);
  const parte = (f) => G.filter(f).length / G.length; assert.ok(parte((q) => q.falda) > 0.1 && parte((q) => q.falda) < 0.35); assert.ok(parte((q) => q.lleva[1]) > 0.15);
  for (const q of G) assert.ok(q.alto > 0.85 && q.alto < 1.08); assert.ok(figuraFija(persona(3)).length > 4);
});
test('las copas ocupan lo mismo que antes y pierden las facetas', () => {
  const vieja = new THREE.IcosahedronGeometry(1.9, 1), { cerca, lejos } = copa(vieja); sana(cerca); sana(lejos);
  assert.equal(suaviza(vieja).puntos.length, 42);
  const caja = (g) => new THREE.Box3().setFromBufferAttribute(g.attributes.position).getSize(new THREE.Vector3()); const v = caja(vieja), n = caja(cerca); for (const e of ['x', 'y', 'z']) assert.ok(n[e] > v[e] * 0.9 && n[e] < v[e] * 1.55, `${e} ${n[e]}`);
  assert.ok(cerca.index.count / 3 < 450 && lejos.index.count / 3 <= 80);
});

const { huecos } = JSON.parse(lee('data/comercio.json')), mapa = JSON.parse(lee('data/cartagena.json')); applyHeights(mapa.buildings);
const mundo = createWorld(mapa);
test('los toldos van colgados del dintel, por encima de las cabezas y sin salir a la calzada', () => {
  assert.ok(huecos.length > 250);
  for (const h of huecos) {
    const [x, z, nx, nz, ancho, dintel, , , tipo, tono] = h, suelo = mundo.groundAt(x + nx * 0.5, z + nz * 0.5);
    assert.ok(Math.abs(Math.hypot(nx, nz) - 1) < 0.01 && ancho > 0.8 && ancho < 5.3 && tipo < 8); assert.ok(dintel - suelo > 1.9 && dintel - suelo < 4, `${x},${z}: dintel a ${dintel - suelo}`);
    if (tono < 0) continue; const t = toldo(h, suelo);
    assert.ok(t.y0 - t.faldon - suelo > 2.05, `${x},${z}: faldón a ${t.y0 - t.faldon - suelo}`); assert.ok(t.y1 > t.y0);
    const fx = x + nx * t.o1, fz = z + nz * t.o1; assert.ok(!mapa.buildings.some((b) => pointInRing(fx, fz, b.p)), `${x},${z}: toldo dentro de otro edificio`);
  }
});
test('dos escaparates no se pisan y las banderolas caben entre huecos', () => {
  for (const [i, a] of huecos.entries()) {
    for (const b of huecos.slice(i + 1)) if (Math.hypot(a[0] - b[0], a[1] - b[1]) < 6 && a[2] * b[2] + a[3] * b[3] > 0.98) assert.ok(Math.hypot(a[0] - b[0], a[1] - b[1]) > (a[4] + b[4]) / 2 - 0.05, `${a[0]},${a[1]}`);
    if (a[10]) assert.ok(a[10] > a[4] / 2 + 0.1);
  }
  const C = [...crearCeldas(huecos, (x, z) => mundo.groundAt(x, z)).values()]; assert.ok(C.length > 8 && C.length < 60);
  let caras = 0; for (const c of C) for (const M of [c.vidrio, c.tela, c.letra]) { assert.ok(M.p.every(Number.isFinite)); caras += M.i.length / 3; } assert.ok(caras < 40000, `${caras}`);
});
test('no se inventan rótulos: el comercio no escribe texto', () => assert.doesNotMatch(lee('src/comercio.js'), /fillText|strokeText/));
