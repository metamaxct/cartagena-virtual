import { visitingHours } from './city-life.js';
// Vida urbana complementaria: cruces con semáforo, gente sentada y clientes de terraza.
// Reutiliza marcas OSM y mobiliario ya dibujado. No necesita DOM ni crea geometría por peatón.
import * as THREE from '../vendor/three.module.js';
import { SEA_LIMIT } from './world.js';
import { instances, mergeParts, HIDDEN } from './traffic.js';
import { createUmbrellas, umbrellasOpen } from './paraguas.js';

const SHIRTS = ['#c8463c', '#2f6f9f', '#e0b13a', '#3d8b5f', '#eeeae0', '#7a4f9a', '#d97a2b', '#445064', '#d46a86', '#5aa6a6'];
const SKIN = ['#f2cfac', '#d9a77c', '#b57c58', '#8e593c', '#603d2e'];
const TROUSERS = ['#364153', '#756657', '#292d34', '#6b796e', '#51586a', '#8f6e54'];

// Mesas construidas en campos-terraces.js (junto a sus sombrillas existentes).
export const TERRACE_TABLES = [
  { x: 36.8, z: -154.5, angle: -0.57, seats: 2 },
  { x: 40.3, z: -156.7, angle: -0.57, seats: 2 },
  { x: 43.6, z: -158.7, angle: -0.57, seats: 2 },
  { x: 46.9, z: -168.6, angle: -0.52, seats: 3 },
  { x: 48.5, z: -171.1, angle: -0.52, seats: 3 },
  { x: 51.9, z: -172.6, angle: -0.52, seats: 3 },
  { x: 53.5, z: -170.3, angle: -0.52, seats: 3 },
];

// Solo se aceptan cruces OSM con señal y una señal de tráfico próxima que cruce el eje del paso.
export function signalCrossings(marks, signals = [], maxDistance = 26) {
  const result = [];
  for (const mark of marks?.crossings ?? []) {
    if (mark.t !== 's' || mark.p?.length < 4) continue;
    const p = mark.p;
    const ax = p[0], az = p[1], bx = p.at(-2), bz = p.at(-1);
    const dx = bx - ax, dz = bz - az;
    const length = Math.hypot(dx, dz);
    if (length < 2 || length > 18) continue;
    const x = (ax + bx) / 2, z = (az + bz) / 2;
    const ux = dx / length, uz = dz / length;
    const candidates = signals.filter((s) => {
      const d = Math.hypot(s.x - x, s.z - z);
      // s.dx/dz siguen la calzada; el paso discurre aproximadamente en perpendicular.
      return d <= maxDistance && Math.abs(ux * s.dx + uz * s.dz) < 0.62;
    }).sort((a, b) => Math.hypot(a.x - x, a.z - z) - Math.hypot(b.x - x, b.z - z));
    if (!candidates.length) continue;
    if (result.some((c) => Math.hypot(c.x - x, c.z - z) < 9)) continue;
    result.push({ x, z, ax, az, bx, bz, ux, uz, length, signals: candidates.slice(0, 2) });
  }
  return result;
}

// Estado pequeño y comprobable por separado; solo inicia el cruce cuando todo el tráfico está en rojo.
export function stepCrossing(person, dt, signals) {
  if (!person.active) {
    if (signals.length && signals.every((s) => s.state === 0)) {
      person.active = true;
      person.progress = 0;
      person.dir = person.dir || 1;
    }
    return false;
  }
  person.progress = Math.min(1, person.progress + dt * person.speed / person.crossing.length);
  if (person.progress >= 1) {
    person.active = false;
    person.dir *= -1;
    return true;
  }
  return false;
}

const makePeopleGeometry = () => {
  const box = (w, h, d, x, y, z) => new THREE.BoxGeometry(w, h, d).translate(x, y, z);
  return {
    torso: mergeParts([[box(0.38, 0.58, 0.22, 0, 1.12, 0), '#fff']]),
    head: mergeParts([[box(0.22, 0.23, 0.22, 0, 1.55, 0), '#fff'], [box(0.24, 0.07, 0.24, 0, 1.69, -0.01), '#5a4833']]),
    leftLeg: mergeParts([[box(0.13, 0.72, 0.14, -0.105, 0.36, 0), '#fff']]),
    rightLeg: mergeParts([[box(0.13, 0.72, 0.14, 0.105, 0.36, 0), '#fff']]),
    seatedLegs: mergeParts([
      [box(0.13, 0.14, 0.5, -0.105, 0.57, 0.13), '#fff'],
      [box(0.13, 0.14, 0.5, 0.105, 0.57, 0.13), '#fff'],
      [box(0.13, 0.48, 0.14, -0.105, 0.27, 0.40), '#fff'],
      [box(0.13, 0.48, 0.14, 0.105, 0.27, 0.40), '#fff'],
    ]),
  };
};

const seeded = (n) => ((Math.sin(n * 127.1 + 31.7) * 43758.5453) % 1 + 1) % 1;

/**
 * options: { marks, signals, streetObjects, maxSeated=52, maxCrossers=12 }.
 * update(dt, player) updates poses and crossers. `walkers` can be passed to traffic.update,
 * just like people.walkers; `group` is added to the scene by the caller.
 */
export function createStreetLife(world, options = {}) {
  const { marks, signals = [], streetObjects = [], maxSeated = 52, maxCrossers = 12 } = options;
  const crossings = signalCrossings(marks, signals);
  let live=false;
  for(const z of options.roadPlan?.zebras??[]){
    if(z.source!=='osm'||z.signals||z.path.width>10||z.path.road.b||z.path.ring)continue;
    if(signals.some(s=>Math.hypot(s.x-z.x,s.z-z.z)<16))continue;
    const {cum,pts}=z.path;
    const i=cum.findIndex(d=>d>z.s);
    if(i<1)continue;
    const len=cum[i]-cum[i-1], length=z.path.width+1.6;
    const ux=(pts[i-1][1]-pts[i][1])/len,uz=(pts[i][0]-pts[i-1][0])/len;
    const ax=z.x-ux*length/2,az=z.z-uz*length/2,bx=z.x+ux*length/2,bz=z.z+uz*length/2;
    if(world.blockedAt(ax,az)||world.blockedAt(bx,bz)||world.onRoad(ax,az)||world.onRoad(bx,bz))continue;
    crossings.push({x:z.x,z:z.z,ax,az,bx,bz,ux,uz,length,signals:[],zebra:true,rest:0});
  }
  function safeToStart(c,player){
    if(!c.zebra)return c.signals.every(s=>s.state===0);
    if(!live||c.rest>0||Math.hypot(player.x-c.x,player.z-c.z)<12)return false;
    return !options.vehicles.some(v=>v.active && Math.hypot(v.x-c.x,v.z-c.z)<6+v.v*1.7);
  }
  const benchRecords = streetObjects.filter((item) => item?.[0] === 'bench');
  const seated = [];
  for (let i = 0; i < benchRecords.length && seated.length < maxSeated; i++) {
    const [, x, z, , style = {}] = benchRecords[i];
    const axis = Number.isFinite(style.direction) ? Math.PI + style.direction * Math.PI / 180 : 0;
    const capacity = Math.max(1, Math.min(8, Math.round(style.seats ?? 2)));
    const half = style.seats ? Math.min(6, Math.max(0.7, style.seats * 0.24)) : 1.04;
    const span = Math.max(0, half - 0.28);
    for (let seat = 0; seat < capacity && seated.length < maxSeated; seat++) {
      const along = capacity === 1 ? 0 : -span + (2 * span * seat) / (capacity - 1);
      seated.push({ x: x + Math.cos(axis) * along, z: z + Math.sin(axis) * along, angle: -axis, seatLift: 0 });
    }
  }
  // Clientes repartidos en las sillas que ya acompañan a las mesas con sombrilla.
  const patrons = TERRACE_TABLES.flatMap((table, i) => Array.from({ length: table.seats }, (_, seat) => {
    const a = table.angle + seat * Math.PI * 2 / table.seats;
    const ux = Math.cos(a), uz = Math.sin(a);
    return { x: table.x + ux * 0.75, z: table.z + uz * 0.75,
      angle: Math.atan2(-ux, -uz), seatLift: 0.14, color: 100 + i * 4 + seat };
  }));
  const staticPeople = [...seated, ...patrons].filter(({ x, z }) => world.heightAt(x, z) >= SEA_LIMIT && !world.buildingAt(x, z));
  const walkers = Array.from({ length: Math.min(maxCrossers, crossings.length) }, (_, id) => ({
    id, active: false, crossing: crossings[id], progress: 0, dir: id % 2 ? -1 : 1,
    speed: 0.85 + seeded(id + 1) * 0.45, x: 0, y: 0, z: 0, fx: 0, fz: 0,
  }));
  const group = new THREE.Group();
  group.name = 'vida urbana';
  const geo = makePeopleGeometry();
  const makeBody = (people, label) => {
    const body = {
      torso: instances(geo.torso, people.length), head: instances(geo.head, people.length),
      leftLeg: instances(geo.leftLeg, people.length), rightLeg: instances(geo.rightLeg, people.length),
      seatedLegs: instances(geo.seatedLegs, people.length),
    };
    for (const [part, mesh] of Object.entries(body)) {
      mesh.name = `vida urbana · ${label} · ${part}`;
      group.add(mesh);
      for (let i = 0; i < people.length; i++) {
        const colorId = people[i]?.color ?? i;
        const color = part === 'torso' ? SHIRTS[Math.floor(seeded(colorId + 4) * SHIRTS.length)]
          : part === 'head' ? SKIN[colorId % SKIN.length] : TROUSERS[colorId % TROUSERS.length];
        mesh.setColorAt(i, new THREE.Color(color));
      }
      if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    }
    return body;
  };
  // Mantén las instancias estáticas en sus propios buffers: solo suben a GPU al entrar/salir de rango.
  const fixed = makeBody(staticPeople, 'fija');
  const moving = makeBody(walkers, 'cruce');
  // Los clientes de las terrazas (color >= 100) ya están bajo la sombrilla.
  const umbrellas = [createUmbrellas(staticPeople.length, fixed.torso.instanceMatrix, (i) => staticPeople[i].color !== undefined),
    createUmbrellas(walkers.length, moving.torso.instanceMatrix)];
  group.add(...umbrellas);
  const fixedMeshes = Object.values(fixed), movingMeshes = Object.values(moving);
  const fixedVisible = new Uint8Array(staticPeople.length);
  const dummy = new THREE.Object3D();
  const matrix = new THREE.Matrix4();
  const pivotUp = new THREE.Matrix4().makeTranslation(0, 0.72, 0);
  const pivotDown = new THREE.Matrix4().makeTranslation(0, -0.72, 0);
  const swing = new THREE.Matrix4();
  const player = { x: 0, z: 0 };
  const crossingCells = new Map();
  for (const crossing of crossings) {
    const key = `${Math.floor(crossing.x / 200)},${Math.floor(crossing.z / 200)}`;
    if (!crossingCells.has(key)) crossingCells.set(key, []);
    crossingCells.get(key).push(crossing);
  }
  let nearbyCrossings = [];
  let nearbyAt = { x: Infinity, z: Infinity };

  function paint(body, id, x, y, z, angle, sitting, gait = 0) {
    dummy.position.set(x, y, z);
    dummy.rotation.set(0, angle, 0);
    dummy.scale.set(0.9, 0.92, 0.9);
    dummy.updateMatrix();
    body.torso.setMatrixAt(id, dummy.matrix);
    body.head.setMatrixAt(id, dummy.matrix);
    if (sitting) {
      dummy.position.y = y - 0.18;
      dummy.updateMatrix();
      body.torso.setMatrixAt(id, dummy.matrix);
      body.head.setMatrixAt(id, dummy.matrix);
      dummy.position.y = y;
      dummy.updateMatrix();
      body.seatedLegs.setMatrixAt(id, dummy.matrix);
      body.leftLeg.setMatrixAt(id, HIDDEN);
      body.rightLeg.setMatrixAt(id, HIDDEN);
    } else {
      body.seatedLegs.setMatrixAt(id, HIDDEN);
      swing.makeRotationX(gait);
      matrix.copy(dummy.matrix).multiply(pivotUp).multiply(swing).multiply(pivotDown);
      body.leftLeg.setMatrixAt(id, matrix);
      swing.makeRotationX(-gait);
      matrix.copy(dummy.matrix).multiply(pivotUp).multiply(swing).multiply(pivotDown);
      body.rightLeg.setMatrixAt(id, matrix);
    }
  }
  const seatsVisible = 150;
  function update(dt, car = player, hour = 14) {
    const {late} = visitingHours(hour,new Date().getDay());
    const capacity = late ? 1 : hour < 7 || hour >= 23.5 ? 0 : hour >= 19 ? 0.62 : 0.86;
    player.x = car.x; player.z = car.z;
    for (const mesh of umbrellas) mesh.visible = umbrellasOpen() > 0.02;
    if (Math.hypot(car.x - nearbyAt.x, car.z - nearbyAt.z) > 18) {
      nearbyAt = { x: car.x, z: car.z };
      const cx = Math.floor(car.x / 200), cz = Math.floor(car.z / 200);
      nearbyCrossings = [];
      for (let x = cx - 1; x <= cx + 1; x++) for (let z = cz - 1; z <= cz + 1; z++) {
        for (const crossing of crossingCells.get(`${x},${z}`) ?? []) {
          if (Math.hypot(crossing.x - car.x, crossing.z - car.z) < 120) nearbyCrossings.push(crossing);
        }
      }
      nearbyCrossings.sort((a, b) => Math.hypot(a.x - car.x, a.z - car.z) - Math.hypot(b.x - car.x, b.z - car.z));
    }
    let fixedChanged = false;
    for (let i = 0; i < staticPeople.length; i++) {
      const person = staticPeople[i];
      const visible = seeded(i+11) < capacity && Math.hypot(person.x - car.x, person.z - car.z) <= seatsVisible;
      if (!visible) {
        if (fixedVisible[i]) {
          for (const mesh of fixedMeshes) mesh.setMatrixAt(i, HIDDEN);
          fixedVisible[i] = 0;
          fixedChanged = true;
        }
        continue;
      }
      if (!fixedVisible[i]) {
        const y = world.groundAt(person.x, person.z) + 0.02 + (person.seatLift ?? 0);
        paint(fixed, i, person.x, y, person.z, person.angle, true);
        fixedVisible[i] = 1;
        fixedChanged = true;
      }
    }
    if (fixedChanged) for (const mesh of fixedMeshes) mesh.instanceMatrix.needsUpdate = true;
    for(const c of nearbyCrossings)if(c.zebra&&c.rest>0)c.rest-=dt;
    for (const person of walkers) {
      const index = person.id;
      if (!person.active) {
        const crossing = nearbyCrossings.find((c) => !walkers.some((other) => other !== person && other.active && other.crossing === c)
          && safeToStart(c,car));
        if (crossing) {
          person.crossing = crossing;
          person.active = true;
          person.progress = 0;
        }
      }
      if (person.active) {
        const c = person.crossing;
        if(stepCrossing(person, dt, c.signals)&&c.zebra)c.rest=10+person.id;
        const t = person.dir > 0 ? person.progress : 1 - person.progress;
        person.x = c.ax + (c.bx - c.ax) * t;
        person.z = c.az + (c.bz - c.az) * t;
        person.y = world.groundAt(person.x, person.z) + 0.08;
        person.fx = c.ux * person.dir; person.fz = c.uz * person.dir;
        if (!person.active || Math.hypot(person.x - car.x, person.z - car.z) > 180) {
          person.active = false;
          for (const mesh of movingMeshes) mesh.setMatrixAt(index, HIDDEN);
        } else paint(moving, index, person.x, person.y, person.z, Math.atan2(person.fx, person.fz), false,
          Math.sin((person.progress * c.length / Math.max(0.1, person.speed)) * 9 + person.id * 2) * 0.32);
      } else for (const mesh of movingMeshes) mesh.setMatrixAt(index, HIDDEN);
    }
    for (const mesh of movingMeshes) {
      mesh.instanceMatrix.needsUpdate = true;
    }
  }
  return { group, update, walkers, crossings, setLive(value){live=value;}, seated: staticPeople.length, setSignals(next) { signals.splice(0, signals.length, ...next); } };
}
