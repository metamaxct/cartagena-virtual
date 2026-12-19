import { createClimate, animateCrowns, glaze, roadSurface } from './atmosphere.js';
import * as THREE from '../vendor/three.module.js';
import { buildElevations } from './elevations.js';
import { addStreetDetail } from './texturas-calles.js';

// Las fachadas detalladas se superponen a los volúmenes base de city.js.
function collectTileResources(root, resources = new Set()) {
  root.traverse((object) => {
    if (object.geometry) resources.add(object.geometry);
    const materials = Array.isArray(object.material) ? object.material : object.material ? [object.material] : [];
    for (const material of materials) {
      resources.add(material);
      for (const value of Object.values(material)) if (value?.isTexture) resources.add(value);
    }
  });
  return resources;
}

export function disposeTileResources(root, retained = new Set()) {
  for (const resource of collectTileResources(root)) if (!retained.has(resource)) resource.dispose?.();
}

export function facadeDistricts(world, plans, { maxTiles, buildTile = buildElevations } = {}) {
  const tiles = new Map();
  const facadeMaterial = addStreetDetail(new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide}), { floor: 0.6 });
  const group = new THREE.Group();
  group.name = 'Fachadas por barrios';
  if (!Number.isFinite(maxTiles)) {
    maxTiles = typeof matchMedia === 'function' && matchMedia('(pointer:coarse)').matches ? 32 : 72;
  }
  let pending = false;
  for (const plan of plans) {
    for (const entry of plan) {
      const [x,z] = entry.building.p[0];
      const ix = Math.floor(x / 160), iz = Math.floor(z / 160);
      const key = ix + ',' + iz;
      if (!tiles.has(key)) tiles.set(key, { x: ix * 160 + 80, z: iz * 160 + 80, entries: [] });
      tiles.get(key).entries.push(entry);
    }
  }
  let lastX, lastZ, residentCount=0;
  function update(position, radius, initial = false) {
    let nextTile, queued=0;
    const dx = position.x-lastX, dz = position.z-lastZ;
    lastX = position.x;
    lastZ = position.z;
    const length = Math.hypot(dx,dz);
    const queue=initial ? [] : null;
    for (const tile of tiles.values()) {
      tile.distance = Math.hypot(tile.x - position.x, tile.z - position.z);
      if (tile.mesh) { tile.mesh.visible = tile.distance < radius + 160; continue; }
      if (tile.distance >= radius + 120) continue;
      // Tras el arranque solo se construye una manzana por fotograma.
      // Buscar directamente la mejor candidata evita ordenar todas las pendientes.
      tile.priority = tile.distance;
      if (length>1 && tile.distance>200) {
        const ahead = ((tile.x-lastX)*dx+(tile.z-lastZ)*dz)/(length*tile.distance);
        tile.priority -= Math.max(0,ahead)*Math.min(80,tile.distance-200);
      }
      queued++;
      if(initial) queue.push(tile);
      else if(!nextTile || tile.priority<nextTile.priority) nextTile=tile;
    }
    function loadTile(tile) {
      tile.mesh = buildTile(world, tile.entries, { tileSize: 112, facadeMaterial });
      if (buildTile === buildElevations) tile.mesh.traverse(o => {
        o.updateMatrix();
        o.matrixAutoUpdate=false;
      });
      group.add(tile.mesh);
      residentCount++;
    }
    if(initial) queue.sort((a,b)=>a.priority-b.priority).forEach(loadTile);
    else if(nextTile) loadTile(nextTile);
    pending = !initial && queued > 1;
    if (residentCount > maxTiles) {
      const resident = [...tiles.values()].filter((tile) => tile.mesh);
      const candidates = resident.filter((tile) => tile.distance > radius + 160).sort((a, b) => b.distance - a.distance);
      const evicted = [];
      while (resident.length - evicted.length > maxTiles && candidates.length) evicted.push(candidates.shift());
      if (evicted.length) {
        const victims = new Set(evicted);
        const retained = new Set();
        const released = new Set();
        for (const tile of resident) {
          if (victims.has(tile)) collectTileResources(tile.mesh, released);
          else collectTileResources(tile.mesh, retained);
        }
        for (const tile of evicted) {
          group.remove(tile.mesh);
          tile.mesh = undefined;
          residentCount--;
        }
        for (const resource of released) if (!retained.has(resource)) resource.dispose?.();
      }
    }
  }
  update(world.data.start, 180, true);
  return { group, update, get hasPending() { return pending; } };
}

// Limita las búsquedas de teselas: el mapa no necesita recalcular visibilidad
// en cada fotograma si la cámara apenas se ha movido.
export function createSpatialThrottle(interval = 0.22, minDistance = 36) {
  let elapsed = interval;
  let previous = null;
  return (dt, position) => {
    elapsed += Math.max(0, dt);
    const moved = !previous || position.distanceToSquared(previous) >= minDistance * minDistance;
    if (elapsed + 1e-6 < interval && !moved) return false;
    elapsed = 0;
    if (previous?.copy) previous.copy(position);
    else previous = position.clone();
    return true;
  };
}

export function updateRainfall(points, drawCount, dt) {
  const activeFloats = Math.min(points.length, drawCount * 3);
  for (let i = 1; i < activeFloats; i += 6) {
    points[i] -= dt * 19;
    if (points[i] < -8) points[i] += 24;
    points[i+3] = points[i] - 0.6;
  }
}

function rainfall() {
  const points = new Float32Array(900 * 6);
  for (let i = 0; i < points.length; i += 6) {
    const x = Math.random() * 42 - 21, y = Math.random() * 24 - 8, z = Math.random() * 42 - 21;
    points.set([x,y,z, x+0.07,y-0.6,z], i);
  }
  const geometry = new THREE.BufferGeometry();
  const attribute = new THREE.BufferAttribute(points, 3).setUsage(THREE.DynamicDrawUsage);
  geometry.setAttribute('position', attribute);
  const mesh = new THREE.LineSegments(geometry, new THREE.LineBasicMaterial({
    color: '#b2d8e6', transparent: true, opacity: 0.42, depthWrite: false,
  }));
  mesh.visible = false;
  mesh.frustumCulled = false;
  function fall(dt, position) {
    mesh.position.copy(position);
    // drawRange cuenta vértices (dos por gota); no actualices las gotas ocultas
    // por el nivel de calidad actual.
    updateRainfall(points, geometry.drawRange.count, dt);
    attribute.needsUpdate = true;
  }
  return { mesh, fall };
}

export function createVisual({ sea, renderer, scene, camera, daylight, city, furniture, traffic, people, districts }) {
  const rain = rainfall();
  scene.add(rain.mesh);
  const sun = scene.children.find(obj => obj.isDirectionalLight);
  scene.add(sun.target);
  sun.shadow.mapSize.set(1024, 1024);
  Object.assign(sun.shadow.camera, { left: -85, right: 85, top: 85, bottom: -85, near: 1, far: 650 });
  sun.shadow.camera.updateProjectionMatrix();
  sun.shadow.normalBias = 0.22;
  const vegetation = furniture.children.filter(m => m.isInstancedMesh && !m.name);
  for (const tree of vegetation) {
    tree.computeBoundingSphere();
    // Una esfera de 400 m envuelve mucho espacio vacío sobre el arbolado.
    // El margen cubre el viento de las copas incluso durante la lluvia.
    tree.computeBoundingBox();
    tree.cityBounds = tree.boundingBox.clone().expandByScalar(1);
    tree.castShadow = true;
  }
  const fogColor = new THREE.Color('#a2afb5');
  const seaSky = scene.getObjectByName('Cielo, sol y luna');
  const roads = city.userData.roads;
  const windows = city.userData.windows;
  const climate=createClimate();
  const sway=animateCrowns(vegetation);
  if(windows) glaze(windows);
  const surface=roads && roadSurface(roads);
  let quality = 'auto', weather = 'clear', time = 0, count = 0, level, distance, slow = 0;
  let shadowTime = 0, shadowCastersChanged = true;
  const shadowCenter = new THREE.Vector3();
  const shadowDirection = new THREE.Vector3();
  const districtTick = createSpatialThrottle();
  const mobile = matchMedia('(pointer:coarse)').matches;
  const invalidateShadowCasters = ({ child }) => {
    if (child.castShadow) shadowCastersChanged = true;
  };
  city.addEventListener('childadded', invalidateShadowCasters);
  city.addEventListener('childremoved', invalidateShadowCasters);
  renderer.domElement.addEventListener('webglcontextrestored', () => {
    shadowTime = 0;
    shadowCastersChanged = true;
  });
  function apply(value) {
    level = value;
    sea?.setQuality(level);
    // Máxima: el doble de alcance que «alta», para ver el puerto, la sierra y Escombreras de lejos.
    distance = [700, 1100, 1500, 3200][level];
    const ratio = Math.min(devicePixelRatio, [0.8, 1.15, 1.5, 1.6][level]);
    if (renderer.getPixelRatio() !== ratio) renderer.setPixelRatio(ratio);
    camera.far = distance + 100;
    camera.updateProjectionMatrix();
    traffic.setDensity([0.48, 0.78, 1, 1][level]);
    people.setDensity([0.55, 0.82, 1, 1][level]);
    renderer.shadowMap.enabled = level >= 2;
    sun.castShadow = level >= 2;
    if (!sun.castShadow) {
      sun.position.sub(sun.target.position);
      sun.target.position.set(0,0,0);
    }
    renderer.shadowMap.autoUpdate = false;
    renderer.shadowMap.needsUpdate = false;
    shadowTime = 0;
    shadowCastersChanged = true;
    rain.mesh.geometry.setDrawRange(0, [500, 1100, 1800, 1800][level]);
  }
  const initial = mobile || navigator.deviceMemory <= 4 ? 0 : 1;
  apply(initial);
  function setQuality(value) {
    quality = value;
    apply(value === 'auto' ? initial : ['low','medium','high','max'].indexOf(value));
    time = count = 0;
  }
  function setWeather(value) {
    weather = value;
    sea?.setWeather(value);
  }
  function update(dt, car) {
    const pos = camera.position;
    if (quality === 'auto' && dt > 0 && dt < 0.45) {
      time += dt;
      count++;
      if (time >= 5) {
        const rate = count / time;
        if (rate < 26 && level > 0) apply(level - 1);
        else if (rate > 52 && level === 0) apply(1);
        count = time = 0;
      }
    }
    slow -= dt;
    if (slow <= 0) {
      slow = 0.16;
      for (const mesh of vegetation) {
        const sphere = mesh.boundingSphere;
        const reach = sphere.radius + distance * 0.6;
        mesh.visible = pos.distanceToSquared(sphere.center) < reach * reach;
      }
    }
    const spatialDue = districtTick(dt, pos);
    if (spatialDue || districts.hasPending) districts.update(pos, [250, 410, 620, 1000][level]);
    windows.emissiveIntensity = 0.8 * (1 - daylight.state.day);
    const {cloud,fog,rain:drops,wet}=climate.update(dt,weather);
    sway(dt,cloud,drops);
    const mix=THREE.MathUtils.lerp;
    scene.fog.near=mix(mix(distance*(level === 3 ? .4 : .23),90,cloud),12,fog);
    scene.fog.far=mix(distance*(1-.35*cloud),205,fog);
    const sky=seaSky.material.uniforms;
    sky.cloudCover.value=.3+.34*cloud+.27*Math.max(fog,drops);
    sky.cloudWhite.value=1-cloud;
    sky.cloudTime.value+=dt;
    if (cloud>0) {
      sun.intensity *= 1-.58*cloud;
      daylight.state.horizon.lerp(fogColor,.48*cloud*daylight.state.day);
      daylight.state.zenith.lerp(fogColor,.58*cloud*daylight.state.day);
      scene.fog.color.copy(daylight.state.horizon);
    }
    surface(wet,daylight.state.horizon);
    rain.mesh.visible=drops>.005 && !car.tunnel;
    rain.mesh.material.opacity=.42*drops;
    if (rain.mesh.visible) rain.fall(dt, pos);
  }
  function updateShadows(dt, paused = false) {
    if (level < 2) return;
    const direction = daylight.state.sunDirection;
    const center = camera.position;
    // Keep the shader variant while the sun is off. Its depth map contributes
    // nothing until direct sunlight returns.
    if (sun.intensity === 0) {
      renderer.shadowMap.needsUpdate = false;
      shadowTime = 0;
      shadowCastersChanged = true;
      return;
    }
    sun.target.position.copy(center);
    sun.position.copy(direction).multiplyScalar(400).add(center);
    shadowTime = Math.max(0, shadowTime - dt);
    const cameraDelta = shadowCenter.distanceToSquared(center);
    const sunDelta = shadowDirection.distanceToSquared(direction);
    const due = shadowTime === 0 && (!paused || shadowCastersChanged || cameraDelta > 0 || sunDelta > 0);
    if (due || !sun.shadow.map || cameraDelta > 36 ** 2 || sunDelta > 0.01 ** 2) {
      renderer.shadowMap.needsUpdate = true;
      shadowCenter.copy(center);
      shadowDirection.copy(direction);
      shadowTime = 0.16;
      shadowCastersChanged = false;
    }
  }
  return { climate:climate.state, update, updateShadows, setQuality, setWeather, get quality() { return quality; } };
}
