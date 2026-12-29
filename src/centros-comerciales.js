// Grandes superficies: el hipermercado Carrefour del paseo Alfonso XIII, el parque comercial Mandarache,
// La Rambla Shopping y Espacio Mediterráneo (con su Carrefour). Huellas de OSM; materiales, rótulos y
// alturas vistos en la vista aérea y en Street View (2022-2026), sin copiar imágenes. Las medidas que
// no se ven (alturas exactas, reparto de huecos) son aproximadas. Los rótulos son solo texto.
import * as THREE from '../vendor/three.module.js';
import { beam, box, cap, centroid, disc, edgesOf, frame, mesher, quad } from './landmarks-kit.js';

export const MALL_IDS = {
  // Las dos marquesinas son las gasolineras Carrefour: el nodo amenity=fuel de OSM cae dentro de cada una
  // (n3100172080 en Alfonso XIII, n287005232 en Espacio Mediterráneo).
  carrefour: 'w224989626', carrefourFuel: 'w305394616', espacioFuel: 'w223858698',
  mandarache: 'w221607821', hiperAsia: 'w221607817',
  rambla: 'w48960438', espacio: 'r5437044',
  // Subhuella incluida en el volumen de Espacio Mediterráneo. El borde
  // de Budapest es idéntico y la fachada residencial quedaría coplanaria.
  espacioAnexo: 'w365707981',
};

// Aparcamientos en superficie que se pavimentan (anillos de OSM: w365398716, w365401293, w359562218).
export const CAR_PARKS = [
  [[113.5, -1961.8], [104.3, -1937.6], [123.9, -1927.7], [99.9, -1886.3], [134.6, -1866.7], [167.4, -1848.3], [194.9, -1832.9], [230.3, -1895.5], [203.2, -1910.9], [170.5, -1929.5], [137.6, -1948.1]],
  [[155, -2071.4], [117.8, -1975.4], [144.6, -1960.4], [177.5, -1941.8], [210.3, -1923.2], [237.9, -1907.6], [261.3, -1948.6], [277.7, -1977.4], [288.3, -1996.1], [260.9, -2011.6]],
  [[-1880.4, -1442.7], [-1853.5, -1457.5], [-1801.6, -1488.3], [-1737.7, -1526], [-1704.7, -1545.5], [-1737.3, -1597.6], [-1630, -1661.3], [-1598.1, -1611.7], [-1674.6, -1565.7], [-1623.8, -1480.8], [-1684.4, -1442.8], [-1749.3, -1399], [-1774.8, -1383.5], [-1799.6, -1374.4], [-1836.6, -1395], [-1864.3, -1414.9], [-1886.6, -1442]],
];
// Las marquesinas de sombra de La Rambla cubren la parte del aparcamiento al sureste de esta línea.
const SHADE_EDGE = [-1800, -1500];

export function mallBuildings(world) {
  const ids = new Set(Object.values(MALL_IDS));
  if(!world.data.buildings.some(b=>b.id===MALL_IDS.espacio&&!b.gone))ids.delete(MALL_IDS.espacioAnexo);
  const out = new Set();
  world.data.buildings.forEach((b, i) => { if (ids.has(b.id)) out.add(i); });
  return out;
}

const byId = (world, id) => world.data.buildings.find((b) => b.id === id);
const lowest = (world, ring) => Math.min(...ring.map(([x, z]) => world.heightAt(x, z)));

// Caja de gran superficie: muros por tramos con zócalo, banda alta y antepecho; cubierta plana.
function bigBox(m, world, ring, { height, wall, band, plinth, roof, parapet = 0.6, bandHigh = 1.6, glazing = [] }) {
  const base = lowest(world, ring) - 1;
  const ground = centroid(ring);
  const level = Math.max(...ring.map(([x, z]) => world.heightAt(x, z)));
  const top = level + height;
  for (const e of edgesOf(ring)) {
    if (e.len < 0.2) continue;
    box(m, e.f, 0, e.len, base, top - bandHigh, -0.4, 0, wall);
    box(m, e.f, 0, e.len, top - bandHigh, top + parapet, -0.4, 0.05, band);
    if (plinth) box(m, e.f, 0, e.len, base, level + plinth.high, -0.38, 0.04, plinth.colour);
    for (const g of glazing) if (g.edge(e)) {
      for (let s = 2; s + g.width <= e.len - 2; s += g.width + g.pier) {
        box(m, e.f, s, s + g.width, level + 0.2, level + g.high, 0.03, 0.1, g.colour ?? '#2f3d48');
      }
    }
  }
  cap(m, ring, top + 0.02, roof);
  return { top, level, base, ground };
}

// Rótulo: placa con texto. Fuera del navegador (pruebas) no se dibuja.
export function signboard(group, { text, at, angle, width, height, bg = null, fg = '#ffffff', font = '700', italic = false }) {
  if (typeof document === 'undefined') return;
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = Math.max(64, Math.round((1024 * height) / width));
  const g = canvas.getContext('2d');
  if (bg) { g.fillStyle = bg; g.fillRect(0, 0, canvas.width, canvas.height); }
  g.fillStyle = fg;
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.font = `${italic ? 'italic ' : ''}${font} ${Math.round(canvas.height * 0.62)}px system-ui, sans-serif`;
  g.fillText(text, 512, canvas.height * 0.53, 990);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(width, height), new THREE.MeshLambertMaterial({ map: texture, transparent: !bg, alphaTest: bg ? 0 : 0.35 }));
  mesh.position.set(...at);
  mesh.rotation.y = angle;
  mesh.name = `rótulo ${text}`;
  group.add(mesh);
}

// Ángulo de un plano (PlaneGeometry mira a +z) que mira hacia out.
export const facing = (out) => Math.atan2(out[0], out[1]);
const signOn = (e, s, y, ahead = 0.25) => { const p = e.f.at(s, y, ahead); return p; };
const edgeFacing = (ring, target) => edgesOf(ring).filter((e) => e.len > 8)
  .sort((a, b) => Math.hypot(a.mid[0] - target[0], a.mid[1] - target[1]) - Math.hypot(b.mid[0] - target[0], b.mid[1] - target[1]))[0];

// Aparcamiento en superficie: losas de asfalto que siguen el terreno, rayas de plazas y farolas.
export function parkingStripeFits(a,b,free) {
  const count=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/.5);
  if(!count)return false;
  for(let i=0;i<=count;i++){
    const t=i/count;
    if(!free(a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t))return false;
  }
  return true;
}

function carPark(m, world, ring, { lines = true, shades = null, apron = false, parking = [] } = {}) {
  const CELL = 2.5;
  const xs = ring.map((p) => p[0]), zs = ring.map((p) => p[1]);
  const inside = (x, z) => {
    let hit = false;
    for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
      const [xi, zi] = ring[i], [xj, zj] = ring[j];
      if ((zi > z) !== (zj > z) && x < ((xj - xi) * (z - zi)) / (zj - zi) + xi) hit = !hit;
    }
    return hit;
  };
  const y = (x, z) => world.heightAt(x, z) + 0.04;
  if(apron){
    // Filas paralelas a las fachadas. Interpolamos los bordes para no
    // recortar los límites del aparcamiento en escalones.
    const blend=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
    {
      const [a,b,c,d]=ring;
      const row=t=>{
        const left=blend(a,d,t),right=blend(b,c,t);
        return Array.from({length:99},(_,j)=>{
          const [x,z]=blend(left,right,j/98);
          return [x,y(x,z),z];
        });
      };
      let prev=row(0);
      for(let i=1;i<=110;i++){
        const next=row(i/110);
        for(let j=1;j<next.length;j++)quad(m,prev[j-1],prev[j],next[j],next[j-1],'#595b60');
        prev=next;
      }
    }
  }else for (let x = Math.min(...xs); x < Math.max(...xs); x += CELL) {
    for (let z = Math.min(...zs); z < Math.max(...zs); z += CELL) {
      if (!inside(x + CELL / 2, z + CELL / 2)) continue;
      quad(m, [x, y(x, z), z], [x, y(x, z + CELL), z + CELL], [x + CELL, y(x + CELL, z + CELL), z + CELL], [x + CELL, y(x + CELL, z), z], '#4a4c4f');
    }
  }
  // Plazas en dos filas espalda con espalda cada 17 m, paralelas a los pasillos del aparcamiento (las vías de
  // servicio de OSM que lo cruzan) y desfasadas para caer entre ellos.
  const angles = new Map();
  for (const road of world.data.roads) {
    road.p.forEach((q, i) => {
      if (!i || !inside(...q) || !inside(...road.p[i - 1])) return;
      const [dx, dz] = [q[0] - road.p[i - 1][0], q[1] - road.p[i - 1][1]];
      const key = Math.round(((Math.atan2(dz, dx) + Math.PI) % Math.PI) / 0.05);
      angles.set(key, (angles.get(key) ?? 0) + Math.hypot(dx, dz));
    });
  }
  const longest = edgesOf(ring).sort((a, b) => b.len - a.len)[0];
  const best = [...angles].sort((a, b) => b[1] - a[1])[0];
  const u = best ? [Math.cos(best[0] * 0.05), Math.sin(best[0] * 0.05)] : longest.along;
  const v = [-u[1], u[0]];
  const o = centroid(ring);
  const span = Math.max(Math.max(...xs) - Math.min(...xs), Math.max(...zs) - Math.min(...zs));
  const free = (x, z) => {
    // Isleta central con palmeras del vial circular de Parque Mediterráneo.
    if(apron && (x-3134.55)**2+(z+2695.1)**2<13**2)return false;
    if(!inside(x,z)||world.buildingAt(x,z)||world.obstacleAt?.(x,z)||world.onRoad(x,z))return false;
    const axis=world.nearestRoad(x,z,1);
    return !axis||axis.d>=Math.max(4,axis.road.w/2+.35);
  };
  let phase = 0, most = -1;
  for (let k = 0; k < 17; k++) {
    let n = 0;
    for (let t = -span + k; t < span; t += 17) for (let s = -span; s < span; s += 5.2) if (free(o[0] + u[0] * s + v[0] * (t + 5), o[1] + u[1] * s + v[1] * (t + 5))) n++;
    if (n > most) { most = n; phase = k; }
  }
  const slots=[];
  if (lines) {
    for (let t = -span + phase; t < span; t += 17) {
      for (let s = -span; s < span; s += 2.6) {
        for (const [t0, t1] of [[t, t + 5], [t + 5, t + 10]]) {
          const a = [o[0] + u[0] * s + v[0] * t0, o[1] + u[1] * s + v[1] * t0];
          const b = [o[0] + u[0] * s + v[0] * t1, o[1] + u[1] * s + v[1] * t1];
          if (!parkingStripeFits(a,b,free)) continue;
          if(apron && Math.sin(s*163+t0*39)>.12){
            const x=(a[0]+b[0])/2+1.3*u[0],z=(a[1]+b[1])/2+1.3*u[1];
            // Exigir ambas líneas y los extremos del coche dentro de la plaza.
            if(parkingStripeFits([a[0]+2.6*u[0],a[1]+2.6*u[1]],[b[0]+2.6*u[0],b[1]+2.6*u[1]],free))
              slots.push({x,z,u,v});
          }
          quad(m, [a[0] - u[0] * 0.06, y(...a) + 0.02, a[1] - u[1] * 0.06], [a[0] + u[0] * 0.06, y(...a) + 0.02, a[1] + u[1] * 0.06],
            [b[0] + u[0] * 0.06, y(...b) + 0.02, b[1] + u[1] * 0.06], [b[0] - u[0] * 0.06, y(...b) + 0.02, b[1] - u[1] * 0.06], '#e4e2da');
        }
        // Marquesina de sombra sobre la doble fila de plazas: postes en el eje y lona clara a dos aguas.
        if (shades && shades.within(o[0] + u[0] * s + v[0] * (t + 5), o[1] + u[1] * s + v[1] * (t + 5))) {
          const p = (dt, ds = 0) => [o[0] + u[0] * (s + ds) + v[0] * (t + dt), o[1] + u[1] * (s + ds) + v[1] * (t + dt)];
          const corners = [p(1), p(9), p(1, 2.6), p(9, 2.6), p(5), p(5, 2.6), p(3, 1.3), p(7, 1.3)];
          if (corners.every((q) => free(...q))) {
            const g = world.heightAt(...p(5));
            const c = Math.floor((t + span) / 17) % 2 ? '#f1f2f0' : '#cfe0ea';
            const at = (dt, ds, h) => { const q = p(dt, ds); return [q[0], g + h, q[1]]; };
            quad(m, at(1, 0, 2.6), at(1, 2.6, 2.6), at(5, 2.6, 3.1), at(5, 0, 3.1), c);
            quad(m, at(5, 0, 3.1), at(5, 2.6, 3.1), at(9, 2.6, 2.6), at(9, 0, 2.6), c);
            if (Math.round((s + span) / 2.6) % 3 === 0) {
              const q = p(5);
              beam(m, [q[0], g - 0.2, q[1]], [q[0], g + 3.1, q[1]], 0.07, '#d8dadc');
              world.addObstacle(q[0], q[1], 0.3);
            }
          }
        }
      }
    }
  }
  // Farolas altas de dos brazos cada ~34 m.
  for (let t = -span; t < span; t += 34) {
    for (let s = -span; s < span; s += 34) {
      const x = o[0] + u[0] * s + v[0] * (t + 13.5), z = o[1] + u[1] * s + v[1] * (t + 13.5);
      if (!free(x, z)) continue;
      const g = world.heightAt(x, z);
      beam(m, [x, g - 0.3, z], [x, g + 10, z], 0.11, '#9a9c9e');
      for (const k of [-1, 1]) {
        const tip = [x + v[0] * k * 1.4, g + 10.2, z + v[1] * k * 1.4];
        beam(m, [x, g + 9.8, z], tip, 0.06, '#9a9c9e');
        box(m, frame([tip[0], tip[2]], u, v), -0.3, 0.3, g + 9.95, g + 10.2, -0.25, 0.25, '#f2eedf');
      }
      world.addObstacle(x, z, 0.35);
    }
  }
  for(const slot of slots){
    const {x,z,v}=slot;
    if(![-1.9,0,1.9].every(t=>free(x+t*v[0],z+t*v[1])))continue;
    parking.push(slot);
    for(const t of [-1.17,0,1.17])world.addObstacle(x+t*v[0],z+t*v[1],.91);
  }
  return {u,v,o,inside};

}

function carrefourAlfonso(world, m, group) {
  const main = byId(world, MALL_IDS.carrefour);
  const fuel = byId(world, MALL_IDS.carrefourFuel);
  if (!main) return;
  const southFacing = (e) => e.out[1] > 0.7 && e.len > 15;
  const { top, level } = bigBox(m, world, main.p, {
    height: 11, wall: '#e8e4d8', band: '#d8d3c6', roof: '#a7a59f', plinth: { high: 0.9, colour: '#b9b2a4' },
    glazing: [{ edge: southFacing, width: 3.6, pier: 0.8, high: 3.4, colour: '#34424c' }],
  });
  // Banda acristalada alta (ventanas pequeñas) en todos los frentes.
  for (const e of edgesOf(main.p)) {
    if (e.out[0] > 0.7 && e.len > 15) continue; // la de la calle Grecia es ciega, con respiraderos
    for (let s = 1.5; s + 1.6 < e.len - 1; s += 2.2) box(m, e.f, s, s + 1.6, level + 6.6, level + 8.4, 0.02, 0.08, '#5b6a73');
  }
  // Fachada de la calle Grecia (Street View 2026): muro de hormigón con una fila de respiraderos redondos y un
  // pórtico de pilares con jabalcones que sostiene el borde del aparcamiento de la cubierta. Separaciones a ojo.
  for (const e of edgesOf(main.p)) {
    if (!(e.out[0] > 0.7 && e.len > 15)) continue;
    box(m, e.f, 0, e.len, level + 0.9, top - 1.6, 0.0, 0.06, '#c8c1b2');
    for (let s = 2; s < e.len - 1.5; s += 3.2) {
      disc(m, e.f, s, level + 5, 0.78, 0.08, '#dcd6ca', 14);
      disc(m, e.f, s, level + 5, 0.6, 0.1, '#4b4f52', 14);
    }
    for (let s = 3; s < e.len - 2; s += 7) {
      // Retirar el pilar hacia la fachada si el vial de servicio se estrecha.
      let depth=3.3;
      while(world.clearance&&depth>.7){
        const [x,,z]=e.f.at(s,0,depth);
        if(world.clearance.distance(x,z)>.56)break;
        depth-=.2;
      }
      const [px,,pz]=e.f.at(s,0,depth);
      if(world.clearance&&world.clearance.distance(px,pz)<.56){
        // Marquesina en voladizo donde no cabe un apoyo en el suelo.
        beam(m,e.f.at(s,top-3,.1),e.f.at(s,top+1.2,3.3),.22,'#e3ded3');
        continue;
      }
      box(m,e.f,s-.3,s+.3,level-.3,top+1.4,depth-.3,depth+.3,'#e3ded3');
      beam(m,e.f.at(s,top-3,.1),e.f.at(s,top+1.2,depth),.22,'#e3ded3');
      world.addObstacle(px, pz, 0.5);
    }
    box(m, e.f, 1, e.len - 1, top + 1, top + 1.6, 2.8, 3.8, '#e8e4da');
  }
  // Placas solares en filas sobre la cubierta.
  const xs = main.p.map((p) => p[0]), zs = main.p.map((p) => p[1]);
  for (let z = Math.min(...zs) + 6; z < Math.max(...zs) - 6; z += 4.5) {
    for (let x = Math.min(...xs) + 6; x < Math.max(...xs) - 10; x += 12) {
      const pts = [[x, z], [x + 10, z], [x + 10, z + 2.4], [x, z + 2.4]];
      if (!pts.every(([px, pz]) => insideRing(main.p, px, pz))) continue;
      quad(m, [x, top + 0.35, z], [x + 10, top + 0.35, z], [x + 10, top + 1.1, z + 2.4], [x, top + 1.1, z + 2.4], '#27324a');
    }
  }
  // Rótulo del hipermercado en la fachada que da al paseo Alfonso XIII, sobre una placa blanca.
  const north = edgeFacing(main.p, [856, -790]);
  box(m, north.f, north.len / 2 - 8, north.len / 2 + 8, top - 4.2, top - 0.4, -0.3, 0.05, '#f4f4f2');
  signboard(group, { text: 'Carrefour', at: signOn(north, north.len / 2, top - 2.3, 0.1), angle: facing(north.out), width: 14, height: 3.2, fg: '#1e4fa3' });
  if (fuel) fuelCanopy(world, m, group, fuel.p, [856, -790]);
}

// Gasolinera Carrefour: marquesina blanca con franja azul sobre pilares y surtidores en isletas debajo, en la
// huella de OSM de la marquesina. Número de surtidores y alturas, a ojo.
function fuelCanopy(world, m, group, ring, road) {
  const base = Math.min(...ring.map(([x, z]) => world.heightAt(x, z)));
  const soffit = base + 5.2;
  cap(m, ring, soffit, '#e9ebee');
  cap(m, ring, soffit + 0.9, '#f4f5f6');
  for (const e of edgesOf(ring)) {
    if (e.len < 0.3) continue;
    // Franja azul de la marca en todo el canto (Street View 2026).
    box(m, e.f, 0, e.len, soffit, soffit + 0.9, -0.02, 0.04, '#1f4fae');
    box(m, e.f, 0, e.len, soffit + 0.05, soffit + 0.12, 0.04, 0.06, '#f6f7f8');
  }
  // Eje largo de la marquesina: pilares y surtidores van por él.
  const long = edgesOf(ring).reduce((a, b) => (b.len > a.len ? b : a));
  const o = centroid(ring);
  const f = frame(o, long.along, long.out);
  const extent = Math.max(...ring.map(([x, z]) => Math.abs((x - o[0]) * long.along[0] + (z - o[1]) * long.along[1])));
  const depth = Math.max(...ring.map(([x, z]) => Math.abs((x - o[0]) * long.out[0] + (z - o[1]) * long.out[1])));
  // Caseta blanca de cobro en un extremo, bajo la marquesina.
  box(m, f, extent - 5.2, extent - 1, base, base + 3, -Math.min(2, depth - 1), Math.min(2, depth - 1), '#f3f3f1');
  box(m, f, extent - 5.2, extent - 1, base + 3, base + 3.2, -Math.min(2.1, depth - 0.9), Math.min(2.1, depth - 0.9), '#1f4fae');
  { const [kx, , kz] = f.at(extent - 3, 0, 0); world.addObstacle(kx, kz, 2); }
  const posts = Math.max(2, Math.round((extent * 2 - 6) / 9));
  for (let i = 0; i < posts; i++) {
    const s = -extent + 3 + ((2 * extent - 12) * i) / Math.max(1, posts - 1);
    box(m, f, s - 0.3, s + 0.3, base - 0.3, soffit, -0.3, 0.3, '#d7dade');
    // Isleta con dos surtidores a cada lado del pilar.
    box(m, f, s - 2.6, s + 2.6, base, base + 0.2, -0.7, 0.7, '#b9bcbf');
    for (const k of [-1.6, 1.6]) {
      const [px,,pz]=f.at(s+k,0,0);
      if(!world.onRoad(px,pz))world.addObstacle(px,pz,.47);
      for(const side of [-1,1]){
        const t=side*.39;
        box(m,f,s+k-.31,s+k+.31,base+.95,base+1.29,t-.025,t+.025,'#172a39');
        beam(m,f.at(s+k+.3,base+1.62,t),f.at(s+k+.46,base+.51,t),.045,'#293031');
        beam(m,f.at(s+k+.46,base+.51,t),f.at(s+k+.32,base+1,t),.036,'#293031');
      }
      box(m, f, s + k - 0.4, s + k + 0.4, base + 0.2, base + 2, -0.3, 0.3, '#f2f3f4');
      box(m, f, s + k - 0.42, s + k + 0.42, base + 1.3, base + 1.7, -0.32, 0.32, '#1e4fa3');
    }
  }
  const front = edgeFacing(ring, road);
  signboard(group, { text: 'Carrefour', at: signOn(front, front.len / 2, soffit + 0.45, 0.1), angle: facing(front.out), width: Math.min(8, front.len * 0.6), height: 0.8, fg: '#ffffff' });
  return { depth };
}

const insideRing = (ring, x, z) => {
  let hit = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, zi] = ring[i], [xj, zj] = ring[j];
    if ((zi > z) !== (zj > z) && x < ((xj - xi) * (z - zi)) / (zj - zi) + xi) hit = !hit;
  }
  return hit;
};

function mandarache(world, m, group) {
  const gallery = byId(world, MALL_IDS.mandarache);
  const asia = byId(world, MALL_IDS.hiperAsia);
  if (gallery) {
    const towardsParking = (e) => e.out[0] < -0.5 && e.len > 20;
    const { top, level } = bigBox(m, world, gallery.p, {
      height: 8, wall: '#dcdcd8', band: '#8a8d90', roof: '#9fa1a0', plinth: { high: 0.6, colour: '#7d8084' },
      glazing: [{ edge: towardsParking, width: 5.5, pier: 1.1, high: 4.2, colour: '#33404a' }],
    });
    // Los cines (Neocine), más altos y oscuros, en la punta sur.
    const south = [[181.8, -1772.7], [224.4, -1744.6]];
    const axis = [(340.3 - 224.4) / Math.hypot(115.9, -193.7), (-1938.3 + 1744.6) / Math.hypot(115.9, -193.7)];
    const width = Math.hypot(south[1][0] - south[0][0], south[1][1] - south[0][1]);
    const f = frame(south[0], [(south[1][0] - south[0][0]) / width, (south[1][1] - south[0][1]) / width], [-axis[0], -axis[1]]);
    box(m, f, 0.3, width - 0.3, level - 1, level + 14, -52, -0.3, '#4b5866');
    box(m, f, 0.3, width - 0.3, level + 14, level + 14.6, -52, -0.3, '#3a4552');
    box(m, f, width / 2 - 6, width / 2 + 6, level, level + 3.6, -0.3, 0.02, '#26313a');
    signboard(group, { text: 'Neocine', at: f.at(width / 2, level + 10.5, 0.05), angle: facing(f.out), width: 16, height: 3.4, fg: '#f2f2f2' });
    // Rótulos de galería sobre la banda gris del frente al aparcamiento.
    const front = edgeFacing(gallery.p, [190, -1880]);
    signboard(group, { text: 'Mandarache', at: signOn(front, front.len * 0.55, top - 0.7, 0.35), angle: facing(front.out), width: 18, height: 2.2, fg: '#ffffff' });
  }
  if (asia) {
    const front = edgeFacing(asia.p, [208, -1985]);
    const { level } = bigBox(m, world, asia.p, {
      height: 8, wall: '#c8242b', band: '#8a8d90', bandHigh: 3.2, roof: '#9fa1a0',
      glazing: [{ edge: (e) => e === front || (Math.abs(e.out[0] - front.out[0]) < 0.05 && Math.abs(e.out[1] - front.out[1]) < 0.05), width: 4.5, pier: 1, high: 3.6, colour: '#2f3b44' }],
    });
    signboard(group, { text: 'HiperAsia', at: signOn(front, front.len / 2, level + 5, 0.3), angle: facing(front.out), width: 20, height: 2.6, fg: '#ffffff' });
  }
  carPark(m, world, CAR_PARKS[0]);
  carPark(m, world, CAR_PARKS[1]);
}

function rambla(world, m, group) {
  const mall = byId(world, MALL_IDS.rambla);
  if (!mall) return;
  const front = edgeFacing(mall.p, [-1760, -1470]);
  const same = (e) => Math.abs(e.out[0] - front.out[0]) < 0.05 && Math.abs(e.out[1] - front.out[1]) < 0.05;
  const { top, level } = bigBox(m, world, mall.p, {
    height: 9.5, wall: '#e6e0d4', band: '#d9d2c4', roof: '#d8d8d4', plinth: { high: 0.7, colour: '#a9a296' },
    glazing: [{ edge: same, width: 6, pier: 2.4, high: 3.8, colour: '#2d3236' }],
  });
  // Paneles escalonados de dos tonos.
  for (const e of edgesOf(mall.p)) {
    for (let s = 0; s + 4 < e.len; s += 8) box(m, e.f, s, s + 4, level + 4.5, top - 1.6, 0, 0.06, '#d6cfc0');
  }
  // Marquesina roja curva sobre la entrada, en el centro del frente.
  const mid = front.len / 2;
  for (let k = 0; k < 12; k++) {
    const [a0, a1] = [k / 12, (k + 1) / 12].map((t) => (t - 0.5) * Math.PI * 0.8);
    const p = (a, y) => front.f.at(mid + Math.sin(a) * 16, y, 2 + Math.cos(a) * 4);
    quad(m, p(a0, top - 2.6), p(a1, top - 2.6), p(a1, top + 1.4), p(a0, top + 1.4), '#c0202a');
    quad(m, p(a0, top - 2.6), p(a1, top - 2.6), front.f.at(mid + Math.sin(a1) * 16, top - 2.6, 0), front.f.at(mid + Math.sin(a0) * 16, top - 2.6, 0), '#a51b24');
  }
  box(m, front.f, mid - 9, mid + 9, level + 4.2, level + 5.6, 0.05, 0.4, '#2a2a2c');
  signboard(group, { text: 'La Rambla SHOPPING', at: front.f.at(mid, level + 4.9, 0.45), angle: facing(front.out), width: 17, height: 1.3, fg: '#ffffff', font: '600' });
  // Mercadona en la esquina suroeste del frente.
  signboard(group, { text: 'MERCADONA', at: front.f.at(14, top - 0.8, 0.12), angle: facing(front.out), width: 14, height: 1.6, bg: '#ffffff', fg: '#0f7a3c' });
  // Marquesinas de sombra sobre la mitad sureste del aparcamiento.
  const [ex, ez] = SHADE_EDGE;
  carPark(m, world, CAR_PARKS[2], { shades: { within: (x, z) => (x - ex) * 0.51 + (z - ez) * 0.86 > 0 } });
}

function espacio(world, m, group) {
  const mall = byId(world, MALL_IDS.espacio);
  if (!mall) return;
  const { top, level } = bigBox(m, world, mall.p, {
    height: 11, wall: '#efede7', band: '#dcd9d1', roof: '#b2b3b1', plinth: { high: 0.8, colour: '#9e9b94' },
  });
  // Recinto aproximado entre los frentes de Budapest, Riga y la galería.
  // El eje de las plazas se calcula a partir de las calles de servicio.
  const lot=[[177,5605],[560,5611],[554,6025],[175,5945]]
    .map(([u,v])=>[(u+v)/2,(u-v)/2]);
  const parking=group.userData.parking=[];
  carPark(m,world,lot,{apron:true,parking});
  for(const {f,len,out,mid} of edgesOf(mall.p)){
    if(len<10 || (3070-mid[0])*out[0]+(-2700-mid[1])*out[1]<60)continue;
    for(let i=1;i<len-3;i+=3.5){
      box(m,f,i,i+3.16,level+.35,level+4.4,.02,.14,'#395669');
      box(m,f,i,i+3.16,level+3.4,level+4.32,.14,.18,'#78969f');
    }
    box(m,f,0,len,level+4.5,level+4.86,0,1.7,'#e1e2d9');
    box(m,f,0,len,level+5,level+5.33,0,.24,'#339994');
  }
  // Patios interiores: muros hacia dentro.
  for (const hole of mall.holes ?? []) {
    for (const e of edgesOf(hole)) if (e.len > 0.2) box(m, e.f, 0, e.len, level - 1, top, -0.05, 0.35, '#e3e0d8');
  }
  // Entrada principal donde la pone OSM (n3696654928, entrance=main): panel turquesa, rótulo y la torre gris.
  const MAIN_DOOR = [3155, -2844];
  const front = edgeFacing(mall.p, MAIN_DOOR);
  const s = Math.max(10, Math.min(front.len - 28, (MAIN_DOOR[0] - front.a[0]) * front.along[0] + (MAIN_DOOR[1] - front.a[1]) * front.along[1]));
  box(m, front.f, s - 5, s + 5, level - 0.5, top + 2.5, 0, 1.2, '#2aa7a0');
  box(m, front.f, s + 6, s + 26, level + 0.1, level + 4, 0.02, 0.12, '#2f3c45');
  signboard(group, { text: 'Carrefour', at: front.f.at(s + 16, level + 6.8, 0.35), angle: facing(front.out), width: 14, height: 3, bg: '#ffffff', fg: '#1e4fa3' });
  signboard(group, { text: 'espacio mediterráneo', at: front.f.at(s, top + 1, 1.3), angle: facing(front.out), width: 9.4, height: 1.1, fg: '#5d5a52', font: '500' });
  const tower = front.f.at(s - 9, 0, 5);
  box(m, frame([tower[0], tower[2]], front.along, front.out), -3, 3, level - 0.5, level + 30, -3, 3, '#8f9294');
  world.addObstacle(tower[0], tower[2], 4.2);
  // Entrada de tienda (n3696654930, entrance=shop): puertas de cristal con marquesina.
  const SHOP_DOOR = [3058, -2883];
  const side = edgeFacing(mall.p, SHOP_DOOR);
  const t = Math.max(4, Math.min(side.len - 4, (SHOP_DOOR[0] - side.a[0]) * side.along[0] + (SHOP_DOOR[1] - side.a[1]) * side.along[1]));
  box(m, side.f, t - 3.5, t + 3.5, level, level + 3.2, -0.04, 0.02, '#3a4a55');
  box(m, side.f, t - 4.5, t + 4.5, level + 3.4, level + 3.75, 0, 2.6, '#d9d6cf');
  const fuel = byId(world, MALL_IDS.espacioFuel);
  if (fuel) fuelCanopy(world, m, group, fuel.p, [2993, -2600]);
  // Primark al este, con faja oscura.
  const east = edgeFacing(mall.p, [3345, -2790]);
  box(m, east.f, east.len / 2 - 12, east.len / 2 + 12, top - 3.4, top - 0.4, 0.05, 0.4, '#1c1c1e');
  signboard(group, { text: 'PRIMARK', at: east.f.at(east.len / 2, top - 1.9, 0.45), angle: facing(east.out), width: 18, height: 2.2, fg: '#ffffff' });
}

export function buildMalls(world) {
  const group = new THREE.Group();
  group.name = 'Centros comerciales';
  if (!mallBuildings(world).size) return group;
  const m = mesher(2);
  carrefourAlfonso(world, m, group);
  mandarache(world, m, group);
  rambla(world, m, group);
  espacio(world, m, group);
  group.add(Object.assign(new THREE.Mesh(m.geometry(), new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide })), { name: 'centros comerciales' }));
  return group;
}

