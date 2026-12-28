// Reparte árboles, palmeras y farolas. Solo calcula posiciones, sin gráficos.
import { pointInRing, isDrivable, SEA_LIMIT, segmentDistance, tunnelFrame } from './world.js';
import { PERAL } from './peral.js';
import { inSanFrancisco } from './san-francisco-plan.js';
import { isTrafficStreet } from './street-plan.js';
import { byTile } from './tiles.js';
import { isMovedTree } from './map-edits.js';
import { bare, crowns } from './vegetation-survey.js';
import { urbanIndex } from './urbano.js';

// Secuencia pseudoaleatoria fija: la ciudad es igual en cada carga.
function sequence(seed) {
  return () => (seed = (seed * 48271) % 2147483647) / 2147483647;
}

// Libre si ni el punto ni su entorno a `margin` metros caen en una calzada.
function clearOfRoads(world, x, z, margin) {
  return [[0, 0], [margin, 0], [-margin, 0], [0, margin], [0, -margin]].every(([dx, dz]) => !world.onRoad(x + dx, z + dz));
}

const isFree = (world, x, z) => world.heightAt(x, z) > SEA_LIMIT + 0.2 && !world.buildingAt(x, z) && !world.decks.at(x, z)?.bridge;

export function surveyedCarriageways(world, halfLane) {
  const size = 40;
  const grid = byTile(() => [], size);
  for (const road of world.data.roads) {
    if (!isDrivable(road) || !isTrafficStreet(road) || road.span) continue;
    const reach = halfLane(road) + 0.35;
    for (let i = 1; i < road.p.length; i++) {
      const a = road.p[i - 1], b = road.p[i];
      const segment = { a, b, reach };
      for (let x = Math.floor((Math.min(a[0], b[0]) - reach) / size); x <= Math.floor((Math.max(a[0], b[0]) + reach) / size); x++) {
        for (let z = Math.floor((Math.min(a[1], b[1]) - reach) / size); z <= Math.floor((Math.max(a[1], b[1]) + reach) / size); z++) {
          grid.at(x * size, z * size).push(segment);
        }
      }
    }
  }
  return (x, z) => grid.at(x, z).some(({ a, b, reach }) => segmentDistance(x, z, a, b).d <= reach);
}

// Árboles cartografiados uno a uno en OpenStreetMap.
export function mappedTrees(world) {
  const random = sequence(5);
  return (world.data.extras?.trees ?? [])
    .filter(row => !isMovedTree(row) && isFree(world, row[0], row[1]) && !world.onRoad(row[0], row[1]))
    .map(([x, z, palm]) => ({ x, z, scale: 0.75 + random() * 0.45, palm: palm === 1 }));
}

const near = (list, x, z, d) => list.some((t) => (t.x - x) ** 2 + (t.z - z) ** 2 < d * d);
const inTheatre = (world, x, z) => Boolean(world.data.extras?.theatre) && pointInRing(x, z, world.data.extras.theatre);

export function parkTrees(world, mapped = []) {
  const random = sequence(11);
  const out = [];
  for (const area of world.data.areas) {
    if (area.k !== 'park') continue;
    const xs = area.p.map((p) => p[0]);
    const zs = area.p.map((p) => p[1]);
    // Cada 9 m; en los parques muy grandes (el de los Exploradores, 25 ha), cada 18.
    const step = (Math.max(...xs) - Math.min(...xs)) * (Math.max(...zs) - Math.min(...zs)) > 150000 ? 18 : 9;
    for (let x = Math.min(...xs) + 3; x < Math.max(...xs); x += step) {
      for (let z = Math.min(...zs) + 3; z < Math.max(...zs); z += step) {
        const px = x + (random() - 0.5) * 5;
        const pz = z + (random() - 0.5) * 5;
        // La isleta de la rotonda del submarino lleva su propio jardín (src/peral.js): ahí no hay árboles.
        if (Math.hypot(px - PERAL.x, pz - PERAL.z) < PERAL.rim) continue;
        if (!pointInRing(px, pz, area.p) || !isFree(world, px, pz) || !clearOfRoads(world, px, pz, 1.5) || near(mapped, px, pz, 8)) continue;
        out.push({ x: px, z: pz, scale: 0.75 + random() * 0.5, palm: random() < 0.2 });
      }
    }
  }
  return out;
}

// Puntos a un lado de las calles que cumplan el filtro, separados `every` metros.
function alongRoads(world, filter, every, offset, margin) {
  const out = [];
  const taken = new Set();
  for (const road of world.data.roads) {
    if (!isDrivable(road) || road.span || !filter(road)) continue;
    let carry = every / 2;
    let side = 1;
    for (let i = 1; i < road.p.length; i++) {
      const [ax, az] = road.p[i - 1];
      const [bx, bz] = road.p[i];
      const len = Math.hypot(bx - ax, bz - az);
      for (; carry < len; carry += every) {
        const ux = (bx - ax) / len;
        const uz = (bz - az) / len;
        side = -side;
        const d = road.w / 2 + offset;
        const x = ax + ux * carry - uz * d * side;
        const z = az + uz * carry + ux * d * side;
        const cell = `${Math.round(x / 6)},${Math.round(z / 6)}`;
        // Junto a un muro de contención no hay dónde plantar nada.
        const drop = (world.decks.own(road, x, z) ?? 0) - world.heightAt(x, z);
        if (taken.has(cell) || drop > 0.8 || !isFree(world, x, z) || !clearOfRoads(world, x, z, margin)) continue;
        taken.add(cell);
        out.push({ x, z, angle: Math.atan2(ux, uz) + (side > 0 ? Math.PI / 2 : -Math.PI / 2) });
      }
      carry -= len;
    }
  }
  return out;
}

// Palmeras en las avenidas del frente del puerto y farolas en las calles del centro.
export function streetPalms(world) {
  const front = /Alfonso XII|Muralla del Mar|Héroes de Cavite/i;
  return alongRoads(world, (r) => front.test(r.n ?? ''), 13, 2.2, 1.2).map((p, i) => ({ ...p, scale: 0.9 + (i % 5) * 0.06, palm: true }));
}

// Calles con farolas fuera del centro: las de casas a los lados. Ni autovías ni carreteras de monte.
const LIT = /^(primary|secondary|tertiary|residential|living_street|unclassified)(_link)?$/;

export function streetLamps(world, radius = 550, { urban = null, mapped = [] } = {}) {
  const inCenter = (r) => r.n === 'Calle Capitanes Ripoll' || r.p.some(([x, z]) => Math.hypot(x, z) < radius);
  const centre = alongRoads(world, inCenter, 22, 0.7, 0.4);
  if (!urban) return centre;
  // En los barrios, cada 28 m y solo en los tramos con casas cerca.
  const housed = (r) => r.p.filter(([x, z]) => urban(x, z)).length * 2 >= r.p.length;
  const outer = alongRoads(world, (r) => !inCenter(r) && LIT.test(r.k ?? '') && housed(r), 28, 0.7, 0.4)
    .filter(({ x, z }) => urban(x, z) && Math.hypot(x, z) >= radius);
  // Farolas cartografiadas en OSM, orientadas hacia la calle más cercana.
  const all = world.clearance ? [] : [...centre, ...outer];
  const grid = byTile(() => [], 20);
  for (const l of all) grid.at(l.x, l.z).push(l);
  const taken = (x, z) => [-20, 0, 20].some((dx) => [-20, 0, 20].some((dz) => grid.at(x + dx, z + dz).some((l) => Math.hypot(l.x - x, l.z - z) < 12)));
  for (const [x, z] of mapped) {
    if ((!world.clearance && Math.hypot(x,z)<radius) || !isFree(world,x,z) ||
        (world.clearance ? all.some(l=>(l.x-x)**2+(l.z-z)**2<4) : taken(x,z)||!clearOfRoads(world,x,z,.4)))continue;
    const road = world.nearestRoad(x, z, 1);
    if (!road || road.d > 15) continue;
    const site=world.clearance?world.clearance.fit('farola OSM',x,z,.32,{limit:1.2}):{x,z};
    if(!site)continue;
    const lamp = { ...site, angle: Math.atan2(road.x - site.x, road.z - site.z) };
    all.push(lamp);
    grid.at(lamp.x,lamp.z).push(lamp);
  }
  // Las luminarias de OSM prevalecen frente al relleno automático.
  if(world.clearance)for(const l of [...centre,...outer]){
    if(taken(l.x,l.z)||!world.clearance.fit('farola generada',l.x,l.z,.25,{generated:true}))continue;
    all.push(l);
  }
  return all;
}

// El inventario manual tiene prioridad. Las exclusiones solo se aplican al
// relleno procedural, después de calcularlo para no alterar su secuencia.
const bareSites = new Set(bare);
export const bareSite = (x,z) => bareSites.has(Math.round(x*10)*200000+Math.round(z*10));
const crownKinds = ['broad','shade','date','fan','laurel','platano'];

export function plantCrowns(world, trees, protectedArea, sites=crowns) {
  const size=5, cells=new Map();
  const key=(a,b)=>a*100000+b;
  function put(t) {
    const k=key(Math.floor(t.x/size),Math.floor(t.z/size));
    if(!cells.has(k))cells.set(k,[]);
    cells.get(k).push(t);
  }
  for(const t of trees)put(t);
  for(const [u,v,type,scale] of sites){
    const x=u/2,z=v/2;
    if(protectedArea(x,z)||!isFree(world,x,z)||world.onRoad(x,z)||
       world.clearance.distance(x,z)<.85 || world.obstacleAt(x,z))continue;
    const a=Math.floor(x/size),b=Math.floor(z/size);
    let busy=false;
    for(let i=a-1;i<=a+1&&!busy;i++)for(let j=b-1;j<=b+1;j++){
      const group=cells.get(key(i,j));
      if(group&&near(group,x,z,4.4)){busy=true;break;}
    }
    if(busy)continue;
    // Evitar copas incrustadas en fachadas y el borde de los desmontes.
    const y=world.heightAt(x,z);
    if([[1.5,0],[-1.5,0],[0,1.5],[0,-1.5]].some(([dx,dz])=>
      world.buildingAt(x+dx,z+dz)||world.obstacleAt(x+dx,z+dz)||
      Math.abs(world.heightAt(x+dx,z+dz)-y)>1))continue;
    const tree={x,z,kind:crownKinds[type],palm:type===2||type===3,scale:scale/100,ortho:true};
    trees.push(tree);
    put(tree);
  }
}

export function placeFurniture(world, { useOrtho=false, trees: surveyed = [], manages = () => false, halfLane = (road) => road.w / 2, lamps: mappedLamps = null } = {}) {
  const mapped = mappedTrees(world).filter(({ x, z }) => !manages(x, z));
  // Los alcorques pueden estar sobre un paseo peatonal cartografiado, pero no en una calzada.
  // Un traslado manual tiene prioridad sobre la vegetación automática de la zona.
  const moved = (world.data.extras?.trees ?? []).filter(isMovedTree)
    .map(([x,z,palm]) => ({x,z,palm:palm===1,scale:1}));
  if (surveyed.length || moved.length) {
    const inCarriageway = surveyedCarriageways(world, halfLane);
    mapped.push(...surveyed.concat(moved).filter(({ x, z }) => isFree(world, x, z) && !inCarriageway(x, z)));
  }
  const added = [...parkTrees(world, mapped), ...streetPalms(world).filter((p) => !near(mapped, p.x, p.z, 6))]
    .filter(({ x, z }) => !manages(x, z));
  // En un paso encajado no hay sitio: quedarían clavados en el muro o encima del hueco.
  const inCut = ({ x, z }) => world.tunnels.some((tunnel) => {
    if (!tunnel.open) return false;
    const { s, side } = tunnelFrame(tunnel, x, z);
    return s > -2 && s < tunnel.length + 16 && Math.abs(side) < tunnel.half + 2.5;
  });
  const onStatue = ({ x, z }) => (world.statueSpots ?? []).some((s) => Math.hypot(s.x - x, s.z - z) < 2.5);
  const outside = (item) => !inTheatre(world, item.x, item.z) && !inCut(item) && !onStatue(item);
  const trees=[];
  for(const list of [mapped,added])for(const item of list){
    if(!outside(item)||inSanFrancisco(item.x,item.z))continue;
    const generated=list===added;
    if(generated&&useOrtho&&bareSite(item.x,item.z))continue;
    const site=world.clearance?world.clearance.fit(generated?'árbol generado':'árbol',item.x,item.z,.45,
      {generated,valid:(x,z)=>outside({x,z})&&!near(trees,x,z,1.1)}):item;
    if(site)trees.push(site.x===item.x && site.z===item.z ? item : {...item,...site});
  }
  if(useOrtho&&world.clearance)plantCrowns(world,trees,(x,z)=>
    manages(x,z)||inSanFrancisco(x,z)||!outside({x,z})||Math.hypot(x-PERAL.x,z-PERAL.z)<PERAL.rim);
  // Sin la lista de OSM (pruebas antiguas) quedan solo las del centro.
  const lamps = (mappedLamps ? streetLamps(world, 550, { urban: urbanIndex(world.data.buildings), mapped: mappedLamps }) : streetLamps(world)).filter(outside);
  for (const t of trees) world.addObstacle(t.x, t.z, 0.45);
  for (const l of lamps) world.addObstacle(l.x, l.z, 0.25);
  return { trees, lamps };
}
