// Vías de tren de OpenStreetMap (Adif: Chinchilla-Cartagena, Cartagena-Escombreras y la de ancho métrico
// a Los Nietos, la antigua FEVE) para dibujarlas hasta el borde del mapa. Lee raw/osm-encargo.json
// (consulta Overpass de diciembre de 2026) y escribe data/vias.json. Las vías abandonadas no entran.
import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { ORIGIN, RAW, ROOT } from './config.mjs';

const KX = Math.cos((ORIGIN.lat * Math.PI) / 180) * 111320;
const KZ = 110574;
const r1 = (v) => Math.round(v * 10) / 10;
const project = ({ lat, lon }) => [r1((lon - ORIGIN.lon) * KX), r1(-(lat - ORIGIN.lat) * KZ)];

const osm = JSON.parse(await readFile(path.join(RAW, 'osm-encargo.json'), 'utf8'));
const lines = [];
for (const e of osm.elements) {
  const t = e.tags ?? {};
  if (e.type !== 'way' || !['rail', 'narrow_gauge'].includes(t.railway) || !e.geometry) continue;
  const line = { id: `w${e.id}`, p: e.geometry.map(project), gauge: Number(t.gauge) || (t.railway === 'rail' ? 1668 : 1000) };
  if (t.name) line.n = t.name;
  if (t.tunnel === 'yes' || Number(t.layer) < 0) line.tunnel = true;
  if (t.bridge === 'yes') line.bridge = true;
  if (t.service) line.service = t.service;
  lines.push(line);
}
lines.sort((a, b) => a.id.localeCompare(b.id));
await writeFile(path.join(ROOT, 'data', 'vias.json'), JSON.stringify({ source: '© OpenStreetMap contributors (ODbL)', lines }));
console.log(`${lines.length} vías, ${lines.filter((l) => l.gauge === 1000).length} de ancho métrico`);
