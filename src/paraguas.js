// Paraguas de los peatones. Una malla instanciada que comparte la pose de cada persona y se abre con la lluvia.
// Todo va en el sombreador: nadie tiene que redibujarse para abrirlo, ni siquiera quien está parado.
import * as THREE from '../vendor/three.module.js';
import { instances, mergeParts } from './traffic.js';

const CANOPY = ['#1f2937', '#a32f2f', '#274b7a', '#2d6a4f', '#d9a441', '#6b3f7d', '#30343a', '#c86b85', '#e4e0d4'];
const SHOULDER = [0.207, 1.372, 0];
const open = { value: 0 };

// Lluvia de 0 a 1 (visual.climate.rain).
export function setRain(level) { open.value = level; }
export const umbrellasOpen = () => open.value;

const OPENING = `uniform float rainOpen; attribute float reluctance;
float umbrellaOpen() { return smoothstep(reluctance, reluctance + .2, rainOpen); }\n`;

let shape;
function geometry() {
  if (shape) return shape;
  const top = [0.1, 2.06, 0.1], hand = [0.23, 1.3, 0.3];
  const rod = (a, b, r) => {
    const from = new THREE.Vector3(...a), to = new THREE.Vector3(...b);
    const g = new THREE.CylinderGeometry(r, r, from.distanceTo(to), 6);
    g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), to.clone().sub(from).normalize()));
    return g.translate((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2);
  };
  const canopy = new THREE.SphereGeometry(0.74, 8, 3, 0, Math.PI * 2, 0, 0.92).scale(1, 0.72, 1);
  canopy.translate(top[0], top[1] - 0.74 * 0.72 + 0.16, top[2]);
  const elbow = [0.27, 1.12, 0.09], wrist = [0.241, 1.246, 0.24]; // la muñeca, a dos tercios del antebrazo
  const ball = (r, p, tall = 1) => new THREE.SphereGeometry(r, 8, 6).scale(1, tall, 1).translate(...p);
  const parts = [
    [canopy, '#ffffff'],
    [rod([hand[0], hand[1] - 0.12, hand[2] + 0.02], [top[0], top[1] + 0.2, top[2]], 0.011), '#2a2d31'],
    [rod(SHOULDER, elbow, 0.05), '#4a5561'], [rod(elbow, wrist, 0.042), '#4a5561'],
    [ball(0.054, SHOULDER), '#4a5561'], [ball(0.049, elbow), '#4a5561'],
    [rod(wrist, hand, 0.028), '#c99570'], [ball(0.043, hand, 1.2), '#c99570'],
  ];
  const until = (n) => mergeParts(parts.slice(0, n)).attributes.position.count, clothCount = until(1);
  shape = mergeParts(parts);
  const cloth = new Float32Array(shape.attributes.position.count);
  // La tela es la primera pieza: sólo ella toma el color de cada paraguas.
  cloth.fill(1, 0, clothCount);
  // La manga (2) y la mano (3) llevan los colores de quien lo sujeta.
  cloth.fill(2, until(2), until(6));
  cloth.fill(3, until(6));
  shape.setAttribute('cloth', new THREE.BufferAttribute(cloth, 1));
  return shape;
}

// pose: la matriz instanciada del tronco, que se comparte. without(i): quien nunca abre paraguas.
export function createUmbrellas(count, pose, without = () => false) {
  const mesh = instances(geometry().clone(), count);
  mesh.name = 'paraguas';
  if (pose) mesh.instanceMatrix = pose;
  const reluctance = new Float32Array(count), color = new THREE.Color();
  for (let i = 0; i < count; i++) {
    // Uno de cada ocho se moja; los demás no lo abren todos a la vez.
    reluctance[i] = without(i) || i % 8 === 5 ? 2 : 0.1 + ((i * 37) % 61) / 100;
    mesh.setColorAt(i, color.set(CANOPY[(i * 7 + 2) % CANOPY.length]));
  }
  mesh.geometry.setAttribute('reluctance', new THREE.InstancedBufferAttribute(reluctance, 1));
  const holder = new THREE.InstancedBufferAttribute(new Float32Array(count * 2), 2);
  for (let i = 0; i < count; i++) holder.setXY(i, 0x4a5561, 0xc99570);
  mesh.geometry.setAttribute('holder', holder);
  mesh.material.side = THREE.DoubleSide;
  mesh.material.onBeforeCompile = (shader) => {
    shader.uniforms.rainOpen = open;
    shader.vertexShader = `${OPENING}attribute float cloth; attribute vec2 holder;
vec3 holderTone(float n) { return pow(vec3(floor(n / 65536.), mod(floor(n / 256.), 256.), mod(n, 256.)) / 255., vec3(2.2)); }\n` + shader.vertexShader
      .replace('#include <color_vertex>', '#include <color_vertex>\nif (cloth < .5) vColor.rgb = color.rgb; else if (cloth > 1.5) vColor.rgb = holderTone(cloth < 2.5 ? holder.x : holder.y);')
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        float spread = umbrellaOpen();
        // Se despliega: primero sube cerrado y luego se abre la tela.
        transformed.xz = mix(vec2(.1), transformed.xz, mix(1., smoothstep(.35, 1., spread) * .86 + .14, step(.5, cloth) * step(cloth, 1.5)));
        transformed = mix(vec3(${SHOULDER.map((v) => v.toFixed(2)).join(', ')}), transformed, min(1., spread * 3.));`);
  };
  mesh.material.customProgramCacheKey = () => 'paraguas';
  const viste = (i, { camisa, piel }) => { holder.setXY(i, color.set(camisa).getHex(), color.set(piel).getHex()); holder.needsUpdate = true; };
  return Object.assign(mesh, { reluctance, viste });
}
