import {spanMissingBridges} from './road-junctions.js';
import {gradeRoads} from './road-grading.js';
// Lógica del mundo sin dependencias gráficas: relieve, colisiones y coche.
// Ejes: x hacia el este, z hacia el sur, y hacia arriba, en metros.

export const SEA_LIMIT = 0.3;
export const TUNNEL_HEIGHT = 5.2;
const CELL = 20;
const NOT_DRIVABLE = new Set(['steps', 'footway', 'path', 'cycleway', 'corridor', 'proposed', 'construction', 'platform', 'elevator']);

export const isDrivable = (road) => !road.areaBoundary && !road.t && !NOT_DRIVABLE.has(road.k);
// Vía ciclable: la senda de bici al Roldán (road.bike). No es transitable para coches ni para el tráfico, que
// usan isDrivable; solo la bici entra en ella (blockedAt la cierra a los demás).
export const isBikeway = (road) => Boolean(road.bike) && !road.t;

export function pointInRing(x, z, ring) {
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const zi = ring[i][1], zj = ring[j][1];
    if ((zi > z) === (zj > z)) continue;
    const xi = ring[i][0], xj = ring[j][0];
    if (x < ((xj - xi) * (z - zi)) / (zj - zi) + xi) inside = !inside;
  }
  return inside;
}

export function segmentDistance(x, z, a, b) {
  const dx = b[0] - a[0];
  const dz = b[1] - a[1];
  const len2 = dx * dx + dz * dz;
  const t = len2 ? Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / len2)) : 0;
  const px = a[0] + dx * t;
  const pz = a[1] + dz * t;
  return { d: Math.hypot(x - px, z - pz), x: px, z: pz, angle: Math.atan2(dx, dz) };
}

const key = (ix, iz) => ix * 100000 + iz;

function addToGrid(grid, minX, minZ, maxX, maxZ, item) {
  for (let ix = Math.floor(minX / CELL); ix <= Math.floor(maxX / CELL); ix++) {
    for (let iz = Math.floor(minZ / CELL); iz <= Math.floor(maxZ / CELL); iz++) {
      const k = key(ix, iz);
      if (!grid.has(k)) grid.set(k, []);
      grid.get(k).push(item);
    }
  }
}

const cellOf = (grid, x, z) => grid.get(key(Math.floor(x / CELL), Math.floor(z / CELL))) ?? [];

// Índice local para las pruebas de proximidad durante la construcción de la ciudad.
// Cada tramo cubre todas las celdas que alcanza su margen, incluso en los bordes.
export function segmentIndex() {
  const grid = new Map();
  return {
    add(a, b, margin) {
      addToGrid(grid, Math.min(a[0], b[0])-margin, Math.min(a[1], b[1])-margin,
        Math.max(a[0], b[0])+margin, Math.max(a[1], b[1])+margin, {a,b,margin});
    },
    near(x,z) {
      for (const {a,b,margin} of cellOf(grid,x,z)) {
        const dx = b[0]-a[0], dz = b[1]-a[1];
        const t = Math.max(0, Math.min(1, ((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz || 1)));
        if (Math.hypot(x-a[0]-dx*t,z-a[1]-dz*t) < margin) return true;
      }
      return false;
    },
  };
}

// Plantas del Catastro, con un mínimo para naves únicas (iglesias, mercados, teatros)
// que cuentan como una o dos plantas pero son mucho más altas.
export function applyHeights(buildings, measured = {}) {
  for (const [index, [height]] of Object.entries(measured)) {
    if (buildings[index]) buildings[index].h = height;
  }
  for (const b of buildings) {
    if (/Iglesia|Basílica|Catedral/i.test(b.n ?? '')) b.h = Math.max(b.h, 13);
    else if (/Mercado|Auditorio|Teatro Circo|Palacio/i.test(b.n ?? '')) b.h = Math.max(b.h, 10);
  }
}

// Los túneles son rectos: boca a, dirección u, largo y altura de la calzada en cada boca.
function tunnelsOf(roads) {
  return roads.filter((r) => r.y).map((r) => {
    const a = r.p[0];
    const b = r.p.at(-1);
    const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
    return { n: r.n ?? 'Túnel', a, u: [(b[0] - a[0]) / length, (b[1] - a[1]) / length], length, half: r.w / 2 + 0.3, y: r.y, deck: Boolean(r.deck), open: r.open ?? 0, kerb: r.deck ? 0.9 : 0, wing: r.wing };
  });
}

// La superficie de las calzadas, que no depende de la malla del terreno: cada una lleva su perfil
// (road.e) y los puentes sin él van rectos de un extremo a otro (road.span).
const SPACING = 4; // el mismo paso con el que build.mjs escribe road.e

function piecesOf(road) {
  const lengths = road.p.slice(1).map((p, i) => Math.hypot(p[0] - road.p[i][0], p[1] - road.p[i][1]));
  const total = lengths.reduce((a, b) => a + b, 0) || 1;
  const half = road.w / 2 + 0.5;
  const out = [];
  let from = 0;
  let k = 0;
  lengths.forEach((length, i) => {
    const [ax, az] = road.p[i];
    const [bx, bz] = road.p[i + 1];
    const parts = Math.max(1, Math.ceil(length / SPACING));
    // Las vías de montaña generadas agrupan muestras del mismo tramo recto
    // en el índice espacial. Conservar su interpolación cada cuatro metros.
    for (let part = 0; part < parts;) {
      const steps=road.graded?Math.min(6,parts-part):1;
      const [p, q] = [part / parts, (part + steps) / parts];
      const y = road.e ? [road.e[k], road.e[k + steps]] : [p, q].map((t) => road.span[0] + ((road.span[1] - road.span[0]) * (from + length * t)) / total);
      // Peralte (road.bank, pendiente transversal por punto del perfil, positiva si sube hacia la derecha del sentido en que está dibujada).
      const bank = road.bank ? [road.bank[k] ?? 0, road.bank[k + 1] ?? 0] : null;
      out.push({ road, half, y, bank, start:k, steps, a: [ax + (bx - ax) * p, az + (bz - az) * p], b: [ax + (bx - ax) * q, az + (bz - az) * q] });
      part+=steps; k+=steps;
    }
    from += length;
  });
  return out;
}

// Los perfiles de los descansillos terminan en la arista del peldaño.
// La malla de terreno de 5 m pasa bajo la escalera y no da su altura.
function porteriaFlights(roads) {
  const local=roads.filter(r=>r.n==='Calle Portería de las Monjas');
  const landings=new Map(), flights=new Map();
  for(const r of local){
    if(r.k!=='pedestrian'||!r.e)continue;
    for(const first of [true,false]){
      const p=first?r.p[0]:r.p.at(-1),q=first?r.p[1]:r.p.at(-2);
      const dx=q[0]-p[0],dz=q[1]-p[1],length=Math.hypot(dx,dz);
      if(!length)continue;
      landings.set(p.join(','),{p,y:first?r.e[0]:r.e.at(-1),nx:-dz/length,nz:dx/length});
    }
  }
  for(const road of local){
    if(road.k!=='steps'||road.p.length!==2)continue;
    const ends=road.p.map(p=>landings.get(p.join(',')));
    if(!ends.every(e=>Number.isFinite(e?.y)))continue;
    const [a,b]=ends.sort((l,r)=>l.y-r.y);
    const dx=b.p[0]-a.p[0],dz=b.p[1]-a.p[1],length=Math.hypot(dx,dz);
    if(!length)continue;
    const ux=dx/length,uz=dz/length;
    const align=e=>{
      const sign=e.nz*ux-e.nx*uz<0?-1:1;
      return {...e,nx:e.nx*sign,nz:e.nz*sign};
    };
    flights.set(road,{road,a:align(a),b:align(b),length,ux,uz,half:2.6});
  }
  return flights;
}

function pieceHeight(piece,t){
  if(piece.steps===1)return piece.y[0]+(piece.y[1]-piece.y[0])*t;
  const u=t*piece.steps,i=Math.min(piece.steps-1,Math.floor(u));
  const e=piece.road.e,k=piece.start+i;
  return e[k]+(e[k+1]-e[k])*(u-i);
}

function decksOf(roads) {
  const flights=porteriaFlights(roads);
  const grid = new Map();
  const surfaced = new Map(roads.filter((r) => !r.t && (r.e || r.span)).map((r) => [r, piecesOf(r)]));
  for (const pieces of surfaced.values()) {
    for (const piece of pieces) {
      const { a, b, half } = piece;
      piece.walkway = piece.road.k==='pedestrian'||!isDrivable(piece.road);
      piece.minX = Math.min(a[0], b[0]) - half;
      piece.maxX = Math.max(a[0], b[0]) + half;
      piece.minZ = Math.min(a[1], b[1]) - half;
      piece.maxZ = Math.max(a[1], b[1]) + half;
      addToGrid(grid, piece.minX, piece.minZ, piece.maxX, piece.maxZ, piece);
    }
  }
  // El muestreo de la superficie es síncrono. Solo el resultado sale de at(),
  // así que se reutilizan los candidatos entre millones de puntos del viario.
  const heights = [], ranks = [], sources=[];
  // La calzada que haya en (x, z), o null. Con level (la altura de quien pregunta) no se salta a una
  // que quede más de 1,5 m por encima, y entre dos a distinta altura manda la de su nivel.
  function at(x, z, level, except) {
    // Antes del promedio de cruces: las tapas redondas de las calles
    // continuarían horizontalmente varios metros sobre el tramo inclinado.
    if(x>=-9&&x<=20&&z>=58&&z<=77)for(const f of flights.values()){
      if(f.road===except)continue;
      const {a,b,ux,uz,half}=f,dx=x-a.p[0],dz=z-a.p[1];
      if(Math.abs(dz*ux-dx*uz)>half+.06)continue;
      const low=dx*a.nz-dz*a.nx, high=(b.p[0]-x)*b.nz-(b.p[1]-z)*b.nx;
      if(low<0||high<0)continue;
      const y=a.y+(b.y-a.y)*low/(low+high);
      return {road:f.road,y,bridge:false};
    }
    let count = 0, bestRank = Infinity, bestHeight, road, sameLevel = false, driving = false;
    for (const piece of cellOf(grid, x, z)) {
      if (piece.road === except || x < piece.minX || x > piece.maxX || z < piece.minZ || z > piece.maxZ) continue;
      const {a,b,y,half} = piece;
      const dx = b[0]-a[0], dz = b[1]-a[1];
      const t = Math.max(0, Math.min(1, ((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz || 1)));
      const ex=x-a[0]-dx*t,ez=z-a[1]-dz*t;
      if(ex*ex+ez*ez>half*half)continue;
      let height = pieceHeight(piece,t);
      if (piece.bank) height += ((dx*(z-a[1])-dz*(x-a[0]))/(Math.hypot(dx,dz)||1)) * (piece.bank[0]+(piece.bank[1]-piece.bank[0])*t);
      if (level !== undefined && (height > level+1.5 || (sameLevel && height < level-1.5))) continue;
      const d = Math.sqrt(ex*ex+ez*ez);
      if (!sameLevel && level !== undefined && height >= level-1.5) {
        sameLevel = true;
        driving = false;
        count = 0;
        bestRank = Infinity;
      }
      // Una plaza o senda contigua no debe elevar un carril. Fuera del
      // ancho útil conservamos la transición del bordillo de medio metro.
      if(piece.walkway && driving)continue;
      if(!piece.walkway && d<=half-.5 && !driving){
        driving=true;
        let n=0;
        bestRank=Infinity;
        for(let i=0;i<count;i++){
          const r=sources[i];
          if(r.k==='pedestrian'||!isDrivable(r))continue;
          sources[n]=r; heights[n]=heights[i]; ranks[n]=ranks[i];
          if(ranks[n]<bestRank){bestRank=ranks[n];bestHeight=heights[n];road=r;}
          n++;
        }
        count=n;
      }
      const rank = d-half;
      if (rank < bestRank) {
        road = piece.road;
        bestHeight = height;
        bestRank = rank;
      }
      // Una sola contribución por vía. Las tapas de las piezas contiguas
      // no deben cambiar la altura al desplazarse hacia un arcén.
      let slot=count;
      for(let j=count-1;j>=0;j--)if(sources[j]===piece.road){slot=j;break;}
      if(slot<count && ranks[slot]<=rank)continue;
      if(slot===count)count++;
      sources[slot]=piece.road;
      heights[slot]=height;
      ranks[slot]=rank;
    }
    if (!count) return null;
    if(count===1)return {road,y:bestHeight,bridge:Boolean(road.span)};
    // Dos superficies a distinta cota pueden compartir coordenadas en
    // planta. Mantener el nivel de entrada si hay un tablero por encima
    // o por debajo. En el estribo vuelven a coincidir y se interpolan.
    if(level!==undefined){
      let nearest=-1,delta=Infinity,span=false,ground=false;
      for(let i=0;i<count;i++){
        if(sources[i].span)span=true;else ground=true;
        const d=Math.abs(heights[i]-level);
        if(d<delta){nearest=i;delta=d;}
      }
      if(span&&ground&&nearest>=0){
        const selected=sources[nearest];
        for(let i=0;i<count;i++){
          if(!!sources[i].span!==!!selected.span&&Math.abs(heights[i]-heights[nearest])>.36)
            return {y:heights[nearest],road:selected,bridge:!!selected.span};
        }
      }
    }
    // En los cruces se promedian las que van a la par, para que no haya escalón al pasar de una a otra.
    let sum = 0;
    let weight = 0;
    for (let i=0; i<count; i++) {
      if (Math.abs(heights[i] - bestHeight) >= 1.5) continue;
      const w = (0.05 - ranks[i]) ** 2;
      sum += heights[i] * w;
      weight += w;
    }
    return { y: sum / weight, road, bridge: Boolean(road.span) };
  }

  // La altura del perfil de una calzada concreta junto a (x, z); undefined si no lleva.
  function own(road, x, z) {
    const pieces = surfaced.get(road);
    if (!pieces) return undefined;
    let bestD = Infinity;
    let bestY;
    // Sin objetos intermedios: se llama millones de veces al dibujar las calles.
    const test = (piece) => {
      const { a, b, y } = piece;
      const dx = b[0] - a[0];
      const dz = b[1] - a[1];
      const t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz || 1)));
      const ex = x - a[0] - dx * t;
      const ez = z - a[1] - dz * t;
      const d = ex * ex + ez * ez;
      if (d < bestD) {
        bestD = d;
        bestY = pieceHeight(piece,t);
        if (piece.bank) bestY += ((dx * (z - a[1]) - dz * (x - a[0])) / (Math.hypot(dx, dz) || 1)) * (piece.bank[0] + (piece.bank[1] - piece.bank[0]) * t);
      }
    };
    // La celda incluye todos los tramos a menos de medio ancho. Si encontramos
    // uno en ese radio, ningún tramo exterior puede estar más cerca.
    if (pieces.length > 12) {
      for (const piece of cellOf(grid,x,z)) if (piece.road === road) test(piece);
      if (bestD <= pieces[0].half ** 2) return bestY;
      bestD = Infinity;
      bestY = undefined;
    }
    for (const piece of pieces) test(piece);
    return bestY;
  }

  const bridges = [...surfaced.keys()].filter((r) => r.span);
  return { at, own, bridges, surfaced, flights };
}

// Distancia desde la boca a (s) y separación del eje (side).
export function tunnelFrame({ a, u }, x, z) {
  return { s: (x - a[0]) * u[0] + (z - a[1]) * u[1], side: (z - a[1]) * u[0] - (x - a[0]) * u[1] };
}

export const tunnelFloor = ({ y, length }, s) => y[0] + (y[1] - y[0]) * Math.max(0, Math.min(1, s / length));

export function createWorld(data, { groundOverlay, levelRoads=false, inferBridges=false } = {}) {
  const { x0, z0, step, nx, nz, h } = data.terrain;
  // Fuera del centro hay una segunda rejilla, de 10 m (data.far): manda donde no llega la fina (far.fine).
  const far = data.far;
  const fine = far?.fine;

  // Interpola sobre los mismos dos triángulos por celda que dibuja la malla del terreno.
  function sample(grid, x, z) {
    const gx = Math.max(0, Math.min(grid.nx - 1.001, (x - grid.x0) / grid.step));
    const gz = Math.max(0, Math.min(grid.nz - 1.001, (z - grid.z0) / grid.step));
    const ix = Math.floor(gx);
    const iz = Math.floor(gz);
    const fx = gx - ix;
    const fz = gz - iz;
    const w = grid.nx;
    const a = grid.h[iz * w + ix];
    const b = grid.h[iz * w + ix + 1];
    const c = grid.h[(iz + 1) * w + ix];
    const d = grid.h[(iz + 1) * w + ix + 1];
    const v = fx + fz <= 1 ? a + (b - a) * fx + (c - a) * fz : d + (c - d) * (1 - fx) + (b - d) * (1 - fz);
    return v / 10;
  }
  const centre = data.terrain;
  function heightAt(x, z) {
    const distant = fine && !(x >= fine[0] && x <= fine[1] && z >= fine[2] && z <= fine[3]);
    const y = sample(distant ? far : centre, x, z);
    return groundOverlay ? groundOverlay(x, z, y) : y;
  }
  // Los recuadros que forman el mapa jugable (el centro y la ampliación); sin ellos, el cuadro del centro.
  const { minX, maxX, minZ, maxZ } = data.bounds;
  const limits = data.limits ?? [[minX, maxX, minZ, maxZ]];
  const insideLimits = (x, z) => limits.some(([a, b, c, d]) => x >= a && x <= b && z >= c && z <= d);

  const buildingGrid = new Map();
  for (const building of data.buildings) {
    if (building.gone) continue;
    const xs = building.p.map((p) => p[0]);
    const zs = building.p.map((p) => p[1]);
    addToGrid(buildingGrid, Math.min(...xs), Math.min(...zs), Math.max(...xs), Math.max(...zs), building);
  }

  // Las sendas de bici, con su margen: solo la bici las pisa.
  const bikeGrid = new Map();
  for (const road of data.roads) {
    if (!isBikeway(road)) continue;
    for (let i = 1; i < road.p.length; i++) {
      const a = road.p[i - 1];
      const b = road.p[i];
      const pad = road.w / 2 + 1.5;
      addToGrid(bikeGrid, Math.min(a[0], b[0]) - pad, Math.min(a[1], b[1]) - pad, Math.max(a[0], b[0]) + pad, Math.max(a[1], b[1]) + pad, { road, a, b, pad });
    }
  }
  const onBikeway = (x, z) => cellOf(bikeGrid, x, z).some((s) => segmentDistance(x, z, s.a, s.b).d <= s.pad);

  const roadGrid = new Map();
  for (const road of data.roads) {
    if (!isDrivable(road)) continue;
    for (let i = 1; i < road.p.length; i++) {
      const a = road.p[i - 1];
      const b = road.p[i];
      const pad = road.w / 2 + 1.65;
      addToGrid(roadGrid, Math.min(a[0], b[0]) - pad, Math.min(a[1], b[1]) - pad, Math.max(a[0], b[0]) + pad, Math.max(a[1], b[1]) + pad, { road, a, b });
    }
  }

  const buildingAt = (x, z) => cellOf(buildingGrid, x, z).find((b) => {
    if(b.openRoof||!pointInRing(x,z,b.p)||b.holes?.some(hole=>pointInRing(x,z,hole)))return false;
    if(b.covered)return !b.covered.some(box=>pointInRing(x,z,box));
    if(!b.passage)return true;
    const {ends,half}=b.passage;
    return segmentDistance(x,z,b.p[ends[0]],b.p[ends[1]]).d>=half;
  });

  function onRoad(x, z) {
    return cellOf(roadGrid, x, z).some((s) => segmentDistance(x, z, s.a, s.b).d <= s.road.w / 2);
  }

  // Troncos, farolas y monumentos: círculos que frenan el coche.
  const obstacleGrid = new Map();
  function addObstacle(x, z, r) {
    addToGrid(obstacleGrid, x - r, z - r, x + r, z + r, { x, z, r });
  }
  const obstacleAt = (x, z) => cellOf(obstacleGrid, x, z).some((o) => (x - o.x) ** 2 + (z - o.z) ** 2 < o.r * o.r);

  // Devuelve qué impide estar en el punto, o null. La calzada manda sobre las huellas
  // de edificios para no cerrar pasajes ni calles estrechas mal ajustadas en el mapa.
  function blockedAt(x, z, bike = false) {
    // A 4 m del borde del mapa (en la unión de los recuadros) se acaba el camino.
    if (!(insideLimits(x, z) && insideLimits(x - 4, z) && insideLimits(x + 4, z) && insideLimits(x, z - 4) && insideLimits(x, z + 4))) return 'limite';
    if (heightAt(x, z) < SEA_LIMIT) return 'mar';
    // Una calle que la cruza o llega a su portillo no queda cortada: el margen de la senda no cuenta sobre calzada.
    if (!bike && onBikeway(x, z) && !(onRoad(x, z) || onRoad(x + 2, z) || onRoad(x - 2, z) || onRoad(x, z + 2) || onRoad(x, z - 2))) return 'senda';
    // Salvo en los modelados a mano, cuyas paredes se ven y no se pueden atravesar.
    const building = buildingAt(x, z);
    if (building && (building.solid || building.covered || !onRoad(x, z))) return 'edificio';
    if (obstacleAt(x, z) && !onRoad(x, z)) return 'objeto';
    return null;
  }

  function nearestRoad(x, z, rings = 4) {
    let best = null;
    const seen = new Set();
    for (let r = 0; r <= rings; r++) {
      for (let ix = -r; ix <= r; ix++) {
        for (let iz = -r; iz <= r; iz++) {
          for (const s of cellOf(roadGrid, x + ix * CELL, z + iz * CELL)) {
            if (seen.has(s)) continue;
            seen.add(s);
            const hit = segmentDistance(x, z, s.a, s.b);
            if (!best || hit.d < best.d) best = { ...hit, road: s.road };
          }
        }
      }
      if (best && best.d < r * CELL) break;
    }
    return best;
  }

  const tunnels = tunnelsOf(data.roads);

  // En qué túnel queda quien pasa de (ox, oz) a (x, z). Solo se entra por una boca: quien cruza
  // por el monte de encima sigue arriba.
  function tunnelAt(current, ox, oz, x, z) {
    if (current) {
      const { s } = tunnelFrame(current, x, z);
      return s > 0 && s < current.length ? current : null;
    }
    for (const tunnel of tunnels) {
      const next = tunnelFrame(tunnel, x, z);
      if (next.s <= 0 || next.s >= tunnel.length || Math.abs(next.side) > tunnel.half) continue;
      const before = tunnelFrame(tunnel, ox, oz);
      const outside = before.s <= 0 || before.s >= tunnel.length;
      if (outside && Math.abs(before.side) <= tunnel.half + 0.5 && Math.abs(heightAt(ox, oz) - tunnelFloor(tunnel, before.s)) < 3) return tunnel;
    }
    return null;
  }

  if(inferBridges)spanMissingBridges(data.roads,heightAt,isDrivable);
  if(levelRoads)gradeRoads(data,heightAt,isDrivable);
  const decks = decksOf(data.roads);

  // Calzada o senda a ras de suelo (la que pasa bajo un puente no admite pilas).
  // Las vías de tráfico ya están indexadas. Solo faltan los senderos.
  const paths=segmentIndex();
  for(const r of data.roads)if(!r.t&&!r.span&&!isDrivable(r)){
    for(let i=1;i<r.p.length;i++)paths.add(r.p[i-1],r.p[i],r.w/2+1);
  }
  function onGroundRoad(x,z) {
    for(const {a,b,road} of cellOf(roadGrid,x,z)){
      if(!road.span&&segmentDistance(x,z,a,b).d<=road.w/2+1)return true;
    }
    return paths.near(x,z);
  }

  // La altura que pisan las ruedas: dentro de un túnel manda su calzada, no el monte, y en una
  // calle su perfil. Con level (la altura de quien pregunta) se distingue ir por encima de un puente
  // de ir por el cauce, por debajo.
  function groundAt(x, z, tunnel, level) {
    if (tunnel) {
      const { s } = tunnelFrame(tunnel, x, z);
      if (s >= 0 && s <= tunnel.length) return tunnelFloor(tunnel, s);
    }
    const ground = heightAt(x, z);
    const deck = decks.at(x, z, level);
    return deck && deck.y > ground ? deck.y : ground;
  }

  return { data, decks, roadSegments:(x,z)=>cellOf(roadGrid,x,z), onGroundRoad, onBikeway, heightAt, groundAt, tunnels, tunnelAt, buildingAt, onRoad, blockedAt, nearestRoad, addObstacle, obstacleAt };
}

// El coche de serie. Los demás vehículos (vehicles.js) cambian estas cifras.
// Velocidades en m/s, medio ancho y medio largo en m, cámara [detrás, encima].
export const CAR = { top: 33, reverse: 9, accel: 11, back: 6, brake: 22, turn: 1.9, grip: 9, half: [0.9, 2.1], camera: [9, 4.2], lean: 0, drift: true };

// over: el coche va por el aire (salto del Tesla) y pasa por encima del mobiliario; los edificios y el mar siguen contando.
export function carBlocked(world, x, z, heading, [w, l] = CAR.half, tunnel = null, level, bike = false, over = false) {
  const s = Math.sin(heading);
  const c = Math.cos(heading);
  const points = [[w - 0.05, l - 0.1], [0.05 - w, l - 0.1], [w - 0.05, 0.1 - l], [0.05 - w, 0.1 - l], [0, l], [0, -l], [w, 0], [-w, 0]];
  const here = world.groundAt(x, z, tunnel, level);
  // Desde un puente o una calzada en alto no se puede salir por el lado: lo impide el pretil.
  const deck = world.decks.at(x, z, level);
  // (La senda de bici sube sobre una explanada, no sobre un puente: no tiene pretil.)
  const up = deck && !deck.road.bike && here === deck.y && here - world.heightAt(x, z) > 1;
  for (const [side, front] of points) {
    const px = x + front * s + side * c;
    const pz = z + front * c - side * s;
    // Dentro de un túnel solo estorban sus paredes.
    const inside = tunnel && tunnelFrame(tunnel, px, pz);
    if (inside && inside.s >= 0 && inside.s <= tunnel.length) {
      if (Math.abs(inside.side) > tunnel.half) return 'pared';
      if (tunnel.kerb && inside.side > tunnel.half - tunnel.kerb) return 'bordillo';
      continue;
    }
    const reason = world.blockedAt(px, pz, bike);
    if (reason && !(over && (reason === 'objeto' || reason === 'senda'))) return reason;
    if (up && here - world.groundAt(px, pz, null, here) > 1.2) return 'pretil';
  }
  return null;
}

export function createCar(start, spec = CAR) {
  return { x: start.x, z: start.z, heading: start.heading, vx: 0, vz: 0, speed: 0, hit: null, spec, turning: 0, slide: 0, slip: 0, hop: null, tunnel: null, level: undefined };
}

// Ayuda para el mando táctil (car.perdona): al rozar una pared, un bordillo o una farola, el coche busca el rumbo
// más parecido que cabe y sigue de refilón, girando el morro poco a poco. Nunca entra donde no cabe.
const ROCES = [10, 20, 32, 45, 58, 70].flatMap((g) => [g, -g]).map((g) => g * Math.PI / 180);
function slideAlong(car, heading, dt, blocked) {
  const speed = Math.hypot(car.vx, car.vz);
  if (speed < 0.3) return null;
  const way = Math.atan2(car.vx, car.vz), back = Math.cos(way - car.heading) < 0 ? -1 : 1;
  for (const a of ROCES) {
    const ux = Math.sin(way + a), uz = Math.cos(way + a), v = speed * Math.cos(a) ** 0.5, side = Math.sign(a);
    for (const off of [0, 0.06, 0.14]) { // un poco hacia fuera, para que la esquina trasera pueda girar
      const x = car.x + ux * v * dt + Math.cos(way) * side * off, z = car.z + uz * v * dt - Math.sin(way) * side * off;
      const turned = car.heading + side * Math.min(Math.abs(a), 2.6 * dt);
      for (const h of [turned, car.heading]) if (!blocked(x, z, h)) return { x, z, heading: h, vx: ux * v * 0.99, vz: uz * v * 0.99 };
    }
  }
  return null;
}

// input: { throttle: -1..1, steer: -1..1 (positivo a la izquierda), handbrake }
// Freno de mano en los coches (spec.drift): bloquea el eje trasero, que se va de lado. car.slide es lo suelta que
// va la zaga (0 agarra, 1 patina): sube en un instante y se recupera en algo menos de un segundo al soltarlo.
const SLIDE_MIN = 4; // m/s: más despacio, el freno de mano sólo para el coche
export function stepCar(world, car, input, dt) {
  const fx = Math.sin(car.heading);
  const fz = Math.cos(car.heading);
  let forward = car.vx * fx + car.vz * fz;
  let side = car.vx * fz - car.vz * fx;

  const braking = input.throttle !== 0 && Math.sign(input.throttle) !== Math.sign(forward) && Math.abs(forward) > 0.5;
  const spec = car.spec ?? CAR;
  const pulled = Boolean(spec.drift && input.handbrake);
  const total = Math.hypot(forward, side);
  let slide = spec.drift ? car.slide ?? 0 : 0;
  if (pulled && total > SLIDE_MIN) slide = Math.min(1, slide + dt * 7);
  else slide = total < 1 ? 0 : Math.max(0, slide - dt * 1.35);
  const power = (braking ? spec.brake : input.throttle > 0 ? spec.accel : spec.back) * (pulled ? 0.3 : 1);
  forward += input.throttle * power * dt;
  forward -= forward * (pulled ? 0.35 : input.handbrake ? 0.9 : 0.18) * dt;
  if (pulled) forward -= Math.sign(forward) * Math.min(Math.abs(forward), (total > SLIDE_MIN ? 3.2 : 9) * dt);
  if (!input.throttle) forward -= Math.sign(forward) * Math.min(Math.abs(forward), 1.5 * dt);
  // La pendiente frena cuesta arriba y empuja cuesta abajo.
  const slope = (world.groundAt(car.x + fx * 2, car.z + fz * 2, car.tunnel, car.level) - world.groundAt(car.x - fx * 2, car.z - fz * 2, car.tunnel, car.level)) / 4;
  if (input.throttle || Math.abs(forward) > 0.5) forward -= Math.max(-0.3, Math.min(0.3, slope)) * 6 * dt;
  forward = Math.max(-spec.reverse, Math.min(spec.top, forward));
  const held = side;
  side *= Math.exp(-(slide > 0 ? spec.grip + (0.6 - spec.grip) * Math.sqrt(slide) : input.handbrake ? 1.6 : spec.grip) * dt);

  let turn;
  if (slide > 0) {
    // Con gas, parte de lo que patina de lado empuja hacia donde mira el morro: así se sale del derrape tirando.
    if (input.throttle > 0 && !pulled) forward = Math.min(spec.top, forward + Math.abs(held - side) * 0.6);
    const way = forward < -1 ? -1 : 1;
    turn = input.steer * Math.min(1, total / 6) * way * spec.turn * (1 + 0.25 * slide) / (1 + total / 45);
    // Sin el freno de mano, el coche deja de cerrarse cuando ya va muy cruzado (unos 60 grados).
    const slip = Math.atan2(side, Math.abs(forward));
    if (!pulled && input.steer * way * slip < 0) turn *= 1 - Math.min(1, Math.max(0, (Math.abs(slip) - 0.55) / 0.5));
  } else {
    const grip = Math.min(1, Math.abs(forward) / 6);
    turn = input.steer * grip * Math.sign(forward) * spec.turn * (input.handbrake ? 1.37 : 1) / (1 + Math.abs(forward) / 45);
  }
  car.slide = slide;
  car.slip = slide > 0 ? Math.abs(side) + (pulled ? Math.abs(forward) * 0.25 : 0) : 0;
  const heading = car.heading + turn * dt;
  car.turning = turn;

  // La velocidad se conserva en los ejes del coche anterior; al girar, parte pasa a lateral.
  car.vx = fx * forward + fz * side;
  car.vz = fz * forward - fx * side;

  car.hit = null;
  const nx = car.x + car.vx * dt;
  const nz = car.z + car.vz * dt;
  const from = [car.x, car.z];
  const tunnelTo = (x, z) => world.tunnelAt(car.tunnel, ...from, x, z);
  const blocked = (x, z, angle) => carBlocked(world, x, z, angle, spec.half, tunnelTo(x, z), car.level, spec.bike, car.hop?.h > 1);
  const reason = blocked(nx, nz, heading);
  if (!reason) {
    car.x = nx;
    car.z = nz;
    car.heading = heading;
  } else {
    car.hit = reason;
    const roza = car.perdona && slideAlong(car, heading, dt, blocked);
    // Intenta deslizar a lo largo del obstáculo antes de parar en seco.
    if (roza) Object.assign(car, roza);
    else if (!blocked(nx, car.z, car.heading)) {
      car.x = nx;
      car.vz = 0;
      car.vx *= 0.9;
    } else if (!blocked(car.x, nz, car.heading)) {
      car.z = nz;
      car.vx = 0;
      car.vz *= 0.9;
    } else {
      car.vx *= -0.2;
      car.vz *= -0.2;
    }
    if (!roza && !blocked(car.x, car.z, heading)) car.heading = heading;
  }
  car.tunnel = tunnelTo(car.x, car.z);
  car.level = world.groundAt(car.x, car.z, car.tunnel, car.level);
  car.speed = car.vx * Math.sin(car.heading) + car.vz * Math.cos(car.heading);
  return car;
}

// Coloca el coche en la calzada más cercana que admita su tamaño.
export function resetCar(world, car) {
  car.level = undefined;
  // Dentro de un túnel se recoloca en su eje, sin sacar el coche.
  if (car.tunnel) {
    const { a, u, length } = car.tunnel;
    const margin = (car.spec ?? CAR).half[1] + 0.5;
    const s = Math.max(margin, Math.min(length - margin, tunnelFrame(car.tunnel, car.x, car.z).s));
    const way = Math.sin(car.heading) * u[0] + Math.cos(car.heading) * u[1] < 0 ? -1 : 1;
    return Object.assign(car, { x: a[0] + u[0] * s, z: a[1] + u[1] * s, heading: Math.atan2(u[0] * way, u[1] * way), vx: 0, vz: 0, speed: 0 });
  }
  const near = world.nearestRoad(car.x, car.z, 12);
  if (!near) return car;
  // Si el eje de la calle roza una pared, se prueba a los lados y más adelante o atrás.
  const s = Math.sin(near.angle);
  const c = Math.cos(near.angle);
  for (const along of [0, 4, -4, 8, -8, 14, -14]) {
    for (const off of [0, 1.5, -1.5, 3, -3, 4.5, -4.5]) {
      const x = near.x + s * along + c * off;
      const z = near.z + c * along - s * off;
      for (const angle of [near.angle, near.angle + Math.PI]) {
        if (!carBlocked(world, x, z, angle, car.spec?.half, null, undefined, car.spec?.bike)) {
          return Object.assign(car, { x, z, heading: angle, vx: 0, vz: 0, speed: 0 });
        }
      }
    }
  }
  return Object.assign(car, createCar(world.data.start, car.spec));
}
