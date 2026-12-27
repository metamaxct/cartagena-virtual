// Paraguas de los peatones. Una malla instanciada que comparte la pose de cada persona y se abre con la lluvia.
// Todo va en el sombreador: nadie tiene que redibujarse para abrirlo, ni siquiera quien está parado.
import * as THREE from '../vendor/three.module.js';
import { instances, mergeParts } from './traffic.js';

const CANOPY = ['#1f2937', '#a32f2f', '#274b7a', '#2d6a4f', '#d9a441', '#6b3f7d', '#30343a', '#c86b85', '#e4e0d4'];
const SHOULDER = [0.25, 1.4, 0];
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
  const elbow = [0.28, 1.13, 0.1];
  const parts = [
    [canopy, '#ffffff'],
    [rod([hand[0], hand[1] - 0.12, hand[2] + 0.02], [top[0], top[1] + 0.2, top[2]], 0.011), '#2a2d31'],
    [rod(SHOULDER, elbow, 0.05), '#4a5561'], [rod(elbow, hand, 0.042), '#4a5561'],
    [new THREE.BoxGeometry(0.075, 0.09, 0.075).translate(...hand), '#c99570'],
  ];
  const clothCount = mergeParts(parts.slice(0, 1)).attributes.position.count;
  shape = mergeParts(parts);
  const cloth = new Float32Array(shape.attributes.position.count);
  // La tela es la primera pieza: sólo ella toma el color de cada paraguas.
  cloth.fill(1, 0, clothCount);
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
  mesh.material.side = THREE.DoubleSide;
  mesh.material.onBeforeCompile = (shader) => {
    shader.uniforms.rainOpen = open;
    shader.vertexShader = `${OPENING}attribute float cloth;\n` + shader.vertexShader
      .replace('#include <color_vertex>', '#include <color_vertex>\nif (cloth < .5) vColor = color;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        float spread = umbrellaOpen();
        // Se despliega: primero sube cerrado y luego se abre la tela.
        transformed.xz = mix(vec2(.1), transformed.xz, mix(1., smoothstep(.35, 1., spread) * .86 + .14, cloth));
        transformed = mix(vec3(${SHOULDER.map((v) => v.toFixed(2)).join(', ')}), transformed, min(1., spread * 3.));`);
  };
  mesh.material.customProgramCacheKey = () => 'paraguas';
  return Object.assign(mesh, { reluctance });
}

// El brazo que sujeta el paraguas deja de colgar: el del tronco se recoge en el hombro.
export function liftArm(torso, reluctance) {
  torso.geometry.setAttribute('reluctance', new THREE.InstancedBufferAttribute(reluctance, 1));
  torso.material.onBeforeCompile = (shader) => {
    shader.uniforms.rainOpen = open;
    shader.vertexShader = 'attribute float stride;\n'+ OPENING + shader.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
      if(position.z<-.125 && reluctance>.28) transformed.z=-.118;
      if(abs(position.x)>.2){
        float swing=sign(position.x)*stride*.78;
        vec2 arm=position.yz-vec2(1.43,0.);
        transformed.yz=vec2(1.43,0.)+mat2(cos(swing),sin(swing),-sin(swing),cos(swing))*arm;
      }
      if (position.x > .2) transformed = mix(transformed, vec3(.2, 1.38, 0.), min(1., umbrellaOpen() * 3.));`);
  };
  torso.material.customProgramCacheKey = () => 'brazo-paraguas';
}
