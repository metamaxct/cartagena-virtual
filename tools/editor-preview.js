import * as THREE from '../vendor/three.module.js';
import { buildingSpan } from '../src/city.js';
import { editedRoad } from '../src/editor-runtime.js';
import { editScene, disposeScene } from './manipulate.js';
import { editorRoadKey } from '../src/map-edits.js';
import { laneLayout, ROAD_LIFT } from '../src/markings.js';
import { mesher, quad } from '../src/landmarks-kit.js';
import { roadLaneSymbols } from './editor-roads.js';

function buildingMesh(building, world, color) {
  const shape = new THREE.Shape(building.p.map(([x, z]) => new THREE.Vector2(x, -z)));
  shape.holes = (building.holes ?? []).map((ring) => new THREE.Path(ring.map(([x, z]) => new THREE.Vector2(x, -z))));
  const {base,top} = buildingSpan(world, {...building,h:building.h ?? 8});
  const mesh = new THREE.Mesh(
    new THREE.ExtrudeGeometry(shape, { depth: top-base, bevelEnabled: false }),
    new THREE.MeshLambertMaterial({ color }),
  );
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.y = base;
  return mesh;
}

function section(mesh, ground, a, b, side, half, tint, lift) {
  const dx = b[0] - a[0], dz = b[1] - a[1];
  const length = Math.hypot(dx, dz);
  if (!length) return;
  const point = ([x, z], t) => {
    const sx = x - dz / length * t, sz = z + dx / length * t;
    return [sx, ground(sx, sz) + lift, sz];
  };
  quad(mesh, point(a, side + half), point(b, side + half), point(b, side - half), point(a, side - half), tint);
}

function laneArrow(mesh, ground, a, b, side, direction, width) {
  const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
  if (!length) return;
  const dx = (b[0] - a[0]) / length, dz = (b[1] - a[1]) / length;
  const [cx, cz] = [(a[0] + b[0]) / 2 - dz * side, (a[1] + b[1]) / 2 + dx * side];
  const point = (along, across) => {
    const x = cx + dx * along * direction - dz * across, z = cz + dz * along * direction + dx * across;
    return [x, ground(x, z) + ROAD_LIFT + 0.06, z];
  };
  const tone = '#fff3ce';
  mesh.tri(point(0.82, 0), point(0.06, -width), point(0.06, width), tone);
  quad(mesh, point(0.07, -0.07), point(0.07, 0.07), point(-0.74, 0.07), point(-0.74, -0.07), tone);
}

function drawRoads(scene, world, edits, nearby) {
  const surface = mesher(), paint = mesher();
  for (const original of world.data.roads) {
    if (original.t) continue;
    const change = edits.roads[editorRoadKey(original)];
    const road = editedRoad(original, change);
    const layout = change ? laneLayout(road) : null;
    const breaks = [...(layout?.dividers ?? []), ...(layout?.separators ?? [])];
    const symbols = change ? roadLaneSymbols(road) : [];
    const ground = (x, z) => world.decks.own(original, x, z) ?? world.heightAt(x, z);
    for (let i = 1; i < road.p.length; i++) {
      const [a, b] = [road.p[i - 1], road.p[i]];
      const steps = Math.max(1, Math.ceil(Math.hypot(a[0] - b[0], a[1] - b[1]) / 3));
      const split = (t) => a.map((v, j) => v + (b[j] - v) * t / steps);
      for (let j = 0; j < steps; j++) {
        const p = split(j), q = split(j + 1);
        if (!nearby(...p)) continue;
        section(surface, ground, p, q, 0, road.w / 2, change ? '#56646a' : '#697176', ROAD_LIFT);
        if (j % 2 === 0) breaks.forEach((side) => section(paint, ground, p, q, side, 0.075, '#fff3ce', ROAD_LIFT + 0.047));
        if (j % 7 === Math.min(steps - 1, 2)) {
          for (const { side, direction } of symbols) {
            laneArrow(paint, ground, p, q, side, direction, Math.min(0.36, layout.width * 0.32));
          }
        }
      }
    }
  }
  for (const mesh of [surface, paint]) {
    if (mesh.triangles()) scene.add(new THREE.Mesh(mesh.geometry(), new THREE.MeshLambertMaterial({ side: THREE.DoubleSide, vertexColors: true })));
  }
}

export function previewEdits(dialog, world, edits, view, options) {
  const stage = dialog.querySelector('.preview-stage');
  const message = dialog.querySelector('.preview-message');
  const radius = Math.max(50, Math.min(160, 200 / view.k));
  const nearby = (x, z) => Math.abs(x - view.x) <= radius && Math.abs(z - view.z) <= radius;
  let renderer;
  dialog.showModal();
  dialog.querySelector('#apply3').disabled = true;
  try {
    renderer = new THREE.WebGLRenderer({ antialias: true });
  } catch {
    message.textContent = 'Este navegador no pudo abrir la vista WebGL.';
    return;
  }
  message.textContent = 'Arrastra para girar · Rueda para acercar o alejar';
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  stage.replaceChildren(renderer.domElement);
  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#a7cadb');
  scene.add(new THREE.HemisphereLight('#fff8e4', '#85817d', 1.8));
  const light = new THREE.DirectionalLight('#fff4de', 2);
  light.position.set(-70, 130, -40);
  scene.add(light);
  const terrain = new THREE.PlaneGeometry(radius * 2, radius * 2, 120, 120).rotateX(-Math.PI / 2).translate(view.x, 0, view.z);
  const p = terrain.attributes.position;
  const colors = [];
  for (let i = 0; i < p.count; i++) {
    const y = world.heightAt(p.getX(i), p.getZ(i));
    p.setY(i, Math.max(0, y));
    const tint = new THREE.Color(y < 0.3 ? '#377890' : '#b4aa8d');
    colors.push(tint.r, tint.g, tint.b);
  }
  terrain.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  terrain.computeVertexNormals();
  scene.add(new THREE.Mesh(terrain, new THREE.MeshLambertMaterial({ vertexColors: true })));
  drawRoads(scene, world, edits, nearby);
  const camera = new THREE.PerspectiveCamera(45, 1, 0.18, 1200);
  const target = new THREE.Vector3(view.x,world.heightAt(view.x,view.z)+2,view.z);
  const orbit = { azimuth:0.62, elevation:0.78, distance:radius*1.35 };
  function draw() {
    const { clientWidth:width,clientHeight:height } = stage;
    if (!width || !height || !dialog.open) return;
    if (camera.aspect !== width/height) {
      camera.aspect = width/height;
      camera.updateProjectionMatrix();
    }
    const {azimuth,elevation,distance} = orbit;
    camera.position.set(
      target.x + distance*Math.sin(azimuth)*Math.cos(elevation),
      target.y + distance*Math.sin(elevation),
      target.z + distance*Math.cos(azimuth)*Math.cos(elevation));
    camera.lookAt(target);
    renderer.render(scene,camera);
  }
  const resize = () => {
    renderer.setSize(stage.clientWidth,stage.clientHeight,false);
    draw();
  };
  const observer = new ResizeObserver(resize);
  observer.observe(stage);
  dialog.addEventListener('close', () => {
    observer.disconnect();
    disposeScene(scene);
    renderer.dispose();
    renderer.forceContextLoss();
    stage.replaceChildren();
  }, { once:true });
  resize();
  editScene({dialog,canvas:renderer.domElement,world,edits,view,scene,camera,orbit,target,draw,
    buildingMesh,nearby,radius,message,...options});
}
