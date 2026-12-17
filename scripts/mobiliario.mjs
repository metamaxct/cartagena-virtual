// Mobiliario urbano de OSM para todo el mapa (2026-12-16): paradas de autobús (con o sin marquesina),
// contenedores de reciclaje, bancos, papeleras, farolas y pasos de peatones cartografiados como nodos.
//   node scripts/mobiliario.mjs
// Necesita raw/osm-mobiliario.json, descargado de Overpass con esta consulta (recuadro de todo el mapa):
//   node["highway"~"^(street_lamp|bus_stop|crossing)$"](37.534,-1.187,37.673,-0.817);
//   node["amenity"~"^(bench|waste_basket|recycling|waste_disposal)$"](...);
//   node["public_transport"="platform"]["bus"="yes"](...);
// Los bancos y papeleras del centro ya están en data/street-objects.json: aquí solo entran los que no repiten.
import { writeFile } from 'node:fs/promises';
import path from 'node:path';
import { ROOT } from './config.mjs';
import { project, r1, rawJson, readJson } from './ampliacion-lib.mjs';

const OUT = path.join(ROOT, 'data', 'mobiliario.json');
const { elements } = await rawJson('osm-mobiliario.json');
const known = await readJson(path.join(ROOT, 'data', 'street-objects.json'));
const near = (list, x, z, d) => list.some((p) => Math.hypot(p[0] - x, p[1] - z) < d);
const knownAt = known.map(([, x, z]) => [x, z]);

const stops = [], recycling = [], objects = [], lamps = [], crossings = [];
const stopSeen = [];
for (const el of elements) {
  if (el.type !== 'node' || !el.tags) continue;
  const t = el.tags;
  const [x, z] = project(el.lat, el.lon).map(r1);
  if (t.highway === 'bus_stop' || (t.public_transport === 'platform' && t.bus === 'yes')) {
    // La misma parada a veces está dos veces (el poste y el andén): basta una.
    if (near(stopSeen, x, z, 8)) continue;
    stopSeen.push([x, z]);
    stops.push([x, z, t.shelter === 'yes' ? 1 : 0, t.name ?? '']);
  } else if (t.highway === 'crossing') {
    if (t.crossing === 'unmarked' || t.crossing === 'no') continue;
    crossings.push([x, z, t.crossing === 'traffic_signals' ? 's' : 'z']);
  } else if (t.highway === 'street_lamp') {
    lamps.push([x, z]);
  } else if (t.amenity === 'recycling' || t.amenity === 'waste_disposal') {
    if (t.recycling_type === 'centre') continue;
    recycling.push([x, z]);
  } else if (t.amenity === 'bench' || t.amenity === 'waste_basket') {
    if (near(knownAt, x, z, 2)) continue;
    const style = {};
    if (t.backrest === 'no') style.backrest = false;
    if (t.material === 'concrete' || t.material === 'stone') style.material = 'concrete';
    objects.push([t.amenity, x, z, null, style]);
  }
}
const out = { version: 1, source: 'OpenStreetMap (ODbL), raw/osm-mobiliario.json', stops, recycling, objects, lamps, crossings };
await writeFile(OUT, JSON.stringify(out));
console.log(`data/mobiliario.json: ${stops.length} paradas (${stops.filter((s) => s[2]).length} con marquesina), ${recycling.length} puntos de reciclaje, ${objects.length} bancos y papeleras, ${lamps.length} farolas, ${crossings.length} pasos`);
