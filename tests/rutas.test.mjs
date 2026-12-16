import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { extendMap } from '../src/map-extension.js';
import { createWorld } from '../src/world.js';
import { createNavGraph, findRoute } from '../src/navigation.js';
import { prepareCampos, buildCampos } from '../src/campos.js';
import { prepareRutas } from '../src/rutas.js';

const read = (f) => JSON.parse(readFileSync(new URL(`../data/${f}`, import.meta.url)));
const EXT = ['avance-costa.json', 'escombreras.json', 'algameca.json', 'costa-ampliada.json', 'barrios.json', 'rutas.json'];

test('peralte: en una curva a la derecha sube el lado de fuera (la izquierda) y en proporción al ancho', () => {
  // Calzada sintética lejos de todo: va al este (x+) y gira a la derecha hacia el sur (z+), radio 100 m.
  const map = read('cartagena.json');
  const p = [];
  for (let a = 0; a <= 60; a += 5) p.push([60000 + 100 * Math.sin((a * Math.PI) / 180), 60000 + 100 - 100 * Math.cos((a * Math.PI) / 180)]);
  const road = { p, w: 8, k: 'secondary' };
  const n = p.slice(1).reduce((s, q, i) => s + Math.max(1, Math.ceil(Math.hypot(q[0] - p[i][0], q[1] - p[i][1]) / 4)), 0) + 1;
  road.e = new Array(n).fill(10);
  road.bank = new Array(n).fill(-0.07); // negativo: sube hacia la izquierda del avance
  map.roads.push(road);
  const world = createWorld(map);
  // En el primer punto se avanza al este: la izquierda es el norte (z-).
  const [x, z] = [p[1][0], p[1][1]];
  const dir = [p[2][0] - p[0][0], p[2][1] - p[0][1]];
  const len = Math.hypot(...dir);
  const left = [-dir[1] / len, dir[0] / len].map((v) => -v); // (dz, -dx)/len apunta a la izquierda en x-z con z al sur
  const at = (o) => world.decks.own(road, x + left[0] * o, z + left[1] * o);
  assert.ok(at(3) > at(0) && at(0) > at(-3), `izquierda ${at(3)}, eje ${at(0)}, derecha ${at(-3)}`);
  assert.ok(Math.abs(at(3) - at(-3) - 0.07 * 6) < 0.02, `diferencia ${(at(3) - at(-3)).toFixed(3)}`);
  assert.ok(Math.abs(world.decks.at(x + left[0] * 3, z + left[1] * 3).y - at(3)) < 1e-6, 'at() y own() dan lo mismo');
});

test('las rutas llegan desde la ciudad a Cenizas (por La Unión y Portmán) y a Castillitos (por el Cedacero y La Azohía)', { skip: !existsSync(new URL('../data/rutas.json', import.meta.url)) }, () => {
  const rutas = read('rutas.json');
  const este = rutas.rutas.find((r) => r.n === 'este');
  assert.ok(este, 'ruta este');
  assert.deepEqual(este.via, ['La Unión', 'Portmán', 'Batería de Cenizas']);
  const oeste = rutas.rutas.find((r) => r.n === 'oeste');
  if (oeste) assert.deepEqual(oeste.via, ['Cuestas del Cedacero', 'La Azohía', 'Batería de Castillitos']);
  for (const ruta of rutas.rutas) {
    // Pendiente razonable en tramos de 100 m y peralte dentro del 7 %.
    for (let i = 5; i < ruta.p.length; i++) {
      const [a, b] = [ruta.p[i - 5], ruta.p[i]];
      const grade = Math.abs(b[2] - a[2]) / Math.hypot(b[0] - a[0], b[1] - a[1]);
      assert.ok(grade < 0.2, `${ruta.n}: pendiente ${(grade * 100).toFixed(1)} % en ${b[0]}, ${b[1]}`);
    }
    assert.ok(ruta.p.every((q) => Math.abs(q[3]) <= 0.0701));
    assert.ok(ruta.p.some((q) => Math.abs(q[3]) > 0.03), `${ruta.n}: alguna curva con peralte`);
  }
});

test('con todo cargado, el navegador encuentra camino de la ciudad a las dos baterías', { skip: !existsSync(new URL('../data/rutas.json', import.meta.url)) }, () => {
  const map = read('cartagena.json');
  for (const f of EXT) extendMap(map, read(f));
  const rutasData = read('rutas.json');
  const done = prepareRutas(map, rutasData);
  assert.ok(done.roads > 50 && done.cells > 1000, JSON.stringify(done));
  const world = createWorld(map);
  const graph = createNavGraph(world);
  const from = graph.nearest(map.start.x, map.start.z);
  for (const ruta of rutasData.rutas) {
    const end = ruta.p.at(-1);
    const to = graph.nearest(end[0], end[1]);
    assert.ok(Math.hypot(to.x - end[0], to.z - end[1]) < 60, `${ruta.n}: el final queda en una calle`);
    const route = findRoute(graph, from, to);
    assert.ok(route && route.points.length > 10, `${ruta.n}: sin camino`);
    // El coche sigue la calzada de la ruta: su altura es la del perfil, no la del terreno sin explanar. Se mira fuera
    // del mapa base, donde las calles ya traían su propio perfil.
    let worst = 0, checked = 0, missing = 0;
    const base = read('cartagena.json').limits;
    for (const [x, z, y] of ruta.p.filter((_, i) => i % 7 === 3)) {
      if (base.some(([a, b, c, d]) => x >= a && x <= b && z >= c && z <= d)) continue;
      const deck = world.decks.at(x, z, y);
      checked++;
      if (!deck) { missing++; continue; }
      worst = Math.max(worst, Math.abs(deck.y - y));
      assert.ok(world.heightAt(x, z) <= deck.y + 0.25, `${ruta.n}: el terreno tapa la calzada en ${x}, ${z} (${world.heightAt(x, z).toFixed(1)} sobre ${deck.y.toFixed(1)})`);
    }
    // Sin calzada solo en algún tramo corto de calle de pueblo que OSM no da igual en las dos descargas.
    assert.ok(missing < checked * 0.03, `${ruta.n}: ${missing} de ${checked} puntos sin calzada`);
    assert.ok(checked > 300, `${ruta.n}: ${checked} puntos`);
    assert.ok(worst < 0.6, `${ruta.n}: la calzada se separa ${worst.toFixed(2)} m del perfil`);
  }
  // Las calzadas con perfil llevan una altura y un peralte por punto, como los cuenta world.js.
  const profiled = map.roads.filter((r) => r.ruta);
  assert.ok(profiled.some((r) => r.bank), 'alguna con peralte');
  for (const road of profiled) {
    const n = road.p.slice(1).reduce((s, q, i) => s + Math.max(1, Math.ceil(Math.hypot(q[0] - road.p[i][0], q[1] - road.p[i][1]) / 4)), 0) + 1;
    assert.equal(road.e.length, n);
    if (road.bank) assert.equal(road.bank.length, n);
  }
});

test('los campos de fútbol quedan llanos y se dibujan con sus porterías', { skip: !existsSync(new URL('../data/parques-campos.json', import.meta.url)) }, () => {
  const map = read('cartagena.json');
  for (const f of EXT) if (existsSync(new URL(`../data/${f}`, import.meta.url))) extendMap(map, read(f));
  const data = read('parques-campos.json');
  assert.ok(data.campos.length > 30 && data.areas.length > 30);
  prepareCampos(map, data);
  const world = createWorld(map);
  for (const campo of data.campos.slice(0, 15)) {
    const [cx, cz] = [0, 1].map((k) => campo.p.reduce((s, q) => s + q[k], 0) / campo.p.length);
    const ys = campo.p.map(([x, z]) => world.heightAt(cx + (x - cx) * 0.8, cz + (z - cz) * 0.8));
    assert.ok(Math.max(...ys) - Math.min(...ys) < 0.6, `${campo.id}: desnivel ${(Math.max(...ys) - Math.min(...ys)).toFixed(2)} m`);
  }
  assert.equal(buildCampos(world, data).userData.campos, data.campos.length);
});

test('las rutas no tocan el relieve ni las calles del mapa base, que ya traían su perfil', { skip: !existsSync(new URL('../data/rutas.json', import.meta.url)) }, () => {
  const build = (withRoutes) => {
    const map = read('cartagena.json');
    for (const f of EXT) extendMap(map, read(f));
    if (withRoutes) prepareRutas(map, read('rutas.json'));
    return createWorld(map);
  };
  const [before, after] = [build(false), build(true)];
  const base = read('cartagena.json').limits;
  let checked = 0;
  // A más de una celda de la rejilla lejana (10 m) del borde: en el borde el relieve se interpola con la celda de fuera.
  for (const ruta of read('rutas.json').rutas) for (const [x, z] of ruta.p) {
    if (!base.some(([a, b, c, d]) => x >= a + 10 && x <= b - 10 && z >= c + 10 && z <= d - 10)) continue;
    checked++;
    assert.equal(after.heightAt(x, z), before.heightAt(x, z), `${x}, ${z}`);
    assert.equal(after.decks.at(x, z)?.y, before.decks.at(x, z)?.y, `${x}, ${z}`);
  }
  assert.ok(checked > 50, `${checked} puntos dentro del mapa base`);
});
