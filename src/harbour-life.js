// Vida ligera del puerto: barcos de paso y gaviotas. Las rutas se filtran contra el relieve real.
import * as THREE from '../vendor/three.module.js';
import { mergeParts } from './traffic.js';
import { SEA_LIMIT } from './world.js';

const FLEET = [
  ['velero',10,2.8,'#345b70'],
  ['crucero',70,12,'#273b50'],
  ['pesquero',12,3.2,'#397e77'],
];
const halfLength = Math.max(...FLEET.map(s=>s[1]))/2;
const halfBeam = Math.max(...FLEET.map(s=>s[2]))/2;

// Vuelta desde fuera de la bocana, entre los faros, hasta el muelle y de regreso por otro carril.
const ROUTES = [[
  [100, 1950], [100, 1700], [100, 1500], [100, 1300], [80, 1150], [0, 950],
  [-50, 800], [-80, 650], [-92, 530], [120, 636], [350, 621], [580, 606],
  [700, 600], [760, 700], [750, 800], [650, 900], [500, 1000], [350, 1050],
  [200, 1100], [100, 1200], [100, 1300], [250, 1400], [300, 1600], [400, 1800], [500, 1940],
]];

function smoothRoute(points, radius = 60) {
  const result = [];
  for (let i = 0; i < points.length; i++) {
    const a = points[(i + points.length - 1) % points.length], v = points[i], b = points[(i + 1) % points.length];
    const incoming = Math.hypot(v[0] - a[0], v[1] - a[1]);
    const outgoing = Math.hypot(b[0] - v[0], b[1] - v[1]);
    if (incoming < 1e-3 || outgoing < 1e-3) continue;
    const cut = Math.min(radius, incoming * 0.3, outgoing * 0.3);
    const before = [v[0] - (v[0] - a[0]) / incoming * cut, v[1] - (v[1] - a[1]) / incoming * cut];
    const after = [v[0] + (b[0] - v[0]) / outgoing * cut, v[1] + (b[1] - v[1]) / outgoing * cut];
    result.push(before);
    for (let step = 1; step <= 26; step++) {
      const t = step / 26, s = 1 - t;
      result.push([s * s * before[0] + 2 * s * t * v[0] + t * t * after[0],
        s * s * before[1] + 2 * s * t * v[1] + t * t * after[1]]);
    }
  }
  return result;
}

function routeMetrics(path) {
  const lengths = path.map((p, i) => {
    const next = path[(i + 1) % path.length];
    return Math.hypot(next[0] - p[0], next[1] - p[1]);
  });
  const cumulative = [0];
  for (const length of lengths) cumulative.push(cumulative.at(-1) + length);
  return { lengths, cumulative, total: cumulative.at(-1) };
}

// Proyectar el barrido del casco completo sobre los ejes de cada barco amarrado.
// Se calcula solo al preparar el puerto, sin búsquedas de colisión por fotograma.
function clearBerths(ships, x, z, ux, uz, length) {
  const reach = halfLength + length / 2;
  for (const ship of ships) {
    const gap = ship.kind === 'transatlantico' ? 60 : 12;
    const dx = x-ship.x, dz = z-ship.z;
    const limit = reach + halfBeam + ship.extent + gap;
    if (Math.abs(dx)>limit || Math.abs(dz)>limit) continue;
    const [fx,fz] = ship.forward;
    const along = Math.abs(fx*ux+fz*uz), across = Math.abs(fz*ux-fx*uz);
    if (Math.abs(dx*fx+dz*fz) > ship.length/2 + reach*along + halfBeam*across + gap) continue;
    if (Math.abs(dx*fz-dz*fx) > ship.beam/2 + reach*across + halfBeam*along + gap) continue;
    if (Math.abs(dx*ux+dz*uz) > reach + ship.length/2*along + ship.beam/2*across + gap) continue;
    if (Math.abs(dx*uz-dz*ux) > halfBeam + ship.length/2*across + ship.beam/2*along + gap) continue;
    return false;
  }
  return true;
}

function safeRoute(world, points, ships) {
  const path = smoothRoute(points);
  const metrics = routeMetrics(path);
  // Comprueba una franja alrededor del casco sobre el terreno preparado y sus overlays.
  for (let i = 0; i < path.length; i++) {
    const [ax, az] = path[i], [bx, bz] = path[(i + 1) % path.length];
    const length = metrics.lengths[i], count = Math.max(1, Math.ceil(length / 3));
    const ux = (bx - ax) / (length || 1), uz = (bz - az) / (length || 1);
    if (!clearBerths(ships,(ax+bx)/2,(az+bz)/2,ux,uz,length)) return false;
    for (let j = 0; j <= count; j++) {
      const t = j / count, x = ax + (bx - ax) * t, z = az + (bz - az) * t;
      for (const ahead of [-halfLength, 0, halfLength]) for (const side of [-halfBeam, 0, halfBeam]) {
        const px = x + ux * ahead - uz * side, pz = z + uz * ahead + ux * side;
        if (world.groundAt(px, pz, null) >= SEA_LIMIT || world.onRoad(px, pz) ||
            world.buildingAt(px, pz) || world.obstacleAt(px, pz)) return false;
      }
    }
  }
  return path;
}

// Distinct silhouettes on the same navigable circuit. Merge fittings per vessel.
function outfit(group,kind,length,beam) {
  const parts=[];
  const box=(x,y,z,w,h,d,c)=>parts.push([new THREE.BoxGeometry(w,h,d).translate(x,y,z),c]);
  const ivory='#fcf8ed', glass='#244550', metal='#514f51', red='#dc542a';
  if(kind==='velero') {
    box(0,6,.45,.105,11.3,.105,metal);
    box(0,1.8,-1.25,.1,.1,3.55,metal);
    for(const [x,a,b,h,c] of [[.33,-3,.32,11.45,ivory],[-.3,4,.63,9.7,'#edc157']]) {
      const sail=new THREE.BufferGeometry();
      sail.setAttribute('position',new THREE.Float32BufferAttribute([0,1.86,a,0,1.86,b,0,h,b,x,3,(a+b)*.5],3));
      sail.setIndex([0,1,3,1,2,3,2,0,3,3,1,0,3,2,1,3,0,2]);
      sail.computeVertexNormals();
      parts.push([sail,c]);
    }
  } else if(kind==='pesquero') {
    for(const s of [-1,1]) {
      box(s*.9,2,-3,.1,3,.1,metal);
      for(let j=0;j<4;j++)box(s*1.23,.57,.45*j,.23,.29,.26,red);
    }
    box(0,3.5,-3,2.1,.12,.12,metal);
    box(0,1.4,-3,.72,.56,.67,'#288982');
    box(0,2,.4,.12,2,.12,metal);
    box(0,2.75,.4,1.3,.1,.17,ivory);
  } else {
    for(let i=0;i<4;i++) {
      const d=43-i*4,w=10.4-i*.38,y=3.1+i*2.7;
      box(0,y,-2,w,2.7,d,ivory);
      box(0,y+.54,-2,w+.08,1.07,d+.1,glass);
      box(0,y+1.26,-2,w+.58,.19,d+.45,ivory);
      for(let k=1;k<d/2;k++)box(0,y+.54,-2-d/2+2*k,w+.14,1.14,.19,ivory);
    }
    box(0,14,-10,3.4,3.7,4.2,red);
    box(0,16,-10,3.6,.47,4.4,metal);
    box(0,14,7,.21,4.7,.21,metal);
    box(0,16,7,3,.21,.21,ivory);
    for(const s of [-1,1])for(let i=0;i<4;i++)box(s*5.45,6.1,-15+i*6,1.3,1.24,5.1,'#e97821');
  }
  group.add(new THREE.Mesh(mergeParts(parts),new THREE.MeshLambertMaterial({vertexColors:true})));
  // Foam ribbons taper to transparency, with a central churn behind the propeller.
  const positions=[],colors=[],idx=[];
  for(const s of [-1,0,1])for(let j=0;j<=10;j++){
    const t=j/10, width=(s ? .09 : .19)*beam*(1-t*.55);
    const x=s*beam*(.39+t*1.16),z=-length*(.31+t*.93);
    const n=positions.length/3;
    for(const dx of [-width,width]){
      positions.push(x+dx,.015,z);
      colors.push(.76,.93,1,(1-t)*(.46+.22*Math.sin(j*4+s)));
    }
    if(j)idx.push(n-2,n-1,n,n-1,n+1,n);
  }
  const geo=new THREE.BufferGeometry();
  geo.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
  geo.setAttribute('color',new THREE.Float32BufferAttribute(colors,4));
  geo.setIndex(idx);
  const wake=new THREE.Mesh(geo,new THREE.MeshBasicMaterial({side:THREE.DoubleSide,vertexColors:true,transparent:true,depthWrite:false}));
  group.add(wake);
  group.name=kind;
  return wake;
}

function makeBoat(color, length, beam, kind) {
  const group = new THREE.Group();
  const top = [
    [-beam * 0.48, 0.42, -length * 0.42], [-beam * 0.5, 0.42, length * 0.1], [0, 0.42, length * 0.48],
    [beam * 0.5, 0.42, length * 0.1], [beam * 0.48, 0.42, -length * 0.42],
  ];
  const bottom = [
    [-beam * 0.27, -0.5, -length * 0.37], [-beam * 0.3, -0.5, length * 0.08], [0, -0.5, length * 0.38],
    [beam * 0.3, -0.5, length * 0.08], [beam * 0.27, -0.5, -length * 0.37],
  ];
  const vertices = [...top, ...bottom, [0, 0.42, 0]], indices = [];
  for (let i = 0; i < 5; i++) {
    const next = (i + 1) % 5;
    indices.push(i, next, 10, i, 5 + i, 5 + next, i, 5 + next, next);
  }
  const hullGeometry = new THREE.BufferGeometry();
  hullGeometry.setAttribute('position', new THREE.Float32BufferAttribute(vertices.flat(), 3));
  hullGeometry.setIndex(indices);
  hullGeometry.computeVertexNormals();
  const hull = new THREE.Mesh(hullGeometry, new THREE.MeshLambertMaterial({ color }));
  group.add(hull);
  if(kind==='crucero'){
    hull.scale.y=5;
    return group;
  }
  const cabin = new THREE.Group();
  const body = new THREE.Mesh(new THREE.BoxGeometry(beam * 0.56, 0.48, length * 0.28), new THREE.MeshLambertMaterial({ color: '#e8e1d1' }));
  body.position.y = 0.69;
  cabin.add(body);
  const roof = new THREE.Mesh(new THREE.BoxGeometry(beam * 0.63, 0.09, length * 0.32), new THREE.MeshLambertMaterial({ color: '#f4f0e5' }));
  roof.position.y = 0.96;
  cabin.add(roof);
  const glass = new THREE.MeshBasicMaterial({ color: '#385a65' });
  for (const side of [-1, 1]) {
    const window = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.24, length * 0.19), glass);
    window.position.set(side * beam * 0.28, 0.73, 0);
    cabin.add(window);
  }
  const frontGlass = new THREE.Mesh(new THREE.BoxGeometry(beam * 0.38, 0.22, 0.035), glass);
  frontGlass.position.set(0, 0.73, length * 0.14);
  cabin.add(frontGlass);
  cabin.position.z = -length * 0.09;
  group.add(cabin);
  const deck = new THREE.Mesh(new THREE.BoxGeometry(beam * 0.64, 0.07, length * 0.2), new THREE.MeshLambertMaterial({ color: '#c4b58f' }));
  deck.position.set(0, 0.46, -length * 0.29);
  group.add(deck);
  const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.035, 0.7, 5), new THREE.MeshLambertMaterial({ color: '#4d5554' }));
  mast.position.set(0, 0.84, -length * 0.34);
  group.add(mast);
  const bowLight = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.07, 0.08), new THREE.MeshBasicMaterial({ color: '#fff2c2' }));
  bowLight.position.set(0, 0.47, length * 0.39);
  group.add(bowLight);
  return group;
}

function gullModel() {
  const group = new THREE.Group();
  const mat = new THREE.MeshLambertMaterial({ color: '#f4f1e8', side: THREE.DoubleSide });
  for (const side of [-1, 1]) {
    const shape = new THREE.BufferGeometry();
    shape.setAttribute('position',new THREE.Float32BufferAttribute([
      0,0,-0.1, 0,0,0.12, side*0.39,0.12,0.14, side*0.44,0.09,-0.05, side*0.84,0.02,-0.19
    ],3));
    shape.setIndex([0,1,2,0,2,3,3,2,4]);
    shape.computeVertexNormals();
    const wing = new THREE.Mesh(shape,mat);
    group.add(wing);
  }
  const body = new THREE.Mesh(new THREE.IcosahedronGeometry(1,1),mat);
  body.scale.set(0.095,0.10,0.33);
  group.add(body);
  return group;
}

export function createHarbourLife(world, sea, plan = {}) {
  const group = new THREE.Group();
  group.name = 'vida-del-puerto';
  const ships = Object.values(plan).flat().filter(ship=>ship.beam && ship.forward);
  const routes = ROUTES.map((path) => safeRoute(world, path, ships)).filter(Boolean);
  const metrics = routes.map(routeMetrics);
  const boats = [];
  if (routes.length) {
    for (const [i,[kind,length,beam,color]] of FLEET.entries()) {
      const boat = makeBoat(color,length,beam,kind);
      const wake = outfit(boat,kind,length,beam);
      group.add(boat);
      const routeIndex = i % routes.length;
      boats.push({ object: boat, wake, route: routes[routeIndex], metrics: metrics[routeIndex], phase: i / FLEET.length });
    }
  }
  const gulls = [];
  const prototype = gullModel();
  for (let i = 0; i < 7; i++) {
    const bird = prototype.clone();
    group.add(bird);
    gulls.push({ object: bird, phase: i * 1.71, radius: 34 + (i % 3) * 15, flap: i * 0.9 });
  }
  let elapsed = 0;
  const positionOn = (path, route, t) => {
    const distance = ((t % 1) + 1) % 1 * route.total;
    let lo = 0, hi = route.lengths.length;
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      if (route.cumulative[mid + 1] < distance) lo = mid + 1;
      else hi = mid;
    }
    const i = Math.min(lo, route.lengths.length - 1), length = route.lengths[i];
    const f = (distance - route.cumulative[i]) / length, a = path[i], b = path[(i + 1) % path.length];
    return { x: a[0] + (b[0] - a[0]) * f, z: a[1] + (b[1] - a[1]) * f, heading: Math.atan2(b[0] - a[0], b[1] - a[1]) };
  };
  function update(dt) {
    elapsed += Math.min(Math.max(dt, 0), 0.1);
    for (const boat of boats) {
      const duration = boat.metrics.total / 6;
      boat.wake.material.opacity=.8+.18*Math.sin(elapsed*3+boat.phase);
      const p = positionOn(boat.route, boat.metrics, elapsed / duration + boat.phase);
      const height = sea?.heightAt(p.x,p.z) ?? 0;
      boat.object.position.set(p.x, height + 0.08, p.z);
      const fore = sea?.heightAt(p.x+3*Math.sin(p.heading),p.z+3*Math.cos(p.heading)) ?? 0;
      boat.object.rotation.set(Math.atan((height-fore)/3),p.heading,0.015*Math.sin(elapsed*1.3+boat.phase*7),'YXZ');
    }
    for (const gull of gulls) {
      // Two gulls glide down to the edge of the Alfonso XII quay, then take off.
      const a = elapsed * 0.12 + gull.phase;
      if(gull.phase<2){
        const x=10+gull.phase*87,z=310.9-(x+6.8)*.046;
        const t=Math.max(0,Math.sin(a));
        const y=world.groundAt(x,z)+.26;
        gull.object.position.set(x+Math.sin(2*a)*28*t,y+13*t*t,z+51*t*t);
        gull.object.rotation.y=Math.atan2(2*Math.cos(2*a)*t+Math.sin(2*a)*Math.cos(a),3.64*t*Math.cos(a));
        for(let i=0;i<2;i++){
          const wing=gull.object.children[i];
          wing.rotation.z=(i?1:-1)*Math.sin(elapsed*8+gull.flap)*.38*t;
          wing.scale.x=.16+.84*Math.min(1,t*5);
        }
        continue;
      }
      gull.object.position.set(320 + Math.cos(a) * gull.radius, 17 + Math.sin(a * 2 + gull.flap) * 1.2, 430 + Math.sin(a) * gull.radius * 0.55);
      gull.object.rotation.y = -a;
      for (let i = 0; i < 2; i++) gull.object.children[i].rotation.z = (i ? -1 : 1) * Math.sin(elapsed * 8 + gull.flap) * 0.38;
    }
  }
  update(0);
  return { group, update, userData: { routes, boatCount: boats.length, gullCount: gulls.length } };
}
