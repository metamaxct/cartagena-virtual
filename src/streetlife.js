import {makeRoom,playerPath} from './pedestrian-space.js';
import { visitingHours } from './city-life.js';
// Vida urbana complementaria: cruces con semáforo, gente sentada y clientes de terraza.
// Reutiliza marcas OSM y mobiliario ya dibujado. No necesita DOM ni crea geometría por peatón.
import * as THREE from '../vendor/three.module.js';
import { SEA_LIMIT } from './world.js';
import { HIDDEN } from './traffic.js';
import { torsoGeo, cabezaGeo, piernaGeo, sentadoGeo, mallaVestida, mojadas, persona, CADERA } from './figura.js';
import { createUmbrellas, umbrellasOpen } from './paraguas.js';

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
export function crossingTime(c,speed){
  const required=c.length/Math.max(.1,speed)+.75;
  return c.signals.every(s=>s.state===0 && (s.redSeconds??Infinity)>=required);
}

export function stepCrossing(person, dt, signals) {
  if (!person.active) {
    if (signals.length && signals.every((s) => s.state === 0)) {
      person.active = true;
      person.aside = null;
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
  function safeToStart(c,player,speed){
    if(!c.zebra){
      if(!crossingTime(c,speed))return false;
      const dx=c.x-player.x,dz=c.z-player.z;
      const vx=player.vx??0,vz=player.vz??0;
      const t=Math.max(0,Math.min(2.4,(dx*vx+dz*vz)/(vx*vx+vz*vz||1)));
      if((player.level==null||Math.abs(player.level-world.groundAt(c.x,c.z))<2.5)&&
         (player.spec?.half?.[0]>0||vx*vx+vz*vz>1)&&Math.hypot(dx-vx*t,dz-vz*t)<3.2)return false;
      // Una luz roja no garantiza que el último vehículo haya despejado el paso.
      return !options.vehicles?.some(v=>v.active && v.v>.6 &&
        (v.x-c.x)**2+(v.z-c.z)**2<(v.hl+v.v*1.35+2)**2);
    }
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
  const makeBody = (people, label, sentados) => {
    const suelta = (geometria, clase) => mallaVestida(geometria, people.length, clase);
    const body = {
      torso: suelta(torsoGeo(sentados ? 'sentado' : undefined), 'torso'), head: suelta(cabezaGeo(), 'cabeza'),
      leftLeg: suelta(piernaGeo(), 'pierna'), rightLeg: suelta(piernaGeo(), 'pierna'), seatedLegs: suelta(sentadoGeo(), 'sentado'),
    };
    for (const [part, mesh] of Object.entries(body)) {
      mesh.name = `vida urbana · ${label} · ${part}`;
      group.add(mesh);
      for (let i = 0; i < people.length; i++) mesh.viste(i, persona(people[i]?.color ?? i + 300));
    }
    return body;
  };
  // Mantén las instancias estáticas en sus propios buffers: solo suben a GPU al entrar/salir de rango.
  const fixed = makeBody(staticPeople, 'fija', true);
  const moving = makeBody(walkers, 'cruce');
  // Los clientes de las terrazas (color >= 100) ya están bajo la sombrilla.
  const umbrellas = [createUmbrellas(staticPeople.length, fixed.torso.instanceMatrix, (i) => staticPeople[i].color !== undefined),
    createUmbrellas(walkers.length, moving.torso.instanceMatrix)];
  group.add(...umbrellas);
  // Quien abre el paraguas recoge ese brazo.
  for (const [k, body] of [fixed, moving].entries()) {
    mojadas(body.torso.datos, umbrellas[k].reluctance);
    [staticPeople, walkers][k].forEach((p, i) => umbrellas[k].viste(i, persona(p.color ?? i + 300)));
  }
  const fixedMeshes = Object.values(fixed), movingMeshes = Object.values(moving);
  for (const mesh of [...fixedMeshes, ...movingMeshes]) mesh.visible = false; // hasta que haya alguien cerca
  const fixedVisible = new Uint8Array(staticPeople.length);
  const dummy = new THREE.Object3D();
  const matrix = new THREE.Matrix4();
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
      // Giros de escucha y asentimientos alternos entre vecinos de asiento.
      const turn=staticPeople[id].turn??0;
      if(turn){
        dummy.rotation.y+=turn;
        dummy.rotation.z=.035*Math.sin(conversation*3+id);
        dummy.updateMatrix();
      }
      body.head.setMatrixAt(id, dummy.matrix);
      dummy.rotation.set(0,angle,0);
      dummy.position.y = y;
      dummy.updateMatrix();
      body.seatedLegs.setMatrixAt(id, dummy.matrix);
      body.leftLeg.setMatrixAt(id, HIDDEN);
      body.rightLeg.setMatrixAt(id, HIDDEN);
    } else {
      body.seatedLegs.setMatrixAt(id, HIDDEN);
      const a = Math.sin(gait) * 0.45, d = Math.cos(gait) * 0.65;
      for (const [mesh, x, y] of [[body.torso, a, 0], [body.leftLeg, 0, Math.max(0, -d)], [body.rightLeg, 0, Math.max(0, d)]]) { mesh.datos.gesto.setXY(id, x, y); mesh.datos.gesto.needsUpdate = true; }
      matrix.copy(dummy.matrix).multiply(swing.makeRotationX(a).setPosition(-0.095, CADERA, 0));
      body.leftLeg.setMatrixAt(id, matrix);
      matrix.copy(dummy.matrix).multiply(swing.makeRotationX(-a).setPosition(0.095, CADERA, 0));
      body.rightLeg.setMatrixAt(id, matrix);
    }
  }
  const seatsVisible = 150;
  const attendance=staticPeople.map((_,i)=>seeded(i+11));
  let seatedX,seatedZ,lastCapacity,conversation=0,lastPose=-1;
  const neighbours=staticPeople.map((p,i)=>[i-1,i+1].find(j=>{
    const q=staticPeople[j];
    return q&&Math.hypot(q.x-p.x,q.z-p.z)<1.9;
  }));
  const occupied=new Set();
  let painted=false,standing=false;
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
    const path=playerPath(car);
    conversation+=dt;
    const pose=live?Math.floor(conversation*8):-1;
    const gesture=pose!==lastPose;
    lastPose=pose;
    if(gesture||standing||car.x!==seatedX||car.z!==seatedZ||lastCapacity!==capacity){
      standing=false;
      seatedX=car.x;seatedZ=car.z;lastCapacity=capacity;
      let fixedChanged = false;
      for (let i = 0; i < staticPeople.length; i++) {
        const person = staticPeople[i];
        const visible = attendance[i] < capacity && (person.x-car.x)**2+(person.z-car.z)**2<=seatsVisible**2;
        if (!visible) {
          if (fixedVisible[i]) {
            for (const mesh of fixedMeshes) mesh.setMatrixAt(i, HIDDEN);
            fixedVisible[i] = 0;
            fixedChanged = true;
          }
          continue;
        }
        let changed=false;
        if(gesture){
          const j=neighbours[i],other=staticPeople[j];
          const near=live&&other&&attendance[j]<capacity&&(person.x-car.x)**2+(person.z-car.z)**2<32**2;
          const side=near?Math.sign((other.x-person.x)*Math.cos(person.angle)-(other.z-person.z)*Math.sin(person.angle)):0;
          const turn=side*(.24+.19*Math.sin(conversation*1.6+i));
          changed=turn!==(person.turn??0);
          person.turn=turn;
        }
        const wasStanding=!!person.aside;
        const aside=makeRoom(person,person.x,person.z,path,dt,world);
        if(aside){
          standing=true;
          const x=person.x+aside.x,z=person.z+aside.z;
          paint(fixed,i,x,world.groundAt(x,z)+.07,z,aside.heading??person.angle,false,aside.phase);
          fixedVisible[i]=1;fixedChanged=true;
        }else if (!fixedVisible[i]||wasStanding||changed) {
          const y = world.groundAt(person.x, person.z) + 0.02 + (person.seatLift ?? 0);
          paint(fixed, i, person.x, y, person.z, person.angle, true);
          fixedVisible[i] = 1;
          fixedChanged = true;
        }
      }
      if (fixedChanged) {
        const alguien = fixedVisible.includes(1);
        for (const mesh of fixedMeshes) { mesh.instanceMatrix.needsUpdate = true; mesh.visible = alguien; }
      }
    }
    occupied.clear();
    for(const w of walkers)if(w.active)occupied.add(w.crossing);
    for(const c of nearbyCrossings)if(c.zebra&&c.rest>0)c.rest-=dt;
    for (const person of walkers) {
      const index = person.id;
      if (!person.active) {
        const crossing = nearbyCrossings.find((c) => !occupied.has(c)
          && safeToStart(c,car,person.speed));
        if (crossing) {
          occupied.add(crossing);
          person.aside=null;
          person.crossing = crossing;
          person.active = true;
          person.progress = 0;
        }
      }
      if (person.active) {
        const c = person.crossing;
        if(!person.aside&&stepCrossing(person,dt,c.signals)&&c.zebra)c.rest=10+person.id;
        const t = person.dir > 0 ? person.progress : 1 - person.progress;
        person.x = c.ax + (c.bx - c.ax) * t;
        person.z = c.az + (c.bz - c.az) * t;
        const aside=makeRoom(person,person.x,person.z,path,dt,world);
        if(aside){person.x+=aside.x;person.z+=aside.z;}
        person.y = world.groundAt(person.x, person.z) + 0.08;
        person.fx = c.ux * person.dir; person.fz = c.uz * person.dir;
        if (!person.active || Math.hypot(person.x - car.x, person.z - car.z) > 180) {
          person.active = false;
          for (const mesh of movingMeshes) mesh.setMatrixAt(index, HIDDEN);
        } else paint(moving, index, person.x, person.y, person.z, aside?.heading??Math.atan2(person.fx, person.fz), false,
          aside?.phase??person.progress * c.length * 4.2 + person.id * 2);
      } else if(!painted)for (const mesh of movingMeshes) mesh.setMatrixAt(index, HIDDEN);
    }
    painted=true;
    const cruzan = walkers.some((w) => w.active);
    for (const mesh of movingMeshes) {
      mesh.visible = cruzan;
      if(cruzan)mesh.instanceMatrix.needsUpdate = true;
    }
  }
  return { group, update, walkers, crossings, setLive(value){live=value;}, seated: staticPeople.length, setSignals(next) { signals.splice(0, signals.length, ...next); } };
}
