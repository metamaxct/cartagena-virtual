import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { applyHeights, createWorld, segmentDistance, SEA_LIMIT } from '../src/world.js';
import { extendMap } from '../src/map-extension.js';
import { prepareAlamedaMap } from '../src/alameda-plan.js';
import { preparePlazaDestinations } from '../src/plazas-plan.js';
import { prepareLagoDestinations } from '../src/lago-plan.js';
import { prepareStationMap, SAN_JOSE_TREES, stationIslandsManageTrees } from '../src/station-plan.js';
import { preparePortPlaza, portPlazaGround } from '../src/port-plaza.js';
import { prepareWaterfront, waterfrontGround, waterfrontTrees } from '../src/waterfront.js';
import { prepareCoast, coastGround, coastTrees } from '../src/costa.js';
import { applyBuildingEdits, applyRoadEdits } from '../src/editor-runtime.js';
import { applyPlacements, headingFromTurn, monumentTurn } from '../src/map-edits.js';
import { buildingSpan } from '../src/city.js';
import { planStreets, isTrafficStreet } from '../src/street-plan.js';
import { streetVegetation } from '../src/street-objects.js';
import { managesPlazaTrees, mandarachePalms } from '../src/plazas.js';
import { managesLagoTrees, lagoTrees } from '../src/lago.js';
import { rectoradoManagesTrees, rectoradoPalms } from '../src/rectorado.js';
import { reyManagesTrees, reyTrees } from '../src/plaza-rey.js';
import { placeFurniture } from '../src/furniture.js';
import { blockTheatre } from '../src/theatre.js';
import { statueSites } from '../src/statues.js';
import { monumentSites } from '../src/details.js';
import { memorialSites } from '../src/memorials.js';
import { MONUMENT_MODEL_SLOTS } from '../src/models.js';

const read = (name) => JSON.parse(readFileSync(new URL(`../data/${name}.json`, import.meta.url), 'utf8'));

export function auditWorld() {
  const map = read('cartagena');
  const extras = read('extras');
  const edits = read('map-edits');
  const detail = read('detail');
  extendMap(map, read('avance-costa'));
  extendMap(map, read('escombreras'));
  preparePlazaDestinations(map);
  prepareLagoDestinations(map);
  applyHeights(map.buildings, read('heights').heights);
  prepareAlamedaMap(map);
  prepareStationMap(map);
  preparePortPlaza(map);
  prepareWaterfront(map);
  prepareCoast(map);
  applyRoadEdits(map, edits);
  applyBuildingEdits(map, edits);
  applyPlacements(extras.trees, [], edits);
  const world = createWorld({ ...map, extras }, {
    groundOverlay: (x, z, y) => coastGround(x, z, waterfrontGround(x, z, portPlazaGround(x, z, y))),
  });
  world.monumentHeadings = edits.headings;
  blockTheatre(world);
  const statues = statueSites(world, detail);
  const memorials = memorialSites(world, detail);
  world.statueSpots = [...statues, ...memorials];
  return { world, edits, detail, statues, memorials };
}

export function auditVegetation(world, edits) {
  const streets = planStreets(world.data);
  const port = waterfrontTrees(world);
  const squares = (x, z) => managesPlazaTrees(x, z) || managesLagoTrees(x, z) || rectoradoManagesTrees(x, z);
  const other = (x, z) => port.manages(x, z) || stationIslandsManageTrees(x, z) || reyManagesTrees(x, z) || squares(x, z);
  const trees = [
    ...port.trees, ...lagoTrees(), ...rectoradoPalms(),
    ...streetVegetation(world, streets).filter(({ x, z }) => !other(x, z)),
    ...SAN_JOSE_TREES.map(([x, z]) => ({ x, z, kind: 'fan', palm: true, scale: 0.56 })),
    ...reyTrees(), ...coastTrees(), ...mandarachePalms(),
  ];
  const placed = placeFurniture(world, { trees, manages: (x, z) => other(x, z) || streets.managesTrees(x, z), halfLane: streets.halfLane }).trees;
  const segments = world.data.roads.filter((road) => !road.t && !road.span && isTrafficStreet(road))
    .flatMap((road) => road.p.slice(1).map((b, i) => ({ a: road.p[i], b, road, half: streets.halfLane(road) })));
  const conflicts = (items) => items.flatMap(({ x, z, kind }) => {
    let hit;
    for (const { a, b, road, half } of segments) {
      if (x < Math.min(a[0], b[0]) - half || x > Math.max(a[0], b[0]) + half ||
          z < Math.min(a[1], b[1]) - half || z > Math.max(a[1], b[1]) + half) continue;
      const clearance = segmentDistance(x, z, a, b).d - half;
      if (clearance < (hit?.clearance ?? 0)) hit = { x, z, kind, road: road.n ?? road.k, clearance };
    }
    return hit ? [hit] : [];
  });
  return {
    surveyed: trees.length,
    count: placed.length,
    conflicts: conflicts(placed),
    editorConflicts: conflicts((edits.objects ?? []).filter(({ kind }) => kind === 'tree')),
  };
}

export function auditBuildings(world) {
  const gaps = [];
  const burial = [];
  const oldGaps = [];
  const oldBurial = [];
  let count = 0;
  for (const building of world.data.buildings) {
    if (building.gone || building.cave || /^Chimenea/.test(building.n ?? '')) continue;
    count++;
    const { base, top } = buildingSpan(world, building);
    const corners = building.p.map(([x, z]) => Math.max(world.heightAt(x, z), SEA_LIMIT));
    const oldBase = Math.min(...corners) - 0.5;
    const oldTop = Math.max(corners.reduce((sum, y) => sum + y, 0) / corners.length + building.h, Math.max(...corners) + 2.5);
    let worstGap = 0;
    let worstBurial = 0;
    let worstOldGap = 0;
    let worstOldBurial = 0;
    for (const ring of [building.p, ...(building.holes ?? [])]) {
      for (const [i, a] of ring.entries()) {
        const b = ring[(i + 1) % ring.length];
        const steps = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 0.37);
        for (let j = 0; j < steps; j++) {
          const x = a[0] + (b[0] - a[0]) * j / steps;
          const z = a[1] + (b[1] - a[1]) * j / steps;
          const y = world.heightAt(x, z);
          if (y >= SEA_LIMIT) {
            worstGap = Math.max(worstGap, base - y);
            worstOldGap = Math.max(worstOldGap, oldBase - y);
          }
          worstBurial = Math.max(worstBurial, y - top);
          worstOldBurial = Math.max(worstOldBurial, y - oldTop);
        }
      }
    }
    const item = (meters) => ({ id: building.id, name: building.n, at: building.p[0], meters });
    if (worstGap > 0.05) gaps.push(item(worstGap));
    if (worstBurial > 0.05) burial.push(item(worstBurial));
    if (worstOldGap > 0.05) oldGaps.push(item(worstOldGap));
    if (worstOldBurial > 0.05) oldBurial.push(item(worstOldBurial));
  }
  const worstFirst = (a, b) => b.meters - a.meters;
  return {
    count, gaps: gaps.sort(worstFirst), burial: burial.sort(worstFirst),
    oldGaps: oldGaps.sort(worstFirst), oldBurial: oldBurial.sort(worstFirst),
  };
}

export function auditHeadings(world, detail, statues, memorials) {
  const sites = new Map([...statues, ...memorials, ...monumentSites(world, detail)].map((s) => [s.id, s]));
  const manifest = JSON.parse(readFileSync(new URL('../assets/models/manifest.json', import.meta.url), 'utf8'));
  const models = new Map(manifest.filter(({ id }) => Object.hasOwn(MONUMENT_MODEL_SLOTS, id)).map((entry) => [entry.id, entry]));
  return Object.entries(world.monumentHeadings ?? {}).map(([id, requested]) => {
    const site = sites.get(id);
    const entry = models.get(id);
    const turn = entry ? monumentTurn(world, id, 0) + (entry.turn ?? 0) * Math.PI / 180 : site?.turn;
    return { id, requested, rendered: turn === undefined ? undefined : headingFromTurn(turn), glb: Boolean(entry) };
  });
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const { world, edits, detail, statues, memorials } = auditWorld();
  const buildings = auditBuildings(world);
  const summary = process.argv.includes('--all') ? buildings : Object.fromEntries(
    Object.entries(buildings).map(([key, value]) => [key, Array.isArray(value) ? { count: value.length, worst: value.slice(0, 5) } : value]),
  );
  console.log(JSON.stringify({ buildings: summary, vegetation: auditVegetation(world, edits),
    headings: auditHeadings(world, detail, statues, memorials) }, null, 2));
}
