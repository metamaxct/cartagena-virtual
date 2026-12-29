import {distanceCoverage,nearDetail} from './detail-transition.js';
import {createBloom} from './optica.js';
import {portraitLens} from './retrato.js';
import {loadSurfaces} from './materiales-pbr.js';
import {makeReflection} from './sea.js';
import {shipSteam} from './vapor.js';
import { indexFaces } from './index-faces.js';
import { createStorm } from './tormenta.js';
import { forecast, createClimate, animateCrowns, glaze, roadSurface } from './atmosphere.js';
import * as THREE from '../vendor/three.module.js';
import { buildElevations } from './elevations.js';
import { addStreetDetail } from './texturas-calles.js';
import { allowsPrefetch } from './resources.js';
import { finish } from './acabado.js';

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

function geometryBytes(resource) {
  if (!resource.isBufferGeometry) return 0;
  // Los atributos intercalados comparten memoria con sus vecinos.
  const buffers = new Set();
  for (const attribute of [resource.index, ...Object.values(resource.attributes)]) {
    const buffer = (attribute?.data ?? attribute)?.array?.buffer;
    if (buffer) buffers.add(buffer);
  }
  let bytes = 0;
  for (const buffer of buffers) bytes += buffer.byteLength;
  return bytes;
}

export function facadeDistricts(world, plans, {
  maxTiles, maxGeometryBytes, buildTile = buildElevations, prefetch = allowsPrefetch,
} = {}) {
  const tiles = new Map();
  const facadeMaterial = addStreetDetail(new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide}), { floor: 0.6 });
  const facadeReach={value:new THREE.Vector2(180,240)};
  if(buildTile===buildElevations)distanceCoverage(facadeMaterial,facadeReach,'facades');
  const group = new THREE.Group();
  group.name = 'Fachadas por barrios';
  const smallMemory = (globalThis.navigator?.deviceMemory ?? Infinity) <= 4;
  const handheld = typeof matchMedia === 'function' && matchMedia('(pointer:coarse)').matches;
  if (!Number.isFinite(maxTiles)) {
    maxTiles = smallMemory || handheld ? 16 : 72;
  }
  maxGeometryBytes ??= (smallMemory || handheld ? 12 : 64) * 1024 ** 2;
  const resources = new Map();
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
  let lastX, lastZ, sampleX, sampleZ, fx = 0, fz = 0, motionAt = -Infinity;
  let residentCount = 0, residentBytes = 0;

  function loadTile(tile) {
    tile.mesh = buildTile(world, tile.entries, { tileSize: 112, facadeMaterial });
    if (buildTile === buildElevations) tile.mesh.traverse(o => {
      if(o.isMesh && o.material?.userData.streetDetail)indexFaces(o.geometry);
      o.updateMatrix();
      o.matrixAutoUpdate = false;
    });
    tile.resources = collectTileResources(tile.mesh);
    for (const resource of tile.resources) {
      const current = resources.get(resource);
      if (current) current.count++;
      else {
        const bytes = geometryBytes(resource);
        resources.set(resource, { count: 1, bytes });
        residentBytes += bytes;
      }
    }
    group.add(tile.mesh);
    residentCount++;
  }

  function evict(tile) {
    group.remove(tile.mesh);
    for (const resource of tile.resources) {
      const entry = resources.get(resource);
      if (--entry.count > 0) continue;
      resources.delete(resource);
      residentBytes -= entry.bytes;
      if (resource !== facadeMaterial) resource.dispose?.();
    }
    tile.mesh = tile.resources = undefined;
    residentCount--;
  }

  function update(position, radius, initial = false, speed=0) {
    facadeReach.value.set(radius*.92,radius+32);
    const { x, z } = position;
    let nextTile, queued=0;
    const now = performance.now();
    const step = Math.hypot(x - lastX, z - lastZ);
    if (initial || !prefetch() || step > 120 || now - motionAt > 750) {
      fx = fz = 0;
      sampleX = x;
      sampleZ = z;
    }
    if (initial || step > 0.04) motionAt = now;
    const travel = Math.hypot(x - sampleX, z - sampleZ);
    if (travel >= 8) {
      fx = (x - sampleX) / travel;
      fz = (z - sampleZ) / travel;
      sampleX = x;
      sampleZ = z;
    }
    lastX = x;
    lastZ = z;
    const queue=initial ? [] : null;
    for (const tile of tiles.values()) {
      const dx=tile.x-x, dz=tile.z-z;
      tile.distance = Math.sqrt(dx*dx+dz*dz);
      if (tile.mesh) { tile.mesh.visible = tile.distance < radius + (tile.mesh.visible?160:147); continue; }
      // Anticipar solo tras atender el radio habitual. No desalojar nada visible.
      const beyond=tile.distance>=radius+120;
      if(beyond){
        const lead=Math.min(145,Math.abs(speed)*2);
        if(!lead || !(fx||fz) || residentCount>=maxTiles || residentBytes>=maxGeometryBytes ||
          (dx-fx*lead)**2+(dz-fz*lead)**2>=(radius+120)**2)continue;
      }
      // Tras el arranque solo se construye una manzana por fotograma.
      // Buscar directamente la mejor candidata evita ordenar todas las pendientes.
      tile.priority = tile.distance;
      if (!beyond && tile.distance>200) {
        const ahead = ((tile.x - x) * fx + (tile.z - z) * fz) / tile.distance;
        tile.priority -= Math.max(0,ahead)*Math.min(80,tile.distance-200);
      }
      queued++;
      if(initial) queue.push(tile);
      else if(!nextTile || tile.priority<nextTile.priority) nextTile=tile;
    }
    if(initial) queue.sort((a,b)=>a.priority-b.priority).forEach(loadTile);
    else if(nextTile) {
      loadTile(nextTile);
      nextTile.mesh.visible=nextTile.distance<radius+160;
    }
    pending = !initial && queued > 1;
    if (residentCount > maxTiles || residentBytes > maxGeometryBytes) {
      const candidates = [];
      for (const tile of tiles.values()) if (tile.mesh && tile.distance >= radius + 160) candidates.push(tile);
      candidates.sort((a, b) => a.distance - b.distance);
      while (candidates.length && (residentCount > maxTiles || residentBytes > maxGeometryBytes)) evict(candidates.pop());
    }
  }
  update(world.data.start, 180, true);
  return { group, update, get residentBytes(){return residentBytes;}, get residentCount(){return residentCount;}, get hasPending() { return pending; } };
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
    attribute.clearUpdateRanges();
    attribute.addUpdateRange(0,Math.min(points.length,geometry.drawRange.count*3));
    attribute.needsUpdate = true;
  }
  return { mesh, fall };
}

// Oculta los objetos fijos que en pantalla no llegarían a un par de píxeles. Se hace por capas para no pisar
// el visible que manejan otros módulos.
const STILL = new THREE.Matrix4();
export function createDetailCull(meshes, ratio = 260) {
  const list = [];
  for (const mesh of meshes) {
    // Sin recorte de cámara: su sitio lo ponen las instancias o el sombreador (rociones, humo), no la geometría.
    if (!mesh.frustumCulled) continue;
    if (!mesh.geometry.boundingSphere) mesh.geometry.computeBoundingSphere();
    mesh.updateWorldMatrix(true, false);
    // Lo que tiene posición propia puede moverse (trenes, barcos, grúas): no se toca.
    if (!mesh.matrixWorld.equals(STILL)) continue;
    const { center, radius } = mesh.geometry.boundingSphere;
    if (radius > 0 && radius < 6 && mesh.layers.mask === 1) list.push({ mesh, center,
      reach: (20 + radius * ratio)*(1+.045*Math.abs(Math.sin(center.x*1.7+center.z*.83))) });
  }
  return (position, scale = 1) => {
    for (const { mesh, center, reach } of list) {
      const far = reach * scale * (mesh.layers.mask ? 1.06 : 1);
      mesh.layers.mask = position.distanceToSquared(center) < far * far ? 1 : 0;
    }
  };
}

export function createVisual({ sea, world, portPlan, renderer, scene, camera, daylight, city, furniture, traffic, people, districts, surroundings, smallObjects = [], thunder }) {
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
  const cullDetail = createDetailCull(smallObjects);
  const skyLight = scene.children.find((obj) => obj.isHemisphereLight);
  const lightning = createStorm(scene, { thunder, calm: matchMedia('(prefers-reduced-motion: reduce)').matches });
  const STORM_SKY = new THREE.Color('#39434a'), FLASH = new THREE.Color('#cfdcff');
  const fogColor = new THREE.Color('#a2afb5');
  const seaSky = scene.getObjectByName('Cielo, sol y luna');
  const roads = city.userData.roads;
  const windows = city.userData.windows;
  const climate=createClimate();
  const sway=animateCrowns(vegetation);
  const canopyReach={value:new THREE.Vector2()};
  for(const mat of new Set(vegetation.map(m=>m.material)))distanceCoverage(mat,canopyReach,'props');
  const roomHour=windows && glaze(windows);
  const bloom=createBloom(renderer),portrait=portraitLens(renderer,scene,camera);
  const steam=shipSteam(portPlan);
  if(steam)scene.add(steam.mesh);
  const roadMirror={wetMap:{value:null},wetMatrix:{value:new THREE.Matrix4()},wetPlane:{value:new THREE.Vector2()}};
  const mirrorState={reflectionMap:{value:null},reflectionMatrix:roadMirror.wetMatrix,reflectScene:{value:false},
    elapsed:{value:0},visibility:{value:{y:95}},mirrorRange:{value:0}};
  const reflectRoad=sea?.mesh && makeReflection(sea.mesh,mirrorState);
  const surface=roads && roadSurface(roads,roadMirror);
  let focus=0,soft=false,fx=0,wetRoad=0,exterior=true;
  function photoSettings(metres,key){
    focus=metres;
    soft=key;
    if(!focus)portrait.release();
  }
  function render(){
    const pos=camera.position;
    finish.key.w=soft ? .35 : 0;
    roadMirror.wetPlane.value.y=0;
    if(fx>=3 && reflectRoad && exterior && world && wetRoad>.25 && !renderer.getRenderTarget()){
      const y=world.groundAt(pos.x,pos.z)+.22;
      if(pos.y>y+.2&&pos.y<y+12&&world.nearestRoad(pos.x,pos.z,1)?.d<16){
        camera.updateMatrixWorld();
        roadMirror.wetMap.value=null;
        reflectRoad(renderer,scene,camera,2,null,seaSky.material.uniforms.cloudCover,y);
        if(mirrorState.reflectScene.value){
          roadMirror.wetMap.value=mirrorState.reflectionMap.value;
          roadMirror.wetPlane.value.set(y,wetRoad);
        }
      }
    }
    renderer.render(scene,camera);
    if(fx>=3)bloom.draw(.26*finish.mood.x);
    if(focus)portrait.draw(focus);
  }
  Object.assign(finish.key,{x:-.53,y:.57,z:.63,w:0});
  let quality = 'auto', weather = 'clear', time = 0, count = 0, level, distance, slow = 0;
  let shadowTime = 0, shadowCastersChanged = true;
  const shadowCenter = new THREE.Vector3();
  const shadowDirection = new THREE.Vector3();
  const center = new THREE.Vector3(), side = new THREE.Vector3(), rise = new THREE.Vector3(), AHEAD = 45;
  const districtTick = createSpatialThrottle();
  const mobile = matchMedia('(pointer:coarse)').matches;
  const invalidateShadowCasters = ({ child }) => {
    if (child.castShadow) shadowCastersChanged = true;
  };
  city.addEventListener('childadded', invalidateShadowCasters);
  city.addEventListener('childremoved', invalidateShadowCasters);
  // Las fachadas llegan en grupos: basta con saber que hay obra nueva.
  districts.group?.addEventListener('childadded', () => { shadowCastersChanged = true; });
  renderer.domElement.addEventListener('webglcontextrestored', () => {
    shadowTime = 0;
    shadowCastersChanged = true;
  });
  // En automática el ordenador lleva sombras desde el principio; si no da la talla, se quitan una vez y no vuelven
  // (cada cambio recompila los materiales).
  const capable = !mobile && !(navigator.deviceMemory <= 4);
  let autoShadows = capable, shadows = false, stable=0;
  function setEffects(value){
    fx=value;
    if(fx<3)bloom.release();
    if(fx)loadSurfaces(renderer,fx-1);
    sea?.setOptics?.(fx);
  }
  function apply(value) {
    level = value;
    stable=0;
    setEffects(quality==='classic'?0:level+1);
    shadows = level >= 2 || (quality === 'auto' && autoShadows && level === 1);
    sea?.setQuality(level);
    // Máxima: el doble de alcance que «alta», para ver el puerto, la sierra y Escombreras de lejos.
    distance = [700, 1100, 1500, 3200][level];
    canopyReach.value.set(distance*.57,distance*.64);
    const ratio = Math.min(devicePixelRatio, [0.8, 1.15, 1.5, 1.6][level]);
    if (renderer.getPixelRatio() !== ratio) renderer.setPixelRatio(ratio);
    camera.far = distance + 100;
    camera.updateProjectionMatrix();
    traffic.setDensity([0.48, 0.78, 1, 1][level]);
    people.setDensity([0.55, 0.82, 1, 1][level]);
    renderer.shadowMap.enabled = shadows;
    sun.castShadow = shadows;
    const size = level >= 2 ? 2048 : 1024;
    // Con texeles de 17 cm hace falta más separación, o los muros a ras del sol salen rayados.
    sun.shadow.normalBias = size === 2048 ? 0.22 : 0.45;
    sun.shadow.bias = -0.0005;
    if (sun.shadow.mapSize.x !== size) {
      sun.shadow.mapSize.set(size, size);
      sun.shadow.map?.dispose();
      sun.shadow.map = null;
    }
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
    if (value === 'auto') autoShadows = capable;
    apply(value==='classic'?initial:value === 'auto' ? initial : ['low','medium','high','max'].indexOf(value));
    time = count = 0;
  }
  let changing=false, weatherSeconds=0;
  function setWeather(value) {
    changing=value==='dynamic';
    weather=changing?forecast(weatherSeconds):value;
    sea?.setWeather(weather);
  }
  function update(dt, car) {
    const pos = camera.position;
    if (quality === 'auto' && dt > 0 && dt < 0.45) {
      time += dt;
      count++;
      if (time >= 5) {
        const rate = count / time;
        // Dos ventanas estables antes de añadir reflejos locales y bloom.
        // Si hay presión de GPU, retirarlos antes de bajar la distancia.
        stable=rate>55?stable+1:0;
        if(rate<48 && fx>=3)setEffects(2);
        else if (rate < 40 && shadows) { autoShadows = false; apply(level); }
        else if (rate < 26 && level > 0) apply(level - 1);
        else if (rate > 52 && level === 0) apply(1);
        else if(stable>=2&&capable&&shadows&&fx===2)setEffects(3);
        count = time = 0;
      }
    }
    slow -= dt;
    if (slow <= 0) {
      const speed=Math.abs(car?.speed??0);
      slow = Math.min(.16,8/Math.max(1,speed));
      const detailRange=[70,120,190,320][level];
      for (const mesh of vegetation) {
        // Distancia mínima al lote real, sin ampliar su alcance por la diagonal.
        const {min,max}=mesh.cityBounds;
        const x=Math.max(0,min.x-pos.x,pos.x-max.x);
        const y=Math.max(0,min.y-pos.y,pos.y-max.y);
        const z=Math.max(0,min.z-pos.z,pos.z-max.z);
        const d=x*x+y*y+z*z;
        const reach=canopyReach.value.y+(mesh.visible?18:10);
        mesh.visible = d < reach * reach;
        if(mesh.visible && !mesh.count)mesh.userData.residency?.(true);
        else if(mesh.count && d>(reach+240)**2)mesh.userData.residency?.(false);
        const detail = mesh.userData.detail;
        if (detail&&mesh.visible) {
          const close=nearDetail(d,detailRange,mesh.geometry===detail.near);
          mesh.geometry=close?detail.near:detail.far;
        }
      }
      cullDetail(pos, [0.6, 0.85, 1.1, 1.7][level]);
    }
    const spatialDue = districtTick(dt, pos);
    if (spatialDue || districts.hasPending) districts.update(pos, [250, 410, 620, 1000][level],false,car?.speed??0);
    surroundings?.(pos);
    if(roomHour)roomHour.value=daylight.hour;
    windows.emissiveIntensity = 1.15 * (1 - daylight.state.day);
    const shops=city.userData.shopfronts;
    if(shops){
      const h=daylight.hour;
      const open=THREE.MathUtils.smoothstep(h,7,9)*(1-THREE.MathUtils.smoothstep(h,21,23));
      shops.emissiveIntensity=(.06+.69*open)*(1-daylight.state.day);
    }
    if(changing){
      weatherSeconds=(weatherSeconds+dt)%480;
      const next=forecast(weatherSeconds);
      if(next!==weather){weather=next;sea?.setWeather(next);}
    }
    const {cloud,fog,rain:drops,wet,storm}=climate.update(dt,weather);
    sway(dt,cloud,drops,storm);
    const mix=THREE.MathUtils.lerp;
    scene.fog.near=mix(mix(distance*(level === 3 ? .4 : .23),90,cloud),12,fog);
    scene.fog.far=mix(distance*(1-.35*cloud-.1*storm),205,fog);
    const sky=seaSky.material.uniforms;
    sky.cloudCover.value=.3+.34*cloud+.27*Math.max(fog,drops)+.06*storm;
    sky.cloudWhite.value=1-cloud;
    sky.cloudTime.value+=dt*(1+5*storm);
    if (cloud>0) {
      sun.intensity *= 1-.58*cloud;
      daylight.state.horizon.lerp(fogColor,.48*cloud*daylight.state.day);
      daylight.state.zenith.lerp(fogColor,.58*cloud*daylight.state.day);
      scene.fog.color.copy(daylight.state.horizon);
    }
    const flash = lightning.update(dt, storm, pos, camera.far, Boolean(car.tunnel));
    if (storm > 0 || flash > 0) {
      const { horizon: low, zenith: high, day: light } = daylight.state;
      // Cielo de plomo, y casi toda la luz del sol perdida.
      low.lerp(STORM_SKY, .74*storm*light);
      high.lerp(STORM_SKY, .8*storm*light).multiplyScalar(1-.4*storm);
      sun.intensity *= 1-.72*storm;
      if (skyLight) skyLight.intensity = skyLight.intensity*(1-.3*storm) + 1.9*flash;
      low.lerp(FLASH, .5*flash);
      high.lerp(FLASH, .62*flash);
      scene.fog.color.copy(low);
    }
    surface(wet,daylight.state.horizon);
    const { sunDirection, horizon, day } = daylight.state;
    exterior=!car.tunnel;
    wetRoad=wet;
    mirrorState.elapsed.value+=dt;
    steam?.update(dt,pos,fx-1,Math.max(storm,cloud*.55),day);
    finish.mood.z=fx?1:0;
    finish.mood.w=fx?wet:0;
    Object.assign(finish.grade,{x:daylight.state.twilight*(1-cloud*.65),y:1-day,z:Math.max(fog,drops,storm,cloud*.5),w:fx});
    finish.area.w = 1;
    finish.mood.x = 0.8 * THREE.MathUtils.smoothstep(1 - day, 0.24, 0.68);
    finish.mood.y = 1 + 1.6 * wet;
    Object.assign(finish.sun, { x: sunDirection.x, y: sunDirection.y, z: sunDirection.z, w: sun.intensity });
    Object.assign(finish.sky, { x: horizon.r, y: horizon.g, z: horizon.b });
    // Con poca luz el ojo abre: algo más de exposición al anochecer y con el cielo cubierto.
    renderer.toneMappingExposure = 1 + 0.22 * (1 - day) + 0.1 * cloud * day;
    rain.mesh.visible=drops>.005 && !car.tunnel;
    rain.mesh.material.opacity=.42*drops+.16*storm;
    // El viento tumba la lluvia.
    rain.mesh.rotation.z=.42*storm;
    if (rain.mesh.visible) rain.fall(dt, pos);
  }
  function updateShadows(dt, paused = false) {
    if (!shadows) return;
    const direction = daylight.state.sunDirection;
    // El mapa se adelanta hacia donde se mira: detrás de la cámara casi no hace falta.
    camera.getWorldDirection(center);
    center.y = 0;
    if (center.lengthSq() > 1e-6) center.normalize().multiplyScalar(AHEAD);
    center.add(camera.position);
    // Avanza por texeles enteros del mapa de sombras: si no, los bordes hormiguean al conducir.
    const texel = 170 / sun.shadow.mapSize.x;
    side.set(direction.z, 0, -direction.x).normalize();
    rise.crossVectors(direction, side);
    for (const axis of [side, rise]) {
      const along = center.dot(axis);
      center.addScaledVector(axis, Math.round(along / texel) * texel - along);
    }
    // Keep the shader variant while the sun is off. Its depth map contributes
    // nothing until direct sunlight returns.
    if (sun.intensity === 0) {
      renderer.shadowMap.needsUpdate = false;
      shadowTime = 0;
      shadowCastersChanged = true;
      return;
    }
    shadowTime = Math.max(0, shadowTime - dt);
    const cameraDelta = shadowCenter.distanceToSquared(center);
    const sunDelta = shadowDirection.distanceToSquared(direction);
    // Incluso con la cámara quieta puede pasar un vehículo bajo el sol.
    const due = shadowTime === 0 && (!paused || shadowCastersChanged || cameraDelta > 0 || sunDelta > 1e-8);
    if (due || !sun.shadow.map || cameraDelta > 36 ** 2 || sunDelta > 0.01 ** 2) {
      renderer.shadowMap.needsUpdate = true;
      sun.target.position.copy(center);
      sun.position.copy(direction).multiplyScalar(400).add(center);
      shadowCenter.copy(center);
      shadowDirection.copy(direction);
      shadowTime = 0.16;
      shadowCastersChanged = false;
    }
  }
  return { render,photoSettings,get effects(){return fx;}, climate:climate.state, lightning, update, updateShadows, setQuality, setWeather, get quality() { return quality; } };
}
