import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from '../vendor/three.module.js';
import { createDaylight } from '../src/daylight.js';
import { createSpatialThrottle, createVisual, disposeTileResources, facadeDistricts, updateRainfall } from '../src/visual.js';

function point(x, z) {
  return {
    x, z,
    distanceToSquared(other) { return (this.x - other.x) ** 2 + (this.z - other.z) ** 2; },
    clone() { return point(this.x, this.z); },
  };
}

test('district updates are throttled until time passes or the camera moves', () => {
  const due = createSpatialThrottle(0.22, 36);
  assert.equal(due(0, point(0, 0)), true, 'initial update runs immediately');
  assert.equal(due(0.1, point(0, 0)), false, 'stationary camera skips work');
  assert.equal(due(0.12, point(0, 0)), true, 'periodic refresh still runs');
  assert.equal(due(0.01, point(40, 0)), true, 'large movement refreshes immediately');
  assert.equal(due(0.01, point(50, 0)), false, 'small movement is coalesced');
});

test('rainfall updates only the particles included in the active draw range', () => {
  const points = new Float32Array(900 * 6);
  for (let i = 1; i < points.length; i += 6) points[i] = 10;
  updateRainfall(points, 500, 0.1);
  assert.ok(Math.abs(points[1] - 8.1) < 1e-5, '500 visible vertices update 250 drops');
  assert.ok(Math.abs(points[1495] - 8.1) < 1e-5, 'the last active drop updates');
  assert.equal(points[1501], 10, 'hidden drops remain untouched');
});

test('high quality reuses the shadow map at night and refreshes it at sunrise', (t) => {
  globalThis.matchMedia = () => ({ matches: true });
  globalThis.devicePixelRatio = 1;
  t.after(() => {
    delete globalThis.matchMedia;
    delete globalThis.devicePixelRatio;
  });
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera();
  const daylight = createDaylight(scene);
  const sun = scene.children.find((child) => child.isDirectionalLight);
  const renderer = {
    shadowMap: {},
    domElement: new EventTarget(),
    getPixelRatio: () => 1,
    setPixelRatio() {},
  };
  const density = { setDensity() {} };
  const city = new THREE.Group();
  const visual = createVisual({
    renderer, scene, camera, daylight, city, furniture: new THREE.Group(),
    traffic: density, people: density, districts: {},
  });
  visual.setQuality('high');
  const shadowMap = renderer.shadowMap;
  assert.deepEqual(sun.shadow.mapSize.toArray(), [2048, 2048]);
  const { left, right, bottom, top, near, far } = sun.shadow.camera;
  assert.deepEqual([left, right, bottom, top, near, far, sun.shadow.normalBias], [-85, 85, -85, 85, 1, 650, 0.22]);
  visual.updateShadows(0);
  assert.equal(shadowMap.needsUpdate, true);
  sun.shadow.map = new THREE.WebGLRenderTarget(2048, 2048);
  shadowMap.needsUpdate = false;
  visual.updateShadows(0.08);
  assert.equal(shadowMap.needsUpdate, false);
  visual.updateShadows(0.08);
  assert.equal(shadowMap.needsUpdate, true);
  daylight.setHour(23);
  visual.updateShadows(0.16);
  assert.equal(shadowMap.needsUpdate, false);
  assert.equal(shadowMap.enabled, true);
  assert.equal(sun.castShadow, true);
  daylight.setHour(6.25);
  visual.updateShadows(0);
  assert.equal(shadowMap.needsUpdate, true);
  shadowMap.needsUpdate = false;
  camera.position.set(200, 15, 250);
  visual.updateShadows(0);
  assert.equal(shadowMap.needsUpdate, true);
  assert.ok(Math.abs(sun.target.position.distanceTo(camera.position) - 45) < 0.2, 'la sombra se centra 45 m por delante de la cámara');
  shadowMap.needsUpdate = false;
  visual.updateShadows(1, true);
  assert.equal(shadowMap.needsUpdate, false, 'a stationary photo session reuses the map');
  const building = new THREE.Mesh();
  building.castShadow = true;
  city.add(building);
  visual.updateShadows(0, true);
  assert.equal(shadowMap.needsUpdate, true, 'streamed-in casters invalidate the map');
  visual.setQuality('medium');
  assert.equal(shadowMap.enabled, false);
  assert.equal(sun.castShadow, false);
});

test('maximum quality sees twice as far as high and keeps shadows', (t) => {
  globalThis.matchMedia = () => ({ matches: true });
  globalThis.devicePixelRatio = 1;
  t.after(() => {
    delete globalThis.matchMedia;
    delete globalThis.devicePixelRatio;
  });
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera();
  const daylight = createDaylight(scene);
  const renderer = { shadowMap: {}, domElement: new EventTarget(), getPixelRatio: () => 1, setPixelRatio() {} };
  const density = { setDensity() {} };
  const visual = createVisual({
    renderer, scene, camera, daylight, city: new THREE.Group(), furniture: new THREE.Group(),
    traffic: density, people: density, districts: {},
  });
  visual.setQuality('high');
  const high = camera.far;
  visual.setQuality('max');
  assert.equal(visual.quality, 'max');
  assert.ok(camera.far >= 2 * high, `${camera.far} vs ${high}`);
  assert.equal(renderer.shadowMap.enabled, true);
});

test('tile disposal leaves resources referenced by resident tiles alive', () => {
  const sharedMaterial = { disposeCount: 0, dispose() { this.disposeCount++; } };
  const texture = { isTexture: true, disposeCount: 0, dispose() { this.disposeCount++; } };
  sharedMaterial.map = texture;
  const geometry = { disposeCount: 0, dispose() { this.disposeCount++; } };
  const root = { traverse(fn) { fn({ geometry, material: sharedMaterial }); } };
  disposeTileResources(root, new Set([sharedMaterial, texture]));
  assert.equal(geometry.disposeCount, 1);
  assert.equal(sharedMaterial.disposeCount, 0);
  assert.equal(texture.disposeCount, 0);
  disposeTileResources(root);
  assert.equal(sharedMaterial.disposeCount, 1);
  assert.equal(texture.disposeCount, 1);
});

test('evicted facade tiles are rebuilt when the player returns', () => {
  const builtAt = [];
  const disposedGeometry = [];
  const sharedMaterial = { disposeCount: 0, dispose() { this.disposeCount++; } };
  const plans = [[
    { building: { p: [[0, 0]] } },
    { building: { p: [[160, 0]] } },
    { building: { p: [[1600, 0]] } },
  ]];
  const districts = facadeDistricts({ data: { start: { x: 0, z: 0 } } }, plans, {
    maxTiles: 1,
    buildTile(_world, entries) {
      builtAt.push(entries[0].building.p[0][0]);
      const geometry = new THREE.BufferGeometry();
      geometry.dispose = () => disposedGeometry.push(geometry);
      const mesh = new THREE.Mesh(geometry, sharedMaterial);
      const group = new THREE.Group();
      group.add(mesh);
      return group;
    },
  });
  districts.update({ x: 1600, z: 0 }, 10);
  districts.update({ x: 0, z: 0 }, 10);
  assert.deepEqual(builtAt, [0, 160, 1600, 0]);
  assert.equal(districts.group.children.length, 1, 'resident tile count stays within the limit');
  assert.equal(disposedGeometry.length, 3, 'all evicted geometries are released');
  assert.equal(sharedMaterial.disposeCount, 0, 'shared material remains alive while a tile uses it');
});

test('districts expose pending tiles so the frame loop can build them without throttle delay', () => {
  const builtAt = [];
  const plans = [[0, 160, 320, 480, 640].map((x) => ({ building: { p: [[x, 0]] } }))];
  const districts = facadeDistricts({ data: { start: { x: 0, z: 0 } } }, plans, {
    maxTiles: 10,
    buildTile(_world, entries) {
      builtAt.push(entries[0].building.p[0][0]);
      return new THREE.Group();
    },
  });
  districts.update({ x: 0, z: 0 }, 800);
  assert.equal(districts.hasPending, true);
  districts.update({ x: 0, z: 0 }, 800);
  assert.equal(districts.hasPending, true);
  districts.update({ x: 0, z: 0 }, 800);
  assert.equal(districts.hasPending, false);
  assert.deepEqual(builtAt, [0, 160, 320, 480, 640]);
});

test('el viaje prioriza las fachadas por delante sin omitir las cercanas', () => {
  const built = [];
  const plans = [[-320, 160, 320].map(x => ({building:{p:[[x,0]]}}))];
  const districts = facadeDistricts({data:{start:{x:-1500,z:80}}},plans,{
    buildTile(_,entries) {
      built.push(entries[0].building.p[0][0]);
      return new THREE.Group();
    }
  });
  for (const x of [70,80,90]) districts.update({x,z:80},500);
  assert.deepEqual(built,[160,320,-320]);
});

test('acumula desplazamientos de cada fotograma y desactiva la anticipación en ahorro de datos', () => {
  const plans = [[-480, 320].map(x => ({ building: { p: [[x, 0]] } }))];
  for (const allow of [true, false]) {
    const built = [];
    const districts = facadeDistricts({ data: { start: { x: -30, z: 80 } } }, plans, {
      prefetch: () => allow,
      buildTile(_, entries) {
        built.push(entries[0].building.p[0][0]);
        return new THREE.Group();
      },
    });
    for (let x = -29; x < -2; x += 0.5) districts.update({ x, z: 80 }, 100);
    districts.update({ x: -2, z: 80 }, 500);
    assert.deepEqual(built, [allow ? 320 : -480]);
  }
});

test('el presupuesto de geometría libera teselas fuera de vista y respeta los recursos compartidos', () => {
  const material = new THREE.MeshLambertMaterial();
  const geometry = new THREE.BoxGeometry(1, 1, 1);
  let released = 0;
  geometry.addEventListener('dispose', () => { released++; });
  const plans = [[0, 160, 1600].map(x => ({ building: { p: [[x, 0]] } }))];
  const districts = facadeDistricts({ data: { start: { x: 0, z: 80 } } }, plans, {
    maxTiles: 100,
    maxGeometryBytes: 1,
    buildTile(_, entries) {
      const distant = entries[0].building.p[0][0] === 1600;
      return new THREE.Group().add(new THREE.Mesh(distant ? new THREE.BoxGeometry() : geometry, material));
    },
  });
  assert.equal(districts.group.children.length, 2, 'se preservan las dos fachadas visibles a pesar del presupuesto');
  districts.update({ x: 210, z: 80 }, 15);
  assert.equal(districts.group.children.length, 2);
  districts.update({ x: 250, z: 80 }, 5);
  assert.equal(districts.group.children.length, 1);
  assert.equal(released, 0, 'la fachada cercana aún usa la geometría');
  districts.update({ x: 1600, z: 80 }, 1);
  assert.equal(districts.group.children.length, 1);
  assert.equal(released, 1, 'se libera una sola vez cuando sale la última fachada que la usa');
});

test('la caja estática descarta el espacio vacío y deja de usarse si se mueve la malla', () => {
  const view = new THREE.Frustum().setFromProjectionMatrix(new THREE.Matrix4());
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(100,1,1).translate(0,4,0));
  assert.equal(view.intersectsObject(mesh),true);
  mesh.geometry.computeBoundingBox();
  mesh.cityBounds = mesh.geometry.boundingBox;
  assert.equal(view.intersectsObject(mesh),false);
  mesh.position.y = -4;
  mesh.updateMatrixWorld();
  assert.equal(view.intersectsObject(mesh),true);
});

function autoVisual(coarse) {
  globalThis.matchMedia = () => ({ matches: coarse });
  globalThis.devicePixelRatio = 1;
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera();
  const renderer = { shadowMap: {}, domElement: new EventTarget(), getPixelRatio: () => 1, setPixelRatio() {} };
  const density = { setDensity() {} };
  const windows = new THREE.MeshLambertMaterial(), roads = new THREE.MeshPhongMaterial();
  const city = new THREE.Group();
  Object.assign(city.userData, { windows, roads });
  const visual = createVisual({
    renderer, scene, camera, daylight: createDaylight(scene), city, furniture: new THREE.Group(),
    traffic: density, people: density, districts: { update() {} },
  });
  const run = (fps, seconds) => { for (let i = 0; i < fps * seconds; i++) visual.update(1 / fps, {}); };
  return { renderer, visual, run, camera };
}

test('en automática el ordenador lleva sombras y las retira una sola vez si no llega a 40 fotogramas', (t) => {
  t.after(() => { delete globalThis.matchMedia; delete globalThis.devicePixelRatio; });
  const { renderer, run, camera } = autoVisual(false);
  assert.equal(renderer.shadowMap.enabled, true);
  run(60, 6);
  assert.equal(renderer.shadowMap.enabled, true);
  const far = camera.far;
  run(32, 6);
  assert.equal(renderer.shadowMap.enabled, false);
  assert.equal(camera.far, far, 'primero se quitan las sombras, no el alcance');
  run(60, 12);
  assert.equal(renderer.shadowMap.enabled, false, 'no vuelven: cada cambio recompila los materiales');
  const phone = autoVisual(true);
  assert.equal(phone.renderer.shadowMap.enabled, false);
});

test('el nivel de efectos se adapta sin cambiar la distancia y admite el modo clásico',t=>{
  t.after(()=>{delete globalThis.matchMedia;delete globalThis.devicePixelRatio;});
  const {visual,run,camera}=autoVisual(false);
  assert.equal(visual.effects,2);
  const far=camera.far;
  run(60,11);
  assert.equal(visual.effects,3);
  run(43,6);
  assert.equal(visual.effects,2);
  assert.equal(camera.far,far);
  for(const [name,level] of [['classic',0],['low',1],['medium',2],['high',3],['max',4]]){
    visual.setQuality(name);
    assert.equal(visual.effects,level);
  }
});
