// Valle y dársena de Escombreras (data/escombreras.json, scripts/escombreras.mjs): los depósitos de la refinería
// y del puerto como cilindros blancos con techo cónico bajo, y las chimeneas de las centrales con franjas rojas
// y blancas en lo alto. Calles, naves y relieve los dibuja el resto del juego con los datos de OSM y del IGN.
// Diámetros sacados del área de cada huella; alturas de OSM cuando las hay y, si no, aproximadas.
import * as THREE from '../vendor/three.module.js';
import { lathe, mesher, noise } from './landmarks-kit.js';

const TANK = ['#e9e8e2', '#dcdcd5', '#e4e1d6', '#d2d4d0'];
const BAND = '#a9aca8';
const STACK = '#c9c4b8';
const RED = '#b8402f';

export function buildEscombreras(world) {
  const group = new THREE.Group();
  group.name = 'Escombreras: depósitos y chimeneas';
  const { tanks = [], stacks = [] } = world.data.industry ?? {};
  if (!tanks.length && !stacks.length) return group;
  const m = mesher(1);
  for (const { x, z, r, h } of tanks) {
    const y = world.heightAt(x, z) - 0.5;
    const tone = TANK[Math.floor(noise(x, z) * TANK.length)];
    const seg = Math.max(12, Math.min(28, Math.round(r * 1.2)));
    lathe(m, x, z, [[r + 0.15, y], [r + 0.15, y + 0.9], [r, y + 0.9], [r, y + h * 0.48], [r, y + h]], seg, tone);
    // Una franja gris a media altura y el techo cónico muy bajo de los depósitos de techo fijo.
    lathe(m, x, z, [[r + 0.03, y + h * 0.48], [r + 0.03, y + h * 0.52]], seg, BAND);
    lathe(m, x, z, [[r, y + h], [r * 0.6, y + h + r * 0.08], [0.01, y + h + r * 0.14]], seg, tone);
    world.addObstacle(x, z, r);
  }
  for (const { x, z, h, r = 2.6 } of stacks) {
    const y = world.heightAt(x, z);
    const base = Math.max(1.6, r), top = base * 0.62;
    const at = (t) => base + (top - base) * t;
    lathe(m, x, z, [[base, y - 1], [at(0.78), y + h * 0.78]], 14, STACK);
    // Balizamiento aéreo: tres franjas rojas y dos blancas en el último quinto.
    for (let k = 0; k < 5; k++) {
      const t0 = 0.78 + k * 0.044, t1 = t0 + 0.044;
      lathe(m, x, z, [[at(t0), y + h * t0], [at(t1), y + h * t1]], 14, k % 2 ? '#efeee8' : RED);
    }
    lathe(m, x, z, [[top, y + h * 0.998], [top * 0.82, y + h], [0.01, y + h - 0.6]], 14, '#3b3a38');
    world.addObstacle(x, z, base);
  }
  const material = new THREE.MeshLambertMaterial({ vertexColors: true });
  group.add(Object.assign(new THREE.Mesh(m.geometry(), material), { name: 'depósitos y chimeneas' }));
  return group;
}
